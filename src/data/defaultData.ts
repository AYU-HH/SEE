import type { BudgetStoreState } from '../types/budget';
import { getCurrentMonthYear, shiftMonthYear } from '../utils/dateFormatter';

export const DEFAULT_MONTHLY_INCOME_CENTS = 5000000; // ₹50,000.00

export function createInitialBudgetStoreState(): BudgetStoreState {
  const now = Date.now();
  const currentMonth = getCurrentMonthYear(new Date(now));
  const prevMonth = shiftMonthYear(currentMonth, -1);
  const twoMonthsAgo = shiftMonthYear(currentMonth, -2);
  const oneHourAgo = now - 60 * 60 * 1000;
  const threeHoursAgo = now - 3 * 60 * 60 * 1000;
  const yesterday = now - 24 * 60 * 60 * 1000;
  const twoDaysAgo = now - 2 * 24 * 60 * 60 * 1000;
  const prevMonthTs = new Date(
    Number(prevMonth.split('-')[0]),
    Number(prevMonth.split('-')[1]) - 1,
    12,
    14,
    30
  ).getTime();
  const twoMonthsAgoTs = new Date(
    Number(twoMonthsAgo.split('-')[0]),
    Number(twoMonthsAgo.split('-')[1]) - 1,
    15,
    11,
    15
  ).getTime();

  return {
    version: 1,
    budgets: [
      {
        monthYear: currentMonth,
        monthlyIncomeCents: DEFAULT_MONTHLY_INCOME_CENTS,
        rolloverCents: 0,
        createdAt: now,
      },
      {
        monthYear: prevMonth,
        monthlyIncomeCents: DEFAULT_MONTHLY_INCOME_CENTS,
        rolloverCents: 0,
        createdAt: prevMonthTs,
      },
    ],
    expenses: [
      {
        id: 'exp_seed_1',
        monthYear: currentMonth,
        description: 'Coffee & Croissant',
        amountCents: 24000, // ₹240.00
        category: 'Food',
        isCommon: true,
        note: 'Morning brew',
        isRecurring: false,
        createdAt: oneHourAgo,
      },
      {
        id: 'exp_seed_2',
        monthYear: currentMonth,
        description: 'Auto Ride to Office',
        amountCents: 12000, // ₹120.00
        category: 'Transport',
        isCommon: true,
        note: '',
        isRecurring: false,
        createdAt: threeHoursAgo,
      },
      {
        id: 'exp_seed_3',
        monthYear: currentMonth,
        description: 'Supermarket Groceries',
        amountCents: 245000, // ₹2,450.00
        category: 'Food',
        isCommon: false,
        note: 'Weekly groceries restock',
        isRecurring: false,
        createdAt: yesterday,
      },
      {
        id: 'exp_seed_4',
        monthYear: currentMonth,
        description: 'Broadband & Wi-Fi',
        amountCents: 99900, // ₹999.00
        category: 'Utilities',
        isCommon: false,
        note: 'Fiber plan monthly bill',
        isRecurring: true,
        createdAt: yesterday - 2 * 60 * 60 * 1000,
      },
      {
        id: 'exp_seed_5',
        monthYear: currentMonth,
        description: 'Apartment Rent',
        amountCents: 1800000, // ₹18,000.00
        category: 'Housing',
        isCommon: false,
        note: 'Monthly rent transfer',
        isRecurring: true,
        createdAt: twoDaysAgo,
      },
      {
        id: 'exp_seed_6',
        monthYear: currentMonth,
        description: 'Cinema & Snacks',
        amountCents: 68000, // ₹680.00
        category: 'Entertainment',
        isCommon: false,
        note: 'Weekend movie',
        isRecurring: false,
        createdAt: twoDaysAgo - 3 * 60 * 60 * 1000,
      },
      {
        id: 'exp_seed_prev_1',
        monthYear: prevMonth,
        description: 'Apartment Rent',
        amountCents: 1800000,
        category: 'Housing',
        isCommon: false,
        note: '',
        isRecurring: true,
        createdAt: prevMonthTs,
      },
      {
        id: 'exp_seed_prev_2',
        monthYear: prevMonth,
        description: 'Monthly Groceries',
        amountCents: 540000,
        category: 'Food',
        isCommon: false,
        note: '',
        isRecurring: false,
        createdAt: prevMonthTs + 86400000,
      },
      {
        id: 'exp_seed_prev_3',
        monthYear: twoMonthsAgo,
        description: 'Apartment Rent',
        amountCents: 1800000,
        category: 'Housing',
        isCommon: false,
        note: '',
        isRecurring: true,
        createdAt: twoMonthsAgoTs,
      },
    ],
    presets: [
      { id: 'pre_1', name: 'Coffee', defaultAmountCents: 18000, category: 'Food' },
      { id: 'pre_2', name: 'Auto Ride', defaultAmountCents: 12000, category: 'Transport' },
      { id: 'pre_3', name: 'Groceries', defaultAmountCents: 85000, category: 'Food' },
      { id: 'pre_4', name: 'Electricity', defaultAmountCents: 150000, category: 'Utilities' },
      { id: 'pre_5', name: 'Internet', defaultAmountCents: 99900, category: 'Utilities' },
      { id: 'pre_6', name: 'Movie', defaultAmountCents: 45000, category: 'Entertainment' },
      { id: 'pre_7', name: 'Rent', defaultAmountCents: 1800000, category: 'Housing' },
    ],
    todos: [
      {
        id: 'todo_1',
        text: 'Pay electricity bill before 15th',
        isDone: true,
        createdAt: yesterday,
      },
      {
        id: 'todo_2',
        text: 'Restock pantry & fresh vegetables',
        isDone: false,
        createdAt: now - 3600000,
      },
      {
        id: 'todo_3',
        text: 'Review annual broadband renewal discount',
        isDone: false,
        createdAt: now,
      },
    ],
    categoryLimits: {
      Housing: 2000000,
      Food: 800000,
      Transport: 400000,
      Utilities: 350000,
      Entertainment: 300000,
      Health: 300000,
      Shopping: 500000,
      Other: 300000,
    },
    settings: {
      currencyCode: 'INR',
      currencySymbol: '₹',
      rolloverEnabled: true,
      appLockPin: '',
      isLockEnabled: false,
      themeMode: 'DARK',
    },
  };
}
