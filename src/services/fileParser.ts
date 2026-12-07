import type { ConceptNode, Course, CourseAccent, CourseSection, Flashcard, QuizQuestion } from '../types';

const DRAWING_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const PAGE_MARKER = /^---\s*第\s*(\d+)\s*页\s*---$/u;

interface ExtractedFile {
  text: string;
  pageCount: number;
  fileType: string;
}

async function extractPdf(file: File): Promise<ExtractedFile> {
  try {
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
    const task = pdfjsLib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false });
    try {
      const pdf = await task.promise;
      const pages: string[] = [];
      let readablePages = 0;
      for (let index = 1; index <= pdf.numPages; index++) {
        try {
          const page = await pdf.getPage(index);
          const { items } = await page.getTextContent();
          const text = items.map((item) => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('').trim();
          if (text) pages.push(`--- 第 ${index} 页 ---\n${text}`);
          readablePages++;
          page.cleanup();
        } catch {
          // A damaged page should not prevent importing the other pages.
        }
      }
      if (readablePages > 0) return { text: pages.join('\n\n'), pageCount: pdf.numPages, fileType: 'pdf' };
    } finally {
      await task.destroy().catch(() => undefined);
    }
  } catch {
    // Opening the PDF, including an encrypted PDF, may fail before pages are available.
  }
  throw new Error('无法读取这个 PDF，请确认文件完整且无需密码后重试。');
}

function decodeXmlText(text: string): string {
  const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  return text.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, (match, entity: string) => {
    if (Object.hasOwn(entities, entity)) return entities[entity];
    const point = entity.startsWith('#x') ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return point <= 0x10ffff ? String.fromCodePoint(point) : match;
  });
}

function readSlideText(xml: string): string {
  if (typeof DOMParser !== 'undefined') {
    const document = new DOMParser().parseFromString(xml, 'application/xml');
    if (document.getElementsByTagNameNS('*', 'parsererror').length === 0) {
      const paragraphs = Array.from(document.getElementsByTagNameNS(DRAWING_NS, 'p'));
      if (paragraphs.length) {
        return paragraphs.map((paragraph) => Array.from(paragraph.getElementsByTagNameNS(DRAWING_NS, 't'))
          .map((run) => run.textContent ?? '').join('').trim()).filter(Boolean).join('\n');
      }
      const runs = Array.from(document.getElementsByTagNameNS(DRAWING_NS, 't'));
      if (runs.length) return runs.map((run) => run.textContent ?? '').join('\n').trim();
    }
  }
  const runs = (paragraph: string) => Array.from(
    paragraph.matchAll(/<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t\s*>/gu), (match) => decodeXmlText(match[1]),
  );
  const paragraphs = xml.split(/<\/a:p\s*>/u);
  if (paragraphs.length === 1) return runs(xml).join('\n').trim();
  return paragraphs.map((paragraph) => runs(paragraph).join('').trim()).filter(Boolean).join('\n');
}

async function extractPptx(file: File): Promise<ExtractedFile> {
  try {
    const { default: JSZip } = await import('jszip');
    const archive = await JSZip.loadAsync(await file.arrayBuffer());
    const slides = archive.file(/^ppt\/slides\/slide\d+\.xml$/).map((entry) => ({
      entry, index: Number(entry.name.match(/slide(\d+)\.xml$/)?.[1]),
    })).sort((first, second) => first.index - second.index);
    if (slides.length > 0) {
      const pages = await Promise.all(slides.map(async ({ entry, index }) => ({
        index, text: readSlideText(await entry.async('string')),
      })));
      const text = pages.filter((page) => page.text)
        .map((page) => `--- 第 ${page.index} 页 ---\n${page.text}`).join('\n');
      return { text, pageCount: slides.length, fileType: 'pptx' };
    }
  } catch {
    // An invalid ZIP container or slide cannot be extracted as a presentation.
  }
  throw new Error('无法读取这个 PPTX，请确认文件可以正常打开后重试。');
}

interface PptRecord {
  recVer: number;
  recInstance: number;
  recType: number;
  dataStart: number;
  dataEnd: number;
}

function readPptRecord(view: DataView, offset: number, end = view.byteLength): PptRecord | undefined {
  const dataStart = offset + 8;
  if (dataStart > end) return undefined;
  const verAndInst = view.getUint16(offset, true);
  const recType = view.getUint16(offset + 2, true);
  const recLen = view.getUint32(offset + 4, true);
  if (recLen > end - dataStart) return undefined;
  return { recVer: verAndInst & 0x0f, recInstance: verAndInst >>> 4, recType, dataStart, dataEnd: dataStart + recLen };
}

function readPptEdit(view: DataView, currentUser?: Uint8Array) {
  if (!currentUser || currentUser.byteLength < 20) return undefined;
  const user = new DataView(currentUser.buffer, currentUser.byteOffset, currentUser.byteLength);
  if (user.getUint32(12, true) === 0xf3d1c4df) throw new Error('Encrypted PPT');
  let editOffset = user.getUint32(16, true);
  const latest = readPptRecord(view, editOffset);
  if (latest?.recType !== 0x0ff5 || latest.dataEnd - latest.dataStart < 28) return undefined;
  if (latest.dataEnd - latest.dataStart >= 32 && view.getUint32(latest.dataStart + 28, true)) {
    throw new Error('Encrypted PPT');
  }
  const documentId = view.getUint32(latest.dataStart + 16, true);
  const offsets = new Map<number, number>();

  // Read edits newest first so later versions of each persist object take precedence.
  while (editOffset > 0) {
    const edit = readPptRecord(view, editOffset);
    if (edit?.recType !== 0x0ff5 || edit.dataEnd - edit.dataStart < 28) break;
    const previous = view.getUint32(edit.dataStart + 8, true);
    const directoryOffset = view.getUint32(edit.dataStart + 12, true);
    if (directoryOffset <= previous || directoryOffset >= editOffset) break;
    const directory = readPptRecord(view, directoryOffset, editOffset);
    if (directory?.recType !== 0x1771 && directory?.recType !== 0x1772) break;
    let cursor = directory.dataStart;
    while (cursor + 4 <= directory.dataEnd) {
      const entry = view.getUint32(cursor, true);
      cursor += 4;
      const firstId = entry & 0xfffff;
      const count = entry >>> 20;
      if (count * 4 > directory.dataEnd - cursor) break;
      for (let index = 0; index < count; index++, cursor += 4) {
        const id = firstId + index;
        if (!offsets.has(id)) offsets.set(id, view.getUint32(cursor, true));
      }
    }
    editOffset = previous;
  }

  const documentOffset = offsets.get(documentId);
  const document = documentOffset === undefined ? undefined : readPptRecord(view, documentOffset);
  if (document?.recType === 0x03e8 && document.recVer === 0x0f) return { document, offsets };
  return undefined;
}

