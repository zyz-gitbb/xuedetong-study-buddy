import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
  blockFormulaClassName?: string;
  inline?: boolean;
}

interface Segment {
  type: 'text' | 'inline-math' | 'block-math';
  value: string;
}

function tokenizeMath(input: string): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  const len = input.length;
  let buffer = '';

  const flushText = () => {
    if (buffer) {
      segments.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  while (i < len) {
    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({ type: 'block-math', value: input.slice(i + 2, end).trim() });
        i = end + 2;
        continue;
      }
    } else if (input[i] === '$' && input[i - 1] !== '\\') {
      let end = i + 1;
      while (end < len) {
        if (input[end] === '$' && input[end - 1] !== '\\') {
          break;
        }
        if (input[end] === '\n') {
          end = -1;
          break;
        }
        end++;
      }
      if (end > i + 1 && end < len) {
        flushText();
        segments.push({ type: 'inline-math', value: input.slice(i + 1, end).trim() });
        i = end + 1;
        continue;
      }
    }
    buffer += input[i];
    i++;
  }

  flushText();
  return segments;
}

function renderLatex(formula: string, displayMode: boolean): string {
  try {
    return katex.renderToString(formula, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return formula;
  }
}

function renderInlineMathAndCode(text: string, keyPrefix: string): React.ReactNode[] {
  const segs = tokenizeMath(text);
  return segs.flatMap((seg, sIdx) => {
    if (seg.type === 'inline-math') {
      const html = renderLatex(seg.value, false);
      return (
        <span
          key={`${keyPrefix}-im-${sIdx}`}
          className="mx-0.5 inline-block align-baseline text-slate-900"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
    const parts = seg.value.split(/(`[^`]+`)/g);
    return parts.map((part, pIdx) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code
            key={`${keyPrefix}-c-${sIdx}-${pIdx}`}
            className="rounded-md bg-sky-100/80 px-1.5 py-0.5 font-mono text-[0.9em] text-sky-900"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={`${keyPrefix}-t-${sIdx}-${pIdx}`}>{part}</React.Fragment>;
    });
  });
}

function renderRichLine(line: string, keyPrefix: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*\n]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-slate-900">
          {renderInlineMathAndCode(part.slice(2, -2), `${keyPrefix}-bi-${idx}`)}
        </strong>
      );
    }
    return (
      <React.Fragment key={`${keyPrefix}-r-${idx}`}>
        {renderInlineMathAndCode(part, `${keyPrefix}-ri-${idx}`)}
      </React.Fragment>
    );
  });
}

function splitBlockMath(input: string): { type: 'block-math' | 'prose'; value: string }[] {
  const out: { type: 'block-math' | 'prose'; value: string }[] = [];
  let i = 0;
  let buf = '';
  const flush = () => {
    if (buf) {
      out.push({ type: 'prose', value: buf });
      buf = '';
    }
  };
  while (i < input.length) {
    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        flush();
        out.push({ type: 'block-math', value: input.slice(i + 2, end).trim() });
        i = end + 2;
        continue;
      }
    }
    buf += input[i];
    i++;
  }
  flush();
  return out;
}

export const MathText: React.FC<MathTextProps> = React.memo(({
  text,
  className = '',
  blockFormulaClassName = '',
  inline = false,
}) => {
  const isInline = inline || /\binline\b/.test(className);

  const rendered = useMemo(() => {
    if (!text) return null;
    const chunks = splitBlockMath(text);
    return chunks.map((chunk, idx) => {
      if (chunk.type === 'block-math') {
        const html = renderLatex(chunk.value, true);
        return (
          <div
            key={`bm-${idx}`}
            className={`my-2.5 overflow-x-auto rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50/80 via-white to-teal-50/60 px-4 py-2.5 text-center shadow-xs ${blockFormulaClassName}`}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      }

      const lines = chunk.value.split('\n');
      return (
        <React.Fragment key={`tx-${idx}`}>
          {lines.map((line, lIdx) => {
            const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
            if (headingMatch) {
              return (
                <span
                  key={`ln-${idx}-${lIdx}`}
                  className="mt-2.5 mb-1 block font-extrabold text-slate-900 first:mt-0"
                >
                  {renderRichLine(headingMatch[1].trim(), `${idx}-${lIdx}`)}
                </span>
              );
            }
            const prevWasHeading = lIdx > 0 && /^#{1,4}\s+/.test(lines[lIdx - 1]);
            return (
              <React.Fragment key={`ln-${idx}-${lIdx}`}>
                {lIdx > 0 && !prevWasHeading && <br />}
                {renderRichLine(line, `${idx}-${lIdx}`)}
              </React.Fragment>
            );
          })}
        </React.Fragment>
      );
    });
  }, [text, blockFormulaClassName]);

  if (isInline) {
    return <span className={`leading-relaxed ${className}`}>{rendered}</span>;
  }
  return <div className={`leading-relaxed ${className}`}>{rendered}</div>;
});

function sanitizeFormulaForKatex(formula: string): string {
  let cleaned = formula.trim().replace(/^\$\$?/, '').replace(/\$\$?$/, '').trim();
  // Replace range tilde between alphanumerics (e.g., D7H~D0H, 0~5V) with \sim instead of LaTeX space
  cleaned = cleaned.replace(/([A-Za-z0-9])~([A-Za-z0-9])/gu, '$1\\sim $2');
  // Wrap bare CJK runs (not already inside \text{...}) in \text{...} so KaTeX renders upright Chinese
  cleaned = cleaned.replace(/(\\text\{[^}]*\})|([\p{Script=Han}，。、；：（）()]+)/gu, (match, existingText, hanRun) => {
    if (existingText) return existingText;
    return `\\text{${hanRun}}`;
  });
  return cleaned;
}

export const FormulaBadge: React.FC<{ formula: string; display?: boolean; className?: string }> = React.memo(({
  formula,
  display = false,
  className = '',
}) => {
  const html = useMemo(() => {
    return renderLatex(sanitizeFormulaForKatex(formula), display);
  }, [formula, display]);
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
});
