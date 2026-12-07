import React, { useEffect, useMemo, useState } from 'react';
import {
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Plus,
  Lightbulb,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Course, Flashcard } from '../types';
import { MathText } from './MathText';
import { ACCENT_PALETTES } from './theme';
import { isFlashcardPending } from '../services/sm2';

interface FlashcardDeckProps {
  course: Course;
  onRateCard: (cardId: string, rating: 'again' | 'hard' | 'mastered') => void;
  onAddManualCard: (card: { front: string; back: string; mnemonic?: string; tag: string; conceptId: string }) => void;
  onGenerateMoreCards: () => Promise<void>;
}

type DeckFilter = 'all' | 'due' | 'custom' | 'mastered';

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  course,
  onRateCard,
  onAddManualCard,
  onGenerateMoreCards,
}) => {
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newMnemonic, setNewMnemonic] = useState('');

  const palette = ACCENT_PALETTES[course.accent] || ACCENT_PALETTES.sky;

  const pendingCount = useMemo(
    () => course.flashcards.filter(isFlashcardPending).length,
    [course.flashcards]
  );

  const filteredCards = useMemo(() => {
    if (filter === 'due') return course.flashcards.filter(isFlashcardPending);
    if (filter === 'custom') {
      return course.flashcards.filter(
        (c) =>
          c.source === 'quiz-mistake' ||
          c.source === 'tutor-saved' ||
          c.source === 'manual' ||
          c.source === 'ai-generated'
      );
    }
    if (filter === 'mastered') return course.flashcards.filter((c) => c.status === 'mastered');
    return course.flashcards;
  }, [course.flashcards, filter]);

  const safeIndex = filteredCards.length > 0 ? Math.min(index, filteredCards.length - 1) : 0;
  const activeCard: Flashcard | undefined = filteredCards[safeIndex];

  useEffect(() => {
    setFlipped(false);
  }, [safeIndex, filter, course.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        showAddForm ||
        !activeCard
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        setIndex((prev) => (prev + 1) % filteredCards.length);
      } else if (e.key === 'ArrowLeft') {
        setIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
      } else if (flipped && e.key === '1') {
        handleRate('again');
      } else if (flipped && e.key === '2') {
        handleRate('hard');
      } else if (flipped && e.key === '3') {
        handleRate('mastered');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCard, filteredCards.length, flipped, showAddForm]);

  const handleRate = (rating: 'again' | 'hard' | 'mastered') => {
    if (!activeCard) return;
    onRateCard(activeCard.id, rating);
    setFlipped(false);
    if (filteredCards.length > 1) {
      setIndex((prev) => (prev + 1) % filteredCards.length);
    }
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    onAddManualCard({
      front: newFront.trim(),
      back: newBack.trim(),
      mnemonic: newMnemonic.trim() || undefined,
      tag: '自建闪卡',
      conceptId: course.concepts[0]?.id || '',
    });
    setNewFront('');
    setNewBack('');
    setNewMnemonic('');
    setShowAddForm(false);
    setFilter('all');
    setIndex(0);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await onGenerateMoreCards();
      setFilter('all');
      setIndex(0);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="animate-fade-up mx-auto w-full max-w-2xl space-y-5">
      {/* Minimal Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1 rounded-full bg-white/80 p-1 shadow-2xs">
          {(
            [
              { id: 'all', label: `全部 (${course.flashcards.length})` },
              {
                id: 'due',
                label: `待复习 (${pendingCount})`,
              },
              { id: 'custom', label: '错题与收藏' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setFilter(tab.id);
                setIndex(0);
              }}
              className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                filter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新建</span>
          </button>

          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3.5 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-50 disabled:opacity-60"
          >
            {isGenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>AI 扩充</span>
          </button>
        </div>
      </div>

      {/* Inline Add Card Sheet */}
      {showAddForm && (
        <form
          onSubmit={handleCreateCard}
          className="animate-fade-up space-y-3 rounded-3xl border border-sky-200 bg-white p-5 shadow-md"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-slate-900">新建记忆闪卡</h4>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <textarea
            rows={2}
            value={newFront}
            onChange={(e) => setNewFront(e.target.value)}
            placeholder="正面：写一个你想考自己的问题（支持 $LaTeX$ 公式）"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-xs outline-none focus:border-sky-400 focus:bg-white"
          />
          <textarea
            rows={2}
            value={newBack}
            onChange={(e) => setNewBack(e.target.value)}
            placeholder="背面：写标准答案或核心公式"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3 text-xs outline-none focus:border-sky-400 focus:bg-white"
          />
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newMnemonic}
              onChange={(e) => setNewMnemonic(e.target.value)}
              placeholder="可选：一句记忆口诀"
              className="flex-1 rounded-full border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs outline-none focus:border-sky-400 focus:bg-white"
            />
            <button type="submit" className={`rounded-full px-5 py-2 text-xs font-bold ${palette.button}`}>
              保存
            </button>
          </div>
        </form>
      )}

      {/* Zen 3D Flip Stage */}
      {!activeCard ? (
        <div className="rounded-[32px] border border-white/90 bg-white/90 p-12 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h4 className="mt-3 text-lg font-extrabold text-slate-900">本组闪卡已全部刷完！</h4>
          <p className="mt-1 text-xs text-slate-500">可以切回「全部」巩固一遍，或去小测验里收集错题闪卡</p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Card Counter + Arrows */}
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-extrabold text-slate-600 tabular-nums">
              {safeIndex + 1} / {filteredCards.length}
              {activeCard.intervalDays > 0 && (
                <span className="ml-2 font-semibold text-teal-600">
                  · {activeCard.intervalDays} 天后复测
                </span>
              )}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length)
                }
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 shadow-2xs transition hover:text-slate-900"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % filteredCards.length)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 shadow-2xs transition hover:text-slate-900"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 3D Perspective Card with Subtle Stacked Deck Depth */}
          <div className="relative pb-3">
            {filteredCards.length > 2 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-5 bottom-0 left-5 h-6 rounded-[28px] border border-slate-200/70 bg-slate-100/70"
              />
            )}
            {filteredCards.length > 1 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 bottom-1.5 left-2.5 h-6 rounded-[30px] border border-slate-200/80 bg-white/90"
              />
            )}
            <div
              onClick={() => setFlipped((prev) => !prev)}
              role="button"
              tabIndex={0}
              className="card-perspective relative cursor-pointer select-none"
            >
              <div className={`card-inner-3d relative min-h-[370px] w-full sm:min-h-[350px] ${flipped ? 'is-flipped' : ''}`}>
                {/* Front — 3-Zone Flex Prevents Top Badge Clipping on Long Content */}
                <div className="card-face absolute inset-0 flex flex-col overflow-hidden rounded-[32px] border border-white bg-white/95 p-5 shadow-xl shadow-sky-900/5 sm:p-8">
                  <div className="flex shrink-0 items-center justify-between gap-2 pb-2">
                    <span className={`max-w-[68%] truncate rounded-full px-3 py-1 text-xs font-bold ${palette.pillBg} ${palette.pillText}`}>
                      {activeCard.tag}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${
                        activeCard.status === 'mastered'
                          ? 'bg-emerald-50 text-emerald-700'
                          : activeCard.status === 'hard'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {activeCard.status === 'mastered'
                        ? '✓ 已掌握'
                        : activeCard.status === 'hard'
                          ? '待巩固'
                          : '待记忆'}
                    </span>
                  </div>

                  <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto py-3">
                    <div className="max-h-full w-full text-center text-lg font-extrabold leading-relaxed text-slate-900 sm:text-2xl">
                      <MathText text={activeCard.front} />
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-center gap-1.5 pt-2 text-xs font-bold text-sky-600">
                    <RotateCw className="h-3.5 w-3.5 shrink-0" />
                    <span>点击卡片或按</span>
                    <kbd className="kbd-cap">Space</kbd>
                    <span>翻看答案</span>
                  </div>
                </div>

                {/* Back — Pinned Header & Footer + Scrollable Middle */}
                <div className="card-face card-face-back absolute inset-0 flex flex-col overflow-hidden rounded-[32px] border border-emerald-200/80 bg-gradient-to-br from-white via-emerald-50/35 to-sky-50/40 p-5 shadow-xl shadow-emerald-900/5 sm:p-8">
                  <div className="flex shrink-0 items-center justify-between gap-2 pb-2">
                    <span className="text-xs font-extrabold whitespace-nowrap text-emerald-700">答案与口诀</span>
                    <span className="shrink-0 text-xs font-semibold whitespace-nowrap text-slate-500">再次点击翻回</span>
                  </div>

                  <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto py-2 pr-1">
                    <div className="text-sm leading-relaxed text-slate-800 sm:text-base">
                      <MathText text={activeCard.back} />
                    </div>

                    {activeCard.mnemonic && (
                      <div className="flex items-start gap-2 border-l-2 border-amber-400 pl-3 text-xs text-amber-950">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <div>
                          <strong className="mr-1">口诀：</strong>
                          <MathText text={activeCard.mnemonic} inline />
                        </div>
                      </div>
                    )}

                    {activeCard.pitfall && (
                      <div className="flex items-start gap-2 border-l-2 border-rose-400 pl-3 text-xs text-rose-900">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                        <div>
                          <strong className="mr-1">避坑：</strong>
                          <MathText text={activeCard.pitfall} inline />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center justify-center gap-1.5 pt-2 text-[11px] font-semibold text-slate-500">
                    <span>点下方评价掌握度，快捷键</span>
                    <kbd className="kbd-cap">1</kbd>
                    <kbd className="kbd-cap">2</kbd>
                    <kbd className="kbd-cap">3</kbd>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rating Buttons Appear ONLY After Flipping! */}
          <div className="min-h-[68px]">
            {flipped ? (
              <div className="animate-fade-up grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => handleRate('again')}
                  className="rounded-2xl bg-rose-50 py-3.5 text-center text-rose-700 transition hover:bg-rose-100 active:scale-95"
                >
                  <div className="text-sm font-extrabold">1 · 没记住</div>
                  <div className="text-[11px] opacity-75">稍后重练</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleRate('hard')}
                  className="rounded-2xl bg-amber-50 py-3.5 text-center text-amber-900 transition hover:bg-amber-100 active:scale-95"
                >
                  <div className="text-sm font-extrabold">2 · 有点模糊</div>
                  <div className="text-[11px] opacity-75">明天巩固</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleRate('mastered')}
                  className="rounded-2xl bg-emerald-500 py-3.5 text-center text-white shadow-md shadow-emerald-500/20 transition hover:bg-emerald-600 active:scale-95"
                >
                  <div className="text-sm font-extrabold">3 · 秒杀掌握</div>
                  <div className="text-[11px] opacity-90">拉长复习间隔</div>
                </button>
              </div>
            ) : (
              <p className="pt-3 text-center text-xs text-slate-400">
                先在脑海里回忆一下答案，再翻面自评记忆效果更好 ✨
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
