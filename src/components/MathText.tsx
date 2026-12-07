import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
  blockFormulaClassName?: string;
  inline?: boolean;
}

interface Segment {
  type: 'text' | 'inline-math' | 'block-math';
  value: string;
}

function renderLatex(formula: string, displayMode: boolean): string {
  try {
    return katex.renderToString(formula, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return formula;
  }
}

function sanitizeFormulaForKatex(formula: string): string {
  let cleaned = formula.trim().replace(/^\$\$?/, '').replace(/\$\$?$/, '').trim();
  // Replace range tilde between alphanumerics (e.g., D7H~D0H, 0~5V) with \sim instead of LaTeX space
  cleaned = cleaned.replace(/([A-Za-z0-9])~([A-Za-z0-9])/gu, '$1\\sim $2');
  // Wrap bare CJK runs (requiring at least one Han character, never ASCII parentheses) in \text{...}
  cleaned = cleaned.replace(
    /(\\text\{[^}]*\})|([\p{Script=Han}][\p{Script=Han}，。、；：（）]*)/gu,
    (match, existingText, hanRun) => {
      if (existingText) return existingText;
      return `\\text{${hanRun}}`;
    },
  );
  return cleaned;
}

/**
 * Automatically shrinks wide display formulas slightly on narrow screens so the
 * full equation remains readable without clipping, falling back to smooth
 * horizontal scroll only for extraordinarily long expressions.
 */
const AutoFitDisplayFormula: React.FC<{ html: string; className?: string }> = React.memo(
  ({ html, className = '' }) => {
    const outerRef = useRef<HTMLDivElement | null>(null);
    const innerRef = useRef<HTMLDivElement | null>(null);
    const [fontScale, setFontScale] = useState(1);

    useLayoutEffect(() => {
      const outer = outerRef.current;
      const inner = innerRef.current;
      if (!outer || !inner) return;

      const recompute = () => {
        // Reset scale momentarily to measure natural formula width accurately
        inner.style.fontSize = '100%';
        const available = outer.clientWidth - 4;
        const natural = inner.scrollWidth;
        if (available > 0 && natural > available) {
          const next = Math.max(0.68, Math.floor((available / natural) * 100) / 100);
          setFontScale(next);
          inner.style.fontSize = `${Math.round(next * 100)}%`;
        } else {
          setFontScale(1);
          inner.style.fontSize = '100%';
        }
      };

      recompute();

      if (typeof ResizeObserver !== 'undefined') {
        let rafId = 0;
        const ro = new ResizeObserver(() => {
          if (rafId) window.cancelAnimationFrame(rafId);
          rafId = window.requestAnimationFrame(recompute);
        });
        ro.observe(outer);
        return () => {
          if (rafId) window.cancelAnimationFrame(rafId);
          ro.disconnect();
        };
      }
      window.addEventListener('resize', recompute);
      return () => window.removeEventListener('resize', recompute);
    }, [html]);

    return (
      <div
        ref={outerRef}
        className={`w-full overflow-x-auto ${className}`}
      >
        <div
          ref={innerRef}
          style={{ fontSize: `${Math.round(fontScale * 100)}%` }}
          className="inline-block min-w-full text-center"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    );
  },
);

/**
 * Normalize standard LaTeX delimiters `\[...\]` and `\(...\)` into `$$...$$` / `$...$`
 * while preserving escaped characters and avoiding false triggers.
 */
function normalizeMathDelimiters(input: string): string {
  return input
    .replace(/\\\[([\s\S]+?)\\\]/gu, (_, inner: string) => `$$${inner.trim()}$$`)
    .replace(/\\\(([^\n]+?)\\\)/gu, (_, inner: string) => `$${inner.trim()}$`);
}

function tokenizeInlineMath(input: string): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  const len = input.length;
  let buffer = '';

  const flushText = () => {
    if (buffer) {
      segments.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  while (i < len) {
    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        flushText();
        segments.push({ type: 'inline-math', value: input.slice(i + 2, end).trim() });
        i = end + 2;
        continue;
      }
    } else if (input[i] === '$' && input[i - 1] !== '\\') {
      let end = i + 1;
      while (end < len) {
        if (input[end] === '$' && input[end - 1] !== '\\') {
          break;
        }
        if (input[end] === '\n') {
          end = -1;
          break;
        }
        end++;
      }
      if (end > i + 1 && end < len) {
        flushText();
        segments.push({ type: 'inline-math', value: input.slice(i + 1, end).trim() });
        i = end + 1;
        continue;
      }
    }
    buffer += input[i];
    i++;
  }

  flushText();
  return segments;
}

