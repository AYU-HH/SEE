import { useMemo } from 'react';
import { useBudgetStore } from '../hooks/useBudgetStore';

export function MiniPieChart() {
  const {
    monthlyIncomeCents,
    percentageUsed,
    budgetHealth,
    setActiveTab,
  } = useBudgetStore();

  const spentPercent = useMemo(() => {
    if (monthlyIncomeCents === 0) return 0;
    return Math.min(100, percentageUsed);
  }, [monthlyIncomeCents, percentageUsed]);

  const remainingPercent = 100 - spentPercent;

  const spentColor = useMemo(() => {
    switch (budgetHealth.paceStatus) {
      case 'DANGER_PACE':
        return 'var(--status-negative)';
      case 'WARNING_PACE':
        return 'var(--status-warning)';
      case 'ON_TRACK':
        return 'var(--status-positive)';
      default:
        return 'var(--accent-primary)';
    }
  }, [budgetHealth.paceStatus]);

  const centerText = useMemo(() => {
    if (monthlyIncomeCents === 0) return '—';
    return `${Math.round(spentPercent)}%`;
  }, [monthlyIncomeCents, spentPercent]);

  const handleClick = () => {
    setActiveTab('insights');
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="press-scale w-12 h-12 flex-shrink-0"
      aria-label={`Budget usage: ${centerText}. Tap to view Insights.`}
      data-testid="mini_pie_chart"
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        className="transform -rotate-90"
        role="img"
        aria-label={`Donut chart showing ${centerText} of budget used`}
      >
        {/* Background track */}
        <circle
          cx="24"
          cy="24"
          r="16"
          fill="none"
          stroke="var(--border-glass)"
          strokeWidth="8"
        />
        {/* Spent segment */}
        {spentPercent > 0 && (
          <circle
            cx="24"
            cy="24"
            r="16"
            fill="none"
            stroke={spentColor}
            strokeWidth="8"
            strokeDasharray={`${spentPercent * 100.53} 100.53`} // 2 * PI * 16 ≈ 100.53
            strokeLinecap="round"
            className="transition-all duration-300 ease-out"
          />
        )}
        {/* Remaining segment */}
        {remainingPercent > 0 && spentPercent < 100 && (
          <circle
            cx="24"
            cy="24"
            r="16"
            fill="none"
            stroke="var(--border-glass)"
            strokeWidth="8"
            strokeDasharray={`${remainingPercent * 100.53} 100.53`}
            strokeLinecap="round"
            strokeDashoffset={`${spentPercent * 100.53}`}
            className="transition-all duration-300 ease-out"
          />
        )}
      </svg>
      <span className="sr-only">Budget usage: {centerText}</span>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span
          className="text-[10px] font-bold tabular-nums text-[var(--text-primary)]"
          style={{ lineHeight: 1 }}
        >
          {centerText}
        </span>
      </div>
    </button>
  );
}