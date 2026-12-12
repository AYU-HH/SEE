import React, { useState } from 'react';
import { Calculator, ChevronDown, Clock, Plus, Repeat, RotateCcw, Zap } from 'lucide-react';
import { EXPENSE_CATEGORIES, getCategoryMeta } from '../types/budget';
import { formatCents } from '../utils/currency';
import {
  formatFullDateTime,
  formatTimeOnly,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from '../utils/dateFormatter';
import { LiquidGlassBadge, LiquidGlassCard } from './LiquidGlass';

interface AddExpenseCardProps {
  description: string;
  amount: string;
  selectedCategory: string;
  note: string;
  isRecurring: boolean;
  predictedAmountCents: number | null;
  currencySymbol: string;
  transactionTime: number | null;
  onDescriptionChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onCategoryChange: (category: string) => void;
  onNoteChange: (value: string) => void;
  onRecurringToggle: (value: boolean) => void;
  onTransactionTimeChange: (timestamp: number | null) => void;
  onApplyPredictedAmount: (cents: number) => void;
  onAddExpense: () => void;
  onOpenCalculator: () => void;
}

export function AddExpenseCard({
  description,
  amount,
  selectedCategory,
  note,
  isRecurring,
  predictedAmountCents,
  currencySymbol,
  transactionTime,
  onDescriptionChange,
  onAmountChange,
  onCategoryChange,
  onNoteChange,
  onRecurringToggle,
  onTransactionTimeChange,
  onApplyPredictedAmount,
  onAddExpense,
  onOpenCalculator,
}: AddExpenseCardProps) {
  const [showNoteField, setShowNoteField] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const catMeta = getCategoryMeta(selectedCategory);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddExpense();
  };

  return (
    <LiquidGlassCard testId="add_expense_card" className="p-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LiquidGlassBadge tintHex="#590907" className="w-7 h-7 rounded-full">
              <Plus className="w-4 h-4" />
            </LiquidGlassBadge>
            <span className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
              ADD EXPENSE
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowNoteField((v) => !v)}
            className="apple-press px-2.5 py-1 rounded-lg text-xs font-semibold text-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
          >
            {showNoteField ? 'Hide note' : '+ Add note'}
          </button>
        </div>

        {/* Description Input */}
        <div>
          <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
            DESCRIPTION
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="e.g. Coffee, Auto ride, Groceries..."
            data-testid="expense_description_input"
            className="w-full px-3 py-3 rounded-xl text-sm bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          />
        </div>

        {/* Predictive Amount Chip */}
        {predictedAmountCents !== null && (
          <button
            type="button"
            onClick={() => onApplyPredictedAmount(predictedAmountCents)}
            data-testid="predictive_amount_chip"
            className="apple-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] text-[11px] font-bold"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>
              Auto-fill previous amount: {formatCents(predictedAmountCents, currencySymbol)}
            </span>
          </button>
        )}

        {/* Amount Input + Calculator Button */}
        <div>
          <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
            AMOUNT ({currencySymbol})
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => onAmountChange(e.target.value)}
              placeholder="0.00"
              data-testid="expense_amount_input"
              className="w-full pl-3 pr-11 py-3 rounded-xl text-sm font-semibold bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
            <button
              type="button"
              onClick={onOpenCalculator}
              aria-label="Open calculator"
              data-testid="open_calculator_btn"
              className="apple-press absolute right-1.5 p-2 rounded-lg text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10"
            >
              <Calculator className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Optional Note Input */}
        {showNoteField && (
          <div>
            <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1.5">
              NOTE / MEMO (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder="e.g. Receipt #1234"
              data-testid="expense_note_input"
              className="w-full px-3 py-3 rounded-xl text-sm bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>
        )}

        {/* Transaction Date & Time Tile */}
        <div
          className={`rounded-xl border px-3 py-2 transition-colors ${
            transactionTime !== null
              ? 'bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/40'
              : 'bg-[var(--bg-surface-muted)] border-[var(--border-glass)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowTimePicker((v) => !v)}
              data-testid="pick_expense_time_btn"
              className="flex items-center gap-2 text-left flex-1 min-w-0"
            >
              <Clock className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
              <div className="min-w-0">
                <p className="text-[9px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
                  TRANSACTION DATE & TIME
                </p>
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {transactionTime !== null
                    ? formatFullDateTime(transactionTime)
                    : `Today, ${formatTimeOnly(Date.now())} (Now)`}
                </p>
              </div>
            </button>

            {transactionTime !== null && (
              <button
                type="button"
                onClick={() => {
                  onTransactionTimeChange(null);
                  setShowTimePicker(false);
                }}
                className="apple-press inline-flex items-center gap-1 px-2 py-1 rounded-md bg-red-500/15 text-apple-red text-[10px] font-bold shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          {showTimePicker && (
            <div className="mt-2 pt-2 border-t border-[var(--border-glass)]">
              <input
                type="datetime-local"
                value={toDateTimeLocalValue(transactionTime ?? Date.now())}
                onChange={(e) => {
                  const parsed = fromDateTimeLocalValue(e.target.value);
                  if (parsed !== null) {
                    onTransactionTimeChange(parsed);
                  }
                }}
                className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-[var(--bg-frame)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              />
            </div>
          )}
        </div>

        {/* Category Picker + Add Button */}
        <div className="flex items-stretch gap-2.5">
          <div className="relative flex-1 min-w-0">
            <div className="flex items-center justify-between h-12 px-3 rounded-xl bg-[var(--bg-surface-muted)] border border-[var(--border-glass)]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-lg leading-none">{catMeta.icon}</span>
                <div className="min-w-0">
                  <p className="text-[9px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
                    CATEGORY
                  </p>
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {catMeta.displayName}
                  </p>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
            </div>
            <select
              aria-label="Category"
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              data-testid="category_dropdown_select"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.displayName}>
                  {cat.icon} {cat.displayName}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            data-testid="add_expense_submit_btn"
            className="apple-press h-12 px-5 rounded-xl bg-[var(--accent-primary)] text-white text-sm font-bold inline-flex items-center gap-1.5 shadow-md shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>

        {/* Recurring Monthly Toggle */}
        <label className="flex items-center gap-2 pt-0.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isRecurring}
            onChange={(e) => onRecurringToggle(e.target.checked)}
            className="w-4 h-4 rounded accent-[var(--accent-primary)]"
          />
          <Repeat className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
          <span className="text-xs text-[var(--text-secondary)]">
            Recurring monthly expense (auto-materialize in next months)
          </span>
        </label>
      </form>
    </LiquidGlassCard>
  );
}
