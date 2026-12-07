import React, { useMemo, useState } from 'react';
import {
  Check,
  FolderMinus,
  FolderOutput,
  FolderPlus,
  Info,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Course } from '../types';
import { CourseIcon, ColorSwatchPicker } from './CourseIcon';
import { ICON_COLOR_SWATCHES, hexToRgba, resolveCourseIconColor } from './theme';
import {
  detectAutoGroupSuggestions,
  getExistingGroups,
  normalizeGroupName,
} from '../services/courseGroups';

interface CourseOrganizerModalProps {
  open: boolean;
  courses: Course[];
  activeCourseId: string;
  hasMissingPresets: boolean;
  onClose: () => void;
  onSelectCourse: (courseId: string) => void;
  onDeleteCourse: (courseId: string) => void;
  onDeleteAllPresets: () => void;
  onRestorePresets: () => void;
  onUpdateCourseMeta: (
    courseId: string,
    patch: { group?: string | null; iconColor?: string }
  ) => void;
  onBatchGroupCourses: (courseIds: string[], groupName: string, iconColor?: string) => void;
  onRenameGroup: (oldName: string, newName: string) => void;
  onRecolorGroup: (groupName: string, iconColor: string) => void;
  onUngroupAll: (groupName: string) => void;
  onOpenImport: () => void;
  onOpenImportForGroup: (groupName?: string, color?: string) => void;
}