function readPptSlides(bytes: Uint8Array, currentUser?: Uint8Array): string[][] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const edit = readPptEdit(view, currentUser);
  const utf16 = new TextDecoder('utf-16le');

  function* records(start: number, end: number, depth = 0): Generator<PptRecord> {
    if (depth >= 64) return;
    for (let offset = start; offset < end;) {
      const record = readPptRecord(view, offset, end);
      if (!record) break;
      offset = record.dataEnd;
      const { recVer, recInstance, recType, dataStart, dataEnd } = record;
      if (recType === 0x03f8 || recType === 0x03f0 || (recType === 0x0ff0 && recInstance !== 0)) continue;
      yield record;
      // Slide and slide-list records have their own text boundaries.
      if (recVer === 0x0f && recType !== 0x03ee && recType !== 0x0ff0) {
        yield* records(dataStart, dataEnd, depth + 1);
      }
    }
  }

  function appendText(record: PptRecord, runs: string[]) {
    const { recVer, recType, dataStart, dataEnd } = record;
    if (recVer === 0x0f || (recType !== 0x0fa0 && recType !== 0x0fa8)) return;
    const data = bytes.subarray(dataStart, dataEnd);
    const decoded = recType === 0x0fa0 ? utf16.decode(data) : Array.from(data, (byte) => String.fromCharCode(byte)).join('');
    const text = decoded.replace(/\r\n?|\x0b/gu, '\n').replace(/[\x00-\x08\x0c\x0e-\x1f\x7f-\x9f]/gu, '').trim();
    if (text && text !== runs.at(-1)) runs.push(text);
  }

  function appendSlide(record: PptRecord, runs: string[]) {
    for (const child of records(record.dataStart, record.dataEnd)) appendText(child, runs);
  }

  const listedSlides: { runs: string[]; persistId?: number }[] = [];
  const slideRecords: PptRecord[] = [];
  const looseRuns: string[] = [];
  for (const record of records(edit?.document.dataStart ?? 0, edit?.document.dataEnd ?? bytes.length)) {
    if (record.recVer === 0x0f && record.recType === 0x0ff0) {
      let runs = looseRuns;
      for (const child of records(record.dataStart, record.dataEnd)) {
        if (child.recType === 0x03f3 && child.recVer !== 0x0f) {
          runs = [];
          const persistId = child.dataEnd - child.dataStart >= 4 ? view.getUint32(child.dataStart, true) : undefined;
          listedSlides.push({ runs, persistId });
        } else {
          appendText(child, runs);
        }
      }
    } else if (record.recVer === 0x0f && record.recType === 0x03ee) {
      slideRecords.push(record);
    } else {
      appendText(record, looseRuns);
    }
  }

  if (edit) {
    return listedSlides.map(({ runs, persistId }) => {
      const offset = persistId === undefined ? undefined : edit.offsets.get(persistId);
      const slide = offset === undefined ? undefined : readPptRecord(view, offset);
      if (slide?.recType === 0x03ee && slide.recVer === 0x0f) appendSlide(slide, runs);
      return runs;
    });
  }
  if (listedSlides.length && listedSlides.length === slideRecords.length) {
    return listedSlides.map(({ runs }, index) => {
      appendSlide(slideRecords[index], runs);
      return runs;
    });
  }
  if (listedSlides.some(({ runs }) => runs.length) || (listedSlides.length && !slideRecords.length)) {
    return listedSlides.map(({ runs }) => runs);
  }
  if (slideRecords.length) {
    return slideRecords.map((slide) => {
      const runs: string[] = [];
      appendSlide(slide, runs);
      return runs;
    });
  }
  return [looseRuns];
}

async function extractPpt(file: File): Promise<ExtractedFile> {
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
      const result = await extractPptx(file);
      if (result.text) return result;
    } else {
      const CFB = await import('cfb');
      const cfb = typeof CFB.read === 'function' && typeof CFB.find === 'function' ? CFB : CFB.default;
      const container = cfb.read(bytes, { type: 'array' });
      function readStream(name: string): Uint8Array | undefined {
        const entry = cfb.find(container, `/${name}`)
          ?? container.FileIndex.find((candidate) => candidate.name.toLowerCase() === name.toLowerCase());
        const content = entry?.content;
        return content instanceof Uint8Array ? content : content && Uint8Array.from(content);
      }

      const stream = readStream('PowerPoint Document');
      if (stream) {
        const slides = readPptSlides(stream, readStream('Current User'));
        const pages: string[] = [];
        let previous = '';
        for (const [index, runs] of slides.entries()) {
          const text = runs.join('\n');
          if (text && text !== previous) pages.push(`--- 第 ${index + 1} 页 ---\n${text}`);
          previous = text;
        }
        if (pages.length) return { text: pages.join('\n'), pageCount: slides.length, fileType: 'ppt' };
      }
    }
  } catch {
    // Invalid or encrypted presentations use the same recovery instructions.
  }
  throw new Error('无法从这份 PPT 提取文字，文件可能已加密或仅包含图片。请在 WPS 或 PowerPoint 中另存为 .pptx 或 .pdf 后重试。');
}

function readWordText(xml: string): string {
  if (typeof DOMParser !== 'undefined') {
    const document = new DOMParser().parseFromString(xml, 'application/xml');
    if (document.getElementsByTagNameNS('*', 'parsererror').length === 0) {
      const namespace = document.documentElement.namespaceURI;
      const paragraphs = Array.from(document.getElementsByTagNameNS(namespace, 'p'));
      return paragraphs.map((paragraph) => Array.from(paragraph.getElementsByTagNameNS(namespace, 't'))
        .map((run) => run.textContent ?? '').join('').trim()).filter(Boolean).join('\n');
    }
  }
  return Array.from(xml.matchAll(/<w:p(?:\s[^>]*?)?(?<!\/)>([\s\S]*?)<\/w:p\s*>/gu), ([, paragraph]) => Array.from(
    paragraph.matchAll(/<w:t(?:\s[^>]*?)?(?<!\/)>([\s\S]*?)<\/w:t\s*>/gu), (match) => decodeXmlText(match[1]),
  ).join('').trim()).filter(Boolean).join('\n');
}

async function extractDocx(file: File): Promise<ExtractedFile> {
  try {
    const { default: JSZip } = await import('jszip');
    const archive = await JSZip.loadAsync(await file.arrayBuffer());
    const document = archive.file('word/document.xml');
    if (document) {
      const text = readWordText(await document.async('string'));
      if (text) return { text, pageCount: 1, fileType: 'docx' };
    }
  } catch {
    // Damaged archives and unreadable XML use the same user-facing error.
  }
  throw new Error('无法读取这份 DOCX 或提取其中的文字，请确认文件可以正常打开且包含可选中的文字。');
}

