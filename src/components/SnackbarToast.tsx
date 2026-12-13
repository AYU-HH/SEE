import { useEffect, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import type { SnackbarState } from '../hooks/useBudgetStore';

interface SnackbarToastProps {
  snackbar: SnackbarState | null;
  onUndo: () => void;
  onDismiss: () => void;
}

export function SnackbarToast({ snackbar, onUndo, onDismiss }: SnackbarToastProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (snackbar) {
      setIsVisible(true);
      setIsExiting(false);
    } else if (isVisible) {
      setIsExiting(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        onDismiss();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [snackbar, isVisible, onDismiss]);

  useEffect(() => {
    if (!snackbar || !isVisible) return;
    const timer = window.setTimeout(() => {
      setIsExiting(true);
      const dismissTimer = setTimeout(() => {
        setIsVisible(false);
        onDismiss();
      }, 200);
      return () => clearTimeout(dismissTimer);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [snackbar, isVisible, onDismiss]);

  if (!isVisible || !snackbar) return null;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-[398px] pointer-events-none">
      <div
        role="status"
        className={`pointer-events-auto liquid-glass-strong rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 shadow-xl ${
          isExiting ? 'toast-exit' : 'toast-enter'
        }`}
      >
        <p className="text-xs font-medium text-[var(--text-primary)] truncate">
          {snackbar.message}
        </p>

        <div className="flex items-center gap-1.5 shrink-0">
          {snackbar.canUndo && (
            <button
              type="button"
              onClick={() => {
                onUndo();
                onDismiss();
              }}
              data-testid="snackbar_undo_btn"
              className="press-scale inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-bold"
            >
              <RotateCcw className="w-3 h-3" />
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="p-1 rounded-full text-[var(--text-secondary)] hover:bg-slate-500/15"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
