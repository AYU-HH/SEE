export enum ExpenseCategoryId {
  HOUSING = 'Housing',
  FOOD = 'Food',
  TRANSPORT = 'Transport',
  UTILITIES = 'Utilities',
  ENTERTAINMENT = 'Entertainment',
  HEALTH = 'Health',
  SHOPPING = 'Shopping',
  OTHER = 'Other',
}

export interface CategoryMeta {
  id: ExpenseCategoryId;
  displayName: string;
  icon: string;
  color: string;
  keywords: string[];
}

export const EXPENSE_CATEGORIES: CategoryMeta[] = [
  {
    id: ExpenseCategoryId.HOUSING,
    displayName: 'Housing',
    icon: '🏠',
    color: '#3B82F6',
    keywords: ['rent', 'mortgage', 'apartment', 'condo', 'furniture', 'repair', 'home', 'plumbing', 'roof'],
  },
  {
    id: ExpenseCategoryId.FOOD,
    displayName: 'Food',
    icon: '🍔',
    color: '#10B981',
    keywords: [
      'grocery',
      'groceries',
      'food',
      'burger',
      'pizza',
      'restaurant',
      'cafe',
      'coffee',
      'starbucks',
      'dinner',
      'lunch',
      'breakfast',
      'snack',
      'supermarket',
      'bakery',
      'chai',
      'tea',
      'cold drink',
      'zomato',
      'swiggy',
    ],
  },
  {
    id: ExpenseCategoryId.TRANSPORT,
    displayName: 'Transport',
    icon: '🚗',
    color: '#8B5CF6',
    keywords: [
      'uber',
      'ola',
      'rapido',
      'auto',
      'lyft',
      'taxi',
      'cab',
      'gas',
      'fuel',
      'petrol',
      'diesel',
      'metro',
      'train',
      'bus',
      'flight',
      'parking',
      'toll',
      'car',
      'bike',
    ],
  },
  {
    id: ExpenseCategoryId.UTILITIES,
    displayName: 'Utilities',
    icon: '💡',
    color: '#F59E0B',
    keywords: [
      'electric',
      'electricity',
      'power',
      'water',
      'internet',
      'wifi',
      'utility',
      'trash',
      'gas bill',
      'phone',
      'mobile',
      'recharge',
      'bill',
      'broadband',
    ],
  },
  {
    id: ExpenseCategoryId.ENTERTAINMENT,
    displayName: 'Entertainment',
    icon: '🎬',
    color: '#EC4899',
    keywords: [
      'netflix',
      'spotify',
      'movie',
      'cinema',
      'game',
      'steam',
      'concert',
      'theatre',
      'disney',
      'hotstar',
      'prime',
      'bar',
      'club',
      'party',
      'show',
    ],
  },
  {
    id: ExpenseCategoryId.HEALTH,
    displayName: 'Health',
    icon: '💊',
    color: '#14B8A6',
    keywords: ['health', 'doctor', 'pharmacy', 'medicine', 'clinic', 'hospital', 'gym', 'fitness', 'dental'],
  },
  {
    id: ExpenseCategoryId.SHOPPING,
    displayName: 'Shopping',
    icon: '🛍️',
    color: '#F43F5E',
    keywords: ['shopping', 'clothes', 'amazon', 'flipkart', 'myntra', 'shoes', 'shirt', 'gift', 'electronics'],
  },
  {
    id: ExpenseCategoryId.OTHER,
    displayName: 'Other',
    icon: '📦',
    color: '#6366F1',
    keywords: ['misc', 'donation', 'other'],
  },
];

export function getCategoryMeta(name: string): CategoryMeta {
  const normalized = name.trim().toLowerCase();
  return (
    EXPENSE_CATEGORIES.find((c) => c.displayName.toLowerCase() === normalized) ??
    EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
  );
}

export function suggestCategoryFromDescription(description: string): CategoryMeta {
  const lower = description.trim().toLowerCase();
  if (!lower) return getCategoryMeta(ExpenseCategoryId.OTHER);

  for (const cat of EXPENSE_CATEGORIES) {
    if (cat.id === ExpenseCategoryId.OTHER) continue;
    for (const kw of cat.keywords) {
      if (lower.includes(kw)) {
        return cat;
      }
    }
  }
  return getCategoryMeta(ExpenseCategoryId.OTHER);
}

export type SortOption = 'DATE_DESC' | 'DATE_ASC' | 'AMOUNT_DESC' | 'AMOUNT_ASC';

export const SORT_OPTION_LABELS: Record<SortOption, string> = {
  DATE_DESC: 'Newest first',
  DATE_ASC: 'Oldest first',
  AMOUNT_DESC: 'Highest amount',
  AMOUNT_ASC: 'Lowest amount',
};

export type ThemeMode = 'LIGHT' | 'DARK' | 'MIDNIGHT';

export type AppTab = 'dashboard' | 'insights' | 'exporter' | 'notes' | 'settings';

export type PaceStatus = 'UNDER_PACING' | 'ON_TRACK' | 'WARNING_PACE' | 'DANGER_PACE';

export interface BudgetHealth {
  daysInMonth: number;
  dayOfMonth: number;
  daysRemaining: number;
  monthProgressPercent: number;
  budgetSpentPercent: number;
  dailyBudgetRemainingCents: number;
  paceStatus: PaceStatus;
  headlineMessage: string;
  detailMessage: string;
}

export interface MonthlyBudget {
  monthYear: string; // "YYYY-MM"
  monthlyIncomeCents: number;
  rolloverCents: number;
  createdAt: number;
}

export interface Expense {
  id: string;
  monthYear: string; // "YYYY-MM"
  description: string;
  amountCents: number;
  category: string;
  isCommon: boolean;
  note: string;
  isRecurring: boolean;
  createdAt: number;
  templateId?: string; // For tracking recurring expense templates
}

export interface CommonPreset {
  id: string;
  name: string;
  defaultAmountCents: number;
  category: string;
}

export interface TodoItem {
  id: string;
  text: string;
  isDone: boolean;
  createdAt: number;
}

export interface AppSettings {
  currencyCode: string;
  currencySymbol: string;
  rolloverEnabled: boolean;
  appLockPin: string;
  isLockEnabled: boolean;
  themeMode: ThemeMode;
}

export interface CurrencyOption {
  code: string;
  symbol: string;
  label: string;
}

export const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: 'INR', symbol: '₹', label: 'Indian Rupee (₹)' },
  { code: 'USD', symbol: '$', label: 'US Dollar ($)' },
  { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  { code: 'GBP', symbol: '£', label: 'British Pound (£)' },
];

export interface BudgetStoreState {
  version: number;
  budgets: MonthlyBudget[];
  expenses: Expense[];
  presets: CommonPreset[];
  todos: TodoItem[];
  categoryLimits: Record<string, number>;
  settings: AppSettings;
}

export interface MonthlyHistoryPoint {
  monthKey: string;
  label: string;
  totalCents: number;
}
