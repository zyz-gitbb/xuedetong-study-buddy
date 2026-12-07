import React, { useEffect, useState } from 'react';
import {
  X,
  Upload,
  GitBranch,
  MessageSquareText,
  Target,
  Layers,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  KeyRound,
} from 'lucide-react';
import { WorkbenchTab } from '../types';

interface QuickTourModalProps {
  open: boolean;
  isOnlineReady: boolean;
  onClose: () => void;
  onJumpTab: (tab: WorkbenchTab) => void;
  onOpenImport: () => void;
  onOpenSettings: () => void;
}

interface TourStep {
  id: string;
  badge: string;
  duration: string;
  title: string;
  subtitle: string;
  highlights: string[];
  ctaLabel: string;
  actionType: 'import' | 'prereq' | 'tutor' | 'quiz';
  colorFrom: string;
  colorTo: string;
  icon: React.ReactNode;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'import',
    badge: 'STEP 01 · 15 秒上手',
    duration: '0:00 – 0:15',
    title: '丢进 PPT / PDF / 课堂笔记，秒变复习工作台',
    subtitle: '纯浏览器本地解析文件，自动按主题拆出核心考点、原课件讲义、自测题库与 3D 闪卡；多章 PPT 还能按学科一键收纳。',
    highlights: [
      '支持 PDF / PPT / PPTX / Word / Markdown 与直接粘贴课堂笔记',
      '同课程多章 PPT（如单片机第 2–4 章）自动识别并一键收纳分组',
      '可自由定制每门课的图标主题色，顶栏始终清爽不杂乱',
    ],
    ctaLabel: '现在导入我的课件',
    actionType: 'import',
    colorFrom: 'from-sky-500',
    colorTo: 'to-cyan-500',
    icon: <Upload className="h-5 w-5" />,
  },
  {
    id: 'prereq',
    badge: 'STEP 02 · 专治看不懂',
    duration: '0:15 – 0:30',
    title: '公式卡壳？逐层往回拆到零基础大白话',
    subtitle: '点击任意薄弱考点，先看生活类比与符号逐项人话翻译，再沿着前置基石树一层层“往下刨根”，彻底打通知识断层。',
    highlights: [
      '每个核心公式自带「符号人话翻译」，告别天书符号恐惧症',
      '遇到还卡壳的前置概念，点「继续往下刨根」逐层拆解到底',
      '点「哦！懂了」即时同步通关进度，薄弱考点一目了然',
    ],
    ctaLabel: '体验「补前置」拆解',
    actionType: 'prereq',
    colorFrom: 'from-indigo-500',
    colorTo: 'to-sky-500',
    icon: <GitBranch className="h-5 w-5" />,
  },
  {
    id: 'tutor',
    badge: 'STEP 03 · 紧扣原课件',
    duration: '0:30 – 0:45',
    title: '双模式 AI 搭子答疑，一键定位原课件高亮',
    subtitle: '考前赶时间选「考前直给」看口诀与避坑，平时学透选「启发反问」带你一步步推出来；回答带出处标签，点击展开原课件对照。',
    highlights: [
      '「考前直给」秒给得分模板，「启发反问」苏格拉底式引导思考',
      '点击「定位原文」自动滑出原课件并高亮对应讲次，不脱节',
      '高质量回答一键「转闪卡」收进记忆库；离线库外问题如实提示不瞎编',
    ],
    ctaLabel: '去向 AI 搭子提问',
    actionType: 'tutor',
    colorFrom: 'from-violet-500',
    colorTo: 'to-indigo-500',
    icon: <MessageSquareText className="h-5 w-5" />,
  },
  {
    id: 'loop',
    badge: 'STEP 04 · 提分闭环',
    duration: '0:45 – 1:00',
    title: '流式极速出题 + 错题秒转 3D 记忆闪卡',
    subtitle: '答完即看逐项解析与易错避坑，支持单题重做、AI 追加新题，答错或好题一键收入 SM-2 间隔重复 3D 翻面闪卡考前速刷。',
    highlights: [
      '「AI 再出 5 道新题」流式边出边做，末尾顺延编号（新题 6–10）不打乱旧题',
      '「专攻薄弱」自动聚焦未掌握考点，前后测正确率对比清晰可见',
      '3D 翻面闪卡支持空格翻面与 1/2/3 键盘自评，动态拉长复习间隔',
    ],
    ctaLabel: '去做 2 道题测测掌握度',
    actionType: 'quiz',
    colorFrom: 'from-teal-500',
    colorTo: 'to-emerald-500',
    icon: <Target className="h-5 w-5" />,
  },
];

