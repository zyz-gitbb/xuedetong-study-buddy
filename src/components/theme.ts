import type { CSSProperties } from 'react';
import { CourseAccent, MasteryLevel } from '../types';

export interface AccentPalette {
  gradient: string;
  softBg: string;
  pillBg: string;
  pillText: string;
  border: string;
  ring: string;
  button: string;
  strokeHex: string;
}

export const ACCENT_PALETTES: Record<CourseAccent, AccentPalette> = {
  sky: {
    gradient: 'from-sky-500 via-cyan-500 to-teal-400',
    softBg: 'bg-sky-50/90',
    pillBg: 'bg-sky-100/90',
    pillText: 'text-sky-700',
    border: 'border-sky-200/80',
    ring: 'ring-sky-400/40',
    button: 'bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-600 hover:to-cyan-600 text-white shadow-sky-500/25',
    strokeHex: '#0ea5e9',
  },
  teal: {
    gradient: 'from-teal-500 via-emerald-500 to-cyan-400',
    softBg: 'bg-teal-50/90',
    pillBg: 'bg-teal-100/90',
    pillText: 'text-teal-700',
    border: 'border-teal-200/80',
    ring: 'ring-teal-400/40',
    button: 'bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white shadow-teal-500/25',
    strokeHex: '#14b8a6',
  },
  amber: {
    gradient: 'from-amber-500 via-orange-500 to-rose-400',
    softBg: 'bg-amber-50/90',
    pillBg: 'bg-amber-100/90',
    pillText: 'text-amber-800',
    border: 'border-amber-200/80',
    ring: 'ring-amber-400/40',
    button: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/25',
    strokeHex: '#f59e0b',
  },
  indigo: {
    gradient: 'from-indigo-500 via-blue-500 to-sky-400',
    softBg: 'bg-indigo-50/90',
    pillBg: 'bg-indigo-100/90',
    pillText: 'text-indigo-700',
    border: 'border-indigo-200/80',
    ring: 'ring-indigo-400/40',
    button: 'bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white shadow-indigo-500/25',
    strokeHex: '#6366f1',
  },
  rose: {
    gradient: 'from-rose-500 via-pink-500 to-amber-400',
    softBg: 'bg-rose-50/90',
    pillBg: 'bg-rose-100/90',
    pillText: 'text-rose-700',
    border: 'border-rose-200/80',
    ring: 'ring-rose-400/40',
    button: 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-rose-500/25',
    strokeHex: '#f43f5e',
  },
};

export const MASTERY_META: Record<
  MasteryLevel,
  { label: string; dot: string; badge: string; bar: string }
> = {
  weak: {
    label: '高危薄弱',
    dot: 'bg-rose-500',
    badge: 'bg-rose-50 text-rose-700 border-rose-200/90',
    bar: 'bg-rose-400',
  },
  learning: {
    label: '待巩固',
    dot: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-800 border-amber-200/90',
    bar: 'bg-amber-400',
  },
  mastered: {
    label: '已掌握',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
    bar: 'bg-emerald-500',
  },
};

export interface IconColorSwatch {
  hex: string;
  label: string;
  accent: CourseAccent;
}

export const ICON_COLOR_SWATCHES: IconColorSwatch[] = [
  { hex: '#0ea5e9', label: '北化晴空蓝', accent: 'sky' },
  { hex: '#14b8a6', label: '清爽薄荷青', accent: 'teal' },
  { hex: '#6366f1', label: '静谧学霸紫', accent: 'indigo' },
  { hex: '#f59e0b', label: '活力暖阳橙', accent: 'amber' },
  { hex: '#f43f5e', label: '热情珊瑚粉', accent: 'rose' },
  { hex: '#10b981', label: '清新翡翠绿', accent: 'teal' },
  { hex: '#8b5cf6', label: '灵感鸢尾紫', accent: 'indigo' },
  { hex: '#ec4899', label: '元气樱花粉', accent: 'rose' },
];

const HEX_COLOR_RE = /^#([0-9a-fA-F]{6})$/;

export function normalizeHexColor(color?: string): string | undefined {
  if (!color) return undefined;
  const trimmed = color.trim();
  if (HEX_COLOR_RE.test(trimmed)) return trimmed.toLowerCase();
  const shortMatch = /^#([0-9a-fA-F]{3})$/.exec(trimmed);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].split('');
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return undefined;
}

export function resolveCourseIconColor(course: { accent: CourseAccent; iconColor?: string }): string {
  return normalizeHexColor(course.iconColor) ?? (ACCENT_PALETTES[course.accent] || ACCENT_PALETTES.sky).strokeHex;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function inferAccentFromHex(hex: string): CourseAccent {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return 'sky';

  const presetMatch = ICON_COLOR_SWATCHES.find((s) => s.hex.toLowerCase() === normalized);
  if (presetMatch) return presetMatch.accent;

  const { r, g, b } = hexToRgb(normalized);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  if (delta < 0.08) return 'sky';

  let hue = 0;
  if (max === rn) hue = ((gn - bn) / delta) % 6;
  else if (max === gn) hue = (bn - rn) / delta + 2;
  else hue = (rn - gn) / delta + 4;
  hue = Math.round(hue * 60);
  if (hue < 0) hue += 360;

  if (hue < 18 || hue >= 315) return 'rose';
  if (hue < 72) return 'amber';
  if (hue < 182) return 'teal';
  if (hue < 228) return 'sky';
  return 'indigo';
}

export function hexToRgba(hex: string, alpha: number): string {
  const normalized = normalizeHexColor(hex) ?? '#0ea5e9';
  const { r, g, b } = hexToRgb(normalized);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getRelativeLuminance(hex: string): number {
  const normalized = normalizeHexColor(hex) ?? '#0ea5e9';
  const { r, g, b } = hexToRgb(normalized);
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Returns an inline linear-gradient background for a custom iconColor when it
 * has enough contrast for crisp white pill text; returns undefined to fall back
 * to the standard Tailwind preset gradient.
 */
export function getCustomPillStyle(
  accent: CourseAccent,
  iconColor?: string
): CSSProperties | undefined {
  const normalized = normalizeHexColor(iconColor);
  if (!normalized) return undefined;
  const defaultHex = (ACCENT_PALETTES[accent] || ACCENT_PALETTES.sky).strokeHex.toLowerCase();
  if (normalized === defaultHex) return undefined;
  // Guard contrast: avoid white text on very light pastel/yellow hex colors
  if (getRelativeLuminance(normalized) > 0.45) return undefined;

  const { r, g, b } = hexToRgb(normalized);
  // Subtle lighter-vibrant companion stop for a lively pill sheen
  const r2 = Math.min(255, Math.round(r + (255 - r) * 0.2));
  const g2 = Math.min(255, Math.round(g + (255 - g) * 0.24));
  const b2 = Math.min(255, Math.round(b + (255 - b) * 0.28));
  return {
    backgroundImage: `linear-gradient(100deg, ${normalized}, rgb(${r2}, ${g2}, ${b2}))`,
  };
}
