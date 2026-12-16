import React, { useEffect, useState } from 'react';
import { EXPENSE_CATEGORIES, ExpenseCategoryId } from '../types/budget';
import { parseToCents } from '../utils/currency';
import { ModalDialog } from './LiquidGlass';

interface CustomPresetModalProps {
  open: boolean;
  currencySymbol: string;
  onClose: () => void;
  onAdd: (name: string, amountCents: number, category: string) => void;
}

export function CustomPresetModal({
  open,
  currencySymbol,
  onClose,
  onAdd,
}: CustomPresetModalProps) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>(ExpenseCategoryId.FOOD);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setAmount('');
      setCategory(ExpenseCategoryId.FOOD);
      setError('');
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseToCents(amount);
    if (!name.trim()) {
      setError('Enter a template name.');
      return;
    }
    if (parsed === null || parsed <= 0) {
      setError('Enter a valid default amount.');
      return;
    }
    onAdd(name.trim(), parsed, category);
    onClose();
  };

  return (
    <ModalDialog open={open} title="Create Preset Template" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
            Template Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="e.g. Gym membership"
            data-testid="custom_preset_name_input"
            className="w-full px-3 py-3 rounded-xl text-sm bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
            Default Amount ({currencySymbol})
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError('');
            }}
            placeholder="0.00"
            data-testid="custom_preset_amount_input"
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
            data-testid="custom_preset_category_select"
            className="w-full px-3 py-3 rounded-xl text-sm bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.displayName}>
                {cat.icon} {cat.displayName}
              </option>
            ))}
          </select>
        </div>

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
            data-testid="save_custom_preset_btn"
            className="press-scale px-4 py-2 h-10 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-white"
          >
            Add Preset
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
