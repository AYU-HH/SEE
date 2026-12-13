import { useState, useEffect, useCallback } from 'react';
import { Delete, Lock, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

interface LockScreenOverlayProps {
  onUnlock: (pin: string) => boolean;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'Back'],
];

export function LockScreenOverlay({ onUnlock }: LockScreenOverlayProps) {
  const [enteredPin, setEnteredPin] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [attempts, setAttempts] = useState(0);

  // Announce state changes to screen readers
  const [announcement, setAnnouncement] = useState('');

  const announce = useCallback((message: string) => {
    setAnnouncement(message);
    // Clear after announcement is read
    setTimeout(() => setAnnouncement(''), 1000);
  }, []);

  // Handle keyboard input (digits, backspace, escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle if this overlay is active (we're mounted)
      if (e.key >= '0' && e.key <= '9' && enteredPin.length < 4) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        // ESC clears the current entry
        setEnteredPin('');
        setIsError(false);
        announce('Entry cleared');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enteredPin.length, announce]);

  const handleDigit = (digit: string) => {
    if (enteredPin.length >= 4) return;
    setIsError(false);
    setIsSuccess(false);
    const updated = enteredPin + digit;
    setEnteredPin(updated);
    announce(`Digit ${digit} entered, ${updated.length} of 4 digits`);

    if (updated.length === 4) {
      const ok = onUnlock(updated);
      if (ok) {
        setIsSuccess(true);
        announce('Correct passcode. Unlocked.');
      } else {
        setIsError(true);
        setAttempts((prev) => prev + 1);
        announce(`Incorrect passcode. Attempt ${attempts + 1} of 3. Try again.`);
        // Clear after brief error indication
        setTimeout(() => setEnteredPin(''), 250);
      }
    }
  };

  const handleBackspace = () => {
    if (enteredPin.length > 0) {
      setEnteredPin((prev) => prev.slice(0, -1));
      setIsError(false);
      setIsSuccess(false);
      announce('Digit removed');
    }
  };

  return (
    <div
      data-testid="lock_screen_overlay"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-[var(--bg-frame)] text-[var(--text-primary)]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lock-title"
      aria-describedby="lock-desc"
    >
      {/* ARIA Live region for screen reader announcements */}
      <div
        id="lock-announcer"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>

      <div className="w-16 h-16 rounded-full bg-[var(--accent-primary)]/15 flex items-center justify-center mb-4">
        <Lock className="w-8 h-8 text-[var(--accent-primary)]" />
      </div>

      <h1 id="lock-title" className="text-xl font-bold">Budget Calculator Locked</h1>
      <p id="lock-desc" className="text-xs text-[var(--text-secondary)] mt-1">
        Enter your 4-digit passcode to continue
      </p>

      {/* 4 PIN Dots with non-color indicators */}
      <div className="flex items-center gap-4 my-6" aria-label="Passcode entry progress">
        {[0, 1, 2, 3].map((idx) => {
          const filled = idx < enteredPin.length;
          return (
            <span
              key={idx}
              className={`w-4 h-4 rounded-full transition-all duration-200 ${
                isError
                  ? 'bg-apple-red animate-shake'
                  : isSuccess
                  ? 'bg-green-500'
                  : filled
                  ? 'bg-[var(--accent-primary)]'
                  : 'bg-slate-500/30 border border-[var(--border-glass)]'
              }`}
              aria-hidden="true"
            />
          );
        })}
      </div>

      {/* Error/Success status with icon + text (non-color-only) */}
      {isError && (
        <div
          className="flex items-center gap-2 text-xs font-semibold text-apple-red mb-4"
          role="alert"
          aria-live="assertive"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Incorrect passcode. Try again.</span>
        </div>
      )}

      {isSuccess && (
        <div
          className="flex items-center gap-2 text-xs font-semibold text-green-500 mb-4"
          role="status"
          aria-live="polite"
        >
          <CheckCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Unlocked successfully.</span>
        </div>
      )}

      {/* Attempts counter */}
      {attempts > 0 && !isSuccess && (
        <p className="text-[10px] text-[var(--text-secondary)] mb-2">
          Attempt {attempts} of 3
        </p>
      )}

      {/* Numeric Keypad */}
      <div className="w-64 space-y-3 mt-2" role="application" aria-label="Numeric keypad">
        {KEYPAD_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="grid grid-cols-3 gap-4" role="group">
            {row.map((key, colIdx) => {
              if (!key) {
                return <div key={`empty_${colIdx}`} />;
              }
              if (key === 'Back') {
                return (
                  <button
                    key="Back"
                    type="button"
                    onClick={handleBackspace}
                    aria-label="Backspace"
                    className="apple-press h-14 rounded-full flex items-center justify-center hover:bg-slate-500/15 text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:ring-offset-2 focus:ring-offset-[var(--bg-frame)]"
                  >
                    <Delete className="w-5 h-5" />
                  </button>
                );
              }
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleDigit(key)}
                  data-testid={`pin_key_${key}`}
                  className="apple-press h-14 rounded-full bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-xl font-semibold text-[var(--text-primary)] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:ring-offset-2 focus:ring-offset-[var(--bg-frame)]"
                >
                  {key}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Keyboard hint */}
      <p className="text-[10px] text-[var(--text-secondary)]/60 mt-4 text-center">
        Use number keys, Backspace to delete, Escape to clear
      </p>
    </div>
  );
}
