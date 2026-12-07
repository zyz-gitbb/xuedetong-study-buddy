import React from 'react';
import { Check, Palette } from 'lucide-react';
import { ICON_COLOR_SWATCHES, hexToRgba, normalizeHexColor } from './theme';

interface CourseIconProps {
  color: string;
  active?: boolean;
  variant?: 'book' | 'folder';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CourseIconProps['size']>, string> = {
  sm: 'h-4 w-4',
  md: 'h-[18px] w-[18px]',
  lg: 'h-5 w-5',
};

/**
 * Unified duotone vector icon for all courses and grouped course collections.
 * Supports arbitrary custom hex colors while staying crisp on active gradient pills.
 */
export const CourseIcon: React.FC<CourseIconProps> = ({
  color,
  active = false,
  variant = 'book',
  size = 'sm',
  className = '',
}) => {
  const safeColor = normalizeHexColor(color) ?? '#0ea5e9';
  const strokeColor = active ? '#ffffff' : safeColor;
  const fillSoft = active ? 'rgba(255, 255, 255, 0.22)' : hexToRgba(safeColor, 0.16);
  const accentFill = active ? '#ffffff' : safeColor;

  if (variant === 'folder') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 ${SIZE_CLASSES[size]} ${className}`}
      >
        {/* Back stack tab */}
        <path
          d="M3.5 7.5C3.5 6.12 4.62 5 6 5H9.6C10.22 5 10.81 5.29 11.19 5.78L12.1 6.95C12.39 7.31 12.82 7.52 13.28 7.52H18C19.38 7.52 20.5 8.64 20.5 10.02V16.8C20.5 18.18 19.38 19.3 18 19.3H6C4.62 19.3 3.5 18.18 3.5 16.8V7.5Z"
          fill={fillSoft}
          stroke={strokeColor}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Crisp front highlight bar */}
        <path
          d="M7.5 13.4H16.5"
          stroke={accentFill}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M7.5 16.1H13"
          stroke={accentFill}
          strokeWidth="1.75"
          strokeLinecap="round"
          opacity={active ? 0.85 : 0.72}
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Rounded notebook cover */}
      <rect
        x="4.25"
        y="3.5"
        width="15.5"
        height="17"
        rx="3.2"
        fill={fillSoft}
        stroke={strokeColor}
        strokeWidth="1.9"
      />
      {/* Left spine */}
      <path
        d="M8.5 3.8V20.2"
        stroke={strokeColor}
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      {/* Bookmark ribbon */}
      <path
        d="M12.8 3.6H16.4V10.4L14.6 9.05L12.8 10.4V3.6Z"
        fill={accentFill}
      />
      {/* Subtle page accent lines */}
      <path
        d="M11.6 14.2H16.4"
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity={active ? 0.9 : 0.75}
      />
    </svg>
  );
};

interface ColorSwatchPickerProps {
  value: string;
  onChange: (hex: string) => void;
  compact?: boolean;
}

/**
 * Curated vibrant color swatches + full-spectrum native custom color picker.
 */
export const ColorSwatchPicker: React.FC<ColorSwatchPickerProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const normalized = normalizeHexColor(value) ?? '#0ea5e9';
  const isPreset = ICON_COLOR_SWATCHES.some((s) => s.hex.toLowerCase() === normalized);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {ICON_COLOR_SWATCHES.map((swatch) => {
        const selected = swatch.hex.toLowerCase() === normalized;
        return (
          <button
            key={swatch.hex}
            type="button"
            title={swatch.label}
            aria-label={`选择颜色：${swatch.label}`}
            onClick={() => onChange(swatch.hex)}
            className={`relative flex items-center justify-center rounded-full transition-transform hover:scale-110 ${
              compact ? 'h-6 w-6' : 'h-7 w-7'
            } ${selected ? 'ring-2 ring-slate-700 ring-offset-2' : 'ring-1 ring-black/10'}`}
            style={{ backgroundColor: swatch.hex }}
          >
            {selected && <Check className="h-3.5 w-3.5 text-white drop-shadow-xs" strokeWidth={3} />}
          </button>
        );
      })}

      {/* Full custom color picker */}
      <label
        title="自定义任意图标颜色"
        className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-bold transition-colors ${
          compact ? 'h-6 px-2 text-[11px]' : 'h-7'
        } ${
          !isPreset
            ? 'border-slate-700 bg-slate-50 text-slate-800 ring-2 ring-slate-200'
            : 'border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50/60 hover:text-sky-700'
        }`}
      >
        <span
          className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-black/10"
          style={
            !isPreset
              ? { backgroundColor: normalized }
              : {
                  background:
                    'conic-gradient(from 0deg, #f43f5e, #f59e0b, #10b981, #0ea5e9, #6366f1, #ec4899, #f43f5e)',
                }
          }
        />
        <Palette className="h-3 w-3 shrink-0" />
        <span>{!isPreset ? normalized.toUpperCase() : '自定义'}</span>
        <input
          type="color"
          aria-label="自定义图标颜色"
          value={normalized}
          onChange={(e) => onChange(e.target.value)}
          className="sr-only"
        />
      </label>
    </div>
  );
};
