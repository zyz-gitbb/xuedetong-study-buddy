import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  GitBranch,
  BookmarkPlus,
  Sparkles,
  Loader2,
  AlertTriangle,
  RotateCcw,
  Check,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Trophy,
  Bot,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Course, QuizQuestion } from '../types';
import { MathText } from './MathText';
import { ACCENT_PALETTES } from './theme';

interface QuizPanelProps {
  course: Course;
  focusConceptId: string | null;
  activeQuizId?: string | null;
  isOnlineReady: boolean;
  isGeneratingQuizzes: boolean;
  quizGenProgress?: { generated: number; target: number } | null;
  latestNewBatch?: { startNum: number; endNum: number; ids: string[] } | null;
  pendingNewQuiz: { count: number; firstQuizId: string; startNum: number; endNum: number } | null;
  explainingQuizById: Record<string, { loading: boolean; streamingText: string; error?: string }>;
  verifyingQuizById: Record<string, boolean>;
  onDismissPendingNewQuiz: () => void;
  onReadingExplainChange?: (reading: boolean) => void;
  onChangeActiveQuizId?: (quizId: string | null) => void;
  onClearFocusConcept: () => void;
  onRecordAnswer: (questionId: string, selectedIndex: number, isCorrect: boolean) => void;
  onRetryQuestion: (questionId: string) => void;
  onResetAllQuizzes: () => void;
  onJumpToPrereq: (conceptId: string, sectionId: string) => void;
  onSaveMistakeAsCard: (question: QuizQuestion, isCorrect: boolean) => void;
  onGenerateMoreQuizzes: (focusConceptId?: string, preferConceptIds?: string[]) => Promise<void>;
  onExplainQuestion: (question: QuizQuestion, selectedIndex: number | undefined) => Promise<void>;
  onVerifyAndFixQuestion: (question: QuizQuestion) => Promise<void>;
  onDeleteQuestion: (questionId: string) => void;
  onAskTutorQuestion: (question: QuizQuestion, selectedIndex?: number) => void;
  onOpenAISettings: () => void;
}

type QuizFilter = 'all' | 'weak' | 'wrong';

function getSavedPick(q: QuizQuestion): number | undefined {
  if (typeof q.lastSelectedIndex === 'number' && q.lastSelectedIndex >= 0 && q.lastSelectedIndex < q.options.length) {
    return q.lastSelectedIndex;
  }
  if (q.lastResult === 'correct') return q.correctIndex;
  return undefined;
}

