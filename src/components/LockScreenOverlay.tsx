import { useState } from 'react';
import { Delete, Lock } from 'lucide-react';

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

  const handleDigit = (digit: string) => {
    if (enteredPin.length >= 4) return;
    setIsError(false);
    const updated = enteredPin + digit;
    setEnteredPin(updated);
    if (updated.length === 4) {
      const ok = onUnlock(updated);
      if (!ok) {
        setIsError(true);
        setTimeout(() => setEnteredPin(''), 250);
      }
    }
  };

  const handleBackspace = () => {
    setEnteredPin((prev) => prev.slice(0, -1));
    setIsError(false);
  };

  return (
    <div
      data-testid="lock_screen_overlay"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-[var(--bg-frame)] text-[var(--text-primary)]"
    >
      <div className="w-16 h-16 rounded-full bg-[var(--accent-primary)]/15 flex items-center justify-center mb-4">
        <Lock className="w-8 h-8 text-[var(--accent-primary)]" />
      </div>

      <h1 className="text-xl font-bold">Budget Calculator Locked</h1>
      <p className="text-xs text-[var(--text-secondary)] mt-1">
        Enter your 4-digit passcode to continue
      </p>

      {/* 4 PIN Dots */}
      <div className="flex items-center gap-4 my-6">
        {[0, 1, 2, 3].map((idx) => {
          const filled = idx < enteredPin.length;
          return (
            <span
              key={idx}
              className={`w-4 h-4 rounded-full transition-colors ${
                isError
                  ? 'bg-apple-red'
                  : filled
                  ? 'bg-[var(--accent-primary)]'
                  : 'bg-slate-500/30 border border-[var(--border-glass)]'
              }`}
            />
          );
        })}
      </div>

      {isError && (
        <p className="text-xs font-semibold text-apple-red mb-4">
          Incorrect passcode. Try again.
        </p>
      )}

      {/* Numeric Keypad */}
      <div className="w-64 space-y-3 mt-2">
        {KEYPAD_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="grid grid-cols-3 gap-4">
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
                    className="apple-press h-14 rounded-full flex items-center justify-center hover:bg-slate-500/15 text-[var(--text-primary)]"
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
                  className="apple-press h-14 rounded-full bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-xl font-semibold text-[var(--text-primary)] flex items-center justify-center"
                >
                  {key}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
