# Budget Calculator Web App Architecture

Mobile-first React 18 + TypeScript + Vite + Tailwind CSS application designed for instant Antigravity IDE live preview and seamless Capacitor Android APK packaging (`base: './'`).

## Directory Map

```text
├── index.html                  # Mobile viewport shell (viewport-fit=cover)
├── package.json                # Dependencies (react, recharts, lucide-react, tailwindcss, vite)
├── vite.config.ts              # base: './', server: { host: true, port: 5173 }
├── tailwind.config.js          # Class-based dark mode + Apple color tokens
├── src/
│   ├── main.tsx                # React 18 mount entry
│   ├── App.tsx                 # Top bar, 5-tab bottom navigation, modals, lock screen & toast
│   ├── index.css               # Theme CSS variables (LIGHT, DARK, MIDNIGHT) & Liquid Glass utilities
│   ├── types/
│   │   └── budget.ts           # Strict TypeScript interfaces, enums, categories, keyword rules
│   ├── data/
│   │   └── defaultData.ts      # Initial sample data (₹ INR, DARK theme, presets, demo expenses)
│   ├── utils/
│   │   ├── currency.ts         # Minor-unit (cents/paise) formatting & input parsing
│   │   ├── mathEvaluator.ts    # Safe recursive-descent math parser (+, -, *, /, (), %, Ans)
│   │   ├── budgetHealth.ts     # Monthly pacing & daily remaining budget calculator
│   │   ├── csvExporter.ts      # RFC-safe CSV generation & browser file download
│   │   ├── dateFormatter.ts    # Month arithmetic, day grouping & transaction time formatting
│   │   └── storage.ts          # localStorage wrapper adapter (swap-ready for Capacitor Preferences / SQLite)
│   ├── hooks/
│   │   └── useBudgetStore.ts   # Central React state store, localStorage sync, recurring materialization & undo
│   ├── components/
│   │   ├── LiquidGlass.tsx     # Frosted glass card, badge & modal wrappers
│   │   ├── MonthSwitcherHeader.tsx
│   │   ├── StatCards.tsx       # Income/Expenses/Remaining KPI cards, health banner & progress bar
│   │   ├── AddExpenseCard.tsx  # Auto-category suggestion, predictive amount & date/time picker
│   │   ├── CommonExpensesSection.tsx
│   │   ├── ExpensesListSection.tsx
│   │   ├── CategoryPieChart.tsx # Recharts Pie & Donut chart
│   │   ├── MonthlyHistoryChart.tsx # Recharts 6-month Bar chart
│   │   ├── EditIncomeModal.tsx
│   │   ├── CustomPresetModal.tsx
│   │   ├── EditExpenseModal.tsx
│   │   ├── LockScreenOverlay.tsx # 4-digit PIN lock keypad
│   │   └── SnackbarToast.tsx   # Toast notifications with Undo restore
│   └── screens/
│       ├── DashboardScreen.tsx
│       ├── InsightsScreen.tsx
│       ├── CalculatorScreen.tsx
│       ├── NotesScreen.tsx
│       └── SettingsScreen.tsx
```

## State Shape (`BudgetStoreState`)

Persisted in `localStorage` under `budget_calculator_store_v1`:

- `version: number`
- `budgets: MonthlyBudget[]` — `{ monthYear: "YYYY-MM", monthlyIncomeCents, createdAt }`
- `expenses: Expense[]` — `{ id, monthYear, description, amountCents, category, isCommon, note, isRecurring, createdAt }`
- `presets: CommonPreset[]` — `{ id, name, defaultAmountCents, category }`
- `todos: TodoItem[]` — `{ id, text, isDone, createdAt }`
- `categoryLimits: Record<string, number>` — monthly cap per category in minor units
- `settings: AppSettings` — `{ currencyCode, currencySymbol, rolloverEnabled, appLockPin, isLockEnabled, themeMode }`

## NPM Scripts

- `npm install` — Install dependencies
- `npm run dev` — Start Vite dev server on `http://localhost:5173` (`host: true`)
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm run build` — Type-check and build production bundle to `dist/`
- `npm run preview` — Preview production bundle locally

## Capacitor Packaging (Optional Later)

1. `npm run build`
2. `npx cap init "Budget Calculator" "com.example.budgetcalculator" --web-dir dist`
3. `npx cap add android && npx cap sync`
