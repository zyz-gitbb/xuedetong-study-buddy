import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  MessageSquarePlus,
  BookmarkPlus,
  StickyNote,
  Plus,
  X,
} from 'lucide-react';
import { Course, CourseSection, SectionBlock } from '../types';
import { MathText } from './MathText';
import { ACCENT_PALETTES } from './theme';

interface CourseReaderProps {
  course: Course;
  activeSectionId: string;
  highlightedSectionId: string | null;
  onSelectSection: (sectionId: string) => void;
  onAskAboutBlock: (block: SectionBlock, section: CourseSection) => void;
  onJumpToPrereq: (conceptId: string, sectionId: string) => void;
  onSaveBlockAsCard: (block: SectionBlock, section: CourseSection) => void;
  onAddUserNote: (sectionId: string, note: string) => void;
  onClose?: () => void;
}

export const CourseReader: React.FC<CourseReaderProps> = ({
  course,
  activeSectionId,
  highlightedSectionId,
  onSelectSection,
  onAskAboutBlock,
  onSaveBlockAsCard,
  onAddUserNote,
  onClose,
}) => {
  const [noteInput, setNoteInput] = useState('');
  const sectionCardRef = useRef<HTMLDivElement | null>(null);
  const palette = ACCENT_PALETTES[course.accent] || ACCENT_PALETTES.sky;

  const activeSection =
    course.sections.find((s) => s.id === activeSectionId) || course.sections[0];

  useEffect(() => {
    if (highlightedSectionId && highlightedSectionId === activeSection?.id && sectionCardRef.current) {
      sectionCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [highlightedSectionId, activeSection?.id]);

  if (!activeSection) return null;

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    onAddUserNote(activeSection.id, trimmed);
    setNoteInput('');
  };

  return (
    <aside className="flex max-h-[46vh] flex-col overflow-hidden rounded-[28px] border border-slate-200/70 bg-white shadow-md shadow-sky-900/5 lg:h-full lg:max-h-none">
      {/* Clean Header */}
      <div className="shrink-0 border-b border-slate-100 px-5 py-3.5 sm:py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
            <BookOpen className="h-4 w-4 text-sky-600" />
            <span>原课件对照</span>
            <span className="text-xs font-semibold text-slate-400">· 共 {course.sections.length} 讲</span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="收起原课件面板"
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
              <span>收起</span>
            </button>
          )}
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
          {course.sections.map((sec) => {
            const isSelected = sec.id === activeSection.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSection(sec.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                  isSelected
                    ? `bg-gradient-to-r ${palette.gradient} text-white shadow-2xs`
                    : 'bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                第 {sec.order} 讲
              </button>
            );
          })}
        </div>
      </div>

      {/* De-boxed Flowing Document Body */}
      <div
        ref={sectionCardRef}
        className={`flex-1 space-y-5 overflow-y-auto px-5 py-5 ${
          highlightedSectionId === activeSection.id ? 'animate-cite-flash' : ''
        }`}
      >
        <div>
          <span className="text-[11px] font-bold text-sky-600">{activeSection.tag}</span>
          <h4 className="mt-0.5 text-base font-black text-slate-900">
            <MathText text={activeSection.title} />
          </h4>
          <MathText text={activeSection.summary} className="mt-1 text-xs leading-relaxed text-slate-500" />
        </div>

        <div className="divide-y divide-slate-100">
          {activeSection.blocks.map((block) => (
            <div key={block.id} className="group py-4 first:pt-0">
              {block.title && (
                <div className="mb-1.5 text-xs font-extrabold text-slate-800">
                  <MathText text={block.title} className="inline" />
                </div>
              )}

              <MathText text={block.content} className="text-sm leading-relaxed text-slate-700" />

              {/* Subtle Hover Actions — No Visual Noise Until Needed */}
              <div className="mt-2.5 flex items-center gap-3 opacity-70 transition-opacity group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => onAskAboutBlock(block, activeSection)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:text-sky-800"
                >
                  <MessageSquarePlus className="h-3 w-3" />
                  <span>问这段</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSaveBlockAsCard(block, activeSection)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:text-amber-900"
                >
                  <BookmarkPlus className="h-3 w-3" />
                  <span>存闪卡</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Minimal Personal Note Bar */}
        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <StickyNote className="h-3.5 w-3.5 text-indigo-500" />
            <span>我的随堂批注</span>
          </div>

          {activeSection.userNotes.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {activeSection.userNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="rounded-xl bg-indigo-50/60 px-3 py-2 text-xs text-slate-700"
                >
                  {note}
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleAddNote} className="mt-2.5 flex gap-2">
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="随手记一条本讲重点…"
              className="flex-1 rounded-full border border-slate-200 bg-slate-50/70 px-3.5 py-1.5 text-xs text-slate-800 outline-none focus:border-sky-400 focus:bg-white"
            />
            <button
              type="submit"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500 text-white transition hover:bg-indigo-600"
              title="保存批注"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
};