export const QuizPanel: React.FC<QuizPanelProps> = ({
  course,
  focusConceptId,
  activeQuizId,
  isOnlineReady,
  isGeneratingQuizzes,
  quizGenProgress,
  latestNewBatch,
  pendingNewQuiz,
  explainingQuizById,
  verifyingQuizById,
  onDismissPendingNewQuiz,
  onReadingExplainChange,
  onChangeActiveQuizId,
  onClearFocusConcept,
  onRecordAnswer,
  onRetryQuestion,
  onResetAllQuizzes,
  onJumpToPrereq,
  onSaveMistakeAsCard,
  onGenerateMoreQuizzes,
  onExplainQuestion,
  onVerifyAndFixQuestion,
  onDeleteQuestion,
  onAskTutorQuestion,
  onOpenAISettings,
}) => {
  const [filter, setFilter] = useState<QuizFilter>('all');
  const [savedCardIds, setSavedCardIds] = useState<Record<string, boolean>>({});
  const [finishedRound, setFinishedRound] = useState(false);
  const [collapsedExplainIds, setCollapsedExplainIds] = useState<Record<string, boolean>>({});
  const explainBoxRef = useRef<HTMLDivElement | null>(null);
  const isGenerating = isGeneratingQuizzes;

  const palette = ACCENT_PALETTES[course.accent] || ACCENT_PALETTES.sky;

  const weakConceptIds = useMemo(
    () => new Set(course.concepts.filter((c) => c.mastery !== 'mastered').map((c) => c.id)),
    [course.concepts]
  );

  const baseQuestions = useMemo(() => {
    let list = course.quizzes;
    if (focusConceptId) {
      const exact = list.filter((q) => q.conceptId === focusConceptId);
      if (exact.length > 0) list = exact;
    }
    return list;
  }, [course.quizzes, focusConceptId]);

  const weakQuestions = useMemo(
    () => baseQuestions.filter((q) => weakConceptIds.has(q.conceptId)),
    [baseQuestions, weakConceptIds]
  );

  const wrongQuestions = useMemo(
    () => baseQuestions.filter((q) => q.lastResult === 'wrong'),
    [baseQuestions]
  );

  const filteredQuestions = useMemo(() => {
    if (filter === 'weak') {
      return weakQuestions.length > 0 ? weakQuestions : baseQuestions;
    }
    if (filter === 'wrong') {
      return wrongQuestions;
    }
    return baseQuestions;
  }, [baseQuestions, weakQuestions, wrongQuestions, filter]);

  const newBatchIdSet = useMemo(
    () => new Set(latestNewBatch?.ids ?? []),
    [latestNewBatch]
  );

  const initialIdx = useMemo(() => {
    if (activeQuizId) {
      const found = filteredQuestions.findIndex((q) => q.id === activeQuizId);
      if (found >= 0) return found;
    }
    return 0;
  }, [activeQuizId, filteredQuestions]);

  const [currentIdx, setCurrentIdx] = useState(initialIdx);

  useEffect(() => {
    if (activeQuizId) {
      const found = filteredQuestions.findIndex((q) => q.id === activeQuizId);
      if (found >= 0) {
        setCurrentIdx(found);
        return;
      }
    }
    setCurrentIdx(0);
    setFinishedRound(false);
  }, [course.id, filter, focusConceptId, activeQuizId, filteredQuestions]);

  const safeIdx = filteredQuestions.length > 0 ? Math.min(currentIdx, filteredQuestions.length - 1) : 0;
  const activeQ = filteredQuestions[safeIdx];
  const focusConcept = course.concepts.find((c) => c.id === focusConceptId);

  const isReadingExplainNow = Boolean(
    activeQ &&
      !finishedRound &&
      (explainingQuizById[activeQ.id]?.loading ||
        (activeQ.aiDetailedExplanation && !collapsedExplainIds[activeQ.id]))
  );

  useEffect(() => {
    onReadingExplainChange?.(isReadingExplainNow);
    return () => {
      onReadingExplainChange?.(false);
    };
  }, [isReadingExplainNow, onReadingExplainChange]);

  const goToIndex = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(nextIdx, Math.max(filteredQuestions.length - 1, 0)));
    setCurrentIdx(clamped);
    setFinishedRound(false);
    onChangeActiveQuizId?.(filteredQuestions[clamped]?.id ?? null);
  };

  const handleSelectOption = (question: QuizQuestion, optIndex: number) => {
    if (getSavedPick(question) !== undefined) return;
    onChangeActiveQuizId?.(question.id);
    onRecordAnswer(question.id, optIndex, optIndex === question.correctIndex);
  };

  const handleSaveCard = (question: QuizQuestion, isCorrect: boolean) => {
    onSaveMistakeAsCard(question, isCorrect);
    setSavedCardIds((prev) => ({ ...prev, [question.id]: true }));
  };

  const handleGenerate = async () => {
    if (isGenerating) return;
    if (activeQ && !finishedRound && !activeQuizId) {
      onChangeActiveQuizId?.(activeQ.id);
    }
    if (finishedRound) {
      setFinishedRound(false);
    }
    // Wrong-only filter hides newly created unanswered questions; switch to "all" so all 5 new questions appear immediately.
    if (filter === 'wrong') {
      setFilter('all');
    }
    const preferWeakIds =
      filter === 'weak' && !focusConceptId && weakConceptIds.size > 0 && weakConceptIds.size < course.concepts.length
        ? Array.from(weakConceptIds)
        : undefined;
    await onGenerateMoreQuizzes(focusConceptId || undefined, preferWeakIds);
  };

  const handleResetAll = () => {
    onResetAllQuizzes();
    setFilter('all');
    setCurrentIdx(0);
    setFinishedRound(false);
    setCollapsedExplainIds({});
  };

  const handleRequestExplain = async (question: QuizQuestion, picked: number | undefined) => {
    if (explainingQuizById[question.id]?.loading) return;
    onChangeActiveQuizId?.(question.id);
    setCollapsedExplainIds((prev) => ({ ...prev, [question.id]: false }));
    window.requestAnimationFrame(() => {
      explainBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    await onExplainQuestion(question, picked);
  };

  const totalAnsweredInCourse = course.quizzes.filter(
    (q) => getSavedPick(q) !== undefined || q.lastResult !== undefined
  ).length;
  const answeredInList = filteredQuestions.filter((q) => getSavedPick(q) !== undefined || q.lastResult !== undefined);
  const correctInList = answeredInList.filter((q) =>
    q.lastResult ? q.lastResult === 'correct' : getSavedPick(q) === q.correctIndex
  );

  return (
    <div className="animate-fade-up mx-auto w-full max-w-3xl space-y-5">
      {/* Slim Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-white/80 p-1 shadow-2xs">
            {(
              [
                { id: 'all', label: `全部 (${baseQuestions.length})` },
                { id: 'weak', label: `专攻薄弱 (${weakQuestions.length > 0 ? weakQuestions.length : baseQuestions.length})` },
                { id: 'wrong', label: `错题本 (${wrongQuestions.length})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  filter === item.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {focusConcept && (
            <button
              type="button"
              onClick={onClearFocusConcept}
              className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800 hover:bg-sky-200"
            >
              专题：{focusConcept.title} ✕
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {totalAnsweredInCourse > 0 && (
            <button
              type="button"
              onClick={handleResetAll}
              title="清空本课所有作答记录并从第 1 题重新作答"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-600 shadow-2xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>一键重做全部</span>
            </button>
          )}

          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-4 py-1.5 text-xs font-bold text-sky-700 shadow-2xs transition hover:bg-sky-50 disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span className="tabular-nums">
                  {quizGenProgress && quizGenProgress.generated > 0
                    ? `已出 ${quizGenProgress.generated}/${quizGenProgress.target} 道，继续生成…`
                    : '极速出题中…'}
                </span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI 再出 5 道新题</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Transparent Weak Filter Explanation Strip */}
      {filter === 'weak' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-100 bg-sky-50/75 px-3.5 py-2 text-[11px] font-semibold text-sky-900">
          <span>
            {weakQuestions.length > 0 && weakQuestions.length < baseQuestions.length
              ? `筛选规则：仅展示「薄弱 / 待巩固」考点的 ${weakQuestions.length} 道题（已自动隐藏「已掌握」考点的 ${baseQuestions.length - weakQuestions.length} 道题）`
              : weakQuestions.length === 0
                ? `筛选规则：本课所有考点均已标记「已掌握」，已为你展示全部 ${baseQuestions.length} 道题用于考前巩固`
                : `筛选规则：当前全部 ${weakQuestions.length} 道题均属于「薄弱 / 待巩固」考点`}
          </span>
          {weakQuestions.length < baseQuestions.length && (
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="shrink-0 font-bold text-sky-700 underline underline-offset-2 hover:text-sky-900"
            >
              查看全部 {baseQuestions.length} 题
            </button>
          )}
        </div>
      )}

      {/* Main Single-Question Focus Stage */}
      {filteredQuestions.length === 0 ? (
        <div className="rounded-[28px] border border-white/90 bg-white/90 p-12 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <p className="mt-3 text-lg font-extrabold text-slate-900">当前分组没有错题啦！</p>
          <p className="mt-1 text-xs text-slate-500">切回「全部」或点右上角「AI 再出新题」继续巩固</p>
        </div>
      ) : finishedRound ? (
        <div className="animate-fade-up rounded-[32px] border border-white/90 bg-white/92 p-10 text-center shadow-lg shadow-sky-900/5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-400 text-white shadow-lg">
            <Trophy className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-2xl font-black text-slate-900">本轮自测完成！</h3>
          <p className="mt-2 text-sm text-slate-600">
            本次答对 <strong className="text-emerald-600">{correctInList.length}</strong> /{' '}
            {filteredQuestions.length} 题
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span>一键重做全部</span>
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold shadow-md ${palette.button}`}
            >
              <Sparkles className="h-4 w-4" />
              <span>生成新题挑战</span>
            </button>
          </div>
        </div>
      ) : activeQ ? (
        <div className="space-y-4">
          {/* Non-intrusive banner when background quiz generation finished while reading AI explanation */}
          {pendingNewQuiz && (
            <div className="animate-fade-up flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-2.5 text-xs text-emerald-900 shadow-2xs">
              <span className="font-bold">
                ✨ 已在题库末尾追加新题 第 {pendingNewQuiz.startNum}–{pendingNewQuiz.endNum} 题（当前解析已保留）
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const targetId = pendingNewQuiz.firstQuizId;
                    onDismissPendingNewQuiz();
                    setFilter('all');
                    onChangeActiveQuizId?.(targetId);
                    setFinishedRound(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white transition hover:bg-emerald-700"
                >
                  <span>去第 {pendingNewQuiz.startNum} 题做新题</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={onDismissPendingNewQuiz}
                  className="rounded-full px-1.5 py-0.5 text-emerald-700 hover:bg-emerald-100"
                  aria-label="关闭提示"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Progress Bar + Persistent Answer Status Strip */}
          <div className="space-y-2.5 px-1">
            <div className="flex items-center gap-3">
              <span className="text-xs font-extrabold text-slate-600 tabular-nums">
                第 {safeIdx + 1} / {filteredQuestions.length} 题
                {answeredInList.length > 0 && (
                  <span className="ml-2 font-semibold text-slate-500">
                    （已做 {answeredInList.length} · 对 {correctInList.length}）
                  </span>
                )}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/90">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${palette.gradient}`}
                  style={{
                    width: `${((safeIdx + 1) / filteredQuestions.length) * 100}%`,
                    transition: 'width 0.35s ease-out',
                  }}
                />
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={safeIdx === 0}
                  onClick={() => goToIndex(safeIdx - 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-500 shadow-2xs transition hover:text-slate-900 disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={safeIdx >= filteredQuestions.length - 1}
                  onClick={() => goToIndex(safeIdx + 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-500 shadow-2xs transition hover:text-slate-900 disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {filteredQuestions.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {filteredQuestions.map((q, idx) => {
                  const qPick = getSavedPick(q);
                  const qResult = q.lastResult ?? (qPick !== undefined ? (qPick === q.correctIndex ? 'correct' : 'wrong') : undefined);
                  const isCurrent = idx === safeIdx;
                  const isNewQ = newBatchIdSet.has(q.id);
                  const pillStyle =
                    qResult === 'correct'
                      ? 'border-emerald-300 bg-emerald-100 text-emerald-800'
                      : qResult === 'wrong'
                        ? 'border-rose-300 bg-rose-100 text-rose-800'
                        : isNewQ
                          ? 'border-sky-300 bg-sky-50 text-sky-700 hover:border-sky-400'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-sky-300';
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goToIndex(idx)}
                      title={`第 ${idx + 1} 题${isNewQ ? '（新追加）' : ''}${qResult === 'correct' ? '（已答对）' : qResult === 'wrong' ? '（已答错）' : '（未作答）'}`}
                      className={`relative flex h-6 min-w-6 items-center justify-center rounded-full border px-1.5 text-[11px] font-bold tabular-nums transition ${pillStyle} ${
                        isCurrent ? 'ring-2 ring-sky-500 ring-offset-1' : ''
                      }`}
                    >
                      {idx + 1}
                      {isNewQ && qResult === undefined && (
                        <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-sky-500 ring-1 ring-white" />
                      )}
                    </button>
                  );
                })}
                {latestNewBatch && filteredQuestions.some((q) => newBatchIdSet.has(q.id)) && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetIdx = filteredQuestions.findIndex((q) => newBatchIdSet.has(q.id));
                      if (targetIdx >= 0) goToIndex(targetIdx);
                    }}
                    className="ml-1 inline-flex items-center gap-1 rounded-full bg-sky-100/90 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-700 tabular-nums transition hover:bg-sky-200/80"
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    <span>
                      {filter === 'all'
                        ? `新题 ${latestNewBatch.startNum}${latestNewBatch.endNum > latestNewBatch.startNum ? `–${latestNewBatch.endNum}` : ''}`
                        : `新题 ${filteredQuestions.filter((q) => newBatchIdSet.has(q.id)).length} 道`}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Single Focused Question Sheet */}
          {(() => {
            const picked = getSavedPick(activeQ);
            const isAnswered = picked !== undefined || activeQ.lastResult !== undefined;
            const isCorrect =
              picked !== undefined ? picked === activeQ.correctIndex : activeQ.lastResult === 'correct';
            const concept = course.concepts.find((c) => c.id === activeQ.conceptId);
            const isCardSaved = Boolean(savedCardIds[activeQ.id]);

            return (
              <article
                key={activeQ.id}
                className="animate-fade-up rounded-[30px] border border-slate-200/70 bg-white p-6 shadow-lg shadow-sky-900/5 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-sky-50 px-3 py-0.5 font-bold text-sky-700">
                    {activeQ.difficulty}
                  </span>
                  {concept && (
                    <span className="font-semibold text-slate-400">考点 · {concept.title}</span>
                  )}
                </div>

                {/* Big Breathable Question Text */}
                <div className="mt-4 text-lg font-extrabold leading-relaxed text-slate-900 sm:text-xl">
                  <MathText text={activeQ.question} />
                </div>

                {/* Tactile Options */}
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {activeQ.options.map((opt, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx);
                    const isThisPicked = picked === optIdx;
                    const isThisRight = optIdx === activeQ.correctIndex;

                    let style =
                      'border-slate-200/80 bg-slate-50/50 text-slate-800 hover:border-sky-300 hover:bg-sky-50/60';
                    if (isAnswered) {
                      if (isThisRight) {
                        style = 'border-emerald-400 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200';
                      } else if (isThisPicked && !isThisRight) {
                        style = 'border-rose-400 bg-rose-50 text-rose-950 ring-2 ring-rose-200';
                      } else {
                        style = 'border-slate-100 bg-white text-slate-400 opacity-65';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(activeQ, optIdx)}
                        className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-bold transition-colors ${style}`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                            isAnswered && isThisRight
                              ? 'bg-emerald-500 text-white'
                              : isAnswered && isThisPicked
                                ? 'bg-rose-500 text-white'
                                : 'bg-white text-slate-600 shadow-2xs'
                          }`}
                        >
                          {letter}
                        </span>
                        <div className="flex-1">
                          <MathText text={opt} />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Clean Feedback Panel */}
                {isAnswered && (
                  <div className="animate-fade-up mt-6 space-y-4 border-t border-slate-100 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-extrabold">
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                            <span className="text-emerald-700">答对了！该考点掌握度已提升</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-5 w-5 text-rose-500" />
                            <span className="text-rose-700">
                              正确答案是 {String.fromCharCode(65 + activeQ.correctIndex)}，顺手补齐盲区吧
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onRetryQuestion(activeQ.id)}
                          title="清空本题作答状态，重新选一次"
                          className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50/75 px-2.5 py-1 text-[11px] font-bold text-sky-700 transition hover:bg-sky-100"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>重做本题</span>
                        </button>
                        <button
                          type="button"
                          disabled={!isOnlineReady || Boolean(verifyingQuizById[activeQ.id])}
                          onClick={() => void onVerifyAndFixQuestion(activeQ)}
                          title={
                            isOnlineReady
                              ? '如果怀疑这道 AI 出题的标准答案或解析本身有误，点此让 AI 对照原课件独立复核并自动修正判分'
                              : '离线模式暂不可用，请在右上角「AI 设置」配置在线模型后启用核验纠错'
                          }
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                            isOnlineReady
                              ? 'border-slate-200 bg-slate-50/80 text-slate-500 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-60'
                              : 'cursor-not-allowed border-dashed border-slate-200 bg-slate-100/80 text-slate-400'
                          }`}
                        >
                          {verifyingQuizById[activeQ.id] ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" />
                              <span>核验中…</span>
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3 w-3" />
                              <span>{isOnlineReady ? '疑似有误？核验纠错' : '核验纠错（需配 Key）'}</span>
                            </>
                          )}
                        </button>
                        {course.quizzes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteQuestion(activeQ.id)}
                            title="从本题库中移除这道题"
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>移除</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <MathText text={activeQ.explanation} className="text-sm text-slate-600" />

                    <div className="flex items-start gap-2 border-l-2 border-amber-400 pl-3 text-xs text-amber-950">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                      <div>
                        <strong className="mr-1">易错提醒：</strong>
                        <MathText text={activeQ.trapNote} className="inline" />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {(() => {
                          const isExplainingThis = Boolean(explainingQuizById[activeQ.id]?.loading);
                          const hasSavedExplain = Boolean(activeQ.aiDetailedExplanation);
                          const isCollapsed = Boolean(collapsedExplainIds[activeQ.id]);
                          return (
                            <button
                              type="button"
                              disabled={isExplainingThis}
                              onClick={() => {
                                if (hasSavedExplain) {
                                  setCollapsedExplainIds((prev) => ({
                                    ...prev,
                                    [activeQ.id]: !prev[activeQ.id],
                                  }));
                                } else {
                                  void handleRequestExplain(activeQ, picked);
                                }
                              }}
                              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition disabled:opacity-70 ${
                                hasSavedExplain
                                  ? 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                  : 'bg-gradient-to-r from-indigo-500 to-sky-500 text-white shadow-sm hover:from-indigo-600 hover:to-sky-600'
                              }`}
                            >
                              {isExplainingThis ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  <span>AI 正在详细解析…</span>
                                </>
                              ) : hasSavedExplain ? (
                                <>
                                  <Bot className="h-3.5 w-3.5" />
                                  <span>{isCollapsed ? '展开 AI 详细解析' : '收起 AI 详细解析'}</span>
                                  {isCollapsed ? (
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  ) : (
                                    <ChevronUp className="h-3.5 w-3.5" />
                                  )}
                                </>
                              ) : (
                                <>
                                  <Bot className="h-3.5 w-3.5" />
                                  <span>问 AI 详细解析</span>
                                </>
                              )}
                            </button>
                          );
                        })()}

                        <button
                          type="button"
                          onClick={() => onJumpToPrereq(activeQ.conceptId, activeQ.sectionId)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-4 py-2 text-xs font-bold text-sky-700 transition hover:bg-sky-100"
                        >
                          <GitBranch className="h-3.5 w-3.5" />
                          <span>回溯前置补盲</span>
                        </button>

                        <button
                          type="button"
                          disabled={isCardSaved}
                          onClick={() => handleSaveCard(activeQ, isCorrect)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                            isCardSaved
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                          }`}
                        >
                          {isCardSaved ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>{isCorrect ? '已存复习闪卡' : '已存错题闪卡'}</span>
                            </>
                          ) : (
                            <>
                              <BookmarkPlus className="h-3.5 w-3.5" />
                              <span>{isCorrect ? '存为复习闪卡' : '存为错题闪卡'}</span>
                            </>
                          )}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (safeIdx < filteredQuestions.length - 1) {
                            goToIndex(safeIdx + 1);
                          } else {
                            setFinishedRound(true);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold shadow-sm transition ${palette.button}`}
                      >
                        <span>{safeIdx < filteredQuestions.length - 1 ? '下一题' : '查看本轮成绩'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Inline AI Detailed Explanation Drawer */}
                    {(() => {
                      const explainTask = explainingQuizById[activeQ.id];
                      const isExplainingThis = Boolean(explainTask?.loading);
                      const liveText = explainTask?.streamingText ?? '';
                      const savedText = activeQ.aiDetailedExplanation ?? '';
                      const displayExplain = isExplainingThis ? liveText : savedText;
                      const explainError = explainTask?.error;
                      const isCollapsed = Boolean(collapsedExplainIds[activeQ.id]);
                      const shouldShowBox =
                        isExplainingThis || Boolean(explainError) || (Boolean(savedText) && !isCollapsed);

                      if (!shouldShowBox) return null;

                      return (
                        <div
                          ref={explainBoxRef}
                          className="animate-fade-up rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/55 via-white to-sky-50/60 p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100/80 pb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-2xs">
                                <Bot className="h-3.5 w-3.5" />
                              </span>
                              <span className="text-xs font-extrabold text-slate-900">
                                AI 逐项深度解析
                              </span>
                              {isExplainingThis ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100/80 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  <span>实时推导中</span>
                                </span>
                              ) : activeQ.aiDetailedUsedOnline ? (
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                  在线 AI{activeQ.aiDetailedModel ? ` · ${activeQ.aiDetailedModel}` : ''}
                                </span>
                              ) : savedText ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                                  <span>本地课件精解</span>
                                  {!isOnlineReady && (
                                    <button
                                      type="button"
                                      onClick={onOpenAISettings}
                                      className="text-sky-700 underline underline-offset-2 hover:text-sky-900"
                                    >
                                      配置在线 AI
                                    </button>
                                  )}
                                </span>
                              ) : null}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {!isExplainingThis && (
                                <button
                                  type="button"
                                  onClick={() => void handleRequestExplain(activeQ, picked)}
                                  className="inline-flex items-center gap-1 rounded-full border border-indigo-200/80 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 transition hover:bg-indigo-50"
                                >
                                  <RefreshCw className="h-3 w-3" />
                                  <span>重新解析</span>
                                </button>
                              )}
                              {!isExplainingThis && savedText && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCollapsedExplainIds((prev) => ({ ...prev, [activeQ.id]: true }))
                                  }
                                  className="rounded-full px-2 py-1 text-[11px] font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                >
                                  收起
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="mt-3.5">
                            {explainError && !displayExplain ? (
                              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
                                <span>{explainError}</span>
                                <button
                                  type="button"
                                  onClick={() => void handleRequestExplain(activeQ, picked)}
                                  className="shrink-0 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-bold text-white hover:bg-amber-600"
                                >
                                  重新尝试
                                </button>
                              </div>
                            ) : isExplainingThis && !displayExplain ? (
                              <div className="flex items-center gap-2.5 py-3 text-xs font-semibold text-indigo-700">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>正在结合本课原课件与你的作答选项，逐项推导详解…</span>
                              </div>
                            ) : (
                              <div className="text-[13.5px] leading-7 text-slate-700">
                                <MathText text={displayExplain} />
                                {isExplainingThis && (
                                  <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse rounded-full bg-indigo-500 align-middle" />
                                )}
                              </div>
                            )}
                          </div>

                          {!isExplainingThis && displayExplain && (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-indigo-100/80 pt-3">
                              <span className="text-[11px] text-slate-500">
                                还有某一步没彻底看懂？可以把这道题直接带去和助教多轮追问
                              </span>
                              <button
                                type="button"
                                onClick={() => onAskTutorQuestion(activeQ, picked)}
                                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-sky-700 shadow-2xs ring-1 ring-sky-200 transition hover:bg-sky-50"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span>去「问搭子」继续追问 →</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </article>
            );
          })()}
        </div>
      ) : null}
    </div>
  );
};