export const QuickTourModal: React.FC<QuickTourModalProps> = ({
  open,
  isOnlineReady,
  onClose,
  onJumpTab,
  onOpenImport,
  onOpenSettings,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!open) return;
    setStepIdx(0);
    setPlaying(true);
  }, [open]);

  useEffect(() => {
    if (!open || !playing) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % TOUR_STEPS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [open, playing]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') {
        setPlaying(false);
        setStepIdx((prev) => (prev + 1) % TOUR_STEPS.length);
      } else if (e.key === 'ArrowLeft') {
        setPlaying(false);
        setStepIdx((prev) => (prev - 1 + TOUR_STEPS.length) % TOUR_STEPS.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const step = TOUR_STEPS[stepIdx];

  const handleStepAction = () => {
    onClose();
    if (step.actionType === 'import') {
      onOpenImport();
    } else {
      onJumpTab(step.actionType);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="1 分钟功能导览与使用说明"
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-sky-50 via-white to-emerald-50 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-extrabold text-slate-900">1 分钟互动功能导览</h3>
              <p className="text-xs text-slate-500">
                4 步看懂「导入课件 → 补前置 → 问搭子 → 测与刷」完整期末提分闭环
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭功能导览"
            className="shrink-0 rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {/* Interactive Timeline Step Selector */}
          <div className="grid grid-cols-4 gap-1.5">
            {TOUR_STEPS.map((item, idx) => {
              const active = idx === stepIdx;
              const passed = idx < stepIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setStepIdx(idx);
                    setPlaying(false);
                  }}
                  className={`group rounded-2xl border p-2 text-left transition-colors ${
                    active
                      ? 'border-sky-300 bg-sky-50/90 shadow-2xs'
                      : 'border-slate-200/70 bg-slate-50/50 hover:border-sky-200 hover:bg-white'
                  }`}
                >
                  <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${item.colorFrom} ${item.colorTo}`}
                      style={{
                        width: active || passed ? '100%' : '0%',
                        transition: 'width 0.35s ease',
                      }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <span
                      className={`text-[10px] font-black tabular-nums ${
                        active ? 'text-sky-700' : 'text-slate-400'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="hidden text-[10px] font-semibold text-slate-400 tabular-nums sm:inline">
                      {item.duration}
                    </span>
                  </div>
                  <p
                    className={`mt-0.5 truncate text-[11px] font-extrabold ${
                      active ? 'text-slate-900' : 'text-slate-600'
                    }`}
                  >
                    {idx === 0 ? '导课件' : idx === 1 ? '补前置' : idx === 2 ? '问搭子' : '测与刷'}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Animated Visual Preview Stage */}
          <div
            key={step.id}
            className="animate-fade-up overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-sky-50/60 via-white to-teal-50/45 p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${step.colorFrom} ${step.colorTo} text-white shadow-sm`}
                >
                  {step.icon}
                </div>
                <div>
                  <span className="text-[11px] font-extrabold tracking-wide text-sky-700">
                    {step.badge}
                  </span>
                  <h4 className="text-base font-black text-slate-900 sm:text-lg">{step.title}</h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-sky-300 hover:text-sky-700"
              >
                {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{playing ? '自动轮播中' : '已暂停'}</span>
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {step.subtitle}
            </p>

            {/* Live Mini-Diagram Mockup Matching Each Step */}
            <div className="mt-4 rounded-2xl border border-slate-200/75 bg-white p-3.5 shadow-2xs">
              {stepIdx === 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 rounded-xl bg-sky-50 px-3 py-2 font-bold text-sky-800">
                    <Upload className="h-3.5 w-3.5" />
                    <span>单片机4-2中断系统.pptx</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300" />
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-bold text-indigo-700">4 讲核心考点</span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">5 道期末真题</span>
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 font-bold text-amber-800">6 张 3D 闪卡</span>
                  </div>
                </div>
              )}
              {stepIdx === 1 && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-xl bg-sky-50/80 px-3 py-2 font-bold text-slate-800">
                    <span>泰勒公式与高阶局部逼近</span>
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] text-rose-700">薄弱考点</span>
                  </div>
                  <div className="ml-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-1.5 font-semibold text-emerald-900">
                    <span>↳ L1 高阶无穷小 o(xⁿ) 的吞噬法则</span>
                    <span className="text-[11px] font-bold text-emerald-700">✓ 已懂</span>
                  </div>
                  <div className="ml-8 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-700">
                    <span>↳ L2 等价无穷小加减禁区（人话类比）</span>
                    <span className="text-[11px] font-bold text-sky-600">继续刨根 →</span>
                  </div>
                </div>
              )}
              {stepIdx === 2 && (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-end">
                    <span className="rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 px-3 py-1.5 font-bold text-white">
                      拉格朗日怎么用来证明不等式？
                    </span>
                  </div>
                  <div className="rounded-2xl bg-slate-50 px-3 py-2 text-slate-700">
                    <p className="font-bold text-slate-900">3 步秒杀法：找 f(b)-f(a) → 放缩 f′(ξ) → 同乘 (b-a)</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-700">📎 定位原文：第 1 讲</span>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">🃏 一键转闪卡</span>
                    </div>
                  </div>
                </div>
              )}
              {stepIdx === 3 && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">1</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-100 font-bold text-rose-700">2</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-sky-300 bg-sky-50 font-bold text-sky-700">6</span>
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-700">新题 6–10</span>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl bg-teal-50 px-3 py-1.5 font-bold text-teal-800">
                    <Layers className="h-3.5 w-3.5" />
                    <span>错题秒入 3D 闪卡 · 首测 50% → 100%</span>
                  </div>
                </div>
              )}
            </div>

            <ul className="mt-4 space-y-2">
              {step.highlights.map((h, hIdx) => (
                <li key={hIdx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Local-Only Privacy + Key Tip */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/55 px-4 py-3 text-xs text-emerald-950">
            <div className="flex min-w-0 flex-1 items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span className="leading-relaxed">
                <strong>隐私声明：</strong>所有课件文本、学习进度与 API Key <strong>100% 仅保存在本地浏览器</strong>，不经过第三方服务器，可随时在设置中导出 JSON 备份。
              </span>
            </div>
            {!isOnlineReady && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-bold whitespace-nowrap text-white hover:bg-emerald-700"
              >
                <KeyRound className="h-3 w-3" />
                <span>配置免费 AI Key</span>
              </button>
            )}
          </div>
        </div>

        {/* Pinned Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 bg-slate-50/75 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx((prev) => (prev - 1 + TOUR_STEPS.length) % TOUR_STEPS.length);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold whitespace-nowrap text-slate-600 hover:bg-slate-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>上一步</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx((prev) => (prev + 1) % TOUR_STEPS.length);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold whitespace-nowrap text-slate-600 hover:bg-slate-50"
            >
              <span>下一步</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleStepAction}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r ${step.colorFrom} ${step.colorTo} px-5 py-2 text-xs font-extrabold whitespace-nowrap text-white shadow-sm hover:opacity-95`}
          >
            <span>{step.ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
