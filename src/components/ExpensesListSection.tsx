import {
  ArrowUpDown,
  Calendar,
  ChevronUp,
  Clock,
  MoreHorizontal,
  Pencil,
  ReceiptText,
  Repeat,
  Search,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';
import { Fragment, useState } from 'react';
import {
  type Expense,
  EXPENSE_CATEGORIES,
  getCategoryMeta,
  SORT_OPTION_LABELS,
  type SortOption,
} from '../types/budget';
import { formatCents } from '../utils/currency';
import { formatDayHeader, formatTransactionDateTime } from '../utils/dateFormatter';
import { LiquidGlassCard, ModalDialog } from './LiquidGlass';

// Number of category pills to show initially
const INITIAL_CATEGORY_PILLS = 3;

interface ExpensesListSectionProps {
  expenses: Expense[];
  currencySymbol: string;
  searchQuery: string;
  selectedCategoryFilter: string | null;
  sortOption: SortOption;
  onSearchQueryChange: (value: string) => void;
  onCategoryFilterChange: (category: string | null) => void;
  onSortOptionChange: (option: SortOption) => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expenseId: string) => void;
}

export function ExpensesListSection({
  expenses,
  currencySymbol,
  searchQuery,
  selectedCategoryFilter,
  sortOption,
  onSearchQueryChange,
  onCategoryFilterChange,
  onSortOptionChange,
  onEditExpense,
  onDeleteExpense,
}: ExpensesListSectionProps) {
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);

  const handleDeleteClick = (expense: Expense) => {
    setPendingDelete(expense);
  };

  const confirmDelete = () => {
    if (pendingDelete) {
      onDeleteExpense(pendingDelete.id);
      setPendingDelete(null);
    }
  };

  const cancelDelete = () => {
    setPendingDelete(null);
  };

  const isDateSorted = sortOption === 'DATE_DESC' || sortOption === 'DATE_ASC';

  const groupedByDay: { dayTitle: string; dayTotalCents: number; items: Expense[] }[] = [];
  if (isDateSorted) {
    const map = new Map<string, Expense[]>();
    for (const exp of expenses) {
      const title = formatDayHeader(exp.createdAt);
      const arr = map.get(title);
      if (arr) arr.push(exp);
      else map.set(title, [exp]);
    }
    map.forEach((items, dayTitle) => {
      groupedByDay.push({
        dayTitle,
        dayTotalCents: items.reduce((sum, item) => sum + item.amountCents, 0),
        items,
      });
    });
  } else if (expenses.length > 0) {
    groupedByDay.push({
      dayTitle: '',
      dayTotalCents: 0,
      items: expenses,
    });
  }

  // Categories to display (progressive disclosure)
  const displayCategories = showAllCategories
    ? EXPENSE_CATEGORIES
    : EXPENSE_CATEGORIES.slice(0, INITIAL_CATEGORY_PILLS);

  return (
    <Fragment>
      <LiquidGlassCard testId="expenses_list_section" className="p-4 space-y-3">
      {/* Header & Sort Select */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ReceiptText className="w-4 h-4 text-[var(--text-secondary)]" />
          <span className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            EXPENSES
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[var(--bg-surface-muted)] text-[11px] font-bold text-[var(--text-secondary)]">
            {expenses.length}
          </span>
        </div>

        <div className="relative">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[11px] font-semibold text-[var(--text-primary)]">
            <ArrowUpDown className="w-3 h-3 text-[var(--accent-primary)]" />
            <span>{SORT_OPTION_LABELS[sortOption]}</span>
          </div>
          <select
            aria-label="Sort expenses"
            value={sortOption}
            onChange={(e) => onSortOptionChange(e.target.value as SortOption)}
            data-testid="sort_expenses_select"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          >
            {(Object.keys(SORT_OPTION_LABELS) as SortOption[]).map((opt) => (
              <option key={opt} value={opt}>
                {SORT_OPTION_LABELS[opt]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
          placeholder="Search by description or note..."
          data-testid="search_expenses_input"
          className="w-full pl-9 pr-9 py-2 rounded-xl text-xs bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchQueryChange('')}
            aria-label="Clear search"
            className="absolute right-2 p-1 rounded-full hover:bg-slate-500/20 text-[var(--text-secondary)]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Category Filter Pills - Progressive Disclosure */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => onCategoryFilterChange(null)}
            className={`press-scale shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
              selectedCategoryFilter === null
                ? 'bg-[var(--accent-primary)] text-white border-transparent'
                : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            All
          </button>
          {displayCategories.map((cat) => {
            const isSelected = selectedCategoryFilter?.toLowerCase() === cat.displayName.toLowerCase();
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  onCategoryFilterChange(isSelected ? null : cat.displayName)
                }
                className={`press-scale shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                  isSelected
                    ? 'bg-[var(--accent-primary)] text-white border-transparent'
                    : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-glass)]'
                }`}
              >
                {cat.icon} {cat.displayName}
              </button>
            );
          })}
          {EXPENSE_CATEGORIES.length > INITIAL_CATEGORY_PILLS && (
            <button
              type="button"
              onClick={() => setShowAllCategories(!showAllCategories)}
              className="press-scale shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold text-[var(--text-secondary)]/70 border border-[var(--border-glass)] bg-[var(--bg-surface-muted)]/50"
              aria-expanded={showAllCategories}
            >
              {showAllCategories ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5 mr-1" />
                  Show Less
                </>
              ) : (
                <>
                  <MoreHorizontal className="w-3.5 h-3.5 mr-1" />
                  {EXPENSE_CATEGORIES.length - INITIAL_CATEGORY_PILLS} More
                </>
              )}
            </button>
          )}
          {EXPENSE_CATEGORIES.length > INITIAL_CATEGORY_PILLS && (
            <div
              className={`overflow-hidden transition-all duration-300 ${
                showAllCategories ? 'disclose-enter' : 'disclose-exit'
              }`}
              style={{
                maxHeight: showAllCategories ? '500px' : '0',
                opacity: showAllCategories ? 1 : 0,
              }}
              aria-hidden={!showAllCategories}
            >
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 pt-1">
                {EXPENSE_CATEGORIES.slice(INITIAL_CATEGORY_PILLS).map((cat) => {
                  const isSelected = selectedCategoryFilter?.toLowerCase() === cat.displayName.toLowerCase();
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        onCategoryFilterChange(isSelected ? null : cat.displayName)
                      }
                      className={`press-scale shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                        isSelected
                          ? 'bg-[var(--accent-primary)] text-white border-transparent'
                          : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-glass)]'
                      }`}
                    >
                      {cat.icon} {cat.displayName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expenses List */}
      {expenses.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-xs text-[var(--text-secondary)]">
            {searchQuery || selectedCategoryFilter
              ? 'No expenses match your search or filter.'
              : 'No expenses recorded for this month yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {groupedByDay.map((group, groupIdx) => (
            <div key={group.dayTitle || `group_${groupIdx}`} className="space-y-2">
              {isDateSorted && group.dayTitle && (
                <div className="flex items-center justify-between px-1 pt-1">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    <span className="text-[11px] font-bold text-[var(--text-secondary)] tracking-wide">
                      {group.dayTitle}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    Total: {formatCents(group.dayTotalCents, currencySymbol)}
                  </span>
                </div>
              )}

              {group.items.map((expense) => {
                const meta = getCategoryMeta(expense.category);
                return (
                  <div
                    key={expense.id}
                    data-testid={`expense_item_${expense.id}`}
                    className="liquid-glass rounded-xl p-3 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onEditExpense(expense)}
                      className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                    >
                      <span
                        style={{ backgroundColor: meta.color }}
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                            {expense.description}
                          </span>
                          {expense.isRecurring && (
                            <Repeat
                              aria-label="Recurring expense"
                              className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0"
                            />
                          )}
                        </div>
                        {expense.note && (
                          <p className="text-[11px] text-[var(--text-secondary)] truncate">
                            {expense.note}
                          </p>
                        )}
                        <div className="flex items-center gap-1 mt-0.5 text-[10.5px] text-[var(--text-secondary)]">
                          <Clock className="w-3 h-3 text-[var(--accent-primary)] opacity-80 shrink-0" />
                          <span className="truncate">
                            {formatTransactionDateTime(expense.createdAt)}
                          </span>
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <div className="text-right mr-1">
                        <p className="text-sm font-extrabold text-[var(--text-primary)] whitespace-nowrap">
                          {formatCents(expense.amountCents, currencySymbol)}
                        </p>
                        <span
                          style={{
                            backgroundColor: `${meta.color}20`,
                            borderColor: `${meta.color}44`,
                            color: meta.color,
                          }}
                          className="inline-block px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase tracking-wide"
                        >
                          {meta.icon} {meta.displayName}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onEditExpense(expense)}
                        aria-label={`Edit ${expense.description}`}
                        className="press-scale p-2 rounded-lg hover:bg-slate-500/15 text-[var(--text-secondary)]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteClick(expense)}
                        aria-label={`Delete ${expense.description}`}
                        className="press-scale p-2 rounded-lg hover:bg-red-500/15 text-apple-red"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </LiquidGlassCard>

      {/* Delete Confirmation Modal */}
      <ModalDialog
      open={pendingDelete !== null}
      title="Delete Expense"
      onClose={cancelDelete}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5 text-apple-red" />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Delete &ldquo;{pendingDelete?.description}&rdquo;?
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {formatCents(pendingDelete?.amountCents ?? 0, currencySymbol)} &middot; {pendingDelete?.category}
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={cancelDelete}
            className="press-scale px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-glass)] text-[var(--text-secondary)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            className="press-scale px-4 py-2 rounded-xl text-xs font-bold bg-apple-red text-white flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>
    </ModalDialog>
    </Fragment>
  );
}