function renderCodeAndPlain(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, pIdx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={`${keyPrefix}-c-${pIdx}`}
          className="rounded-md bg-sky-100/80 px-1.5 py-0.5 font-mono text-[0.9em] text-sky-900"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${pIdx}`}>{part}</React.Fragment>;
  });
}

/**
 * Renders a single line containing `**bold**`, inline `$...$` math, and `` `code` ``.
 * Crucially, inline math spans are protected FIRST so `*` characters inside LaTeX
 * (or bold spans wrapping `$...$`) never break math parsing into raw `$...` text.
 */
function renderRichLine(line: string, keyPrefix: string): React.ReactNode[] {
  const mathTokens = tokenizeInlineMath(line);
  // Replace inline-math segments with safe sentinel tokens before splitting **bold**
  const mathHtmlMap: string[] = [];
  const placeholderText = mathTokens
    .map((seg) => {
      if (seg.type === 'inline-math') {
        const tokenIdx = mathHtmlMap.length;
        mathHtmlMap.push(renderLatex(sanitizeFormulaForKatex(seg.value), false));
        return `\uE000MATH${tokenIdx}\uE001`;
      }
      return seg.value;
    })
    .join('');

  const renderWithSentinels = (fragment: string, fragKey: string): React.ReactNode[] => {
    const pieces = fragment.split(/(\uE000MATH\d+\uE001)/g);
    return pieces.flatMap((piece, pIdx) => {
      const m = piece.match(/^\uE000MATH(\d+)\uE001$/);
      if (m) {
        const html = mathHtmlMap[Number(m[1])] ?? '';
        return (
          <span
            key={`${fragKey}-im-${pIdx}`}
            className="mx-0.5 inline-block align-baseline text-slate-900"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      }
      if (!piece) return [];
      return renderCodeAndPlain(piece, `${fragKey}-p-${pIdx}`);
    });
  };

  const boldParts = placeholderText.split(/(\*\*[^*\n]+\*\*)/g);
  return boldParts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-slate-900">
          {renderWithSentinels(part.slice(2, -2), `${keyPrefix}-bi-${idx}`)}
        </strong>
      );
    }
    return (
      <React.Fragment key={`${keyPrefix}-r-${idx}`}>
        {renderWithSentinels(part, `${keyPrefix}-ri-${idx}`)}
      </React.Fragment>
    );
  });
}

function splitBlockMath(input: string): { type: 'block-math' | 'prose'; value: string }[] {
  const normalized = normalizeMathDelimiters(input);
  const out: { type: 'block-math' | 'prose'; value: string }[] = [];
  let i = 0;
  let buf = '';
  const flush = () => {
    if (buf) {
      out.push({ type: 'prose', value: buf });
      buf = '';
    }
  };
  while (i < normalized.length) {
    if (normalized[i] === '$' && normalized[i + 1] === '$') {
      const end = normalized.indexOf('$$', i + 2);
      if (end !== -1) {
        flush();
        out.push({ type: 'block-math', value: normalized.slice(i + 2, end).trim() });
        i = end + 2;
        continue;
      }
    }
    buf += normalized[i];
    i++;
  }
  flush();
  return out;
}

export const MathText: React.FC<MathTextProps> = React.memo(({
  text,
  className = '',
  blockFormulaClassName = '',
  inline = false,
}) => {
  const isInline = inline || /\binline\b/.test(className);

  const rendered = useMemo(() => {
    if (!text) return null;
    const chunks = splitBlockMath(text);
    return chunks.map((chunk, idx) => {
      if (chunk.type === 'block-math') {
        const html = renderLatex(sanitizeFormulaForKatex(chunk.value), true);
        return (
          <div
            key={`bm-${idx}`}
            className={`my-2.5 rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50/80 via-white to-teal-50/60 px-2.5 py-2.5 shadow-xs sm:px-4 ${blockFormulaClassName}`}
          >
            <AutoFitDisplayFormula html={html} />
          </div>
        );
      }

      const lines = chunk.value.split('\n');
      return (
        <React.Fragment key={`tx-${idx}`}>
          {lines.map((line, lIdx) => {
            const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
            if (headingMatch) {
              return (
                <span
                  key={`ln-${idx}-${lIdx}`}
                  className="mt-2.5 mb-1 block font-extrabold text-slate-900 first:mt-0"
                >
                  {renderRichLine(headingMatch[1].trim(), `${idx}-${lIdx}`)}
                </span>
              );
            }
            const prevWasHeading = lIdx > 0 && /^#{1,4}\s+/.test(lines[lIdx - 1]);
            return (
              <React.Fragment key={`ln-${idx}-${lIdx}`}>
                {lIdx > 0 && !prevWasHeading && <br />}
                {renderRichLine(line, `${idx}-${lIdx}`)}
              </React.Fragment>
            );
          })}
        </React.Fragment>
      );
    });
  }, [text, blockFormulaClassName]);

  if (isInline) {
    return <span className={`leading-relaxed ${className}`}>{rendered}</span>;
  }
  return <div className={`leading-relaxed ${className}`}>{rendered}</div>;
});

export const FormulaBadge: React.FC<{ formula: string; display?: boolean; className?: string }> = React.memo(({
  formula,
  display = false,
  className = '',
}) => {
  const html = useMemo(() => {
    return renderLatex(sanitizeFormulaForKatex(formula), display);
  }, [formula, display]);

  if (display) {
    return <AutoFitDisplayFormula html={html} className={className} />;
  }
  return (
    <span
      className={`inline-block align-baseline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});
