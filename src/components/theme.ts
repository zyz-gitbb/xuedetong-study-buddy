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