export async function extractTextFromFile(file: File): Promise<ExtractedFile> {
  const fileType = file.name.toLowerCase().match(/\.([^.]+)$/)?.[1];
  if (fileType === 'pdf') {
    const result = await extractPdf(file);
    if (result.text) return result;
    throw new Error('这份 PDF 中没有可提取的文字，可能是扫描件。请先做文字识别，或导入带文本的版本。');
  }
  if (fileType === 'ppt') return extractPpt(file);
  if (fileType === 'pptx') {
    const result = await extractPptx(file);
    if (result.text) return result;
    throw new Error('这份 PPTX 没有可提取的文字，请试试含文本框的版本。');
  }
  if (fileType === 'docx') return extractDocx(file);
  if (fileType === 'md' || fileType === 'txt' || fileType === 'csv') {
    try {
      return { text: await file.text(), pageCount: 1, fileType };
    } catch {
      throw new Error('读取文件失败，请重新选择文件后再试。');
    }
  }
  throw new Error('暂不支持这种文件格式，请选择 PDF、PPT、PPTX、DOCX、Markdown、TXT 或 CSV 文件。');
}

const NUMBERED_SECTION = /^\d+(?:[.．]\d+)+(?![\d.．])\s*(?=[\p{L}（(])/u;
const CHAPTER_HEADING = /^(?:第\s*[\d一二三四五六七八九十百零〇]+\s*[章节讲篇]|(?:chapter|section|lecture)\s+\d+\b)/iu;
const CHINESE_SECTION = /^[一二三四五六七八九十百]+[、.)．]\s*(?=\S)/u;
const LIST_ITEM = /^(?:[（(]\s*\d+\s*[)）]|\d+[)）、．]|\d+\.(?!\d))\s*/u;
const INSTRUCTOR = /^(?:主讲(?:教师|老师|人)?|授课(?:教师|老师)|任课教师|教师|讲师|Instructor|Lecturer)(?:\s*[:：]\s*|\s+|(?=$))/iu;
const OMITTED_ARRAY = '[已省略数据查表数组]';
const OMITTED_CODE = '[参考程序片段，核心步骤见上方注释]';
const FACT_VERB = /是指|定义为|又称为|称为|表示|反映|取决于|可分为|分为|等于|不超过|由|用于|使用|支持|具有|包含|包括|需要|必须|不能|可以|采用|工作在|将|是(?=一[种个类项]|用来)|\s+(?:is|are|converts?|measures?|requires?|uses?|provides?|sets?|starts?|outputs?|samples?|supports?|has|have)\b/iu;
const FACT_DETAIL = /[=＝<>≤≥]|\d\s*(?:位|路|级|伏|微秒|毫秒|%|％|V\b|mA\b|[kMG]?Hz\b|[mun]s\b|bits?\b)|[高低]电平(?:有效|触发|时)|\bactive[- ](?:low|high)\b/iu;

function isMetadataLine(line: string): boolean {
  return /^[\p{P}\p{S}\s]+$/u.test(line)
    || /^(?:else|do|\d{1,3}|第\s*\d+\s*页(?:\s*[/／共]\s*\d+\s*页?)?|page\s+\d+(?:\s*(?:\/|of)\s*\d+)?|谢谢(?:观看|聆听|大家)?[！!。]*|thank\s+you[!.]*)$/iu.test(line)
    || /^(?:e[\s-]?mail\b|电子邮件|邮箱|联系方式|学号|课程编号|教学周|电话)\s*[:：]?/iu.test(line)
    || /[\w.+-]+@[\w.-]+\.[a-z]{2,}|@mail\./iu.test(line)
    || INSTRUCTOR.test(line)
    || /^[\p{L}\s·（）()]{2,42}(?:大学|学院|系|教研室|School|University|College)$/iu.test(line)
    || /^[\p{Script=Han}]{2,4}(?:老师|教授)$/u.test(line);
}

function isArrayLine(line: string): boolean {
  if ((line.match(/\b0x[\da-f]+\b/giu)?.length ?? 0) >= 6) return true;
  return /^(?:[\w\s[\]*]+\s*=\s*)?[[{]?\s*[-+]?\d+(?:\.\d+)?(?:\s*[,，]\s*[-+]?\d+(?:\.\d+)?){5,}\s*[,，]?\s*[\]}]?\s*;?$/u.test(line);
}

function isTechnicalFormula(line: string): boolean {
  return /^[A-Z][A-Za-z\d_]*\s*[=＝]\s*[^;{}]+(?:[/×÷^]|[≤≥])[^;{}]+$/u.test(line)
    && !/(?:\/\/|\/\*|\+\+|--)/u.test(line);
}

