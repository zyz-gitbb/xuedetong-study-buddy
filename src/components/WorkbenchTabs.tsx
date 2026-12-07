import React from 'react';
import {
  Home,
  GitBranch,
  MessageSquareText,
  Target,
  Layers,
  BookOpen,
  X,
} from 'lucide-react';
import { CourseAccent, WorkbenchTab } from '../types';
import { ACCENT_PALETTES } from './theme';

interface WorkbenchTabsProps {
  activeTab: WorkbenchTab;
  accent: CourseAccent;
  dueFlashcardsCount: number;
  showReader: boolean;
  onChangeTab: (tab: WorkbenchTab) => void;
  onToggleReader: () => void;
}

export const WorkbenchTabs: React.FC<WorkbenchTabsProps> = ({
  activeTab,
  accent,
  dueFlashcardsCount,
  showReader,
  onChangeTab,
  onToggleReader,
}) => {
  const palette = ACCENT_PALETTES[accent] || ACCENT_PALETTES.sky;

  const tabs: {
    id: WorkbenchTab;
    step?: string;
    label: string;
    icon: React.ReactNode;
    dot?: boolean;
  }[] = [
    { id: 'overview', label: '开始', icon: <Home className="h-4 w-4" /> },
    { id: 'prereq', step: '1', label: '补前置', icon: <GitBranch className="h-4 w-4" /> },
    { id: 'tutor', step: '2', label: '问搭子', icon: <MessageSquareText className="h-4 w-4" /> },
    { id: 'quiz', step: '3', label: '测一测', icon: <Target className="h-4 w-4" /> },
    {
      id: 'flashcards',
      step: '4',
      label: '刷闪卡',
      icon: <Layers className="h-4 w-4" />,
      dot: dueFlashcardsCount > 0,
    },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="学习工作台阶段"
        className="no-scrollbar flex w-full items-center justify-between gap-0.5 overflow-x-auto rounded-full border border-slate-200/70 bg-white p-1.5 shadow-sm shadow-sky-900/5 sm:w-auto sm:justify-start sm:gap-1"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`relative inline-flex flex-1 shrink-0 items-center justify-center gap-1 rounded-full px-2 py-2 text-xs font-extrabold whitespace-nowrap sm:flex-none sm:gap-1.5 sm:px-4 sm:text-sm ${
                isActive
                  ? `bg-gradient-to-r ${palette.gradient} text-white shadow-sm`
                  : 'text-slate-600 transition-colors hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              {tab.step ? (
                <span
                  className={`hidden h-4 w-4 items-center justify-center rounded-full text-[10px] font-black tabular-nums sm:flex ${
                    isActive ? 'bg-white/25 text-white' : 'bg-sky-100 text-sky-700'
                  }`}
                >
                  {tab.step}
                </span>
              ) : (
                <span className="hidden sm:inline-flex">{tab.icon}</span>
              )}
              <span>{tab.label}</span>
              {tab.dot && !isActive && (
                <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
              )}
            </button>
          );
        })}
      </div>

      {activeTab !== 'overview' && (
        <button
          type="button"
          onClick={onToggleReader}
          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
            showReader
              ? 'border-sky-300 bg-sky-50 text-sky-800 shadow-2xs'
              : 'border-white/90 bg-white/90 text-slate-700 shadow-xs hover:border-sky-300 hover:bg-sky-50'
          }`}
        >
          {showReader ? (
            <>
              <X className="h-3.5 w-3.5" />
              <span>收起原课件</span>
            </>
          ) : (
            <>
              <BookOpen className="h-3.5 w-3.5 text-sky-600" />
              <span>对照原课件</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};
