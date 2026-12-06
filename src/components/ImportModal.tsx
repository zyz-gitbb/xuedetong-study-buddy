import React, { useRef, useState } from 'react';
import {
  X,
  Upload,
  FileText,
  Sparkles,
  Loader2,
  ClipboardPaste,
  AlertCircle,
} from 'lucide-react';
import { CourseAccent } from '../types';

interface ImportModalProps {
  open: boolean;
  isOnlineAIReady: boolean;
  onClose: () => void;
  onImportFile: (params: {
    file?: File;
    rawText?: string;
    title: string;
    accent: CourseAccent;
    emoji: string;
    onProgress?: (stage: string) => void;
  }) => Promise<void>;
}

const EMOJI_CHOICES = ['📘', '🧪', '💻', '📐', '⚡', '🧬', '⚙️', '📊'];
const ACCENT_CHOICES: { id: CourseAccent; label: string; dot: string }[] = [
  { id: 'sky', label: '北化晴空蓝', dot: 'bg-sky-500' },
  { id: 'teal', label: '清爽薄荷青', dot: 'bg-teal-500' },
  { id: 'amber', label: '活力暖阳橙', dot: 'bg-amber-500' },
  { id: 'indigo', label: '静谧学霸紫', dot: 'bg-indigo-500' },
  { id: 'rose', label: '热情珊瑚粉', dot: 'bg-rose-500' },
];

export const ImportModal: React.FC<ImportModalProps> = ({
  open,
  isOnlineAIReady,
  onClose,
  onImportFile,
}) => {
  const [tab, setTab] = useState<'file' | 'paste'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState('');
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('📘');
  const [accent, setAccent] = useState<CourseAccent>('indigo');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stageText, setStageText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleFilePick = (file: File | undefined) => {
    if (!file) return;
    setSelectedFile(file);
    setError(null);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.(pdf|ppt|pptx|docx|md|txt|csv)$/i, ''));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (tab === 'file' && !selectedFile) {
      setError('请先选择一个 PDF / PPT / PPTX / DOCX / Markdown / TXT 课件文件');
      return;
    }
    if (tab === 'paste' && rawText.trim().length < 30) {
      setError('请至少粘贴 30 字以上的课件或笔记内容，方便系统切分章节与考点');
      return;
    }

    const finalTitle =
      title.trim() ||
      (selectedFile ? selectedFile.name.replace(/\.[^.]+$/, '') : '我的期末复习笔记');

    setLoading(true);
    setStageText('正在本地提取课件文本并过滤封面与代码噪音…');
    try {
      await onImportFile({
        file: tab === 'file' ? selectedFile || undefined : undefined,
        rawText: tab === 'paste' ? rawText : undefined,
        title: finalTitle,
        accent,
        emoji,
        onProgress: (msg) => setStageText(msg),
      });
      // Reset
      setSelectedFile(null);
      setRawText('');
      setTitle('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '导入解析失败，请检查文件格式后重试');
    } finally {
      setLoading(false);
      setStageText('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="animate-fade-up w-full max-w-xl overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-sky-50 via-white to-teal-50 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-400 text-white shadow-sm">
              <Upload className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">导入你的课件或复习笔记</h3>
              <p className="text-xs text-slate-500">
                100% 浏览器本地解析，自动生成结构化章节、前置概念、闪卡与小测
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Source Mode Switch */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setTab('file');
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                tab === 'file' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>上传文件（PDF / PPT / PPTX / DOCX）</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('paste');
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                tab === 'paste' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              <span>直接粘贴课堂笔记 / 重点</span>
            </button>
          </div>

          {tab === 'file' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFilePick(e.dataTransfer.files[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-3xl border-2 border-dashed p-7 text-center transition ${
                isDragging
                  ? 'border-sky-500 bg-sky-50/90'
                  : selectedFile
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-sky-200 bg-sky-50/35 hover:border-sky-400 hover:bg-sky-50/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.ppt,.pptx,.docx,.md,.txt"
                className="hidden"
                onChange={(e) => handleFilePick(e.target.files?.[0])}
              />
              <Upload className="mx-auto h-8 w-8 text-sky-500" />
              {selectedFile ? (
                <div className="mt-2.5">
                  <p className="text-sm font-extrabold text-emerald-800">{selectedFile.name}</p>
                  <p className="mt-0.5 text-xs text-emerald-600">
                    {(selectedFile.size / 1024).toFixed(1)} KB · 点击可更换文件
                  </p>
                </div>
              ) : (
                <div className="mt-2.5">
                  <p className="text-sm font-bold text-slate-800">拖拽课件到这里，或点击选择文件</p>
                  <p className="mt-1 text-xs text-slate-500">
                    支持 PDF、PowerPoint (.ppt / .pptx)、Word (.docx)、Markdown (.md)、TXT
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div>
              <textarea
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="把复习提纲、老师画的重点、课本核心段落直接粘贴到这里（支持 Markdown 标题和 $LaTeX$ 公式）…"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs leading-relaxed text-slate-800 outline-none focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
              />
            </div>
          )}

          {/* Course Title + Emoji + Color */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">课程名称</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：物理化学 · 化学平衡专题"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-400 focus:bg-white"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">课程图标</label>
                <div className="flex flex-wrap gap-1.5">
                  {EMOJI_CHOICES.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setEmoji(em)}
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border text-base transition ${
                        emoji === em
                          ? 'border-sky-400 bg-sky-50 ring-2 ring-sky-200'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">主题色</label>
                <div className="flex flex-wrap gap-1.5">
                  {ACCENT_CHOICES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setAccent(c.id)}
                      title={c.label}
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                        accent === c.id
                          ? 'border-slate-800 ring-2 ring-slate-200'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <span className={`h-4 w-4 rounded-full ${c.dot}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {loading && stageText && (
            <div className="animate-fade-up flex items-center gap-2.5 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-bold text-sky-800">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-sky-600" />
              <span>{stageText}</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-[11px] font-medium text-slate-500">
              {isOnlineAIReady
                ? '✨ 已接入在线 AI：将深度抽取前置树、闪卡与题库'
                : '⚡ 离线模式：本地智能切分章节并生成初始学习包'}
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-teal-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-sky-500/25 transition hover:from-sky-600 hover:to-teal-600 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>正在解析构建…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>生成专属学习工作台</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
