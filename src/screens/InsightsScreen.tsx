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
    const now = new Date();
    // ISO week: Monday = 1, Sunday = 7
    const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay(); // Sunday=0 -> 7

    // Start of this ISO week (Monday 00:00:00)
    const thisWeekStart = new Date(now);
    thisWeekStart.setDate(now.getDate() - (dayOfWeek - 1));
    thisWeekStart.setHours(0, 0, 0, 0);

    // Start of last ISO week (Monday 00:00:00)
    const lastWeekStart = new Date(thisWeekStart);
    lastWeekStart.setDate(thisWeekStart.getDate() - 7);

    // Start of next ISO week (for exclusive upper bound)
    const nextWeekStart = new Date(thisWeekStart);
    nextWeekStart.setDate(thisWeekStart.getDate() + 7);

    const thisWk = expenses
      .filter((e) => e.createdAt >= thisWeekStart.getTime() && e.createdAt < nextWeekStart.getTime())
      .reduce((sum, e) => sum + e.amountCents, 0);
    const lastWk = expenses
      .filter((e) => e.createdAt >= lastWeekStart.getTime() && e.createdAt < thisWeekStart.getTime())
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
      const cap = categoryLimits[cat.displayName] ?? 0;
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
              THIS WEEK (MON–SUN) VS LAST WEEK (MON–SUN)
            </p>
            <div className="flex items-baseline gap-2 mt-1 flex-wrap">
              {thisWeekTotal >= lastWeekTotal ? (
                <>
                  <span
                    className="text-xl font-extrabold tabular-nums"
                    style={{
                      color: 'var(--accent-primary)',
                    }}
                  >
                    {formatCents(thisWeekTotal, currencySymbol)}
                  </span>
                  <span
                    style={{ lineHeight: 1, color: 'var(--status-negative)' }}
                  >
                    ▲
                  </span>
                  <span
                    className="text-xs tabular-nums"
                    style={{
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {formatCents(lastWeekTotal, currencySymbol)}
                  </span>
                </>
              ) : (
                <>
                  <span
                    className="text-xs tabular-nums"
                    style={{
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {formatCents(thisWeekTotal, currencySymbol)}
                  </span>
                  <span
                    style={{ lineHeight: 1, color: 'var(--status-positive)' }}
                  >
                    ▼
                  </span>
                  <span
                    className="text-xl font-extrabold tabular-nums"
                    style={{
                      color: 'var(--accent-primary)',
                    }}
                  >
                    {formatCents(lastWeekTotal, currencySymbol)}
                  </span>
                </>
              )}
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
              isHigher
                ? 'bg-[var(--status-negative-bg)] text-[var(--status-negative)]'
                : 'bg-[var(--status-positive-bg)] text-[var(--status-positive)]'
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
          <ShieldAlert className="w-4 h-4 text-[var(--text-primary)]" />
          <h3 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            CATEGORY BUDGET LIMITS
          </h3>
        </div>

        <div className="space-y-3">
          {categoryLimitRows.map(({ cat, spent, cap, ratio }) => {
            const isOver = spent > cap;
            const isNear = !isOver && ratio >= 80;
            const barColor = isOver ? 'var(--status-negative)' : isNear ? 'var(--status-warning)' : cat.color;
            const textColor = isOver ? 'var(--status-negative)' : 'var(--text-secondary)';

            return (
              <div key={cat.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-semibold text-[var(--text-primary)] truncate">
                    {cat.icon} {cat.displayName}
                  </span>
                  <span
                    className={`font-bold whitespace-nowrap`}
                    style={{ color: textColor }}
                  >
                    {formatCents(spent, currencySymbol)} / {formatCents(cap, currencySymbol)}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                  <div
                    className="h-full rounded-full progress-bar-fill"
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
          <LiquidGlassBadge tintHex="var(--accent-primary)" className="w-6 h-6 rounded-full">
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
                    <LiquidGlassBadge tintHex="var(--accent-primary)" className="w-6 h-6 rounded-full text-[11px] font-bold shrink-0">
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
