import React from 'react';
import {
  GitBranch,
  Target,
  Layers,
  MessageSquareText,
  ArrowRight,
  Upload,
  ChevronRight,
  Sparkles,
  RefreshCw,
  Loader2,
  Info,
  KeyRound,
  Trash2,
} from 'lucide-react';
import { ConceptNode, Course, WorkbenchTab } from '../types';
import { ACCENT_PALETTES, MASTERY_META, resolveCourseIconColor } from './theme';
import { CourseIcon } from './CourseIcon';
import { MathText } from './MathText';

export interface OverviewAnalytics {
  readinessScore: number;
  masteredConcepts: number;
  learningConcepts: number;
  weakConcepts: number;
  totalConcepts: number;
  dueFlashcards: number;
  masteredFlashcards: number;
  totalFlashcards: number;
  quizAttempted: number;
  quizCorrect: number;
  quizAccuracy: number;
  prereqUnderstood: number;
  prereqTotal: number;
  weakestConcepts: ConceptNode[];
}

interface CourseOverviewProps {
  course: Course;
  analytics: OverviewAnalytics;
  isOnlineReady?: boolean;
  isReEnriching?: boolean;
  onNavigate: (tab: WorkbenchTab, opts?: { conceptId?: string; sectionId?: string; prompt?: string }) => void;
  onToggleMastery: (conceptId: string) => void;
  onOpenImport: () => void;
  onOpenSettings?: () => void;
  onOpenOrganizer?: () => void;
  onDeleteAllPresets?: () => void;
  onReEnrichCourse?: () => void;
}

