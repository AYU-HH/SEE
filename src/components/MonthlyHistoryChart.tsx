import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3 } from 'lucide-react';
import type { MonthlyHistoryPoint } from '../types/budget';
import { formatCents } from '../utils/currency';
import { LiquidGlassCard } from './LiquidGlass';

interface MonthlyHistoryChartProps {
  historyTotals: MonthlyHistoryPoint[];
  currencySymbol: string;
}

export function MonthlyHistoryChart({
  historyTotals,
  currencySymbol,
}: MonthlyHistoryChartProps) {
  const chartData = historyTotals.map((point) => ({
    label: point.label,
    amountMajor: point.totalCents / 100,
    totalCents: point.totalCents,
  }));

  return (
    <LiquidGlassCard testId="monthly_history_chart_card" className="p-4 space-y-3">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-[var(--accent-primary)]" />
        <h3 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
          LAST 6 MONTHS SPENDING TREND
        </h3>
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 6, left: -14, bottom: 0 }}>
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--text-secondary)', fontSize: 10 }}
              tickFormatter={(val: number) =>
                val >= 1000 ? `${currencySymbol}${(val / 1000).toFixed(0)}k` : `${currencySymbol}${val}`
              }
            />
            <Tooltip
              cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
              formatter={(_val: number, _name: string, props: { payload?: { totalCents: number } }) => [
                formatCents(props.payload?.totalCents ?? 0, currencySymbol),
                'Spent',
              ]}
              contentStyle={{
                backgroundColor: 'var(--bg-glass-strong)',
                borderColor: 'var(--border-glass)',
                borderRadius: '12px',
                fontSize: '12px',
                color: 'var(--text-primary)',
              }}
            />
            <Bar
              dataKey="amountMajor"
              fill="var(--accent-primary)"
              radius={[8, 8, 0, 0]}
              maxBarSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </LiquidGlassCard>
  );
}
