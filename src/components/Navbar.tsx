import React from 'react';
import {
  Sparkles,
  Upload,
  Settings2,
  GraduationCap,
  Trash2,
} from 'lucide-react';
import { AIConfig, Course } from '../types';
import { ACCENT_PALETTES } from './theme';

interface NavbarProps {
  courses: Course[];
  activeCourseId: string;
  aiConfig: AIConfig;
  isOnlineReady: boolean;
  onSelectCourse: (courseId: string) => void;
  onDeleteCustomCourse: (courseId: string) => void;
  onOpenImport: () => void;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  courses,
  activeCourseId,
  aiConfig,
  isOnlineReady,
  onSelectCourse,
  onDeleteCustomCourse,
  onOpenImport,
  onOpenSettings,
}) => {
  const providerLabel = !isOnlineReady
    ? '离线体验中'
    : aiConfig.provider === 'zhipu'
      ? '智谱在线'
      : aiConfig.provider === 'deepseek'
        ? 'DeepSeek'
        : aiConfig.provider === 'qwen'
          ? '通义千问'
          : aiConfig.provider === 'siliconflow'
            ? '硅基流动'
            : 'AI 在线';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/95 shadow-2xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Minimal Brand */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-400 text-white shadow-sm shadow-sky-500/20">
            <GraduationCap className="h-5 w-5" />
            <Sparkles className="absolute -top-1 -right-1 h-3.5 w-3.5 text-amber-400 drop-shadow-xs" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">学得通</span>
            <span className="hidden rounded-full bg-sky-100/80 px-2 py-0.5 text-[11px] font-bold text-sky-700 sm:inline-block">
              BUCT
            </span>
          </div>
        </div>

        {/* Clean Course Switcher */}
        <nav
          aria-label="课程切换"
          className="flex items-center gap-1.5 overflow-x-auto rounded-full border border-slate-200/70 bg-slate-100/70 p-1"
        >
          {courses.map((course) => {
            const isActive = course.id === activeCourseId;
            const palette = ACCENT_PALETTES[course.accent] || ACCENT_PALETTES.sky;
            return (
              <div key={course.id} className="flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={() => onSelectCourse(course.id)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    isActive
                      ? `bg-gradient-to-r ${palette.gradient} text-white shadow-sm`
                      : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                  }`}
                >
                  <span>{course.emoji}</span>
                  <span>{course.title.replace(/（.*?）/g, '')}</span>
                </button>
                {!course.isPreset && (
                  <button
                    type="button"
                    title="删除导入课程"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCustomCourse(course.id);
                    }}
                    className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-rose-100 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </nav>

        {/* Minimal Right Actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/90 px-3.5 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-100"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">导入课件</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title="AI 模型与数据设置"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
              isOnlineReady
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isOnlineReady ? 'bg-emerald-500' : 'bg-sky-400'
              }`}
            />
            <span className="hidden md:inline">{providerLabel}</span>
            <Settings2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
