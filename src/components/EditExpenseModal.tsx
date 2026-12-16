import React, { useEffect, useState } from 'react';
import { Repeat } from 'lucide-react';
import { type Expense, EXPENSE_CATEGORIES } from '../types/budget';
import { centsToDecimalString, parseToCents } from '../utils/currency';
import {
  fromDateTimeLocalValue,
  getCurrentMonthYear,
  toDateTimeLocalValue,
} from '../utils/dateFormatter';
import { ModalDialog } from './LiquidGlass';

interface EditExpenseModalProps {
  expense: Expense | null;
  currencySymbol: string;
  onClose: () => void;
  onSave: (updated: Expense) => void;
}

export function EditExpenseModal({
  expense,
  currencySymbol,
  onClose,
  onSave,
}: EditExpenseModalProps) {
  const [description, setDescription] = useState('');
  const [amountText, setAmountText] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [transactionTime, setTransactionTime] = useState(Date.now());
  const [error, setError] = useState('');

  useEffect(() => {
    if (expense) {
      setDescription(expense.description);
      setAmountText(centsToDecimalString(expense.amountCents));
      setCategory(expense.category);
      setNote(expense.note);
      setIsRecurring(expense.isRecurring);
      setTransactionTime(expense.createdAt);
      setError('');
    }
  }, [expense]);

  if (!expense) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCents = parseToCents(amountText);
    if (!description.trim()) {
      setError('Description cannot be empty.');
      return;
    }
    if (parsedCents === null || parsedCents <= 0) {
      setError('Enter a valid positive amount.');
      return;
    }

    const updatedMonthYear = getCurrentMonthYear(new Date(transactionTime));
    onSave({
      ...expense,
      description: description.trim(),
      amountCents: parsedCents,
      category,
      note: note.trim(),
      isRecurring,
      createdAt: transactionTime,
      monthYear: updatedMonthYear,
    });
    onClose();
  };

  return (
    <ModalDialog open={expense !== null} title="Edit Expense" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setError('');
            }}
            data-testid="edit_expense_desc_input"
            className="w-full px-3 py-3 rounded-xl text-sm bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
              Amount ({currencySymbol})
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={amountText}
              onChange={(e) => {
                setAmountText(e.target.value);
                setError('');
              }}
              data-testid="edit_expense_amount_input"
              className="w-full px-3 py-3 rounded-xl text-sm font-semibold bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-2.5 py-3 rounded-xl text-sm bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.displayName}>
                  {cat.icon} {cat.displayName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
            Note / Memo
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note..."
            className="w-full px-3 py-3 rounded-xl text-sm bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
            Transaction Date & Time
          </label>
          <input
            type="datetime-local"
            value={toDateTimeLocalValue(transactionTime)}
            onChange={(e) => {
              const parsed = fromDateTimeLocalValue(e.target.value);
              if (parsed !== null) setTransactionTime(parsed);
            }}
            data-testid="edit_expense_datetime_input"
            className="w-full px-3 py-3 rounded-xl text-xs bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          />
        </div>

        <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isRecurring}
            onChange={(e) => setIsRecurring(e.target.checked)}
            className="w-4 h-4 rounded accent-[var(--accent-primary)]"
          />
          <Repeat className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
          <span className="text-xs text-[var(--text-secondary)]">
            Recurring monthly expense
          </span>
        </label>

        {error && <p className="text-xs text-apple-red font-medium">{error}</p>}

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
            data-testid="save_edit_expense_btn"
            className="press-scale px-4 py-2 h-10 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-white"
          >
            Save Changes
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
