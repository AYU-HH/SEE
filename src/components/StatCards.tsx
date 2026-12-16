import { AlertTriangle, Info, Pencil, PieChart, Receipt, Wallet } from 'lucide-react';
import type { BudgetHealth } from '../types/budget';
import { formatCents } from '../utils/currency';
import { LiquidGlassBadge, LiquidGlassCard } from './LiquidGlass';

interface StatCardsProps {
  monthlyIncomeCents: number;
  totalExpensesCents: number;
  remainingBudgetCents: number;
  percentageUsed: number;
  currencySymbol: string;
  health: BudgetHealth;
  onEditIncomeClick: () => void;
}

export function StatCards({
  monthlyIncomeCents,
  totalExpensesCents,
  remainingBudgetCents,
  percentageUsed,
  currencySymbol,
  health,
  onEditIncomeClick,
}: StatCardsProps) {
  const isDeficit = remainingBudgetCents < 0;
  const remainingColor = isDeficit ? '#FF3B30' : '#34C759';

  const healthColor =
    health.paceStatus === 'DANGER_PACE'
      ? '#FF3B30'
      : health.paceStatus === 'WARNING_PACE'
      ? '#F59E0B'
      : '#34C759';

  const barColor =
    percentageUsed > 100
      ? 'bg-apple-red'
      : percentageUsed > 85
      ? 'bg-amber-500'
      : 'bg-[var(--accent-primary)]';

  const pctTextColor =
    percentageUsed > 100
      ? 'text-apple-red'
      : percentageUsed > 85
      ? 'text-amber-500'
      : 'text-[var(--accent-primary)]';

  return (
    <div className="space-y-3">
      {/* 3 KPI Cards */}
      <div className="grid grid-cols-3 gap-2">
        <LiquidGlassCard
          tintHex="#590907"
          onClick={onEditIncomeClick}
          testId="kpi_card_income"
          className="p-3 rounded-[18px]"
        >
          <div className="flex items-center justify-between mb-2">
            <LiquidGlassBadge tintHex="#590907" className="w-7 h-7 rounded-full">
              <Wallet className="w-3.5 h-3.5" />
            </LiquidGlassBadge>
            <Pencil className="w-3 h-3 text-[var(--accent-primary)] opacity-80" />
          </div>
          <p className="text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            INCOME
          </p>
          <p className="mt-0.5 text-[13px] font-extrabold text-[var(--accent-primary)] truncate stat-value">
            {formatCents(monthlyIncomeCents, currencySymbol)}
          </p>
        </LiquidGlassCard>

        <LiquidGlassCard
          tintHex="#590907"
          testId="kpi_card_expenses"
          className="p-3 rounded-[18px]"
        >
          <div className="flex items-center justify-between mb-2">
            <LiquidGlassBadge tintHex="#590907" className="w-7 h-7 rounded-full">
              <Receipt className="w-3.5 h-3.5" />
            </LiquidGlassBadge>
          </div>
          <p className="text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            EXPENSES
          </p>
          <p className="mt-0.5 text-[13px] font-extrabold text-[var(--accent-primary)] truncate stat-value">
            {formatCents(totalExpensesCents, currencySymbol)}
          </p>
        </LiquidGlassCard>

        <LiquidGlassCard
          tintHex={remainingColor}
          testId="kpi_card_remaining"
          className="p-3 rounded-[18px]"
        >
          <div className="flex items-center justify-between mb-2">
            <LiquidGlassBadge tintHex={remainingColor} className="w-7 h-7 rounded-full">
              <PieChart className="w-3.5 h-3.5" />
            </LiquidGlassBadge>
          </div>
          <p className="text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            REMAINING
          </p>
          <p
            style={{ color: remainingColor }}
            className="mt-0.5 text-[13px] font-extrabold truncate stat-value"
          >
            {formatCents(remainingBudgetCents, currencySymbol)}
          </p>
        </LiquidGlassCard>
      </div>

      {/* Budget Health Banner */}
      <LiquidGlassCard
        tintHex={healthColor}
        testId="budget_health_banner"
        className="px-3.5 py-2.5 rounded-[14px]"
      >
        <div className="flex items-center gap-2.5">
          <LiquidGlassBadge tintHex={healthColor} className="w-7 h-7 rounded-full shrink-0">
            {health.paceStatus === 'DANGER_PACE' || health.paceStatus === 'WARNING_PACE' ? (
              <AlertTriangle className="w-3.5 h-3.5" />
            ) : (
              <Info className="w-3.5 h-3.5" />
            )}
          </LiquidGlassBadge>
          <div className="min-w-0 flex-1">
            <p style={{ color: healthColor }} className="text-xs font-bold truncate">
              {health.headlineMessage}
            </p>
            <p className="text-[11px] text-[var(--text-secondary)] leading-snug">
              {health.detailMessage} (~{formatCents(health.dailyBudgetRemainingCents, currencySymbol)}
              /day)
            </p>
          </div>
        </div>
      </LiquidGlassCard>

      {/* Budget Used Progress Bar */}
      <LiquidGlassCard testId="budget_progress_card" className="p-3.5 rounded-[18px]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            BUDGET USED
          </span>
          <span className={`text-sm font-extrabold ${pctTextColor}`}>
            {percentageUsed.toFixed(1)}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-500/20 overflow-hidden">
          <div
            className={`h-full rounded-full progress-bar-fill ${barColor}`}
            style={{ width: `${Math.min(Math.max(percentageUsed, 0), 100)}%` }}
          />
        </div>
      </LiquidGlassCard>
    </div>
  );
}