export const CourseOverview: React.FC<CourseOverviewProps> = ({
  course,
  analytics,
  isOnlineReady = false,
  isReEnriching = false,
  onNavigate,
  onToggleMastery,
  onOpenImport,
  onOpenSettings,
  onOpenOrganizer,
  onDeleteAllPresets,
  onReEnrichCourse,
}) => {
  const palette = ACCENT_PALETTES[course.accent] || ACCENT_PALETTES.sky;
  const iconColor = resolveCourseIconColor(course);
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - analytics.readinessScore / 100);
  const firstWeak = analytics.weakestConcepts[0] || course.concepts[0];

  const guideSteps: {
    num: string;
    title: string;
    desc: string;
    icon: React.ReactNode;
    color: string;
    action: () => void;
  }[] = [
    {
      num: '01',
      title: '看不懂？先补前置',
      desc: '把卡壳公式一层层拆回大白话基础',
      icon: <GitBranch className="h-5 w-5" />,
      color: 'text-sky-600 bg-sky-100/80',
      action: () =>
        onNavigate('prereq', {
          conceptId: firstWeak?.id,
          sectionId: firstWeak?.sectionId,
        }),
    },
    {
      num: '02',
      title: '有疑问？随时问搭子',
      desc: '紧扣课件答疑，直给套路或启发思考',
      icon: <MessageSquareText className="h-5 w-5" />,
      color: 'text-indigo-600 bg-indigo-100/80',
      action: () => onNavigate('tutor'),
    },
    {
      num: '03',
      title: '做小测，错题变闪卡',
      desc: '查出漏洞秒转 3D 记忆卡，考前速刷',
      icon: <Target className="h-5 w-5" />,
      color: 'text-teal-600 bg-teal-100/80',
      action: () => onNavigate('quiz'),
    },
  ];

  return (
    <div className="animate-fade-up mx-auto w-full max-w-5xl space-y-8 pb-8">
      {/* Demo Course Notice Banner */}
      {course.isPreset && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/90 bg-gradient-to-r from-sky-50/95 via-white to-indigo-50/80 px-4 py-3 text-xs text-slate-700 shadow-2xs">
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-600">
              <Info className="h-3.5 w-3.5" />
            </div>
            <div className="space-y-0.5">
              <p className="font-extrabold text-slate-900">
                当前为内置示例课程（仅做功能示范用，可随时删去）
              </p>
              <p className="text-[11px] leading-relaxed text-slate-600">
                高等数学、线性代数、大学物理 3 门示例课已统一收纳至顶部「示例课程」分组。要体验完整 AI 辅助功能，请在右上方配置 Key 并导入要复习的课程。
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {!isOnlineReady && onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition-colors hover:from-sky-600 hover:to-indigo-600"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>配置右上角 Key</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenImport}
              className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-white px-3 py-1.5 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-50"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>导入复习课程</span>
            </button>
            {onDeleteAllPresets && (
              <button
                type="button"
                onClick={onDeleteAllPresets}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3 w-3" />
                <span>删去示例</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Clean Airy Hero — Single Primary Focus */}
      <section className="relative overflow-hidden rounded-[32px] border border-sky-100/90 bg-white px-6 py-8 shadow-lg shadow-sky-900/5 sm:px-10 sm:py-10">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-20"
          style={{ background: `radial-gradient(circle, ${iconColor} 0%, transparent 70%)` }}
        />

        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-xl space-y-4">
            <div className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl bg-slate-100/90 px-3.5 py-1.5 text-xs font-bold text-slate-600 sm:rounded-full sm:py-1">
              {course.group?.trim() && (
                <>
                  <button
                    type="button"
                    onClick={onOpenOrganizer}
                    title="查看或管理该课程分组"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-slate-700 shadow-2xs transition-colors hover:text-sky-700"
                  >
                    <CourseIcon variant="folder" color={iconColor} size="sm" className="h-3.5 w-3.5" />
                    <span>{course.group.trim()}</span>
                  </button>
                  <span className="text-slate-300">/</span>
                </>
              )}
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap">
                <CourseIcon color={iconColor} size="sm" />
                <span>{course.title}</span>
              </span>
              <span className="hidden text-slate-300 sm:inline">·</span>
              <span className="text-sky-700">{course.subtitle}</span>
            </div>

            <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              期末复习卡壳了？
              <span className={`block bg-gradient-to-r ${palette.gradient} bg-clip-text text-transparent`}>
                按 3 步把这门课学透。
              </span>
            </h2>

            <p className="text-sm leading-relaxed text-slate-500">
              {course.examHint.replace(/[。！!]+$/, '')}。直接点下方按钮，从你最薄弱的考点开始，2 分钟就能体验完整闭环。
            </p>

            {/* Primary CTA + Single Subtle Secondary Link */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() =>
                  onNavigate('prereq', {
                    conceptId: firstWeak?.id,
                    sectionId: firstWeak?.sectionId,
                  })
                }
                className={`inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] ${palette.button}`}
              >
                <Sparkles className="h-4 w-4" />
                <span>开始攻克第一个薄弱点</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenImport}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 transition hover:text-sky-700"
              >
                <Upload className="h-4 w-4" />
                <span>或导入我自己的课件</span>
              </button>

              {!course.isPreset && course.aiEnriched && onReEnrichCourse && (
                <button
                  type="button"
                  disabled={isReEnriching}
                  onClick={onReEnrichCourse}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                >
                  {isReEnriching ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>AI 正在深度重提重点…</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>AI 重新提炼重点</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Clean Floating Readiness Ring (No Heavy Inner Box) */}
          <div className="flex shrink-0 flex-col items-center self-center md:pr-2">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 104 104">
                <circle
                  cx="52"
                  cy="52"
                  r={ringRadius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="8"
                />
                <circle
                  cx="52"
                  cy="52"
                  r={ringRadius}
                  fill="none"
                  stroke={iconColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 0.6s ease-out' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-slate-900 tabular-nums">
                  {analytics.readinessScore}%
                </span>
                <span className="text-[10px] font-bold text-slate-500">通关进度</span>
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-3 text-xs font-semibold whitespace-nowrap text-slate-600 tabular-nums">
              <span>薄弱 <strong className="text-rose-500">{analytics.weakConcepts}</strong></span>
              <span className="text-slate-300">|</span>
              <span>待刷卡 <strong className="text-teal-600">{analytics.dueFlashcards}</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* Unified 3-Step Visual Guide */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h3 className="text-xs font-extrabold tracking-wider text-slate-500">
            新手 3 步上手指南
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('flashcards')}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold whitespace-nowrap text-teal-600 hover:text-teal-700 tabular-nums"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>直接刷 3D 闪卡 ({analytics.totalFlashcards})</span>
          </button>
        </div>

        <div className="grid divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {guideSteps.map((step) => (
            <button
              key={step.num}
              type="button"
              onClick={step.action}
              className="group flex flex-col items-start p-5 text-left transition-colors hover:bg-sky-50/45"
            >
              <div className="flex w-full items-center justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${step.color}`}>
                  {step.icon}
                </div>
                <span className="text-xs font-black text-slate-300 tabular-nums transition-colors group-hover:text-sky-500">
                  STEP {step.num}
                </span>
              </div>
              <h4 className="mt-4 text-base font-extrabold text-slate-900 group-hover:text-sky-700">
                {step.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{step.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* De-boxed Clean Concept List */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h3 className="text-xs font-extrabold tracking-wider text-slate-500 tabular-nums">
            本课核心考点清单（{analytics.totalConcepts} 个）
          </h3>
          <span className="text-xs text-slate-500">点击状态胶囊可手动标记掌握度</span>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm divide-y divide-slate-100">
          {course.concepts.map((concept) => {
            const m = MASTERY_META[concept.mastery];
            return (
              <div
                key={concept.id}
                className="group flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-sky-50/45 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onToggleMastery(concept.id)}
                      title="点击切换掌握状态"
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition hover:scale-105 ${m.badge}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
                      <span>{m.label}</span>
                    </button>
                    <h4 className="text-sm font-extrabold text-slate-900 sm:text-base">
                      {concept.title}
                    </h4>
                  </div>
                  <div className="line-clamp-1 text-xs text-slate-500">
                    <MathText text={concept.summary} />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onNavigate('prereq', {
                      conceptId: concept.id,
                      sectionId: concept.sectionId,
                    })
                  }
                  className="inline-flex shrink-0 items-center gap-1 self-start rounded-full bg-slate-100/90 px-4 py-2 text-xs font-bold text-slate-700 transition group-hover:bg-sky-500 group-hover:text-white sm:self-center"
                >
                  <span>去学透</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
