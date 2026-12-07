import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Upload,
  FileText,
  Sparkles,
  Loader2,
  ClipboardPaste,
  AlertCircle,
  FolderKanban,
} from 'lucide-react';
import { CourseAccent } from '../types';
import { CourseIcon, ColorSwatchPicker } from './CourseIcon';
import { ICON_COLOR_SWATCHES, inferAccentFromHex, normalizeHexColor } from './theme';
import { guessMatchingGroup } from '../services/courseGroups';

interface ImportModalProps {
  open: boolean;
  isOnlineAIReady: boolean;
  existingGroups: string[];
  groupColors: Record<string, string>;
  initialGroup?: string;
  initialColor?: string;
  onClose: () => void;
  onImportFile: (params: {
    file?: File;
    rawText?: string;
    title: string;
    accent: CourseAccent;
    iconColor: string;
    group?: string;
    onProgress?: (stage: string) => void;
  }) => Promise<void>;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  open,
  isOnlineAIReady,
  existingGroups,
  groupColors,
  initialGroup,
  initialColor,
  onClose,
  onImportFile,
}) => {
  const [tab, setTab] = useState<'file' | 'paste'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState('');
  const [title, setTitle] = useState('');
  const [group, setGroup] = useState('');
  const [groupManuallyEdited, setGroupManuallyEdited] = useState(false);
  const [iconColor, setIconColor] = useState<string>(ICON_COLOR_SWATCHES[2].hex);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stageText, setStageText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initialGroup) {
      setGroup(initialGroup);
      setGroupManuallyEdited(true);
    } else {
      setGroup('');
      setGroupManuallyEdited(false);
    }
    const presetColor =
      normalizeHexColor(initialColor) ??
      (initialGroup ? normalizeHexColor(groupColors[initialGroup]) : undefined) ??
      ICON_COLOR_SWATCHES[2].hex;
    setIconColor(presetColor);
    setError(null);
  }, [open, initialGroup, initialColor, groupColors]);

  if (!open) return null;

  const handleFilePick = (file: File | undefined) => {
    if (!file) return;
    setSelectedFile(file);
    setError(null);
    const cleanedName = file.name.replace(/\.(pdf|ppt|pptx|docx|md|txt|csv)$/i, '');
    if (!title.trim()) {
      setTitle(cleanedName);
    }
    if (!groupManuallyEdited) {
      const matchedGroup = guessMatchingGroup(cleanedName, existingGroups);
      if (matchedGroup) {
        setGroup(matchedGroup);
        if (groupColors[matchedGroup]) {
          setIconColor(groupColors[matchedGroup]);
        }
      }
    }
  };

  const handleSelectGroupChip = (targetGroup: string) => {
    setGroup(targetGroup);
    setGroupManuallyEdited(true);
    if (targetGroup && groupColors[targetGroup]) {
      setIconColor(groupColors[targetGroup]);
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
    const safeColor = normalizeHexColor(iconColor) ?? ICON_COLOR_SWATCHES[2].hex;
    const trimmedGroup = group.trim() || undefined;

    setLoading(true);
    setStageText('正在本地提取课件文本并过滤封面与冗余代码…');
    try {
      await onImportFile({
        file: tab === 'file' ? selectedFile || undefined : undefined,
        rawText: tab === 'paste' ? rawText : undefined,
        title: finalTitle,
        accent: inferAccentFromHex(safeColor),
        iconColor: safeColor,
        group: trimmedGroup,
        onProgress: (msg) => setStageText(msg),
      });
      setSelectedFile(null);
      setRawText('');
      setTitle('');
      setGroup('');
      setGroupManuallyEdited(false);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '导入解析失败，请检查文件格式后重试');
    } finally {
      setLoading(false);
      setStageText('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={() => {
        if (!loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="导入课件或复习笔记"
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-sky-50 via-white to-teal-50 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-400 text-white shadow-sm">
              <Upload className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-extrabold text-slate-900">导入你的课件或复习笔记</h3>
              <p className="text-xs text-slate-500">
                100% 浏览器本地解析，自动生成结构化章节、前置概念、闪卡与小测
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭导入弹窗"
            className="shrink-0 rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {/* Source Mode Switch */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setTab('file');
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition-colors ${
                tab === 'file' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">上传课件文件</span>
              <span className="hidden sm:inline">上传文件（PDF / PPT / DOCX）</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('paste');
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition-colors ${
                tab === 'paste' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              <ClipboardPaste className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">粘贴笔记 / 重点</span>
              <span className="hidden sm:inline">直接粘贴课堂笔记 / 重点</span>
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
              className={`cursor-pointer rounded-3xl border-2 border-dashed p-6 text-center transition-colors ${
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
              <Upload className="mx-auto h-7 w-7 text-sky-500" />
              {selectedFile ? (
                <div className="mt-2">
                  <p className="text-sm font-extrabold text-emerald-800">{selectedFile.name}</p>
                  <p className="mt-0.5 text-xs text-emerald-600 tabular-nums">
                    {(selectedFile.size / 1024).toFixed(1)} KB · 点击可更换文件
                  </p>
                </div>
              ) : (
                <div className="mt-2">
                  <p className="text-sm font-bold text-slate-800">拖拽课件到这里，或点击选择文件</p>
                  <p className="mt-1 text-xs text-slate-500">
                    支持 PDF、PowerPoint (.ppt / .pptx)、Word (.docx)、Markdown (.md)、TXT
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-1.5">
              <textarea
                rows={5}
                value={rawText}
                onChange={(e) => {
                  const next = e.target.value;
                  setRawText(next);
                  if (error && next.trim().length >= 30) {
                    setError(null);
                  }
                }}
                placeholder="把复习提纲、老师画的重点、课本核心段落直接粘贴到这里（每行或每条知识点会自动拆成独立考点，支持 Markdown 和 $LaTeX$ 公式）…"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs leading-relaxed text-slate-800 outline-none focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
              />
              <div className="flex items-center justify-between px-1 text-[11px] font-semibold tabular-nums">
                <span className="text-slate-400">按行或分句粘贴，系统自动切分多个考点</span>
                {rawText.trim().length === 0 ? (
                  <span className="text-slate-400">至少 30 字</span>
                ) : rawText.trim().length < 30 ? (
                  <span className="text-amber-600">
                    已输入 {rawText.trim().length} 字（还差 {30 - rawText.trim().length} 字）
                  </span>
                ) : (
                  <span className="text-emerald-600">✓ 已输入 {rawText.trim().length} 字，可直接生成</span>
                )}
              </div>
            </div>
          )}

          {/* Course Title + Optional Collection Group + Icon Color */}
          <div className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  课件 / 章节名称
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：单片机4-2中断系统"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-400 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-bold text-slate-700">
                  <FolderKanban className="h-3.5 w-3.5 text-sky-500" />
                  <span>收纳到课程分组（可选）</span>
                </label>
                <input
                  type="text"
                  value={group}
                  onChange={(e) => {
                    setGroup(e.target.value);
                    setGroupManuallyEdited(true);
                  }}
                  placeholder="留空则独立显示，如填：单片机"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-sky-400 focus:bg-white"
                />
              </div>
            </div>

            {existingGroups.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400">快速归类：</span>
                <button
                  type="button"
                  onClick={() => handleSelectGroupChip('')}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                    !group.trim()
                      ? 'border-sky-400 bg-sky-50 text-sky-700'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  不分组（独立）
                </button>
                {existingGroups.map((g) => {
                  const selected = group.trim() === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleSelectGroupChip(g)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                        selected
                          ? 'border-sky-400 bg-sky-50 text-sky-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <CourseIcon
                        variant="folder"
                        color={groupColors[g] ?? ICON_COLOR_SWATCHES[0].hex}
                        size="sm"
                        className="h-3.5 w-3.5"
                      />
                      <span>{g}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Unified Icon Live Preview + Custom Color Picker */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700">图标与主题颜色</label>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs">
                  <CourseIcon
                    variant={group.trim() ? 'folder' : 'book'}
                    color={iconColor}
                    size="sm"
                  />
                  <span className="max-w-[140px] truncate">
                    {group.trim() || title.trim() || '预览效果'}
                  </span>
                </div>
              </div>
              <ColorSwatchPicker value={iconColor} onChange={setIconColor} />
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
          </div>

          {/* Pinned Responsive Footer — Never Clipped or Squeezed */}
          <div className="flex shrink-0 flex-col gap-2.5 border-t border-slate-100 bg-slate-50/75 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span className="text-[11px] font-medium text-slate-500">
              {isOnlineAIReady
                ? '✨ 已接入在线 AI：将深度抽取前置树、闪卡与题库'
                : '⚡ 离线模式：本地智能切分多考点并生成初始学习包'}
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-teal-500 px-5 py-2.5 text-sm font-bold whitespace-nowrap text-white shadow-md shadow-sky-500/25 transition-colors hover:from-sky-600 hover:to-teal-600 disabled:opacity-60"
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
