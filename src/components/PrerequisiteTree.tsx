import React, { useState } from 'react';
import {
  GitBranch,
  CheckCircle2,
  Sparkles,
  Lightbulb,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  MessageSquareText,
  BookmarkPlus,
  Loader2,
  HelpCircle,
} from 'lucide-react';
import { ConceptNode, Course, PrerequisiteNode } from '../types';
import { FormulaBadge, MathText } from './MathText';
import { ACCENT_PALETTES, MASTERY_META } from './theme';

interface PrerequisiteTreeProps {
  course: Course;
  activeConceptId: string;
  isOnlineReady?: boolean;
  onSelectConcept: (conceptId: string) => void;
  onTogglePrereqUnderstood: (conceptId: string, prereqId: string) => void;
  onDigDeeper: (concept: ConceptNode, targetNode: PrerequisiteNode) => Promise<void>;
  onExpandConcept?: (concept: ConceptNode) => Promise<void>;
  onAskTutor: (prompt: string, conceptId: string, sectionId: string) => void;
  onSavePrereqAsCard: (concept: ConceptNode, prereq: PrerequisiteNode) => void;
  onMarkConceptMastered: (conceptId: string) => void;
}

interface PrereqBranchCardProps {
  concept: ConceptNode;
  node: PrerequisiteNode;
  depth: number;
  diggingId: string | null;
  onToggleUnderstood: (prereqId: string) => void;
  onDigDeeper: (targetNode: PrerequisiteNode) => Promise<void>;
  onAskTutor: (prompt: string) => void;
  onSaveAsCard: (prereq: PrerequisiteNode) => void;
}

