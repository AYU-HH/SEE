import { useMemo } from 'react';
import { useBudgetStore } from '../hooks/useBudgetStore';
import { formatShortMonthLabel, getCurrentMonthYear } from '../utils/dateFormatter';

export function MonthSelector({ className }: { className?: string }) {
  const { initializedMonths, currentMonthYear, setCurrentMonthYear } = useBudgetStore();

  const months = useMemo(() => {
    const arr = Array.from(initializedMonths).sort().reverse();
    if (arr.length === 0) return [getCurrentMonthYear()];
    return arr;
  }, [initializedMonths]);

  return (
    <select
      value={currentMonthYear}
      onChange={(e) => setCurrentMonthYear(e.target.value)}
      className={`flex-1 max-w-[140px] min-w-[120px] text-sm font-medium text-[var(--text-primary)] bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 appearance-none pr-6 ${className ?? ''}`}
      aria-label="Select month"
      data-testid="month_selector"
    >
      {months.map((monthKey) => (
        <option key={monthKey} value={monthKey}>
          {formatShortMonthLabel(monthKey)}
        </option>
      ))}
    </select>
  );
}