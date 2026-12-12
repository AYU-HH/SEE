import { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { type Expense, getCategoryMeta } from '../types/budget';
import { formatCents } from '../utils/currency';
import { LiquidGlassCard } from './LiquidGlass';

interface CategoryPieChartProps {
  expenses: Expense[];
  currencySymbol: string;
}

interface SliceItem {
  name: string;
  icon: string;
  color: string;
  valueCents: number;
  count: number;
  percent: number;
}

export function CategoryPieChart({ expenses, currencySymbol }: CategoryPieChartProps) {
  const [chartStyle, setChartStyle] = useState<'donut' | 'pie'>('donut');
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const totalCents = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amountCents, 0),
    [expenses]
  );

  const slices: SliceItem[] = useMemo(() => {
    if (totalCents <= 0) return [];
    const grouped = new Map<string, { cents: number; count: number }>();
    for (const exp of expenses) {
      const existing = grouped.get(exp.category) ?? { cents: 0, count: 0 };
      grouped.set(exp.category, {
        cents: existing.cents + exp.amountCents,
        count: existing.count + 1,
      });
    }

    return Array.from(grouped.entries())
      .map(([catName, info]) => {
        const meta = getCategoryMeta(catName);
        return {
          name: meta.displayName,
          icon: meta.icon,
          color: meta.color,
          valueCents: info.cents,
          count: info.count,
          percent: (info.cents / totalCents) * 100,
        };
      })
      .sort((a, b) => b.valueCents - a.valueCents);
  }, [expenses, totalCents]);

  const activeSlice = useMemo(
    () => slices.find((s) => s.name === selectedName) ?? null,
    [slices, selectedName]
  );

  return (
    <LiquidGlassCard testId="category_pie_chart_card" className="p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <PieChartIcon className="w-5 h-5 text-[var(--accent-primary)] shrink-0" />
          <div className="min-w-0">
            <h3 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase truncate">
              EXPENSES BY CATEGORY
            </h3>
            <p className="text-[11px] text-[var(--text-secondary)] truncate">
              Interactive spending distribution
            </p>
          </div>
        </div>

        <div className="inline-flex p-0.5 rounded-full bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] shrink-0">
          <button
            type="button"
            onClick={() => setChartStyle('donut')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
              chartStyle === 'donut'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Donut
          </button>
          <button
            type="button"
            onClick={() => setChartStyle('pie')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
              chartStyle === 'pie'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            Pie
          </button>
        </div>
      </div>

      {slices.length === 0 ? (
        <div className="py-12 text-center space-y-1">
          <p className="text-3xl">📊</p>
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No expenses recorded this month
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Add expenses on the Dashboard to visualize your category breakdown.
          </p>
        </div>
      ) : (
        <>
          <div className="relative h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="valueCents"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={chartStyle === 'donut' ? 58 : 0}
                  outerRadius={88}
                  paddingAngle={slices.length > 1 ? 3 : 0}
                  stroke="none"
                  onClick={(entry: SliceItem) => {
                    setSelectedName((prev) => (prev === entry.name ? null : entry.name));
                  }}
                >
                  {slices.map((slice) => (
                    <Cell
                      key={slice.name}
                      fill={slice.color}
                      opacity={selectedName && selectedName !== slice.name ? 0.45 : 1}
                      className="cursor-pointer outline-none"
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatCents(value, currencySymbol)}
                  contentStyle={{
                    backgroundColor: 'var(--bg-glass-strong)',
                    borderColor: 'var(--border-glass)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: 'var(--text-primary)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {chartStyle === 'donut' && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                {activeSlice ? (
                  <>
                    <span
                      style={{ color: activeSlice.color }}
                      className="text-[11px] font-bold truncate max-w-[110px]"
                    >
                      {activeSlice.icon} {activeSlice.name}
                    </span>
                    <span className="text-sm font-extrabold text-[var(--text-primary)]">
                      {formatCents(activeSlice.valueCents, currencySymbol)}
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {activeSlice.percent.toFixed(1)}%
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
                      TOTAL SPENT
                    </span>
                    <span className="text-sm font-extrabold text-[var(--text-primary)]">
                      {formatCents(totalCents, currencySymbol)}
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--accent-primary)]">
                      {slices.length} Categories
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Interactive Legend Chips */}
          <div className="flex flex-wrap gap-1.5">
            {slices.map((slice) => {
              const isSelected = selectedName === slice.name;
              return (
                <button
                  key={slice.name}
                  type="button"
                  onClick={() =>
                    setSelectedName((prev) => (prev === slice.name ? null : slice.name))
                  }
                  style={
                    isSelected
                      ? {
                          backgroundColor: `${slice.color}25`,
                          borderColor: slice.color,
                        }
                      : undefined
                  }
                  className={`apple-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] border ${
                    !isSelected
                      ? 'bg-[var(--bg-surface-muted)] border-[var(--border-glass)]'
                      : ''
                  }`}
                >
                  <span
                    style={{ backgroundColor: slice.color }}
                    className="w-2 h-2 rounded-full shrink-0"
                  />
                  <span className="font-semibold text-[var(--text-primary)]">
                    {slice.icon} {slice.name}
                  </span>
                  <span style={{ color: slice.color }} className="font-bold">
                    {slice.percent.toFixed(0)}%
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </LiquidGlassCard>
  );
}
