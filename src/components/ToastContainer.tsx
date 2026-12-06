import React from 'react';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { ToastItem } from '../types';

interface ToastContainerProps {
  toasts: ToastItem[];
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed right-5 bottom-5 z-50 flex flex-col gap-2.5">
      {toasts.map((toast) => {
        const styles =
          toast.type === 'success'
            ? 'border-emerald-200 bg-white/95 text-emerald-900 shadow-emerald-500/15'
            : toast.type === 'warning'
              ? 'border-amber-200 bg-white/95 text-amber-900 shadow-amber-500/15'
              : 'border-sky-200 bg-white/95 text-sky-900 shadow-sky-500/15';

        return (
          <div
            key={toast.id}
            className={`animate-fade-up pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${styles}`}
          >
            {toast.type === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />}
            {toast.type === 'warning' && <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />}
            {toast.type === 'info' && <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />}
            <span className="leading-snug">{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
};
