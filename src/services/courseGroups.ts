import type { Course, CourseAccent } from '../types';
import { resolveCourseIconColor } from '../components/theme';

export const DEMO_COURSE_GROUP = '示例课程';

export type NavbarCourseItem =
  | {
      kind: 'single';
      course: Course;
      iconColor: string;
    }
  | {
      kind: 'group';
      groupName: string;
      courses: Course[];
      accent: CourseAccent;
      iconColor: string;
    };

export interface AutoGroupSuggestion {
  groupName: string;
  courseIds: string[];
  titles: string[];
  iconColor: string;
}

const GENERIC_PREFIX_BLOCKLIST = new Set([
  'chapter',
  'ch',
  'chap',
  'lesson',
  'lecture',
  'unit',
  'part',
  'ppt',
  'pdf',
  'doc',
  '课件',
  '复习',
  '笔记',
  '资料',
  '讲义',
  '总结',
  '期末',
  '专题',
  '习题',
  '试卷',
  '我的',
]);

export function normalizeGroupName(name?: string): string | undefined {
  const trimmed = (name ?? '').trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function getExistingGroups(courses: Course[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const course of courses) {
    const g = normalizeGroupName(course.group);
    if (g && !seen.has(g)) {
      seen.add(g);
      result.push(g);
    }
  }
  return result;
}

export function getGroupColorMap(courses: Course[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const course of courses) {
    const g = normalizeGroupName(course.group);
    if (g && !map[g]) {
      map[g] = resolveCourseIconColor(course);
    }
  }
  return map;
}

/**
 * Collapses courses sharing the same `group` into a single folder item in the
 * top navbar, preserving first-seen display order while keeping standalone
 * courses as direct pills.
 */
export function buildNavbarCourseItems(courses: Course[]): NavbarCourseItem[] {
  const items: NavbarCourseItem[] = [];
  const groupBuckets = new Map<string, Extract<NavbarCourseItem, { kind: 'group' }>>();

  for (const course of courses) {
    const groupName = normalizeGroupName(course.group);
    if (!groupName) {
      items.push({
        kind: 'single',
        course,
        iconColor: resolveCourseIconColor(course),
      });
      continue;
    }

    const existing = groupBuckets.get(groupName);
    if (existing) {
      existing.courses.push(course);
    } else {
      const bucket: Extract<NavbarCourseItem, { kind: 'group' }> = {
        kind: 'group',
        groupName,
        courses: [course],
        accent: course.accent,
        iconColor: resolveCourseIconColor(course),
      };
      groupBuckets.set(groupName, bucket);
      items.push(bucket);
    }
  }

  return items;
}

/**
 * Extracts a likely subject prefix from chapter-numbered filenames/titles like
 * "单片机4-2中断系统", "单片机2 第二章 基本结构", "物理化学-热力学".
 */
export function extractSubjectPrefix(title: string): string | null {
  const cleaned = title
    .replace(/（.*?）|\(.*?\)/g, ' ')
    .replace(/\.(pdf|pptx?|docx|md|txt)$/i, '')
    .trim();
  if (!cleaned) return null;

  // Match leading subject words before chapter numbers / digits / separators
  const primaryMatch =
    /^([\u4e00-\u9fa5A-Za-z]{2,12}?)(?=\s*(?:第[一二三四五六七八九十百\d]+[章讲节篇单元]|ch(?:apter)?\.?\s*\d+|\d+|[-_—–·•:：/]))/i.exec(
      cleaned
    );
  const fallbackMatch = !primaryMatch ? /^([\u4e00-\u9fa5A-Za-z]{2,10})\s+\S/.exec(cleaned) : null;
  const prefix = (primaryMatch?.[1] ?? fallbackMatch?.[1])?.trim();
  if (!prefix || prefix.length < 2) return null;
  if (GENERIC_PREFIX_BLOCKLIST.has(prefix.toLowerCase())) return null;
  return prefix;
}

/**
 * Finds sets of 2+ ungrouped courses that clearly belong to the same subject
 * (e.g. multiple chapters of the same PPT series), enabling 1-click tidying.
 */
export function detectAutoGroupSuggestions(courses: Course[]): AutoGroupSuggestion[] {
  const buckets = new Map<string, Course[]>();

  for (const course of courses) {
    if (normalizeGroupName(course.group)) continue;
    const prefix = extractSubjectPrefix(course.title);
    if (!prefix) continue;
    const arr = buckets.get(prefix) ?? [];
    arr.push(course);
    buckets.set(prefix, arr);
  }

  const suggestions: AutoGroupSuggestion[] = [];
  for (const [groupName, list] of buckets.entries()) {
    if (list.length >= 2) {
      suggestions.push({
        groupName,
        courseIds: list.map((c) => c.id),
        titles: list.map((c) => c.title),
        iconColor: resolveCourseIconColor(list[0]),
      });
    }
  }

  return suggestions;
}

/**
 * When importing a new PPT, suggests an existing group if the filename starts
 * with or contains that group name.
 */
export function guessMatchingGroup(title: string, existingGroups: string[]): string | undefined {
  const normalizedTitle = title.trim().toLowerCase();
  if (!normalizedTitle) return undefined;

  // Prefer longest matching existing group prefix
  const sorted = [...existingGroups].sort((a, b) => b.length - a.length);
  for (const g of sorted) {
    if (normalizedTitle.startsWith(g.toLowerCase())) {
      return g;
    }
  }
  return undefined;
}
