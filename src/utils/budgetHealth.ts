import type { BudgetHealth, PaceStatus } from '../types/budget';
import { getCurrentMonthYear } from './dateFormatter';

export function calculateBudgetHealth(
  monthYear: string,
  monthlyIncomeCents: number,
  totalExpensesCents: number
): BudgetHealth {
  const now = new Date();
  const currentMonthYear = getCurrentMonthYear(now);
  const isCurrentMonth = monthYear === currentMonthYear;

  let year = now.getFullYear();
  let monthIndex = now.getMonth();
  const parts = monthYear.split('-');
  if (parts.length === 2) {
    const parsedYear = Number(parts[0]);
    const parsedMonth = Number(parts[1]) - 1;
    if (Number.isInteger(parsedYear) && Number.isInteger(parsedMonth) && parsedMonth >= 0 && parsedMonth <= 11) {
      year = parsedYear;
      monthIndex = parsedMonth;
    }
  }

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const dayOfMonth = isCurrentMonth
    ? Math.min(Math.max(now.getDate(), 1), daysInMonth)
    : daysInMonth;

  const daysRemaining = Math.max(daysInMonth - dayOfMonth + 1, 1);
  const monthProgressPercent = (dayOfMonth / daysInMonth) * 100;

  const budgetSpentPercent =
    monthlyIncomeCents > 0 ? (totalExpensesCents / monthlyIncomeCents) * 100 : 0;

  const remainingCents = Math.max(monthlyIncomeCents - totalExpensesCents, 0);
  const dailyBudgetRemainingCents = Math.floor(remainingCents / daysRemaining);

  const diff = budgetSpentPercent - monthProgressPercent;

  let paceStatus: PaceStatus = 'ON_TRACK';
  if (budgetSpentPercent >= 100 || diff > 20) {
    paceStatus = 'DANGER_PACE';
  } else if (diff > 8) {
    paceStatus = 'WARNING_PACE';
  } else if (diff < -15) {
    paceStatus = 'UNDER_PACING';
  }

  let headlineMessage = 'On Track & Balanced';
  switch (paceStatus) {
    case 'DANGER_PACE':
      headlineMessage = budgetSpentPercent >= 100 ? 'Budget Exceeded!' : 'Pacing Far Over Budget';
      break;
    case 'WARNING_PACE':
      headlineMessage = 'Pacing Slightly High';
      break;
    case 'UNDER_PACING':
      headlineMessage = 'Excellent Budget Discipline';
      break;
    case 'ON_TRACK':
      headlineMessage = 'On Track & Balanced';
      break;
  }

  const roundedPct = Math.round(budgetSpentPercent);
  const detailMessage = isCurrentMonth
    ? `${roundedPct}% spent with ${daysRemaining} days left (day ${dayOfMonth} of ${daysInMonth}).`
    : `${roundedPct}% of budget utilized during this period.`;

  return {
    daysInMonth,
    dayOfMonth,
    daysRemaining,
    monthProgressPercent,
    budgetSpentPercent,
    dailyBudgetRemainingCents,
    paceStatus,
    headlineMessage,
    detailMessage,
  };
}