export const CourseOrganizerModal: React.FC<CourseOrganizerModalProps> = ({
  open,
  courses,
  activeCourseId,
  hasMissingPresets,
  onClose,
  onSelectCourse,
  onDeleteCourse,
  onDeleteAllPresets,
  onRestorePresets,
  onUpdateCourseMeta,
  onBatchGroupCourses,
  onRenameGroup,
  onRecolorGroup,
  onUngroupAll,
  onOpenImport,
  onOpenImportForGroup,
}) => {
  const [showCreator, setShowCreator] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupColor, setNewGroupColor] = useState(ICON_COLOR_SWATCHES[2].hex);
  const [selectedIdsForNewGroup, setSelectedIdsForNewGroup] = useState<string[]>([]);

  const [editingGroupName, setEditingGroupName] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [colorPickerTarget, setColorPickerTarget] = useState<string | null>(null);

  const existingGroups = useMemo(() => getExistingGroups(courses), [courses]);
  const suggestions = useMemo(() => detectAutoGroupSuggestions(courses), [courses]);

  const groupedSections = useMemo(() => {
    return existingGroups.map((groupName) => {
      const items = courses.filter((c) => normalizeGroupName(c.group) === groupName);
      const color = items[0] ? resolveCourseIconColor(items[0]) : ICON_COLOR_SWATCHES[0].hex;
      const isDemoGroup = items.length > 0 && items.every((c) => c.isPreset);
      return { groupName, items, color, isDemoGroup };
    });
  }, [courses, existingGroups]);

  const userGroupNames = useMemo(
    () => groupedSections.filter((g) => !g.isDemoGroup).map((g) => g.groupName),
    [groupedSections]
  );

  const ungroupedCourses = useMemo(
    () => courses.filter((c) => !normalizeGroupName(c.group)),
    [courses]
  );

  if (!open) return null;

  const toggleSelectForNewGroup = (id: string) => {
    setSelectedIdsForNewGroup((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed || selectedIdsForNewGroup.length === 0) return;
    onBatchGroupCourses(selectedIdsForNewGroup, trimmed, newGroupColor);
    setNewGroupName('');
    setSelectedIdsForNewGroup([]);
    setShowCreator(false);
  };

  const commitRename = (oldName: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed && trimmed !== oldName) {
      onRenameGroup(oldName, trimmed);
    }
    setEditingGroupName(null);
    setRenameDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="课程收纳与图标配色"
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-up flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-r from-sky-50 via-white to-teal-50 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-sm">
              <CourseIcon color="#ffffff" variant="folder" active size="lg" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-base font-extrabold text-slate-900">课程收纳与图标配色</h3>
              <p className="text-xs text-slate-500">
                把同一门课的多章 PPT 收纳进一个分组，顶部栏更清爽；可自由定制每门课的图标颜色
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭课程收纳面板"
            className="shrink-0 rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Smart 1-Click Auto-Group Suggestions */}
          {suggestions.length > 0 && (
            <div className="space-y-2.5 rounded-2xl border border-sky-200/90 bg-gradient-to-r from-sky-50/90 via-indigo-50/50 to-teal-50/80 p-4">
              <div className="flex items-center gap-2 text-xs font-extrabold text-sky-900">
                <Sparkles className="h-4 w-4 text-sky-500" />
                <span>检测到同系列多章课件，支持一键收纳</span>
              </div>
              <div className="space-y-2">
                {suggestions.map((item) => (
                  <div
                    key={item.groupName}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white bg-white/90 px-3.5 py-2.5 shadow-2xs"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <CourseIcon color={item.iconColor} variant="folder" size="sm" />
                        <span className="text-sm font-extrabold text-slate-900">
                          {item.groupName}
                        </span>
                        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-700 tabular-nums">
                          {item.courseIds.length} 份课件
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-slate-500">
                        包含：{item.titles.join('、')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onBatchGroupCourses(item.courseIds, item.groupName, item.iconColor)
                      }
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:from-sky-600 hover:to-indigo-600"
                    >
                      <FolderPlus className="h-3.5 w-3.5" />
                      <span>一键收纳</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Row: Create New Group / Restore Demo */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-500 tabular-nums">
              共 {courses.length} 份课件 · {groupedSections.length} 个收纳分组 ·{' '}
              {ungroupedCourses.length} 门独立课程
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {hasMissingPresets && (
                <button
                  type="button"
                  onClick={onRestorePresets}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:border-sky-300 hover:bg-sky-50/70 hover:text-sky-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>恢复示例课程</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowCreator((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  showCreator
                    ? 'border-slate-300 bg-slate-100 text-slate-700'
                    : 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100'
                }`}
              >
                <FolderPlus className="h-3.5 w-3.5" />
                <span>{showCreator ? '收起新建' : '新建课程分组'}</span>
              </button>
            </div>
          </div>

          {/* Inline New Group Creator */}
          {showCreator && (
            <form
              onSubmit={handleCreateGroup}
              className="space-y-3.5 rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    分组名称（如：单片机、物理化学）
                  </label>
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="输入同一门课程的总名称…"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-400"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    分组图标颜色
                  </label>
                  <ColorSwatchPicker
                    value={newGroupColor}
                    onChange={setNewGroupColor}
                    compact
                  />
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-slate-700">
                  勾选要收纳进来的课件（已选 {selectedIdsForNewGroup.length} 项）
                </p>
                <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-slate-200/80 bg-white p-2.5">
                  {courses.map((course) => {
                    const checked = selectedIdsForNewGroup.includes(course.id);
                    const cColor = resolveCourseIconColor(course);
                    return (
                      <button
                        key={course.id}
                        type="button"
                        onClick={() => toggleSelectForNewGroup(course.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors ${
                          checked
                            ? 'border-indigo-400 bg-indigo-50 text-indigo-800'
                            : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <CourseIcon color={checked ? newGroupColor : cColor} size="sm" />
                        <span className="max-w-[160px] truncate">{course.title}</span>
                        {checked && <Check className="h-3 w-3 text-indigo-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreator(false);
                    setSelectedIdsForNewGroup([]);
                  }}
                  className="rounded-full px-3.5 py-1.5 text-xs font-bold text-slate-500 hover:bg-white"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={!newGroupName.trim() || selectedIdsForNewGroup.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-sky-500 px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:from-indigo-600 hover:to-sky-600 disabled:opacity-45"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>创建并收纳</span>
                </button>
              </div>
            </form>
          )}

          {/* Grouped Collections */}
          {groupedSections.length > 0 && (
            <section className="space-y-3">
              <h4 className="text-xs font-extrabold tracking-wider text-slate-500">
                已收纳的课程分组（顶部栏折叠为一个入口）
              </h4>

              {groupedSections.map((group) => {
                const isRenaming = editingGroupName === group.groupName;
                const colorKey = `group:${group.groupName}`;
                const isPickingGroupColor = colorPickerTarget === colorKey;

                return (
                  <div
                    key={group.groupName}
                    className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs"
                  >
                    {/* Group Header */}
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3"
                      style={{ backgroundColor: hexToRgba(group.color, 0.06) }}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <CourseIcon color={group.color} variant="folder" size="md" />
                        {isRenaming ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              commitRename(group.groupName);
                            }}
                            className="flex items-center gap-1.5"
                          >
                            <input
                              type="text"
                              autoFocus
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              className="w-36 rounded-lg border border-sky-300 bg-white px-2 py-1 text-xs font-bold text-slate-900 outline-none"
                            />
                            <button
                              type="submit"
                              className="rounded-lg bg-sky-500 p-1 text-white hover:bg-sky-600"
                              title="保存名称"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </form>
                        ) : (
                          <>
                            <span className="truncate text-sm font-extrabold text-slate-900">
                              {group.groupName}
                            </span>
                            <span className="rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200/80 tabular-nums">
                              {group.items.length} {group.isDemoGroup ? '门' : '章'}
                            </span>
                            {group.isDemoGroup && (
                              <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-700">
                                仅做示范 · 可删去
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setColorPickerTarget(isPickingGroupColor ? null : colorKey)
                          }
                          title="修改本分组统一图标颜色"
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                            isPickingGroupColor
                              ? 'border-slate-700 bg-white text-slate-900'
                              : 'border-slate-200 bg-white/90 text-slate-600 hover:border-sky-300 hover:text-sky-700'
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: group.color }}
                          />
                          <span>改色</span>
                        </button>

                        {!isRenaming && !group.isDemoGroup && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingGroupName(group.groupName);
                              setRenameDraft(group.groupName);
                            }}
                            title="重命名分组"
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-600 transition-colors hover:border-sky-300 hover:text-sky-700"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>改名</span>
                          </button>
                        )}

                        {group.isDemoGroup ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenImport();
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700 transition-colors hover:bg-sky-100"
                            >
                              <Upload className="h-3 w-3" />
                              <span>导入我的课程</span>
                            </button>
                            <button
                              type="button"
                              onClick={onDeleteAllPresets}
                              title="一键删去全部示例课程（随时可恢复）"
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-rose-600 transition-colors hover:bg-rose-50"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>删去全部示例</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenImportForGroup(group.groupName, group.color);
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-700 transition-colors hover:bg-sky-100"
                            >
                              <Plus className="h-3 w-3" />
                              <span>加新章</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onUngroupAll(group.groupName)}
                              title="解散分组（不会删除任何课件）"
                              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <FolderMinus className="h-3 w-3" />
                              <span>解散</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {group.isDemoGroup && (
                      <div className="flex items-start gap-2 border-b border-sky-100 bg-sky-50/70 px-4 py-2 text-[11px] leading-relaxed text-sky-900">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500" />
                        <span>
                          这 3 门内置示例课仅做示范用，可随时单个或全部删去。要体验完整 AI 辅助功能，请在右上方配置 Key 并导入要复习的课程。
                        </span>
                      </div>
                    )}

                    {/* Group Color Picker Pop-Down */}
                    {isPickingGroupColor && (
                      <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
                        <div className="mb-1.5 text-[11px] font-bold text-slate-500">
                          一键设置「{group.groupName}」全部分组图标颜色：
                        </div>
                        <ColorSwatchPicker
                          value={group.color}
                          onChange={(hex) => onRecolorGroup(group.groupName, hex)}
                          compact
                        />
                      </div>
                    )}

                    {/* Chapters Inside Group */}
                    <div className="divide-y divide-slate-100">
                      {group.items.map((course) => {
                        const isActive = course.id === activeCourseId;
                        const cColor = resolveCourseIconColor(course);
                        const cColorKey = `course:${course.id}`;
                        const isPickingItemColor = colorPickerTarget === cColorKey;

                        return (
                          <div key={course.id} className="px-4 py-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectCourse(course.id);
                                  onClose();
                                }}
                                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                              >
                                <CourseIcon color={cColor} size="sm" />
                                <span className="truncate text-xs font-bold text-slate-800 hover:text-sky-700 sm:text-sm">
                                  {course.title}
                                </span>
                                {isActive && (
                                  <span className="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-700">
                                    当前
                                  </span>
                                )}
                                <span className="hidden shrink-0 text-[11px] text-slate-400 tabular-nums sm:inline">
                                  {course.concepts.length} 考点
                                </span>
                              </button>

                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setColorPickerTarget(isPickingItemColor ? null : cColorKey)
                                  }
                                  title="单独修改该章图标颜色"
                                  className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                                >
                                  <span
                                    className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15"
                                    style={{ backgroundColor: cColor }}
                                  />
                                </button>
                                {!group.isDemoGroup && (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateCourseMeta(course.id, { group: null })}
                                    title="移出此分组"
                                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                                  >
                                    <FolderOutput className="h-3 w-3" />
                                    <span>移出</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onDeleteCourse(course.id)}
                                  title={course.isPreset ? '删去此示例课程' : '删除此导入课件'}
                                  className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            {isPickingItemColor && (
                              <div className="mt-2 rounded-xl bg-slate-50 p-2.5">
                                <ColorSwatchPicker
                                  value={cColor}
                                  onChange={(hex) =>
                                    onUpdateCourseMeta(course.id, { iconColor: hex })
                                  }
                                  compact
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {/* Standalone / Ungrouped Courses */}
          <section className="space-y-2.5">
            <h4 className="text-xs font-extrabold tracking-wider text-slate-500">
              独立课程 / 未分组课件
            </h4>

            {ungroupedCourses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-5 text-center text-xs text-slate-400">
                全部课程都已收纳进分组，顶部栏非常整洁 ✨
              </div>
            ) : (
              <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
                {ungroupedCourses.map((course) => {
                  const isActive = course.id === activeCourseId;
                  const cColor = resolveCourseIconColor(course);
                  const cColorKey = `course:${course.id}`;
                  const isPickingColor = colorPickerTarget === cColorKey;

                  return (
                    <div key={course.id} className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setColorPickerTarget(isPickingColor ? null : cColorKey)
                            }
                            title="点击自定义图标颜色"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/70 transition-colors hover:border-sky-300 hover:bg-sky-50/50"
                          >
                            <CourseIcon color={cColor} size="md" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectCourse(course.id);
                              onClose();
                            }}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="flex items-center gap-2">
                              <span className="truncate text-sm font-bold text-slate-900 hover:text-sky-700">
                                {course.title}
                              </span>
                              {isActive && (
                                <span className="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-sky-700">
                                  当前
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 tabular-nums">
                              {course.isPreset ? '内置示例课' : '导入课件'} ·{' '}
                              {course.concepts.length} 考点
                            </p>
                          </button>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setColorPickerTarget(isPickingColor ? null : cColorKey)
                            }
                            title="自定义图标颜色"
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                              isPickingColor
                                ? 'border-slate-700 bg-slate-50 text-slate-900'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:text-sky-700'
                            }`}
                          >
                            <Palette className="h-3 w-3" />
                            <span>改色</span>
                          </button>

                          {userGroupNames.length > 0 && (
                            <select
                              aria-label={`将 ${course.title} 收纳到分组`}
                              value=""
                              onChange={(e) => {
                                const targetGroup = e.target.value;
                                if (targetGroup) {
                                  onUpdateCourseMeta(course.id, { group: targetGroup });
                                }
                              }}
                              className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 outline-none hover:border-sky-300 hover:bg-sky-50/60"
                            >
                              <option value="">收纳到分组…</option>
                              {userGroupNames.map((g) => (
                                <option key={g} value={g}>
                                  {g}
                                </option>
                              ))}
                            </select>
                          )}

                          <button
                            type="button"
                            onClick={() => onDeleteCourse(course.id)}
                            title={course.isPreset ? '删去此示例课程' : '删除导入课程'}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {isPickingColor && (
                        <div className="mt-2.5 rounded-xl bg-slate-50 p-2.5">
                          <ColorSwatchPicker
                            value={cColor}
                            onChange={(hex) =>
                              onUpdateCourseMeta(course.id, { iconColor: hex })
                            }
                            compact
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 bg-slate-50/75 px-5 py-3 sm:flex-nowrap sm:px-6">
          <span className="min-w-0 text-[11px] font-medium text-slate-500">
            收纳分组与图标配色均自动保存在本地，备份 JSON 时同步保留
          </span>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full bg-gradient-to-r from-sky-500 to-teal-500 px-5 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-xs transition-colors hover:from-sky-600 hover:to-teal-600"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
};
