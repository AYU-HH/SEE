import { AddExpenseCard } from '../components/AddExpenseCard';
import { CommonExpensesSection } from '../components/CommonExpensesSection';
import { ExpensesListSection } from '../components/ExpensesListSection';
import type { CommonPreset, Expense, SortOption } from '../types/budget';

interface DashboardScreenProps {
  currencySymbol: string;
  // Add Expense form
  descriptionInput: string;
  amountInput: string;
  selectedCategory: string;
  noteInput: string;
  isRecurringInput: boolean;
  predictedAmountCents: number | null;
  transactionTimeInput: number | null;
  onDescriptionChange: (val: string) => void;
  onAmountChange: (val: string) => void;
  onCategoryChange: (cat: string) => void;
  onNoteChange: (val: string) => void;
  onRecurringToggle: (val: boolean) => void;
  onTransactionTimeChange: (ts: number | null) => void;
  onApplyPredictedAmount: (cents: number) => void;
  onAddExpense: () => void;
  onOpenCalculator: () => void;

  // Presets
  presets: CommonPreset[];
  onPresetClick: (preset: CommonPreset) => void;
  onAddCustomPresetClick: () => void;

  // Expenses list
  expenses: Expense[];
  searchQuery: string;
  categoryFilter: string | null;
  sortOption: SortOption;
  onSearchQueryChange: (val: string) => void;
  onCategoryFilterChange: (cat: string | null) => void;
  onSortOptionChange: (opt: SortOption) => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
}

export function DashboardScreen(props: DashboardScreenProps) {
  return (
    <div className="space-y-4 animate-tab-in">
      <AddExpenseCard
        description={props.descriptionInput}
        amount={props.amountInput}
        selectedCategory={props.selectedCategory}
        note={props.noteInput}
        isRecurring={props.isRecurringInput}
        predictedAmountCents={props.predictedAmountCents}
        currencySymbol={props.currencySymbol}
        transactionTime={props.transactionTimeInput}
        onDescriptionChange={props.onDescriptionChange}
        onAmountChange={props.onAmountChange}
        onCategoryChange={props.onCategoryChange}
        onNoteChange={props.onNoteChange}
        onRecurringToggle={props.onRecurringToggle}
        onTransactionTimeChange={props.onTransactionTimeChange}
        onApplyPredictedAmount={props.onApplyPredictedAmount}
        onAddExpense={props.onAddExpense}
        onOpenCalculator={props.onOpenCalculator}
      />

      <CommonExpensesSection
        presets={props.presets}
        currencySymbol={props.currencySymbol}
        onPresetClick={props.onPresetClick}
        onAddCustomClick={props.onAddCustomPresetClick}
      />

      <ExpensesListSection
        expenses={props.expenses}
        currencySymbol={props.currencySymbol}
        searchQuery={props.searchQuery}
        selectedCategoryFilter={props.categoryFilter}
        sortOption={props.sortOption}
        onSearchQueryChange={props.onSearchQueryChange}
        onCategoryFilterChange={props.onCategoryFilterChange}
        onSortOptionChange={props.onSortOptionChange}
        onEditExpense={props.onEditExpense}
        onDeleteExpense={props.onDeleteExpense}
      />
    </div>
  );
}
