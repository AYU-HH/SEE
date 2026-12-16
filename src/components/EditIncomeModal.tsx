import React, { useEffect, useState } from 'react';
import { centsToDecimalString, parseToCents } from '../utils/currency';
import { ModalDialog } from './LiquidGlass';

interface EditIncomeModalProps {
  open: boolean;
  monthYear: string;
  currentIncomeCents: number;
  currencySymbol: string;
  onClose: () => void;
  onSave: (newIncomeCents: number) => void;
}

export function EditIncomeModal({
  open,
  monthYear,
  currentIncomeCents,
  currencySymbol,
  onClose,
  onSave,
}: EditIncomeModalProps) {
  const [incomeText, setIncomeText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setIncomeText(centsToDecimalString(currentIncomeCents));
      setError('');
    }
  }, [open, currentIncomeCents]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseToCents(incomeText);
    if (parsed === null || parsed <= 0) {
      setError('Enter a valid positive income amount.');
      return;
    }
    onSave(parsed);
    onClose();
  };

  return (
    <ModalDialog open={open} title="Update Monthly Income" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-[var(--text-secondary)]">
          Set the total income for budget period <strong className="text-[var(--text-primary)]">{monthYear}</strong>:
        </p>

        <div>
          <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
            Income ({currencySymbol})
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={incomeText}
            onChange={(e) => {
              setIncomeText(e.target.value);
              setError('');
            }}
            data-testid="edit_income_input"
            className="w-full px-3 py-3 rounded-xl text-sm font-semibold bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          />
          {error && <p className="mt-1 text-xs text-apple-red font-medium">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="press-scale px-4 py-2 h-10 rounded-xl text-xs font-semibold border border-[var(--border-glass)] text-[var(--text-secondary)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            data-testid="save_income_btn"
            className="press-scale px-4 py-2 h-10 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-white"
          >
            Save Income
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
