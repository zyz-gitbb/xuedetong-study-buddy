import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Upload,
  Settings2,
  GraduationCap,
  Trash2,
  ChevronDown,
  FolderKanban,
  Plus,
  Check,
  Info,
} from 'lucide-react';
import { AIConfig, Course } from '../types';
import { ACCENT_PALETTES, getCustomPillStyle, hexToRgba, resolveCourseIconColor } from './theme';
import { CourseIcon } from './CourseIcon';
import {
  buildNavbarCourseItems,
  detectAutoGroupSuggestions,
} from '../services/courseGroups';

interface NavbarProps {
  courses: Course[];
  activeCourseId: string;
  aiConfig: AIConfig;
  isOnlineReady: boolean;
  onSelectCourse: (courseId: string) => void;
  onDeleteCourse: (courseId: string) => void;
  onDeleteAllPresets: () => void;
  onOpenImport: () => void;
  onOpenImportForGroup: (groupName: string, iconColor?: string) => void;
  onOpenOrganizer: () => void;
  onOpenSettings: () => void;
}

interface PopoverAnchor {
  groupName: string;
  top: number;
  left: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  courses,
  activeCourseId,
  aiConfig,
  isOnlineReady,
  onSelectCourse,
  onDeleteCourse,
  onDeleteAllPresets,
  onOpenImport,
  onOpenImportForGroup,
  onOpenOrganizer,
  onOpenSettings,
}) => {
  const [openPopover, setOpenPopover] = useState<PopoverAnchor | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const navItems = useMemo(() => buildNavbarCourseItems(courses), [courses]);
  const autoSuggestions = useMemo(() => detectAutoGroupSuggestions(courses), [courses]);

  const openGroupItem = useMemo(() => {
    if (!openPopover) return null;
    const found = navItems.find(
      (item) => item.kind === 'group' && item.groupName === openPopover.groupName
    );
    return found && found.kind === 'group' ? found : null;
  }, [navItems, openPopover]);

  useEffect(() => {
    if (!openPopover) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (popoverRef.current?.contains(target)) return;
      if (target?.closest('[data-group-trigger]')) return;
      setOpenPopover(null);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };
    const handleResize = () => setOpenPopover(null);
    const handleScroll = () => setOpenPopover(null);

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [openPopover]);

  const toggleGroupPopover = (groupName: string, buttonEl: HTMLButtonElement) => {
    if (openPopover?.groupName === groupName) {
      setOpenPopover(null);
      return;
    }
    const rect = buttonEl.getBoundingClientRect();
    const popoverWidth = 304;
    const clampedLeft = Math.max(
      12,
      Math.min(rect.left, window.innerWidth - popoverWidth - 12)
    );
    setOpenPopover({
      groupName,
      top: rect.bottom + 8,
      left: clampedLeft,
    });
  };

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

  const renderCourseList = (isMobile: boolean) => (
    <div className="flex min-w-0 items-center gap-1.5">
      <nav
        aria-label="课程切换"
        onWheel={(e) => {
          if (
            Math.abs(e.deltaY) > Math.abs(e.deltaX) &&
            e.currentTarget.scrollWidth > e.currentTarget.clientWidth
          ) {
            e.preventDefault();
            e.currentTarget.scrollLeft += e.deltaY;
          }
        }}
        className={`flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto rounded-full border border-slate-200/70 bg-slate-100/70 p-1 ${
          isMobile ? 'no-scrollbar' : ''
        }`}
      >
        {navItems.length === 0 && (
          <span className="px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-400">
            暂无课程，请点击右侧导入课件
          </span>
        )}
        {navItems.map((item) => {
          if (item.kind === 'group') {
            const activeInGroup = item.courses.find((c) => c.id === activeCourseId);
            const isGroupActive = Boolean(activeInGroup);
            const isOpen = openPopover?.groupName === item.groupName;
            const activeAccent = activeInGroup?.accent ?? item.accent;
            const activeColor = activeInGroup
              ? resolveCourseIconColor(activeInGroup)
              : item.iconColor;
            const palette = ACCENT_PALETTES[activeAccent] || ACCENT_PALETTES.sky;
            const customStyle = isGroupActive
              ? getCustomPillStyle(activeAccent, activeColor)
              : undefined;

            return (
              <button
                key={`group:${item.groupName}`}
                type="button"
                data-group-trigger={item.groupName}
                aria-expanded={isOpen}
                title={
                  activeInGroup
                    ? `${item.groupName}（当前：${activeInGroup.title}，共 ${item.courses.length} 章）`
                    : `${item.groupName}（共 ${item.courses.length} 份课件）`
                }
                onClick={(e) => toggleGroupPopover(item.groupName, e.currentTarget)}
                style={customStyle}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap sm:text-sm ${
                  isGroupActive
                    ? `${customStyle ? '' : `bg-gradient-to-r ${palette.gradient}`} text-white shadow-sm`
                    : isOpen
                      ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-sky-200 transition-colors'
                      : 'text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900'
                }`}
              >
                <CourseIcon variant="folder" color={activeColor} active={isGroupActive} size="sm" />
                <span className="max-w-[116px] truncate sm:max-w-[136px]">{item.groupName}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none font-extrabold tabular-nums ${
                    isGroupActive
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {item.courses.length}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  } ${isGroupActive ? 'text-white/90' : 'text-slate-400'}`}
                />
              </button>
            );
          }

          const { course, iconColor } = item;
          const isActive = course.id === activeCourseId;
          const palette = ACCENT_PALETTES[course.accent] || ACCENT_PALETTES.sky;
          const shortTitle = course.title.replace(/（.*?）/g, '');
          const customStyle = isActive
            ? getCustomPillStyle(course.accent, course.iconColor)
            : undefined;

          return (
            <div key={course.id} className="flex shrink-0 items-center">
              <button
                type="button"
                title={course.title}
                onClick={() => {
                  setOpenPopover(null);
                  onSelectCourse(course.id);
                }}
                style={customStyle}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold whitespace-nowrap sm:text-sm ${
                  isActive
                    ? `${customStyle ? '' : `bg-gradient-to-r ${palette.gradient}`} text-white shadow-sm`
                    : 'text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900'
                }`}
              >
                <CourseIcon color={iconColor} active={isActive} size="sm" />
                <span className="max-w-[136px] truncate sm:max-w-[156px]">{shortTitle}</span>
              </button>
              <button
                type="button"
                title={course.isPreset ? '删除示例课程' : '删除导入课程'}
                aria-label={`删除 ${course.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteCourse(course.id);
                }}
                className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-rose-100 hover:text-rose-600"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </nav>

      {/* Pinned Course Organizer Trigger */}
      <button
        type="button"
        onClick={() => {
          setOpenPopover(null);
          onOpenOrganizer();
        }}
        title={
          autoSuggestions.length > 0
            ? `课程收纳与图标配色（检测到 ${autoSuggestions[0].courseIds.length} 份「${autoSuggestions[0].groupName}」课件可一键收纳）`
            : '课程收纳、多章分组与图标配色'
        }
        className="relative inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-2xs transition-colors hover:border-sky-300 hover:bg-sky-50/70 hover:text-sky-700"
      >
        <FolderKanban className="h-3.5 w-3.5 text-sky-500" />
        <span>收纳</span>
        {autoSuggestions.length > 0 && (
          <span
            aria-label="有可一键收纳的同系列课件"
            className="h-2 w-2 rounded-full bg-amber-400 ring-2 ring-white"
          />
        )}
      </button>
    </div>
  );

  return (
    <header className="relative z-40 border-b border-slate-200/75 bg-white shadow-2xs">
      <div className="mx-auto max-w-6xl px-3.5 py-2.5 sm:px-6">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          {/* Original Brand */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-400 text-white shadow-sm shadow-sky-500/20 sm:h-9 sm:w-9">
              <GraduationCap className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              <Sparkles className="absolute -top-1 -right-1 h-3.5 w-3.5 text-amber-400 drop-shadow-xs" />
            </div>
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">学得通</span>
              <span className="rounded-full bg-sky-100/80 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 sm:px-2 sm:text-[11px]">
                BUCT
              </span>
            </div>
          </div>

          {/* Desktop Course Switcher + Organizer */}
          <div className="hidden min-w-0 flex-1 justify-center md:flex">
            <div className="min-w-0 max-w-full">{renderCourseList(false)}</div>
          </div>

          {/* Original Right Actions — Always-Visible Clear Text Labels */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onOpenImport}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/90 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-sky-700 transition-colors hover:bg-sky-100 sm:px-3.5"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" />
              <span>导入课件</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              title={isOnlineReady ? `当前已接入 ${providerLabel}，点击管理 AI 设置与备份` : '点击配置在线 AI Key（支持免费模型）与本地备份'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors sm:px-3 ${
                isOnlineReady
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-indigo-200/90 bg-indigo-50/75 text-indigo-700 hover:border-indigo-300 hover:bg-indigo-100/75'
              }`}
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isOnlineReady ? 'bg-emerald-500' : 'bg-indigo-400'
                }`}
              />
              {isOnlineReady ? (
                <span>{providerLabel}</span>
              ) : (
                <>
                  <span className="sm:hidden">配 AI</span>
                  <span className="hidden sm:inline">AI 设置 · 离线</span>
                </>
              )}
              <Settings2 className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>
        </div>

        {/* Mobile Full-Width Course Switcher */}
        <div className="mt-2.5 md:hidden">{renderCourseList(true)}</div>
      </div>

      {/* Floating Fixed-Position Group Popover (Never Clipped by Horizontal Scroll) */}
      {openPopover && openGroupItem && (() => {
        const isDemoGroup = openGroupItem.courses.every((c) => c.isPreset);
        return (
        <div
          ref={popoverRef}
          style={{ top: openPopover.top, left: openPopover.left }}
          className="animate-fade-up fixed z-50 w-76 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-sky-900/10"
        >
          <div
            className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5"
            style={{ backgroundColor: hexToRgba(openGroupItem.iconColor, 0.08) }}
          >
            <div className="flex min-w-0 items-center gap-2">
              <CourseIcon variant="folder" color={openGroupItem.iconColor} size="sm" />
              <span className="truncate text-xs font-extrabold text-slate-900">
                {openGroupItem.groupName}
              </span>
              <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                {openGroupItem.courses.length} {isDemoGroup ? '门' : '章'}
              </span>
              {isDemoGroup && (
                <span className="rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 ring-1 ring-sky-200/80">
                  仅示范
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setOpenPopover(null);
                onOpenOrganizer();
              }}
              className="text-[11px] font-bold text-sky-700 hover:underline"
            >
              管理收纳
            </button>
          </div>

          {isDemoGroup && (
            <div className="flex items-start gap-2 border-b border-sky-100/90 bg-sky-50/75 px-3.5 py-2 text-[11px] leading-relaxed text-sky-900">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500" />
              <span>
                仅做功能示范用，可随时删去；体验完整 AI 辅助请在右上方配置 Key 并导入要复习的课程。
              </span>
            </div>
          )}

          <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto p-1.5">
            {openGroupItem.courses.map((chapter) => {
              const isSelected = chapter.id === activeCourseId;
              const cColor = resolveCourseIconColor(chapter);
              return (
                <div
                  key={chapter.id}
                  className={`flex items-center gap-1 rounded-xl px-2 py-1.5 transition-colors ${
                    isSelected ? 'bg-sky-50/90' : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCourse(chapter.id);
                      setOpenPopover(null);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <CourseIcon color={cColor} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-xs font-bold ${
                          isSelected ? 'text-sky-800' : 'text-slate-800'
                        }`}
                      >
                        {chapter.title}
                      </p>
                      <p className="text-[10px] text-slate-400 tabular-nums">
                        {chapter.concepts.length} 考点 · {chapter.flashcards.length} 闪卡
                      </p>
                    </div>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-sky-600" />}
                  </button>

                  <button
                    type="button"
                    title={chapter.isPreset ? `删去示例课程 ${chapter.title}` : `删除 ${chapter.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (openGroupItem.courses.length <= 1) {
                        setOpenPopover(null);
                      }
                      onDeleteCourse(chapter.id);
                    }}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/70 p-2">
            {isDemoGroup ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setOpenPopover(null);
                    onOpenImport();
                  }}
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-sky-200 bg-white py-1.5 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>导入复习课程</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenPopover(null);
                    onDeleteAllPresets();
                  }}
                  className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-rose-200/90 bg-white px-2.5 py-1.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>删去全部示例</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const targetGroup = openGroupItem.groupName;
                  const targetColor = openGroupItem.iconColor;
                  setOpenPopover(null);
                  onOpenImportForGroup(targetGroup, targetColor);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-white py-1.5 text-xs font-bold text-sky-700 transition-colors hover:bg-sky-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>往「{openGroupItem.groupName}」导入新章节</span>
              </button>
            )}
          </div>
        </div>
        );
      })()}
    </header>
  );
};
