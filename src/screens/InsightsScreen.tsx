import { useMemo } from 'react';
import { Award, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react';
import { CategoryPieChart } from '../components/CategoryPieChart';
import { LiquidGlassBadge, LiquidGlassCard } from '../components/LiquidGlass';
import { MonthlyHistoryChart } from '../components/MonthlyHistoryChart';
import {
  type Expense,
  EXPENSE_CATEGORIES,
  getCategoryMeta,
  type MonthlyHistoryPoint,
} from '../types/budget';
import { formatCents } from '../utils/currency';

interface InsightsScreenProps {
  expenses: Expense[];
  currencySymbol: string;
  historyTotals: MonthlyHistoryPoint[];
  categoryLimits: Record<string, number>;
}

export function InsightsScreen({
  expenses,
  currencySymbol,
  historyTotals,
  categoryLimits,
}: InsightsScreenProps) {
  const { thisWeekTotal, lastWeekTotal, pctChange, isHigher } = useMemo(() => {
    const now = Date.now();
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    const twoWeeks = 14 * 24 * 60 * 60 * 1000;

    const thisWk = expenses
      .filter((e) => now - e.createdAt >= 0 && now - e.createdAt <= oneWeek)
      .reduce((sum, e) => sum + e.amountCents, 0);
    const lastWk = expenses
      .filter((e) => now - e.createdAt > oneWeek && now - e.createdAt <= twoWeeks)
      .reduce((sum, e) => sum + e.amountCents, 0);

    const diff = thisWk - lastWk;
    const pct = lastWk > 0 ? (Math.abs(diff) / lastWk) * 100 : 0;
    return {
      thisWeekTotal: thisWk,
      lastWeekTotal: lastWk,
      pctChange: pct,
      isHigher: diff > 0,
    };
  }, [expenses]);

  const categoryLimitRows = useMemo(() => {
    const spentByCat = new Map<string, number>();
    for (const exp of expenses) {
      spentByCat.set(exp.category, (spentByCat.get(exp.category) ?? 0) + exp.amountCents);
    }

    return EXPENSE_CATEGORIES.map((cat) => {
      const spent = spentByCat.get(cat.displayName) ?? 0;
      const cap = categoryLimits[cat.displayName] ?? 300000;
      const ratio = cap > 0 ? (spent / cap) * 100 : 0;
      return { cat, spent, cap, ratio };
    }).filter((row) => row.spent > 0 || row.cap > 0);
  }, [expenses, categoryLimits]);

  const topExpenses = useMemo(() => {
    const grouped = new Map<string, { category: string; totalCents: number }>();
    for (const exp of expenses) {
      const prev = grouped.get(exp.description);
      grouped.set(exp.description, {
        category: exp.category,
        totalCents: (prev?.totalCents ?? 0) + exp.amountCents,
      });
    }
    return Array.from(grouped.entries())
      .map(([desc, data]) => ({ description: desc, ...data }))
      .sort((a, b) => b.totalCents - a.totalCents)
      .slice(0, 5);
  }, [expenses]);

  return (
    <div className="space-y-4 animate-tab-in">
      <CategoryPieChart expenses={expenses} currencySymbol={currencySymbol} />

      {/* Week Velocity Card */}
      <LiquidGlassCard testId="week_comparison_card" className="p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
              THIS WEEK VS LAST WEEK
            </p>
            <div className="flex items-baseline gap-2 mt-1 flex-wrap">
              <span className="text-lg font-extrabold text-[var(--text-primary)]">
                {formatCents(thisWeekTotal, currencySymbol)}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                vs {formatCents(lastWeekTotal, currencySymbol)}
              </span>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
              isHigher ? 'bg-red-500/15 text-apple-red' : 'bg-emerald-500/15 text-apple-green'
            }`}
          >
            {isHigher ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            {pctChange.toFixed(0)}%
          </span>
        </div>
      </LiquidGlassCard>

      <MonthlyHistoryChart historyTotals={historyTotals} currencySymbol={currencySymbol} />

      {/* Category Budget Limits Progress Bars */}
      <LiquidGlassCard testId="category_limits_progress_card" className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[var(--accent-primary)]" />
          <h3 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            CATEGORY BUDGET LIMITS
          </h3>
        </div>

        <div className="space-y-3">
          {categoryLimitRows.map(({ cat, spent, cap, ratio }) => {
            const isOver = spent > cap;
            const isNear = !isOver && ratio >= 80;
            const barColor = isOver ? '#FF3B30' : isNear ? '#F59E0B' : cat.color;

            return (
              <div key={cat.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-semibold text-[var(--text-primary)] truncate">
                    {cat.icon} {cat.displayName}
                  </span>
                  <span
                    className={`font-bold whitespace-nowrap ${
                      isOver ? 'text-apple-red' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {formatCents(spent, currencySymbol)} / {formatCents(cap, currencySymbol)}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-500/20 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(Math.max(ratio, 0), 100)}%`,
                      backgroundColor: barColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </LiquidGlassCard>

      {/* Top 5 Expenses */}
      <LiquidGlassCard testId="top_expenses_card" className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <LiquidGlassBadge tintHex="#2997FF" className="w-6 h-6 rounded-full">
            <Award className="w-3.5 h-3.5" />
          </LiquidGlassBadge>
          <h3 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            TOP 5 EXPENSES THIS MONTH
          </h3>
        </div>

        {topExpenses.length === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">No expenses recorded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {topExpenses.map((item, idx) => {
              const meta = getCategoryMeta(item.category);
              return (
                <div key={item.description} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <LiquidGlassBadge tintHex="#2997FF" className="w-6 h-6 rounded-full text-[11px] font-bold shrink-0">
                      {idx + 1}
                    </LiquidGlassBadge>
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {item.description}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      {formatCents(item.totalCents, currencySymbol)}
                    </span>
                    <span className="text-sm">{meta.icon}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </LiquidGlassCard>
    </div>
  );
}
