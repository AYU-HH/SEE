import { useMemo, useState } from 'react';
import {
  Calculator,
  CheckSquare,
  Download,
  LayoutDashboard,
  Moon,
  PieChart,
  Settings,
  Sun,
} from 'lucide-react';
import { CustomPresetModal } from './components/CustomPresetModal';
import { EditExpenseModal } from './components/EditExpenseModal';
import { EditIncomeModal } from './components/EditIncomeModal';
import { LockScreenOverlay } from './components/LockScreenOverlay';
import { SnackbarToast } from './components/SnackbarToast';
import { useBudgetStore } from './hooks/useBudgetStore';
import { CalculatorScreen } from './screens/CalculatorScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { InsightsScreen } from './screens/InsightsScreen';
import { NotesScreen } from './screens/NotesScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import type { AppTab, Expense } from './types/budget';
import { exportExpensesToCsv } from './utils/csvExporter';

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'insights', label: 'Insights', icon: PieChart },
  { id: 'calculator', label: 'Calculator', icon: Calculator },
  { id: 'notes', label: 'Notes', icon: CheckSquare },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function App() {
  const budget = useBudgetStore();
  const [showEditIncome, setShowEditIncome] = useState(false);
  const [showCustomPreset, setShowCustomPreset] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const rawMonthCategoryCount = useMemo(
    () => new Set(budget.rawMonthExpenses.map((e) => e.category)).size,
    [budget.rawMonthExpenses]
  );

  const handleExportCsv = () => {
    exportExpensesToCsv(
      budget.rawMonthExpenses,
      budget.currentMonthYear,
      budget.store.settings.currencyCode
    );
    budget.showToast(`Exported ${budget.rawMonthExpenses.length} expenses to CSV`);
  };

  if (budget.isAppLocked) {
    return <LockScreenOverlay onUnlock={budget.unlockApp} />;
  }

  const isLight = budget.store.settings.themeMode === 'LIGHT';

  return (
    <div className="min-h-screen bg-[var(--bg-backdrop)] sm:py-4">
      <div className="max-w-[430px] mx-auto min-h-screen sm:min-h-[calc(100vh-2rem)] sm:rounded-[32px] sm:border sm:border-[var(--border-glass)] sm:shadow-2xl bg-[var(--bg-frame)] flex flex-col relative overflow-x-hidden">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 pt-safe liquid-glass-strong rounded-b-[20px] px-4 py-3 flex items-center justify-between">
          <div className="w-16" />
          <h1 className="text-base font-bold tracking-tight text-[var(--text-primary)] truncate">
            Budget Calculator
          </h1>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleExportCsv}
              aria-label="Export CSV"
              data-testid="export_csv_top_btn"
              className="press-scale p-2 rounded-full border border-[var(--border-glass)] bg-[var(--accent-primary)]/10 text-[var(--text-primary)]"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={budget.cycleTheme}
              aria-label="Toggle theme"
              data-testid="theme_toggle_btn"
              className="press-scale p-2 rounded-full border border-[var(--border-glass)] bg-[var(--accent-primary)]/10 text-[var(--text-primary)]"
            >
              {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Main Scrollable Screen Content */}
        <main className="flex-1 px-4 pt-4 pb-28">
          {budget.activeTab === 'dashboard' && (
            <DashboardScreen
              currentMonthYear={budget.currentMonthYear}
              onPrevMonth={budget.prevMonth}
              onNextMonth={budget.nextMonth}
              monthlyIncomeCents={budget.monthlyIncomeCents}
              totalExpensesCents={budget.totalExpensesCents}
              remainingBudgetCents={budget.remainingBudgetCents}
              percentageUsed={budget.percentageUsed}
              currencySymbol={budget.store.settings.currencySymbol}
              health={budget.budgetHealth}
              onEditIncomeClick={() => setShowEditIncome(true)}
              rawMonthExpensesCount={budget.rawMonthExpenses.length}
              rawMonthCategoryCount={rawMonthCategoryCount}
              onOpenInsights={() => budget.setActiveTab('insights')}
              descriptionInput={budget.descriptionInput}
              amountInput={budget.amountInput}
              selectedCategory={budget.selectedCategory}
              noteInput={budget.noteInput}
              isRecurringInput={budget.isRecurringInput}
              predictedAmountCents={budget.predictedAmountCents}
              transactionTimeInput={budget.transactionTimeInput}
              onDescriptionChange={budget.handleDescriptionChange}
              onAmountChange={budget.setAmountInput}
              onCategoryChange={budget.setSelectedCategory}
              onNoteChange={budget.setNoteInput}
              onRecurringToggle={budget.setIsRecurringInput}
              onTransactionTimeChange={budget.setTransactionTimeInput}
              onApplyPredictedAmount={budget.applyPredictedAmount}
              onAddExpense={budget.addExpense}
              onOpenCalculator={() => budget.setActiveTab('calculator')}
              presets={budget.store.presets}
              onPresetClick={budget.quickAddPreset}
              onAddCustomPresetClick={() => setShowCustomPreset(true)}
              expenses={budget.filteredExpenses}
              searchQuery={budget.searchQuery}
              categoryFilter={budget.categoryFilter}
              sortOption={budget.sortOption}
              onSearchQueryChange={budget.setSearchQuery}
              onCategoryFilterChange={budget.setCategoryFilter}
              onSortOptionChange={budget.setSortOption}
              onEditExpense={setEditingExpense}
              onDeleteExpense={budget.deleteExpense}
            />
          )}

          {budget.activeTab === 'insights' && (
            <InsightsScreen
              expenses={budget.rawMonthExpenses}
              currencySymbol={budget.store.settings.currencySymbol}
              historyTotals={budget.historyTotals}
              categoryLimits={budget.store.categoryLimits}
            />
          )}

          {budget.activeTab === 'calculator' && (
            <CalculatorScreen
              expression={budget.calcExpression}
              display={budget.calcDisplay}
              onKeyClick={budget.handleCalculatorKey}
              onUseInAmountClick={budget.useCalculatorResultInAmount}
            />
          )}

          {budget.activeTab === 'notes' && (
            <NotesScreen
              todos={budget.store.todos}
              onAddTodo={budget.addTodo}
              onToggleTodo={budget.toggleTodo}
              onDeleteTodo={budget.deleteTodo}
            />
          )}

          {budget.activeTab === 'settings' && (
            <SettingsScreen
              settings={budget.store.settings}
              categoryLimits={budget.store.categoryLimits}
              onUpdateCurrency={budget.updateCurrency}
              onSelectThemeMode={budget.setThemeMode}
              onToggleRollover={budget.toggleRollover}
              onUpdateCategoryLimit={budget.updateCategoryLimit}
              onSetAppLock={budget.setAppLock}
              onLockNow={budget.lockNow}
              onExportCsv={handleExportCsv}
              onExportBackupJson={budget.exportBackupJson}
              onRestoreBackupJson={budget.restoreBackupJson}
              onShowToast={(msg) => budget.showToast(msg)}
            />
          )}
        </main>

        {/* Bottom Floating Navigation Bar */}
        <nav
          aria-label="Primary Navigation"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-[398px] pb-safe"
        >
          <div className="liquid-glass-strong rounded-[26px] px-1.5 py-1.5 grid grid-cols-5 gap-1 shadow-xl relative">
            {/* Animated active indicator */}
            <div
              className="nav-indicator"
              style={{
                transform: `translateX(${budget.activeTab === 'dashboard' ? 0 : budget.activeTab === 'insights' ? 1 : budget.activeTab === 'calculator' ? 2 : budget.activeTab === 'notes' ? 3 : 4}00%)`,
                width: '20%',
              }}
              aria-hidden="true"
            />
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = budget.activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => budget.setActiveTab(id)}
                  data-testid={`tab_${id}`}
                  className={`press-scale relative flex flex-col items-center justify-center py-1.5 rounded-2xl transition-all z-10 ${
                    active
                      ? 'text-[var(--accent-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 ${
                      active ? 'scale-110' : 'scale-100'
                    }`}
                  />
                  <span className="text-[10px] font-semibold mt-0.5 truncate max-w-full">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Modals & Toast */}
        <EditIncomeModal
          open={showEditIncome}
          monthYear={budget.currentMonthYear}
          currentIncomeCents={budget.monthlyIncomeCents}
          currencySymbol={budget.store.settings.currencySymbol}
          onClose={() => setShowEditIncome(false)}
          onSave={budget.updateMonthlyIncome}
        />

        <CustomPresetModal
          open={showCustomPreset}
          currencySymbol={budget.store.settings.currencySymbol}
          onClose={() => setShowCustomPreset(false)}
          onAdd={budget.addCustomPreset}
        />

        <EditExpenseModal
          expense={editingExpense}
          currencySymbol={budget.store.settings.currencySymbol}
          onClose={() => setEditingExpense(null)}
          onSave={budget.updateExpense}
        />

        <SnackbarToast
          snackbar={budget.snackbar}
          onUndo={budget.undoDeleteExpense}
          onDismiss={budget.dismissSnackbar}
        />
      </div>
    </div>
  );
}

export default App;