function isCodeLine(line: string): boolean {
  return /^(?:`{3,}|~{3,}|\/\/|\/\*|;|#\s*(?:include|define|ifn?def|endif|pragma)\b)/u.test(line)
    || /^(?:void|unsigned|signed|char|int|float|double|long|short|const|static|sbit|sfr|bit)\s+[a-z_*]/iu.test(line)
    || /^(?:if|else\s+if|for|while|switch)\s*\(|^(?:else|do)\s*\{|^(?:case\s+.+:|default:|break;|continue;|return\b)|^[{}][{},;\s]*$/u.test(line)
    || /^(?:(?:[\w?]+:)\s*)?(?:MOV[CX]?|DJNZ|CJNE|INC|DEC|PUSH|POP|ADDC?|SUBB|MUL|DIV|CLR|SETB|CPL|[ALS]JMP|J[NBZC]|JNB|JNZ|[AL]CALL|RETI?|ANL|ORL|XRL|NOP|ORG|END|EQU|DB|DW|DSEG|CSEG)(?:\s+(?=[#@\w])|\s*(?:;|$))/iu.test(line)
    || /^[a-z_]\w*:\s*(?:;.*)?$/iu.test(line)
    || (/^[a-z_][\w.[\]]*\s*(?:[+\-*/%&|^]?=|\+\+|--)\s*[^=]/iu.test(line) && !isTechnicalFormula(line))
    || /;\s*(?:$|\/\/)/u.test(line) && !/\p{Script=Han}/u.test(line.split(/\/\/|;/u, 1)[0]);
}

function isTopicLine(line: string): boolean {
  return /\p{L}/u.test(line) && !isMetadataLine(line) && !isArrayLine(line) && !isCodeLine(line)
    && !/^第\s*\d+\s*页(?:\s|[·：:]|$)|^https?:\/\//iu.test(line);
}

function headingText(line: string): string {
  return line.replace(/^#{1,6}\s+|\s+#+$/gu, '');
}

function isBareChapter(line: string): boolean {
  return headingText(line).replace(CHAPTER_HEADING, '').trim().length === 0;
}

function getHeading(line: string): string | undefined {
  const title = headingText(line);
  if (isBareChapter(title) || !isTopicLine(title) || title.length > 75 || /[。！？；!?;]$/u.test(title)) return undefined;
  if (title !== line || CHAPTER_HEADING.test(title) || NUMBERED_SECTION.test(title) || CHINESE_SECTION.test(title)) return title;
  return undefined;
}

function getTechnicalHeading(line: string): string | undefined {
  const title = line.replace(/[:：]$/u, '');
  if (title.length > 50 || !isTopicLine(title) || /[，,。！？；!?;:：]/u.test(title)
    || LIST_ITEM.test(title) || FACT_VERB.test(title)) return undefined;
  if (/(?:技术指标|工作原理|转换原理|内部结构|接口电路|时序分析|抗干扰措施|编程示例|设计实例|芯片介绍|应用实例|引脚功能|工作方式|配置流程)/u.test(title)
    || /(?:原理|结构|架构|接口|转换器|寄存器|控制器|发生器|算法|协议|时序|配置|模式|实例|规格|总线)(?:[\s\-–—]*[A-Z][\w/-]*)?$/u.test(title)
    || /\b(?:architecture|timing|configuration|specifications?|implementation|registers?|examples?|interfaces?|algorithms?)$/iu.test(title)) return title;
  return undefined;
}

function splitCoursePages(lines: string[], marked: boolean): string[][] {
  const pages: string[][] = [];
  let page: string[] = [];
  for (const line of lines) {
    const marker = PAGE_MARKER.test(line);
    if (marker || (!marked && (!line || getHeading(line) || isBareChapter(line)))) {
      if (page.length) pages.push(page);
      page = [];
    }
    if (line && !marker) page.push(line);
  }
  if (page.length) pages.push(page);
  return pages;
}

function cleanCoursePages(rawText: string, includeCodeSummaries: boolean): { pages: string[][]; dividers: string[] } {
  const lines = rawText.split(/\r\n?|\n/u).map((raw) => {
    const trimmed = raw.trim();
    if (PAGE_MARKER.test(trimmed)) return trimmed;
    return trimmed.replace(/^(?:[•·●▪◦‣]+\s*|[*–—-]+\s+)(?=\p{L}|\p{N}|[（(])/u, '');
  });
  const marked = lines.some((line) => PAGE_MARKER.test(line));
  const dividers = new Set<string>();
  const instructors = new Set<string>();
  for (const [index, line] of lines.entries()) {
    const label = line.match(INSTRUCTOR)?.[0];
    if (!label) continue;
    const name = line.slice(label.length).trim() || lines[index + 1];
    if (name && /^(?:[\p{Script=Han}·]{2,6}|[a-z]+(?: [a-z]+){0,3})$/iu.test(name)) instructors.add(name);
  }

  let previousHeader: string | undefined;
  const pages = splitCoursePages(lines, marked).flatMap((page, pageIndex): string[][] => {
    const content = page.filter((line) => !isMetadataLine(line) && !instructors.has(line)
      && !instructors.has(line.replace(/^#{1,6}\s+/u, '')));
    const first = content[0];
    const header = first && (getHeading(first) ?? getTechnicalHeading(first));
    const repeatedHeader = header !== undefined && header === previousHeader;
    const kept: string[] = [];
    const comments = new Set<string>();
    let hasArray = false;
    let hasCode = false;

    for (const line of content) {
      const array = isArrayLine(line);
      const code = isCodeLine(line);
      hasArray ||= array;
      hasCode ||= code;
      if (array || code) {
        const comment = (line.match(/\/\/\s*(.+)$/u) ?? line.match(/;\s*([^;]+)$/u))?.[1].trim();
        if (comment && (comment.match(/\p{Script=Han}/gu)?.length ?? 0) >= 4) comments.add(comment);
      } else {
        kept.push(line);
      }
    }

    const titles = kept.map(headingText);
    const compact = titles.length > 0 && titles.length <= 2 && titles.join('').length <= 35
      && titles.every((line) => !/[。！？；!?;：:]|\.(?:\s|$)/u.test(line)
        && !NUMBERED_SECTION.test(line) && !CHINESE_SECTION.test(line) && !LIST_ITEM.test(line));
    const chapterDivider = compact && titles.some((line) => CHAPTER_HEADING.test(line))
      && titles.every((line) => CHAPTER_HEADING.test(line) || !FACT_VERB.test(line));
    if (chapterDivider) {
      dividers.add(titles.join(' '));
      return [];
    }
    if (compact && !hasArray && !hasCode && (marked || (pageIndex < 3 && !header))
      && titles.every((line) => !FACT_VERB.test(line) && !FACT_DETAIL.test(line))) return [];

    if (repeatedHeader) kept.shift();
    previousHeader = header;
    for (const comment of comments) {
      if (!kept.includes(comment)) kept.push(comment);
    }
    if (includeCodeSummaries) {
      if (hasArray) kept.push(OMITTED_ARRAY);
      if (hasCode && (comments.size || !hasArray)) kept.push(OMITTED_CODE);
    } else if ((hasArray || hasCode) && kept.length <= 1 && !comments.size && !getHeading(first ?? '')) {
      return [];
    }
    return kept.length ? [kept] : [];
  });
  return { pages, dividers: [...dividers] };
}

function sampleEvenly<T>(items: T[], count: number): T[] {
  if (count >= items.length) return items;
  if (count <= 1) return count ? items.slice(-1) : [];
  return Array.from({ length: count }, (_, index) => items[Math.round(index * (items.length - 1) / (count - 1))]);
}

export function prepareCourseDigestForAI(rawText: string, maxChars = 15_000): string {
  const limit = Math.floor(maxChars);
  if (!(limit > 0)) return '';
  const pages = cleanCoursePages(rawText, true).pages.map((lines) => ({ lines, text: lines.join('\n') }))
    .filter((page, index, all) => page.text !== all[index - 1]?.text);
  const digest = pages.map(({ text }) => text).join('\n\n');
  if (digest.length <= limit) return digest;

  const count = Math.min(pages.length, Math.max(1, Math.floor((limit + 2) / 42)));
  let selected = pages;
  if (count < pages.length) {
    const headings = pages.filter(({ lines }) => lines.some(getHeading));
    const chosen = new Set(sampleEvenly(headings, count));
    const others = pages.filter((page) => !headings.includes(page));
    for (const page of sampleEvenly(others, count - chosen.size)) chosen.add(page);
    selected = pages.filter((page) => chosen.has(page));
  }

  // Short pages give their unused share to the rest of the deck.
  let available = limit - (selected.length - 1) * 2;
  let remaining = selected.length;
  for (const length of selected.map(({ text }) => text.length).sort((a, b) => a - b)) {
    if (length > Math.floor(available / remaining)) break;
    available -= length;
    remaining--;
  }
  const perPage = remaining ? Math.floor(available / remaining) : limit;
  return selected.map(({ text }) => {
    if (text.length <= perPage) return text;
    const cutoff = text.slice(0, perPage);
    const boundary = Math.max(cutoff.lastIndexOf('\n'), cutoff.lastIndexOf('。'), cutoff.lastIndexOf('；'));
    return boundary >= perPage / 2 ? cutoff.slice(0, boundary + 1).trimEnd() : cutoff.trimEnd();
  }).join('\n\n');
}

interface ChapterDraft {
  title?: string;
  text: string;
  priority: number;
  bodyLength: number;
}

function readChapters(pages: string[][]): ChapterDraft[] {
  const chapters: ChapterDraft[] = [];
  const activeHeadings = new Map<number, string>();
  let title: string | undefined;
  let priority = 0;
  let paragraphs: string[] = [];

  function finishChapter() {
    const text = paragraphs.join('\n\n');
    if (title || text) chapters.push({ title, priority, text, bodyLength: text.replace(/[^\p{L}\p{N}]/gu, '').length });
    paragraphs = [];
  }

  for (const page of pages) {
    let lines: string[] = [];
    let atPageStart = true;
    for (const line of page) {
      if (isBareChapter(line)) continue;
      const explicit = getHeading(line);
      const heading = explicit ?? (atPageStart ? getTechnicalHeading(line) : undefined);
      if (heading) {
        const rank = !explicit ? 1 : NUMBERED_SECTION.test(heading) || CHAPTER_HEADING.test(heading) ? 3 : 2;
        if (activeHeadings.get(rank) === heading) continue;
        activeHeadings.set(rank, heading);
        for (const level of activeHeadings.keys()) {
          if (level < rank) activeHeadings.delete(level);
        }
        if (lines.length) paragraphs.push(lines.join('\n'));
        finishChapter();
        title = heading;
        priority = rank;
        lines = [];
      } else {
        lines.push(line);
        atPageStart = false;
      }
    }
    if (lines.length) paragraphs.push(lines.join('\n'));
  }
  finishChapter();
  return chapters;
}

function mergeChapters(left: ChapterDraft, right: ChapterDraft, keepRightTitle = false): ChapterDraft {
  const main = keepRightTitle ? right : left;
  const leftText = [keepRightTitle ? left.title : undefined, left.text].filter(Boolean).join('\n');
  const rightText = [keepRightTitle ? undefined : right.title, right.text].filter(Boolean).join('\n');
  return { ...main, text: [leftText, rightText].filter(Boolean).join('\n\n'), bodyLength: left.bodyLength + right.bodyLength };
}

function arrangeChapters(pages: string[][]): ChapterDraft[] {
  const chapters = readChapters(pages);
  for (let index = 0; chapters.length > 1 && index < chapters.length;) {
    const chapter = chapters[index];
    if (chapter.bodyLength >= 40) {
      index++;
      continue;
    }
    const before = chapters[index - 1];
    const after = chapters[index + 1];
    if (after && (!before || chapter.priority > before.priority || chapter.priority > after.priority)) {
      chapters.splice(index, 2, mergeChapters(chapter, after, chapter.priority <= after.priority));
    } else {
      chapters.splice(index - 1, 2, mergeChapters(before, chapter));
      index--;
    }
  }

  while (chapters.length > 6) {
    // Preserve major section boundaries before merging adjacent slide topics.
    const boundary = (index: number) => chapters[index].priority === 3 ? 1 : 0;
    const combinedLength = (index: number) => chapters[index - 1].bodyLength + chapters[index].bodyLength;
    let mergeAt = 1;
    for (let index = 2; index < chapters.length; index++) {
      if (boundary(index) < boundary(mergeAt)
        || (boundary(index) === boundary(mergeAt) && combinedLength(index) < combinedLength(mergeAt))) mergeAt = index;
    }
    chapters.splice(mergeAt - 1, 2, mergeChapters(chapters[mergeAt - 1], chapters[mergeAt]));
  }
  return chapters.filter((chapter) => chapter.bodyLength >= 40);
}

function shorten(text: string, limit: number): string {
  const clean = text.replace(/[ \t]+/gu, ' ').replace(/\n+/gu, ' ').trim();
  if (clean.length <= limit) return clean;
  let cutPos = limit - 1;
  let inMath = false;
  let mathStart = -1;
  for (let i = 0; i < clean.length && i < cutPos; i++) {
    if (clean[i] === '\\' && clean[i + 1] === '$') {
      i++;
      continue;
    }
    if (clean[i] === '$') {
      if (!inMath) {
        inMath = true;
        mathStart = i;
      } else {
        inMath = false;
        mathStart = -1;
      }
    }
  }
  if (inMath && mathStart >= 0) {
    const closeIdx = clean.indexOf('$', cutPos);
    if (closeIdx >= 0 && closeIdx + 1 <= limit + 20) {
      cutPos = closeIdx + 1;
    } else if (mathStart > Math.floor(limit * 0.35)) {
      cutPos = mathStart;
    }
  }
  const slice = clean.slice(0, cutPos);
  const boundary = Math.max(slice.lastIndexOf('。'), slice.lastIndexOf('；'), slice.lastIndexOf('，'));
  if (boundary >= cutPos * 0.55) {
    const candidate = slice.slice(0, boundary + 1).trimEnd();
    if (((candidate.match(/(?<!\\)\$/gu) ?? []).length % 2) === 0) return candidate;
  }
  return `${slice.trimEnd()}…`;
}

function splitStatements(text: string): string[] {
  return text
    .split(/(?<=[。！？；!?;])|\n+/u)
    .map((s) => s.replace(/^[-*•·\s]+/u, '').trim())
    .filter((s) => s.length >= 6 && /\p{L}/u.test(s) && !/^\[(?:已省略|参考程序)/u.test(s));
}

function getExcerpt(text: string): string {
  const statements = splitStatements(text);
  const scored = statements
    .filter((s) => s.length >= 12)
    .map((s) => {
      let score = 0;
      if (/定义|是指|称为|用于|功能|原理|特点|衡量|采用|表示|包括|实质/u.test(s)) score += 4;
      if (FACT_DETAIL.test(s)) score += 3;
      if (s.length >= 22 && s.length <= 130) score += 2;
      if (/^【例|仿真|鼠标滚轮|虚拟电压表|参考程序/u.test(s)) score -= 4;
      return { s, score };
    })
    .sort((a, b) => b.score - a.score);
  return shorten(scored[0]?.s ?? statements[0] ?? text, 150);
}

function inferTopic(text: string): string {
  const first = text.split(/\n|[。！？；]/u).find((line) => line.trim().length >= 2)?.trim() ?? '';
  const clean = first.replace(/^[-*•·>\s#]+|[\s:：]+$/gu, '').replace(LIST_ITEM, '');
  const colonTerm = clean.match(/^([^，,。！？；：:]{2,16}?)\s*[:：]/u)?.[1]?.trim();
  if (colonTerm) return shorten(colonTerm, 18);
  const definedTerm = clean.match(/^(.{2,16}?)(?:是指|称为|定义为|又称为|表示|是(?=一[种个类项]|用来))/u)?.[1]?.trim();
  if (definedTerm && !/[，,。]/.test(definedTerm)) return shorten(definedTerm, 18);
  // Extract named academic concepts / laws / theorems / formulas (e.g., 链式法则, 求导法则, 导数定义, 洛必达法则)
  const namedConcept = clean.match(
    /([\p{Script=Han}A-Za-z0-9]{1,8}(?:求导法则|链式法则|乘积法则|中值定理|泰勒公式|环路定理|高斯定理|法则|定理|公式|定义|性质|条件|原理|方法|规则|方程|变换|分布|积分|导数|极限|向量|矩阵))/u,
  )?.[1];
  if (namedConcept && namedConcept.length >= 2 && namedConcept.length <= 14) {
    return namedConcept;
  }
  return shorten(clean.split(/[，、,]/u)[0], 18);
}

/**
 * Smart segmentation for concise pasted study notes (e.g., 50-1200 chars without slide markers)
 * so short multi-line or multi-sentence notes cleanly extract distinct concepts like
 * 「导数定义」「求导法则」「链式法则」 instead of collapsing into a single blob.
 */
function splitConciseNotesIntoChapters(rawText: string, fallbackTitle: string): ChapterDraft[] {
  const normalizedLines = rawText
    .split(/\r\n?|\n/u)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !isMetadataLine(line));

  if (normalizedLines.length === 0) return [];

  // 1. Group lines by explicit bullet / numbered / "Term: ..." / markdown heading boundaries
  const segments: Array<{ title?: string; lines: string[] }> = [];
  for (const rawLine of normalizedLines) {
    const cleanLine = rawLine.replace(/^(?:[•·●▪◦‣]+\s*|[-*–—]+\s+)/u, '').trim();
    if (!cleanLine) continue;
    const explicitHeading = getHeading(cleanLine);
    const colonMatch = cleanLine.match(/^(?:[（(]?\d+[)）、．.]\s*)?([^，,。！？；：:]{2,16}?)\s*[:：]\s*(.*)$/u);
    const isNumberedOrBullet = LIST_ITEM.test(cleanLine) || /^[-*•·●▪]\s+/.test(rawLine);

    if (explicitHeading) {
      segments.push({ title: explicitHeading, lines: [] });
    } else if (colonMatch) {
      const term = colonMatch[1].replace(/^#{1,6}\s+/u, '').trim();
      segments.push({ title: shorten(term, 18), lines: [cleanLine] });
    } else if (isNumberedOrBullet) {
      const stripped = cleanLine.replace(LIST_ITEM, '').trim();
      segments.push({ title: inferTopic(stripped), lines: [stripped] });
    } else if (segments.length > 0 && segments[segments.length - 1].lines.length === 0) {
      segments[segments.length - 1].lines.push(cleanLine);
    } else {
      segments.push({ title: inferTopic(cleanLine), lines: [cleanLine] });
    }
  }

  // Filter out empty heading-only stubs by folding them into next segment
  const resolved: ChapterDraft[] = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const body = seg.lines.join('\n').trim();
    if (!body && seg.title && segments[i + 1]) {
      segments[i + 1].title = seg.title;
      continue;
    }
    const text = body || seg.title || '';
    if (text.replace(/[^\p{L}\p{N}]/gu, '').length < 6) continue;
    resolved.push({
      title: seg.title || inferTopic(text),
      text,
      priority: 2,
      bodyLength: text.replace(/[^\p{L}\p{N}]/gu, '').length,
    });
  }

  // 2. If pasted text was a single continuous paragraph with multiple distinct sentences (。/；), split by sentence topics!
  if (resolved.length <= 1) {
    const fullText = normalizedLines.join('\n');
    const sentences = fullText
      .split(/(?<=[。！？；!?;])|\n+/u)
      .map((s) => s.trim())
      .filter((s) => s.replace(/[^\p{L}\p{N}]/gu, '').length >= 8);

    if (sentences.length >= 2) {
      const groupedByTopic: ChapterDraft[] = [];
      for (const sentence of sentences) {
        const topic = inferTopic(sentence);
        const normTopic = topic.replace(/\s+/gu, '').toLowerCase();
        const prev = groupedByTopic[groupedByTopic.length - 1];
        if (prev && prev.title && prev.title.replace(/\s+/gu, '').toLowerCase() === normTopic) {
          prev.text = `${prev.text}\n${sentence}`;
          prev.bodyLength += sentence.replace(/[^\p{L}\p{N}]/gu, '').length;
        } else {
          groupedByTopic.push({
            title: topic,
            text: sentence,
            priority: 2,
            bodyLength: sentence.replace(/[^\p{L}\p{N}]/gu, '').length,
          });
        }
      }
      if (groupedByTopic.length >= 2) {
        return groupedByTopic.slice(0, 6);
      }
    }
  }

  if (resolved.length >= 2) {
    // Merge down to max 6 chapters if user pasted many short bullet lines
    while (resolved.length > 6) {
      let minIdx = 1;
      for (let i = 2; i < resolved.length; i++) {
        if (resolved[i - 1].bodyLength + resolved[i].bodyLength < resolved[minIdx - 1].bodyLength + resolved[minIdx].bodyLength) {
          minIdx = i;
        }
      }
      resolved.splice(minIdx - 1, 2, mergeChapters(resolved[minIdx - 1], resolved[minIdx]));
    }
    return resolved;
  }

  const singleText = normalizedLines.join('\n').trim();
  return singleText
    ? [{ title: fallbackTitle || inferTopic(singleText), text: singleText, priority: 1, bodyLength: singleText.length }]
    : [];
}

interface SubTopic {
  title: string;
  takeaway: string;
  detail: string;
}

function extractSubTopics(text: string, mainTitle: string): SubTopic[] {
  const paragraphs = text
    .split(/\n\s*\n/u)
    .map((p) => p.split('\n').map((l) => l.trim()).filter((l) => l && !/^\[(?:已省略|参考程序)/u.test(l)))
    .filter((lines) => lines.length > 0);

  const items: SubTopic[] = [];
  const seen = new Set<string>([mainTitle.replace(/\s+/gu, '').toLowerCase()]);

  const pushSub = (rawTitle: string, rawDetail: string) => {
    const cleanTitle = shorten(
      rawTitle.replace(LIST_ITEM, '').replace(/^[-*•·\s]+|[:：\s]+$/gu, ''),
      22,
    );
    const key = cleanTitle.replace(/\s+/gu, '').toLowerCase();
    const detail = shorten(rawDetail, 210);
    if (
      cleanTitle.length < 2
      || detail.length < 14
      || seen.has(key)
      || /^(?:定义|说明|注意|特点|功能|例如|比如|举例|示例|参考程序|原理框图|引脚图|内部结构图|时序图|原理电路|应用举例|硬件设计考虑的问题)$/u.test(cleanTitle)
    ) {
      return;
    }
    seen.add(key);
    const firstSentence = splitStatements(detail)[0] ?? detail;
    items.push({
      title: cleanTitle,
      takeaway: shorten(firstSentence, 78),
      detail,
    });
  };

  for (const lines of paragraphs) {
    // 1. Multi-line block where first line is a short heading / numbered item and remaining lines explain it
    const [head, ...rest] = lines;
    const body = rest.join(' ').trim();
    if (
      head
      && body.length >= 16
      && head.length <= 28
      && !/[。！？；]$/u.test(head)
      && (LIST_ITEM.test(head) || getHeading(head) || getTechnicalHeading(head) || /[:：]$/.test(head) || /^[A-Za-z0-9\p{Script=Han}\-/（）() ]{2,22}$/u.test(head))
    ) {
      pushSub(head, body);
    }

    // 2. Inline "Term：Explanation" lines (pins, modes, metrics, signal descriptions)
    for (const line of lines) {
      const colonMatch = line.match(/^([^，,。！？；]{2,22}?)\s*[:：]\s*(.{14,})$/u);
      if (colonMatch) {
        pushSub(colonMatch[1], colonMatch[2]);
        continue;
      }
      const defMatch = line.match(/^([^，,。！？；]{2,18}?)(?:是指|定义为|又称为|分为|用于)(.{12,})$/u);
      if (defMatch) {
        pushSub(defMatch[1], line);
      }
    }
  }

  // Fallback: pick distinct informative statements if structured pairs were sparse
  if (items.length < 2) {
    const statements = splitStatements(text).filter((s) => s.length >= 18);
    for (const stmt of statements) {
      if (items.length >= 3) break;
      const candidateTitle = inferTopic(stmt);
      pushSub(candidateTitle, stmt);
    }
  }

  return items.slice(0, 4);
}

function extractExamTrap(text: string, conceptTitle: string, subTopics: SubTopic[]): string {
  const statements = splitStatements(text);
  const trapCandidates = statements
    .filter((s) => s.length >= 14 && s.length <= 160 && !/^【例|鼠标滚轮|虚拟示波器/u.test(s))
    .map((s) => {
      let score = 0;
      if (/误差|注意|必须|不能|否则|区别|抗干扰|溢出|有效|跳变|上升沿|下降沿|高电平|低电平|单端|差分|单缓冲|双缓冲|直通|基准电压|LSB|MSB/u.test(s)) {
        score += 5;
      }
      if (FACT_DETAIL.test(s)) score += 3;
      if (/小于|大于|不超过|取决于|范围|条件/u.test(s)) score += 2;
      return { s, score };
    })
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score);

  if (trapCandidates.length >= 2 && trapCandidates[0].s !== trapCandidates[1].s) {
    return shorten(`重点易混：${trapCandidates[0].s}；同时注意：${trapCandidates[1].s}`, 180);
  }
  if (trapCandidates.length === 1) {
    return shorten(`易错要点：${trapCandidates[0].s}`, 170);
  }
  if (subTopics.length >= 2) {
    return `注意区分「${subTopics[0].title}」与「${subTopics[1].title}」的适用条件、关键参数与接口差异。`;
  }
  return `复习「${conceptTitle}」时重点核对核心参数、工作条件与输入输出对应关系。`;
}

function extractIntuition(text: string, summary: string, subTopics: SubTopic[]): string {
  const statements = splitStatements(text);
  const normSummary = summary.replace(/\s+/gu, '');
  const mechanism = statements.find(
    (s) =>
      s.length >= 18
      && s.length <= 150
      && /实质|相反|原理|流程|采样→量化→编码|例如|比如|通过.*实现|转换|作用|用于/u.test(s)
      && !normSummary.includes(s.replace(/\s+/gu, '').slice(0, 16)),
  );
  if (mechanism) return shorten(mechanism, 150);
  if (subTopics.length >= 2) {
    const names = subTopics.slice(0, 3).map((s) => `「${s.title}」`).join('、');
    return `本模块核心串联 ${names} 等要点，先抓住输入→核心转换/处理→输出的主线。`;
  }
  return summary;
}

export function buildOfflineCourseFromText(params: {
  title: string;
  subtitle?: string;
  rawText: string;
  sourceFileName?: string;
  accent?: CourseAccent;
  emoji?: string;
}): Course {
  const now = Date.now();
  const id = `course-${now.toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const trimmedInput = params.rawText.trim();
  const hasPageMarkers = PAGE_MARKER.test(trimmedInput) || /^---\s*第\s*\d+\s*页\s*---$/mu.test(trimmedInput);
  const cleanedPrimary = cleanCoursePages(trimmedInput, false);
  const cleaned = cleanedPrimary.pages.length ? cleanedPrimary : cleanCoursePages(trimmedInput, true);
  let chapters = arrangeChapters(cleaned.pages);

  // For concise pasted study notes (no PPT/PDF page markers) where slide-based chaptering collapsed into 0-1 blob,
  // use line/sentence topic splitting so distinct rules & concepts are extracted cleanly with preserved newlines!
  if (!hasPageMarkers && (chapters.length <= 1 || trimmedInput.length <= 1_200)) {
    const conciseChapters = splitConciseNotesIntoChapters(trimmedInput, params.title.trim());
    if (conciseChapters.length > chapters.length || chapters.length === 0) {
      chapters = conciseChapters;
    }
  }

  if (chapters.length === 0 && cleaned.pages.length > 0) {
    const combined = cleaned.pages.map((p) => p.join('\n')).join('\n\n').trim();
    if (combined) {
      chapters = [{ title: params.title.trim() || '课程核心要点', text: combined, priority: 1, bodyLength: combined.length }];
    }
  }

  const sections: CourseSection[] = [];
  const concepts: ConceptNode[] = [];
  const conceptSubTopics = new Map<string, SubTopic[]>();

  for (const [index, chapter] of chapters.entries()) {
    const order = index + 1;
    const sectionId = `${id}-section-${order}`;
    const conceptId = concepts.length < 6 ? `${id}-concept-${order}` : undefined;
    const excerpt = getExcerpt(chapter.text);
    const topic = inferTopic(chapter.text);
    const rawTitle = (chapter.title ?? topic ?? `第 ${order} 节`).replace(/\s{2,}/gu, ' ').trim();
    const title = shorten(rawTitle || `第 ${order} 节`, 32);

    const rawBlocks = chapter.text.includes('\n\n')
      ? chapter.text.split(/\n\s*\n/u)
      : [chapter.text];
    const blocks = rawBlocks
      .map((b) => b.trim())
      .filter((b) => b.length >= 6)
      .slice(0, 18)
      .map((content, blockIndex) => ({
        id: `${sectionId}-block-${blockIndex + 1}`,
        type: 'text' as const,
        content,
        relatedConceptId: conceptId,
      }));

    sections.push({
      id: sectionId,
      order,
      title,
      tag: `第 ${order} 讲 · 课件拆解`,
      summary: excerpt,
      blocks: blocks.length ? blocks : [{ id: `${sectionId}-block-1`, type: 'text', content: chapter.text, relatedConceptId: conceptId }],
      userNotes: [],
    });
    if (!conceptId) continue;

    const subTopics = extractSubTopics(chapter.text, title);
    conceptSubTopics.set(conceptId, subTopics);
    const intuition = extractIntuition(chapter.text, excerpt, subTopics);
    const examTrap = extractExamTrap(chapter.text, title, subTopics);
    const formula = chapter.text.match(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/u)?.[0]?.replace(/^\$\$?|\$\$?$/gu, '').trim();

    const prerequisites = subTopics.slice(0, 2).map((sub, pIdx) => ({
      id: `${conceptId}-prereq-${pIdx + 1}`,
      title: sub.title,
      level: 1,
      analogy: sub.takeaway,
      explanation: sub.detail,
      bridgeToParent: `弄清「${sub.title}」的原理与参数后，就能顺畅掌握「${title}」在题型与工程应用中的核心逻辑。`,
      understood: false,
    }));

    if (prerequisites.length === 0) {
      prerequisites.push({
        id: `${conceptId}-prereq-1`,
        title: `${title} 核心机制`,
        level: 1,
        analogy: shorten(excerpt, 78),
        explanation: shorten(chapter.text, 200),
        bridgeToParent: `结合该核心定义理解「${title}」的整体工作流程与参数关系。`,
        understood: false,
      });
    }

    concepts.push({
      id: conceptId,
      sectionId,
      title,
      importance: index < 2 ? '高频核心' : '易错细节',
      summary: excerpt,
      formula: formula || undefined,
      intuition,
      examTrap,
      mastery: 'weak',
      prerequisites,
    });
  }

  const flashcards: Flashcard[] = [];
  for (const concept of concepts) {
    const subs = conceptSubTopics.get(concept.id) ?? [];
    flashcards.push({
      id: `${id}-card-${flashcards.length + 1}`,
      conceptId: concept.id,
      sectionId: concept.sectionId,
      tag: '核心原理',
      front: `「${concept.title}」的核心原理或定义是什么？`,
      back: concept.summary,
      mnemonic: concept.intuition,
      pitfall: concept.examTrap,
      status: 'new',
      repetitions: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      nextReviewAt: now,
      source: 'manual',
    });
    if (subs[0] && flashcards.length < 8) {
      flashcards.push({
        id: `${id}-card-${flashcards.length + 1}`,
        conceptId: concept.id,
        sectionId: concept.sectionId,
        tag: '关键细节',
        front: `在「${concept.title}」中，「${subs[0].title}」具体指什么？`,
        back: subs[0].detail,
        mnemonic: subs[0].takeaway,
        pitfall: concept.examTrap,
        status: 'new',
        repetitions: 0,
        intervalDays: 0,
        easeFactor: 2.5,
        nextReviewAt: now,
        source: 'manual',
      });
    }
  }

  const allSubPool = concepts.flatMap((c) =>
    (conceptSubTopics.get(c.id) ?? []).map((sub) => ({ conceptId: c.id, title: sub.title, text: shorten(sub.detail, 110) })),
  );

  const quizzes: QuizQuestion[] = concepts.slice(0, 5).map((concept, index) => {
    const subs = conceptSubTopics.get(concept.id) ?? [];
    const targetSub = subs[0];
    const targetLabel = targetSub ? `「${concept.title}」中的「${targetSub.title}」` : `「${concept.title}」`;
    const correctAnswer = shorten(targetSub?.detail ?? concept.summary, 115);

    const distractors = [
      ...allSubPool
        .filter((item) => item.conceptId !== concept.id && item.text !== correctAnswer)
        .map((item) => item.text),
      ...concepts
        .filter((other) => other.id !== concept.id)
        .map((other) => shorten(other.summary, 115)),
    ]
      .filter((opt, idx, arr) => opt && opt !== correctAnswer && arr.indexOf(opt) === idx)
      .slice(0, 3);

    while (distractors.length < 2) {
      distractors.push(
        distractors.length === 0
          ? `与题设条件、适用范围或核心公式无关，结论在任意情形下均恒定不变。`
          : `只需死记最终结论即可，中间适用前提与边界条件在解题中可全部忽略。`,
      );
    }

    const options = [...distractors];
    const correctIndex = index % (options.length + 1);
    options.splice(correctIndex, 0, correctAnswer);

    return {
      id: `${id}-quiz-${index + 1}`,
      conceptId: concept.id,
      sectionId: concept.sectionId,
      type: 'single',
      difficulty: index < 2 ? '基础' : '进阶',
      question: `关于${targetLabel}，下列哪一项描述准确？`,
      options,
      correctIndex,
      explanation: targetSub ? `${targetSub.title}：${targetSub.detail}` : concept.summary,
      trapNote: concept.examTrap,
    };
  });

  const inferredSubtitle =
    params.subtitle?.trim()
    || cleaned.dividers[0]
    || (concepts.length ? `涵盖 ${concepts.slice(0, 3).map((c) => c.title).join(' · ')}` : '从导入课件整理核心考点');

  return {
    id,
    title: params.title.trim() || '未命名课程',
    subtitle: shorten(inferredSubtitle, 40),
    code: '本地初版',
    accent: params.accent ?? 'teal',
    emoji: params.emoji ?? '📚',
    examHint: chapters.length
      ? `已从课件提取 ${concepts.length} 个核心模块；接入在线 AI 可一键生成更深入的期末考点、易错对比与仿真题。`
      : '导入带文字的课件后，即可自动拆解章节与核心考点。',
    isPreset: false,
    sourceFileName: params.sourceFileName,
    rawSourceText: params.rawText.slice(0, 80_000),
    aiEnriched: false,
    createdAt: now,
    sections,
    concepts,
    flashcards,
    quizzes,
    presetQA: [],
  };
}