const PrereqBranchCard: React.FC<PrereqBranchCardProps> = ({
  concept,
  node,
  depth,
  diggingId,
  onToggleUnderstood,
  onDigDeeper,
  onAskTutor,
  onSaveAsCard,
}) => {
  // Progressive disclosure: Level 1 & newly AI-dug cards start open so full details are immediately readable
  const [detailsOpen, setDetailsOpen] = useState((depth === 0 || Boolean(node.isAIGenerated)) && !node.understood);
  const [childrenOpen, setChildrenOpen] = useState(Boolean(node.isAIGenerated));
  const hasChildren = Boolean(node.prerequisites && node.prerequisites.length > 0);
  const isDigging = diggingId === node.id;

  // Compact celebration strip when marked understood & collapsed
  if (node.understood && !detailsOpen) {
    return (
      <div className="relative pl-6 sm:pl-7">
        <span className="pointer-events-none absolute top-0 bottom-0 left-2 w-0.5 bg-emerald-200" />
        <span className="pointer-events-none absolute top-5 left-[4px] h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 transition hover:bg-emerald-50">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="text-sm font-bold text-emerald-900">已打通：{node.title}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              展开复看
            </button>
            <button
              type="button"
              onClick={() => onToggleUnderstood(node.id)}
              className="text-xs font-semibold text-slate-400 hover:text-slate-600"
            >
              撤销
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative pl-6 sm:pl-7">
      {/* Subtle Vertical Spine */}
      <span className="pointer-events-none absolute top-0 bottom-0 left-2 w-0.5 bg-gradient-to-b from-sky-300/80 via-teal-200/70 to-transparent" />
      <span
        className={`pointer-events-none absolute top-6 left-[4px] h-2.5 w-2.5 rounded-full border-2 border-white shadow-2xs ${
          node.understood ? 'bg-emerald-500' : 'bg-sky-500'
        }`}
      />

      <div
        className={`animate-fade-up rounded-3xl border p-5 transition-colors ${
          node.understood
            ? 'border-emerald-200 bg-emerald-50/45'
            : 'border-slate-200/75 bg-white shadow-sm hover:border-sky-200'
        }`}
      >
        {/* Clean Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold tracking-wide text-sky-600 uppercase">
                L{node.level} 前置基础
              </span>
              {node.isAIGenerated && (
                <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                  深挖补充
                </span>
              )}
            </div>
            <h5 className="text-base font-extrabold text-slate-900">{node.title}</h5>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onToggleUnderstood(node.id);
                if (!node.understood) setDetailsOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                node.understood
                  ? 'bg-emerald-500 text-white'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{node.understood ? '已懂 ✓' : '哦！懂了'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDetailsOpen((prev) => !prev)}
              className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              title={detailsOpen ? '收起详情' : '展开详情'}
            >
              {detailsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Always-Visible 1-Line Intuition (No Heavy Box) */}
        <div className="mt-2.5 flex items-start gap-2 border-l-2 border-amber-400 pl-3 text-xs leading-relaxed text-slate-600">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
          <MathText text={node.analogy} className="inline" />
        </div>

        {/* Expandable Deep Details */}
        {detailsOpen && (
          <div className="animate-fade-up mt-4 space-y-3.5 border-t border-slate-100 pt-4">
            <MathText text={node.explanation} className="text-sm text-slate-700" />

            {node.formula && (
              <div className="overflow-x-auto rounded-2xl bg-sky-50/60 px-4 py-3 text-center">
                <FormulaBadge formula={node.formula} display />
                {node.symbolGuide && node.symbolGuide.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap justify-center gap-x-4 gap-y-1.5 border-t border-sky-100/80 pt-2.5 text-left text-xs text-slate-600">
                    {node.symbolGuide.map((s, idx) => (
                      <span key={idx} className="inline-flex items-baseline gap-1.5">
                        <strong className="text-sky-800">
                          <FormulaBadge formula={s.symbol} />
                        </strong>
                        <span>：</span>
                        <MathText text={s.meaning} className="inline" />
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="text-xs leading-relaxed text-slate-500">
              <strong className="text-slate-700">为什么影响上层考点：</strong>
              <MathText text={node.bridgeToParent} inline />
            </div>

            {/* Clean Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {hasChildren ? (
                  <button
                    type="button"
                    onClick={() => setChildrenOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3.5 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-100"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    <span>
                      {childrenOpen
                        ? '收起更底层基础'
                        : `还卡住？展开更底层 (${node.prerequisites!.length})`}
                    </span>
                  </button>
                ) : null}

                <button
                  type="button"
                  disabled={isDigging}
                  onClick={async () => {
                    await onDigDeeper(node);
                    setChildrenOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3.5 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-50 disabled:opacity-60"
                >
                  {isDigging ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>拆解中…</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>继续往下刨根</span>
                    </>
                  )}
                </button>
              </div>

              {/* Subtle Secondary Icon Actions */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="就这个概念问 AI 搭子"
                  onClick={() =>
                    onAskTutor(
                      `我在学「${concept.title}」时卡在了前置概念「${node.title}」，能举个最通俗的例子帮我搞懂吗？`
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <MessageSquareText className="h-3.5 w-3.5" />
                  <span>问搭子</span>
                </button>
                <button
                  type="button"
                  title="存为 3D 闪卡"
                  onClick={() => onSaveAsCard(node)}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-amber-50 hover:text-amber-800"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  <span>存闪卡</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Deeper Children Only Shown When User Peels Another Layer */}
      {hasChildren && childrenOpen && (
        <div className="mt-3 space-y-3">
          {node.prerequisites!.map((child) => (
            <PrereqBranchCard
              key={child.id}
              concept={concept}
              node={child}
              depth={depth + 1}
              diggingId={diggingId}
              onToggleUnderstood={onToggleUnderstood}
              onDigDeeper={onDigDeeper}
              onAskTutor={onAskTutor}
              onSaveAsCard={onSaveAsCard}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const PrerequisiteTree: React.FC<PrerequisiteTreeProps> = ({
  course,
  activeConceptId,
  isOnlineReady = false,
  onSelectConcept,
  onTogglePrereqUnderstood,
  onDigDeeper,
  onExpandConcept,
  onAskTutor,
  onSavePrereqAsCard,
  onMarkConceptMastered,
}) => {
  const [diggingId, setDiggingId] = useState<string | null>(null);
  const [expandingConcept, setExpandingConcept] = useState(false);
  const [showSymbols, setShowSymbols] = useState(false);
  const [showTrap, setShowTrap] = useState(false);

  const activeConcept =
    course.concepts.find((c) => c.id === activeConceptId) || course.concepts[0];
  const palette = ACCENT_PALETTES[course.accent] || ACCENT_PALETTES.sky;

  if (!activeConcept) return null;

  const masteryMeta = MASTERY_META[activeConcept.mastery];

  const handleDig = async (targetNode: PrerequisiteNode) => {
    setDiggingId(targetNode.id);
    try {
      await onDigDeeper(activeConcept, targetNode);
    } finally {
      setDiggingId(null);
    }
  };

  const handleExpand = async () => {
    if (!onExpandConcept || expandingConcept) return;
    setExpandingConcept(true);
    try {
      await onExpandConcept(activeConcept);
    } finally {
      setExpandingConcept(false);
    }
  };

  return (
    <div className="animate-fade-up space-y-6">
      {/* Tidy Aligned Concept Pills (Original Vibrant Palette Preserved) */}
      <div className="flex flex-wrap items-center gap-2">
        {course.concepts.map((c) => {
          const isSelected = c.id === activeConcept.id;
          const m = MASTERY_META[c.mastery];
          const linkedSection = course.sections.find((s) => s.id === c.sectionId);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                onSelectConcept(c.id);
                setShowSymbols(false);
                setShowTrap(false);
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold sm:px-4 ${
                isSelected
                  ? `border-transparent bg-gradient-to-r ${palette.gradient} text-white shadow-sm`
                  : 'border-slate-200/70 bg-white text-slate-600 transition-colors hover:border-sky-200 hover:text-slate-900'
              }`}
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${isSelected ? 'bg-white' : m.dot}`} />
              {linkedSection && (
                <span className={`shrink-0 text-[10px] font-extrabold tabular-nums ${isSelected ? 'text-white/90' : 'text-sky-600'}`}>
                  第{linkedSection.order}讲
                </span>
              )}
              <span>{c.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main Concept Stage — Clean, Airy, De-boxed */}
      <section className="rounded-[28px] border border-slate-200/70 bg-white p-4 shadow-md shadow-sky-900/5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${masteryMeta.badge}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${masteryMeta.dot}`} />
                {masteryMeta.label}
              </span>
              <span className="text-xs font-bold text-slate-400">{activeConcept.importance}</span>
            </div>
            <h3 className="text-xl font-black text-slate-900 sm:text-2xl">{activeConcept.title}</h3>
          </div>

          <button
            type="button"
            onClick={() => onMarkConceptMastered(activeConcept.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              activeConcept.mastery === 'mastered'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{activeConcept.mastery === 'mastered' ? '已通关 ✓' : '学通了 · 标记掌握'}</span>
          </button>
        </div>

        {/* Structured Core Summary of the Concept */}
        {activeConcept.summary && (
          <div className="mt-4 rounded-2xl bg-slate-50/85 px-4 py-3.5 text-sm leading-relaxed text-slate-700">
            <span className="mb-1 block text-[11px] font-extrabold tracking-wide text-slate-400 uppercase">
              核心要点精讲
            </span>
            <MathText text={activeConcept.summary} className="whitespace-pre-line text-sm text-slate-800" />
          </div>
        )}

        {/* Clean Formula Centerpiece + On-Demand Symbol Translator */}
        {activeConcept.formula && (
          <div className="mt-5 rounded-2xl bg-gradient-to-r from-sky-50/75 via-white to-teal-50/60 px-2.5 py-3.5 text-center sm:px-5 sm:py-4">
            <FormulaBadge formula={activeConcept.formula} display />

            {activeConcept.formulaBreakdown && activeConcept.formulaBreakdown.length > 0 && (
              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => setShowSymbols((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 transition hover:text-sky-800"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>{showSymbols ? '收起符号拆解' : '看不懂公式符号？点我逐项人话翻译'}</span>
                </button>

                {showSymbols && (
                  <div className="animate-fade-up mt-3 grid gap-2.5 border-t border-sky-100 pt-3 text-left sm:grid-cols-3">
                    {activeConcept.formulaBreakdown.map((item, idx) => (
                      <div key={idx} className="text-xs">
                        <div className="font-bold text-sky-900">
                          <FormulaBadge formula={item.symbol} />
                        </div>
                        <MathText text={item.meaning} className="mt-0.5 text-slate-600" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Single Clean Intuition Quote (De-boxed!) */}
        <div className="mt-5 flex items-start gap-2.5 border-l-3 border-emerald-400 pl-4">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          <div className="text-sm leading-relaxed text-slate-700">
            <span className="font-extrabold text-slate-900">一句话直觉：</span>
            <MathText text={activeConcept.intuition} className="inline" />
          </div>
        </div>

        {/* On-Demand Exam Trap Toggle (Keeps Default View Uncluttered) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
          <button
            type="button"
            onClick={() => setShowTrap((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 transition hover:text-rose-700"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{showTrap ? '收起考场避坑提醒' : '查看期末易错避坑提醒'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onAskTutor(
                `请用最通俗的话帮我讲透「${activeConcept.title}」并举一个期末例题`,
                activeConcept.id,
                activeConcept.sectionId
              )
            }
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            <span>直接向搭子提问 →</span>
          </button>
        </div>

        {showTrap && (
          <div className="animate-fade-up mt-3 rounded-2xl bg-rose-50/75 px-4 py-3 text-xs leading-relaxed text-rose-900">
            <MathText text={activeConcept.examTrap} />
          </div>
        )}
      </section>

      {/* Progressive Prerequisite Chain */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h4 className="text-sm font-extrabold text-slate-700">
              📖 本讲详细展开与前置基石（对应左侧原课件对照）：
            </h4>
            <p className="mt-0.5 text-xs text-slate-400">
              按模块逐项吃透，点「哦！懂了」消掉一张基石卡；想再展开某块，点「继续往下刨根」或右侧深度扩写
            </p>
          </div>

          {onExpandConcept && (
            <button
              type="button"
              disabled={expandingConcept || !isOnlineReady}
              title={
                isOnlineReady
                  ? '结合原课件用在线 AI 深度扩写本考点的前置精讲卡'
                  : '离线模式暂不可用，请先在右上角「AI 设置」配置在线模型'
              }
              onClick={() => void handleExpand()}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                isOnlineReady
                  ? 'border-sky-200 bg-white text-sky-700 shadow-2xs hover:bg-sky-50 disabled:opacity-60'
                  : 'cursor-not-allowed border-dashed border-slate-200 bg-slate-100/80 text-slate-400'
              }`}
            >
              {expandingConcept ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>AI 正在深度扩写详解…</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{isOnlineReady ? 'AI 深度补全本考点详解' : 'AI 深度补全（需配 Key）'}</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="space-y-3">
          {activeConcept.prerequisites.map((prereq) => (
            <PrereqBranchCard
              key={prereq.id}
              concept={activeConcept}
              node={prereq}
              depth={0}
              diggingId={diggingId}
              onToggleUnderstood={(prereqId) =>
                onTogglePrereqUnderstood(activeConcept.id, prereqId)
              }
              onDigDeeper={handleDig}
              onAskTutor={(prompt) =>
                onAskTutor(prompt, activeConcept.id, activeConcept.sectionId)
              }
              onSaveAsCard={(node) => onSavePrereqAsCard(activeConcept, node)}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
