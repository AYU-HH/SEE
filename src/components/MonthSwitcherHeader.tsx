import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatMonthYearDisplay } from '../utils/dateFormatter';
import { LiquidGlassCard } from './LiquidGlass';

interface MonthSwitcherHeaderProps {
  currentMonthYear: string;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function MonthSwitcherHeader({
  currentMonthYear,
  onPrevMonth,
  onNextMonth,
}: MonthSwitcherHeaderProps) {
  return (
    <LiquidGlassCard className="px-2 py-1.5 rounded-2xl">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onPrevMonth}
          aria-label="Previous Month"
          data-testid="prev_month_btn"
          className="apple-press p-2.5 rounded-xl hover:bg-slate-500/10 text-[var(--text-primary)]"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <Calendar className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          <span className="text-[15px] font-bold tracking-tight text-[var(--text-primary)] truncate">
            {formatMonthYearDisplay(currentMonthYear)}
          </span>
        </div>

        <button
          type="button"
          onClick={onNextMonth}
          aria-label="Next Month"
          data-testid="next_month_btn"
          className="apple-press p-2.5 rounded-xl hover:bg-slate-500/10 text-[var(--text-primary)]"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </LiquidGlassCard>
  );
}
