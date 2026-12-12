import { PieChart } from 'lucide-react';
import { AddExpenseCard } from '../components/AddExpenseCard';
import { CommonExpensesSection } from '../components/CommonExpensesSection';
import { ExpensesListSection } from '../components/ExpensesListSection';
import { LiquidGlassBadge, LiquidGlassCard } from '../components/LiquidGlass';
import { MonthSwitcherHeader } from '../components/MonthSwitcherHeader';
import { StatCards } from '../components/StatCards';
import type { BudgetHealth, CommonPreset, Expense, SortOption } from '../types/budget';

interface DashboardScreenProps {
  currentMonthYear: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  monthlyIncomeCents: number;
  totalExpensesCents: number;
  remainingBudgetCents: number;
  percentageUsed: number;
  currencySymbol: string;
  health: BudgetHealth;
  onEditIncomeClick: () => void;
  rawMonthExpensesCount: number;
  rawMonthCategoryCount: number;
  onOpenInsights: () => void;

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
      <MonthSwitcherHeader
        currentMonthYear={props.currentMonthYear}
        onPrevMonth={props.onPrevMonth}
        onNextMonth={props.onNextMonth}
      />

      <StatCards
        monthlyIncomeCents={props.monthlyIncomeCents}
        totalExpensesCents={props.totalExpensesCents}
        remainingBudgetCents={props.remainingBudgetCents}
        percentageUsed={props.percentageUsed}
        currencySymbol={props.currencySymbol}
        health={props.health}
        onEditIncomeClick={props.onEditIncomeClick}
      />

      {props.rawMonthExpensesCount > 0 && (
        <LiquidGlassCard
          onClick={props.onOpenInsights}
          testId="view_pie_chart_shortcut"
          className="px-3.5 py-3 rounded-2xl"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <LiquidGlassBadge tintHex="#590907" className="w-8 h-8 rounded-full shrink-0">
                <PieChart className="w-4 h-4" />
              </LiquidGlassBadge>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[var(--text-primary)] truncate">
                  Category Spending Pie Chart
                </p>
                <p className="text-[11px] text-[var(--text-secondary)] truncate">
                  Interactive breakdown across {props.rawMonthCategoryCount} categories
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-[var(--accent-primary)] shrink-0">
              View 🥧
            </span>
          </div>
        </LiquidGlassCard>
      )}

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
