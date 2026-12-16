import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createInitialBudgetStoreState, DEFAULT_MONTHLY_INCOME_CENTS } from '../data/defaultData';
import {
  type AppSettings,
  type AppTab,
  type BudgetHealth,
  type BudgetStoreState,
  type CommonPreset,
  type Expense,
  ExpenseCategoryId,
  type MonthlyHistoryPoint,
  type SortOption,
  type ThemeMode,
  type TodoItem,
  suggestCategoryFromDescription,
} from '../types/budget';
import { calculateBudgetHealth } from '../utils/budgetHealth';
import { centsToDecimalString, formatCents, parseToCents } from '../utils/currency';
import { evaluateExpression, formatCalcResult, getLastAnswer, setLastAnswer } from '../utils/mathEvaluator';
import { formatShortMonthLabel, getCurrentMonthYear, shiftMonthYear } from '../utils/dateFormatter';
import { storage } from '../utils/storage';

// Capacitor plugins (web-safe - no-op on web)
import { StatusBar, Style } from '@capacitor/status-bar';

const STORAGE_KEY = 'budget_calculator_store_v1';
const INITIALIZED_MONTHS_KEY = 'budget_calculator_init_months_v1';

function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function loadStoreState(): BudgetStoreState {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) {
    return createInitialBudgetStoreState();
  }
  try {
    const parsed = JSON.parse(raw) as Partial<BudgetStoreState>;
    const fallback = createInitialBudgetStoreState();
    return {
      version: parsed.version ?? 1,
      budgets: Array.isArray(parsed.budgets) ? parsed.budgets : fallback.budgets,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : fallback.expenses,
      presets: Array.isArray(parsed.presets) ? parsed.presets : fallback.presets,
      todos: Array.isArray(parsed.todos) ? parsed.todos : fallback.todos,
      categoryLimits:
        parsed.categoryLimits && typeof parsed.categoryLimits === 'object'
          ? { ...fallback.categoryLimits, ...parsed.categoryLimits }
          : fallback.categoryLimits,
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return createInitialBudgetStoreState();
  }
}

function loadInitializedMonths(): Set<string> {
  const raw = storage.getItem(INITIALIZED_MONTHS_KEY);
  if (!raw) {
    return new Set([getCurrentMonthYear()]);
  }
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set<string>(arr) : new Set([getCurrentMonthYear()]);
  } catch {
    return new Set([getCurrentMonthYear()]);
  }
}

export interface SnackbarState {
  id: number;
  message: string;
  canUndo: boolean;
}

export function useBudgetStore() {
  const [store, setStore] = useState<BudgetStoreState>(loadStoreState);
  const [initializedMonths, setInitializedMonths] = useState<Set<string>>(loadInitializedMonths);
  // Mutex to prevent concurrent initialization of the same month
  const initializingMonthsRef = useRef<Set<string>>(new Set());

  // Navigation & UI state
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [currentMonthYear, setCurrentMonthYear] = useState<string>(() => getCurrentMonthYear());
  const [isAppLocked, setIsAppLocked] = useState<boolean>(
    () => store.settings.isLockEnabled && store.settings.appLockPin.length === 4
  );

  // Add Expense Form state
  const [descriptionInput, setDescriptionInput] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(ExpenseCategoryId.FOOD);
  const [noteInput, setNoteInput] = useState('');
  const [isRecurringInput, setIsRecurringInput] = useState(false);
  const [transactionTimeInput, setTransactionTimeInput] = useState<number | null>(null);
  const [predictedAmountCents, setPredictedAmountCents] = useState<number | null>(null);

  // Filter & Sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>('DATE_DESC');

  // Calculator state
  const [calcExpression, setCalcExpression] = useState('');
  const [calcDisplay, setCalcDisplay] = useState('0');

  // Snackbar & Undo state
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);
  const [lastDeletedExpense, setLastDeletedExpense] = useState<Expense | null>(null);

  // Persist store changes cleanly
  useEffect(() => {
    storage.setItem(STORAGE_KEY, JSON.stringify(store));
  }, [store]);

  useEffect(() => {
    storage.setItem(INITIALIZED_MONTHS_KEY, JSON.stringify(Array.from(initializedMonths)));
  }, [initializedMonths]);

  // Apply theme class & data-theme attribute on documentElement
  useEffect(() => {
    const root = document.documentElement;
    const mode = store.settings.themeMode;
    root.setAttribute('data-theme', mode);
    if (mode === 'LIGHT') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      const style = getComputedStyle(document.documentElement);
      const themeColor = style.getPropertyValue('--status-bar-bg').trim();
      metaTheme.setAttribute('content', themeColor);
    }
    // Update Capacitor StatusBar to match theme
    const updateStatusBar = async () => {
      const style = getComputedStyle(document.documentElement);
      const bgColor = style.getPropertyValue('--status-bar-bg').trim();
      const isLight = mode === 'LIGHT';
      await StatusBar.setStyle({ style: isLight ? Style.Light : Style.Dark });
      await StatusBar.setBackgroundColor({ color: bgColor });
      await StatusBar.setOverlaysWebView({ overlay: true });
    };
    updateStatusBar();
  }, [store.settings.themeMode]);

  const showToast = useCallback((message: string, canUndo = false) => {
    setSnackbar({ id: Date.now(), message, canUndo });
  }, []);

  const dismissSnackbar = useCallback(() => {
    setSnackbar(null);
  }, []);

  // Ensure budget record exists and recurring expenses materialize once when visiting a month
  const ensureMonthInitialized = useCallback(
    (targetMonth: string) => {
      // Synchronous, idempotent check to prevent race on rapid navigation
      if (initializedMonths.has(targetMonth)) return;
      // Mutex guard for concurrent initialization of same month
      if (initializingMonthsRef.current.has(targetMonth)) return;
      initializingMonthsRef.current.add(targetMonth);

      try {
        setStore((prev) => {
          const hasBudget = prev.budgets.some((b) => b.monthYear === targetMonth);
          let nextBudgets = prev.budgets;
          let rolloverToApply = 0;

          if (!hasBudget) {
            let startingIncome = DEFAULT_MONTHLY_INCOME_CENTS;
            if (prev.settings.rolloverEnabled) {
              const prevMonth = shiftMonthYear(targetMonth, -1);
              const prevBudget = prev.budgets.find((b) => b.monthYear === prevMonth);
              if (prevBudget) {
                const prevSpent = prev.expenses
                  .filter((e) => e.monthYear === prevMonth)
                  .reduce((acc, e) => acc + e.amountCents, 0);
                rolloverToApply = prevBudget.monthlyIncomeCents - prevSpent;
                startingIncome += rolloverToApply;
              }
            }
            nextBudgets = [
              ...prev.budgets,
              {
                monthYear: targetMonth,
                monthlyIncomeCents: startingIncome,
                rolloverCents: prev.settings.rolloverEnabled ? rolloverToApply : 0,
                createdAt: Date.now(),
              },
            ];
          }

          // Materialize unique recurring expenses from prior entries
          // Track by templateId to avoid re-materializing on revisit
          const existingRecurringIds = new Set(
            prev.expenses
              .filter((e) => e.monthYear === targetMonth && e.isRecurring)
              .map((e) => e.templateId ?? e.id)
          );

          const recurringTemplates = new Map<string, Expense>();
          for (const exp of prev.expenses) {
            if (exp.isRecurring) {
              // Use templateId if available, fallback to original expense's ID for backward compat
              const key = exp.templateId ?? exp.id;
              if (!recurringTemplates.has(key)) {
                recurringTemplates.set(key, exp);
              }
            }
          }

          const newMaterialized: Expense[] = [];
          recurringTemplates.forEach((tmpl) => {
            const templateKey = tmpl.templateId ?? tmpl.id;
            if (!existingRecurringIds.has(templateKey)) {
              newMaterialized.push({
                ...tmpl,
                id: generateId('exp_rec'),
                templateId: templateKey,
                monthYear: targetMonth,
                isRecurring: true,
                createdAt: Date.now(),
              });
            }
          });

          return {
            ...prev,
            budgets: nextBudgets,
            expenses: newMaterialized.length > 0 ? [...newMaterialized, ...prev.expenses] : prev.expenses,
          };
        });
      } finally {
        initializingMonthsRef.current.delete(targetMonth);
      }

      setInitializedMonths((prev) => new Set(prev).add(targetMonth));
    },
    [initializedMonths]
  );

  useEffect(() => {
    ensureMonthInitialized(currentMonthYear);
  }, [currentMonthYear, ensureMonthInitialized]);

  // Month Navigation
  const prevMonth = useCallback(() => {
    setCurrentMonthYear((m) => shiftMonthYear(m, -1));
  }, []);

  const nextMonth = useCallback(() => {
    setCurrentMonthYear((m) => shiftMonthYear(m, 1));
  }, []);

  // Derived Dashboard values
  const monthlyIncomeCents = useMemo(() => {
    return (
      store.budgets.find((b) => b.monthYear === currentMonthYear)?.monthlyIncomeCents ??
      DEFAULT_MONTHLY_INCOME_CENTS
    );
  }, [store.budgets, currentMonthYear]);

  const rawMonthExpenses = useMemo(
    () => store.expenses.filter((e) => e.monthYear === currentMonthYear),
    [store.expenses, currentMonthYear]
  );

  const totalExpensesCents = useMemo(
    () => rawMonthExpenses.reduce((sum, e) => sum + e.amountCents, 0),
    [rawMonthExpenses]
  );

  const remainingBudgetCents = monthlyIncomeCents - totalExpensesCents;
  const percentageUsed =
    monthlyIncomeCents > 0 ? (totalExpensesCents / monthlyIncomeCents) * 100 : 0;

  const budgetHealth: BudgetHealth = useMemo(
    () => calculateBudgetHealth(currentMonthYear, monthlyIncomeCents, totalExpensesCents),
    [currentMonthYear, monthlyIncomeCents, totalExpensesCents]
  );

  const filteredExpenses = useMemo(() => {
    let list = rawMonthExpenses;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (e) =>
          e.description.toLowerCase().includes(q) || e.note.toLowerCase().includes(q)
      );
    }
    if (categoryFilter) {
      list = list.filter((e) => e.category.toLowerCase() === categoryFilter.toLowerCase());
    }

    const sorted = [...list];
    switch (sortOption) {
      case 'DATE_DESC':
        sorted.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case 'DATE_ASC':
        sorted.sort((a, b) => a.createdAt - b.createdAt);
        break;
      case 'AMOUNT_DESC':
        sorted.sort((a, b) => b.amountCents - a.amountCents);
        break;
      case 'AMOUNT_ASC':
        sorted.sort((a, b) => a.amountCents - b.amountCents);
        break;
    }
    return sorted;
  }, [rawMonthExpenses, searchQuery, categoryFilter, sortOption]);

  // 6-Month Historical Totals
  const historyTotals: MonthlyHistoryPoint[] = useMemo(() => {
    const result: MonthlyHistoryPoint[] = [];
    for (let i = 5; i >= 0; i--) {
      const monthKey = shiftMonthYear(currentMonthYear, -i);
      const totalCents = store.expenses
        .filter((e) => e.monthYear === monthKey)
        .reduce((acc, e) => acc + e.amountCents, 0);
      result.push({
        monthKey,
        label: formatShortMonthLabel(monthKey),
        totalCents,
      });
    }
    return result;
  }, [store.expenses, currentMonthYear]);

  // Add Expense Form Actions
  const handleDescriptionChange = useCallback(
    (text: string) => {
      setDescriptionInput(text);
      const suggested = suggestCategoryFromDescription(text);
      if (suggested.displayName !== ExpenseCategoryId.OTHER) {
        setSelectedCategory(suggested.displayName);
      }

      const trimmed = text.trim().toLowerCase();
      if (!trimmed) {
        setPredictedAmountCents(null);
        return;
      }
      const expensesByRecency = [...store.expenses].sort((a, b) => b.createdAt - a.createdAt);
      // Exact match first, then prefix, then substring (fuzzy fallback)
      const exactMatch = expensesByRecency.find((e) => e.description.trim().toLowerCase() === trimmed);
      const prefixMatch = expensesByRecency.find((e) => e.description.trim().toLowerCase().startsWith(trimmed));
      const fuzzyMatch = expensesByRecency.find((e) => e.description.trim().toLowerCase().includes(trimmed));
      const match = exactMatch ?? prefixMatch ?? fuzzyMatch;
      setPredictedAmountCents(match ? match.amountCents : null);
    },
    [store.expenses]
  );

  const applyPredictedAmount = useCallback((cents: number) => {
    setAmountInput(centsToDecimalString(cents));
    setPredictedAmountCents(null);
  }, []);

  const addExpense = useCallback(() => {
    const desc = descriptionInput.trim();
    const amountCents = parseToCents(amountInput);

    if (!desc) {
      showToast('Please enter an expense description');
      return false;
    }
    if (amountCents === null || amountCents <= 0) {
      showToast('Please enter a valid positive amount');
      return false;
    }

    // Category cap validation (soft block with toast warning)
    // Treat 0 as active cap (0 = no spending allowed), undefined = no cap
    const capCents = store.categoryLimits[selectedCategory];
    if (capCents !== undefined && capCents >= 0) {
      const monthExpenses = store.expenses.filter(e => e.monthYear === currentMonthYear && e.category === selectedCategory);
      const categorySpent = monthExpenses.reduce((sum, e) => sum + e.amountCents, 0);
      if (categorySpent + amountCents > capCents) {
        showToast(`Warning: ${selectedCategory} cap exceeded (${formatCents(categorySpent + amountCents, store.settings.currencySymbol)} > ${formatCents(capCents, store.settings.currencySymbol)})`);
      }
    }

    const txTime = transactionTimeInput ?? Date.now();
    const txMonthYear = getCurrentMonthYear(new Date(txTime));

    const newExpense: Expense = {
      id: generateId('exp'),
      monthYear: txMonthYear,
      description: desc,
      amountCents,
      category: selectedCategory,
      isCommon: false,
      note: noteInput.trim(),
      isRecurring: isRecurringInput,
      createdAt: txTime,
    };

    setStore((prev) => ({
      ...prev,
      expenses: [newExpense, ...prev.expenses],
    }));

    showToast(`Added ${desc} (${formatCents(amountCents, store.settings.currencySymbol)})`);
    setDescriptionInput('');
    setAmountInput('');
    setNoteInput('');
    setIsRecurringInput(false);
    setTransactionTimeInput(null);
    setPredictedAmountCents(null);
    return true;
  }, [
    descriptionInput,
    amountInput,
    transactionTimeInput,
    selectedCategory,
    noteInput,
    isRecurringInput,
    currentMonthYear,
    store.categoryLimits,
    store.expenses,
    store.settings.currencySymbol,
    showToast,
  ]);

  const updateExpense = useCallback(
    (updated: Expense) => {
      // Category cap validation (soft block with toast warning)
      // Treat 0 as active cap (0 = no spending allowed), undefined = no cap
      const capCents = store.categoryLimits[updated.category];
      if (capCents !== undefined && capCents >= 0) {
        const monthExpenses = store.expenses.filter(e => e.monthYear === updated.monthYear && e.category === updated.category && e.id !== updated.id);
        const categorySpent = monthExpenses.reduce((sum, e) => sum + e.amountCents, 0);
        if (categorySpent + updated.amountCents > capCents) {
          showToast(`Warning: ${updated.category} cap exceeded (${formatCents(categorySpent + updated.amountCents, store.settings.currencySymbol)} > ${formatCents(capCents, store.settings.currencySymbol)})`);
        }
      }

      setStore((prev) => ({
        ...prev,
        expenses: prev.expenses.map((e) => (e.id === updated.id ? updated : e)),
      }));
      showToast('Expense updated');
    },
    [store.categoryLimits, store.expenses, store.settings.currencySymbol, showToast]
  );

  const deleteExpense = useCallback(
    (expenseId: string) => {
      const target = store.expenses.find((e) => e.id === expenseId);
      if (!target) return;
      setLastDeletedExpense(target);
      setStore((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== expenseId),
      }));
      showToast(`Deleted "${target.description}"`, true);
    },
    [store.expenses, showToast]
  );

  const undoDeleteExpense = useCallback(() => {
    if (!lastDeletedExpense) return;
    const restored = lastDeletedExpense;
    setStore((prev) => ({
      ...prev,
      expenses: [restored, ...prev.expenses],
    }));
    setLastDeletedExpense(null);
    showToast(`Restored "${restored.description}"`);
  }, [lastDeletedExpense, showToast]);

  // Quick Add Preset
  const quickAddPreset = useCallback(
    (preset: CommonPreset) => {
      // Category cap validation (soft block with toast warning)
      // Treat 0 as active cap (0 = no spending allowed), undefined = no cap
      const capCents = store.categoryLimits[preset.category];
      if (capCents !== undefined && capCents >= 0) {
        const monthExpenses = store.expenses.filter(e => e.monthYear === currentMonthYear && e.category === preset.category);
        const categorySpent = monthExpenses.reduce((sum, e) => sum + e.amountCents, 0);
        if (categorySpent + preset.defaultAmountCents > capCents) {
          showToast(`Warning: ${preset.category} cap exceeded (${formatCents(categorySpent + preset.defaultAmountCents, store.settings.currencySymbol)} > ${formatCents(capCents, store.settings.currencySymbol)})`);
        }
      }

      const newExpense: Expense = {
        id: generateId('exp'),
        monthYear: currentMonthYear,
        description: preset.name,
        amountCents: preset.defaultAmountCents,
        category: preset.category,
        isCommon: true,
        note: '',
        isRecurring: false,
        createdAt: Date.now(),
      };
      setStore((prev) => ({
        ...prev,
        expenses: [newExpense, ...prev.expenses],
      }));
      showToast(
        `Quick added ${preset.name} (${formatCents(preset.defaultAmountCents, store.settings.currencySymbol)})`
      );
    },
    [currentMonthYear, store.categoryLimits, store.expenses, store.settings.currencySymbol, showToast]
  );

  const addCustomPreset = useCallback(
    (name: string, defaultAmountCents: number, category: string) => {
      const preset: CommonPreset = {
        id: generateId('pre'),
        name: name.trim(),
        defaultAmountCents,
        category,
      };
      setStore((prev) => ({
        ...prev,
        presets: [...prev.presets, preset],
      }));
      showToast(`Saved preset: ${preset.name}`);
    },
    [showToast]
  );

  const deletePreset = useCallback(
    (presetId: string) => {
      setStore((prev) => ({
        ...prev,
        presets: prev.presets.filter((p) => p.id !== presetId),
      }));
      showToast('Preset removed');
    },
    [showToast]
  );

  // Income Management
  const updateMonthlyIncome = useCallback(
    (newIncomeCents: number) => {
      setStore((prev) => {
        const exists = prev.budgets.some((b) => b.monthYear === currentMonthYear);
        let rolloverCents = 0;

        if (exists) {
          const currentBudget = prev.budgets.find((b) => b.monthYear === currentMonthYear);
          // Preserve existing rolloverCents when user updates income
          rolloverCents = currentBudget?.rolloverCents ?? 0;
        } else if (prev.settings.rolloverEnabled) {
          // New month budget - compute rollover from previous month
          const prevMonth = shiftMonthYear(currentMonthYear, -1);
          const prevBudget = prev.budgets.find((b) => b.monthYear === prevMonth);
          if (prevBudget) {
            const prevSpent = prev.expenses
              .filter((e) => e.monthYear === prevMonth)
              .reduce((acc, e) => acc + e.amountCents, 0);
            rolloverCents = prevBudget.monthlyIncomeCents - prevSpent;
          }
        }

        const budgets = exists
          ? prev.budgets.map((b) =>
              b.monthYear === currentMonthYear
                ? { ...b, monthlyIncomeCents: newIncomeCents, rolloverCents }
                : b
            )
          : [
              ...prev.budgets,
              { monthYear: currentMonthYear, monthlyIncomeCents: newIncomeCents, rolloverCents, createdAt: Date.now() },
            ];
        return { ...prev, budgets };
      });
      showToast(`Income updated to ${formatCents(newIncomeCents, store.settings.currencySymbol)}`);
    },
    [currentMonthYear, store.settings.currencySymbol, showToast]
  );

  // Todo CRUD
  const addTodo = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const item: TodoItem = {
      id: generateId('todo'),
      text: trimmed,
      isDone: false,
      createdAt: Date.now(),
    };
    setStore((prev) => ({
      ...prev,
      todos: [item, ...prev.todos],
    }));
  }, []);

  const toggleTodo = useCallback((todoId: string) => {
    setStore((prev) => ({
      ...prev,
      todos: prev.todos.map((t) => (t.id === todoId ? { ...t, isDone: !t.isDone } : t)),
    }));
  }, []);

  const deleteTodo = useCallback((todoId: string) => {
    setStore((prev) => ({
      ...prev,
      todos: prev.todos.filter((t) => t.id !== todoId),
    }));
  }, []);

  // Calculator Keypad Logic
  const handleCalculatorKey = useCallback(
    (key: string) => {
      if (key === 'C') {
        setCalcExpression('');
        setCalcDisplay('0');
        return;
      }

      if (key === 'Back') {
        setCalcExpression((prev) => {
          const updated = prev.slice(0, -1);
          if (!updated) {
            setCalcDisplay('0');
          } else {
            const evalRes = evaluateExpression(updated);
            if (evalRes.ok) {
              setCalcDisplay(evalRes.formatted);
            }
          }
          return updated;
        });
        return;
      }

      if (key === '=') {
        if (!calcExpression) return;
        const evalRes = evaluateExpression(calcExpression);
        if (evalRes.ok) {
          setLastAnswer(evalRes.value);
          setCalcDisplay(evalRes.formatted);
          setCalcExpression(evalRes.formatted);
        } else {
          setCalcDisplay('Error');
        }
        return;
      }

      if (key === 'Ans') {
        const ansStr = formatCalcResult(getLastAnswer());
        setCalcExpression((prev) => {
          const next = prev + ansStr;
          const evalRes = evaluateExpression(next);
          if (evalRes.ok) setCalcDisplay(evalRes.formatted);
          else setCalcDisplay(ansStr);
          return next;
        });
        return;
      }

      setCalcExpression((prev) => {
        const next = prev + key;
        const evalRes = evaluateExpression(next);
        if (evalRes.ok) {
          setCalcDisplay(evalRes.formatted);
        }
        return next;
      });
    },
    [calcExpression]
  );

  const useCalculatorResultInAmount = useCallback(() => {
    if (!calcDisplay || calcDisplay === 'Error' || calcDisplay === '0') {
      showToast('Calculate a non-zero result first');
      return;
    }
    const parsed = parseToCents(calcDisplay);
    if (parsed === null || parsed <= 0) {
      showToast('Amount must be positive');
      return;
    }
    setAmountInput(centsToDecimalString(parsed));
    setActiveTab('dashboard');
    showToast(`Amount set to ${formatCents(parsed, store.settings.currencySymbol)}`);
  }, [calcDisplay, store.settings.currencySymbol, showToast]);

  // Settings & Security
  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setStore((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      updateSettings({ themeMode: mode });
      const label =
        mode === 'LIGHT' ? 'Apple Light' : mode === 'MIDNIGHT' ? 'Midnight OLED' : 'Apple Dark';
      showToast(`Theme switched to ${label}`);
    },
    [updateSettings, showToast]
  );

  const cycleTheme = useCallback(() => {
    const order: ThemeMode[] = ['DARK', 'MIDNIGHT', 'LIGHT'];
    const idx = order.indexOf(store.settings.themeMode);
    const next = order[(idx + 1) % order.length];
    setThemeMode(next);
  }, [store.settings.themeMode, setThemeMode]);

  const updateCurrency = useCallback(
    (symbol: string, code: string) => {
      updateSettings({ currencySymbol: symbol, currencyCode: code });
      showToast(`Currency set to ${symbol} (${code})`);
    },
    [updateSettings, showToast]
  );

  const toggleRollover = useCallback(
    (enabled: boolean) => {
      updateSettings({ rolloverEnabled: enabled });
      showToast(enabled ? 'Budget rollover enabled' : 'Budget rollover disabled');
    },
    [updateSettings, showToast]
  );

  const updateCategoryLimit = useCallback(
    (category: string, capCents: number) => {
      setStore((prev) => ({
        ...prev,
        categoryLimits: {
          ...prev.categoryLimits,
          [category]: capCents,
        },
      }));
      showToast(`Cap for ${category} updated`);
    },
    [showToast]
  );

  const setAppLock = useCallback(
    (enabled: boolean, pin: string) => {
      updateSettings({ isLockEnabled: enabled, appLockPin: enabled ? pin : '' });
      if (!enabled) {
        setIsAppLocked(false);
        showToast('App PIN lock disabled');
      } else {
        showToast('4-digit PIN lock enabled');
      }
    },
    [updateSettings, showToast]
  );

  const lockNow = useCallback(() => {
    if (store.settings.isLockEnabled && store.settings.appLockPin.length === 4) {
      setIsAppLocked(true);
    }
  }, [store.settings.isLockEnabled, store.settings.appLockPin]);

  const unlockApp = useCallback(
    (pin: string): boolean => {
      if (pin === store.settings.appLockPin) {
        setIsAppLocked(false);
        return true;
      }
      return false;
    },
    [store.settings.appLockPin]
  );

  // Full JSON Backup & Restore
  const exportBackupJson = useCallback((): string => {
    return JSON.stringify(
      {
        ...store,
        initializedMonths: Array.from(initializedMonths),
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
  }, [store, initializedMonths]);

  const restoreBackupJson = useCallback(
    (jsonText: string): { ok: true; count: number } | { ok: false; error: string } => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<BudgetStoreState> & { initializedMonths?: string[] };
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          (!Array.isArray(parsed.expenses) && !Array.isArray(parsed.budgets))
        ) {
          return { ok: false, error: 'Invalid backup format' };
        }

        const fallback = createInitialBudgetStoreState();
        const restored: BudgetStoreState = {
          version: parsed.version ?? 1,
          budgets: Array.isArray(parsed.budgets) ? parsed.budgets : fallback.budgets,
          expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
          presets: Array.isArray(parsed.presets) ? parsed.presets : fallback.presets,
          todos: Array.isArray(parsed.todos) ? parsed.todos : [],
          categoryLimits:
            parsed.categoryLimits && typeof parsed.categoryLimits === 'object'
              ? { ...fallback.categoryLimits, ...parsed.categoryLimits }
              : fallback.categoryLimits,
          settings: {
            ...fallback.settings,
            ...(parsed.settings ?? {}),
          },
        };

        setStore(restored);
        if (Array.isArray(parsed.initializedMonths)) {
          setInitializedMonths(new Set(parsed.initializedMonths));
        }
        const totalItems =
          restored.budgets.length +
          restored.expenses.length +
          restored.presets.length +
          restored.todos.length;
        showToast(`Restored ${totalItems} records from backup`);
        return { ok: true, count: totalItems };
      } catch {
        return { ok: false, error: 'Invalid JSON syntax' };
      }
    },
    [showToast]
  );

  const importExpenses = useCallback(
    (expenses: Expense[]) => {
      setStore((prev) => ({
        ...prev,
        expenses: [...expenses, ...prev.expenses],
      }));
      showToast(`Imported ${expenses.length} expenses`);
    },
    [showToast]
  );

  return {
    store,
    activeTab,
    setActiveTab,
    currentMonthYear,
    setCurrentMonthYear,
    prevMonth,
    nextMonth,
    isAppLocked,
    unlockApp,
    lockNow,

    // Dashboard metrics
    monthlyIncomeCents,
    rawMonthExpenses,
    filteredExpenses,
    totalExpensesCents,
    remainingBudgetCents,
    percentageUsed,
    budgetHealth,
    historyTotals,

    // Add Expense form
    descriptionInput,
    handleDescriptionChange,
    amountInput,
    setAmountInput,
    selectedCategory,
    setSelectedCategory,
    noteInput,
    setNoteInput,
    isRecurringInput,
    setIsRecurringInput,
    transactionTimeInput,
    setTransactionTimeInput,
    predictedAmountCents,
    applyPredictedAmount,
    addExpense,
    updateExpense,
    deleteExpense,
    undoDeleteExpense,

    // Presets
    quickAddPreset,
    addCustomPreset,
    deletePreset,

    // Income
    updateMonthlyIncome,

    // Filter & Sort
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    sortOption,
    setSortOption,

    // Todos
    addTodo,
    toggleTodo,
    deleteTodo,

    // Calculator
    calcExpression,
    calcDisplay,
    handleCalculatorKey,
    useCalculatorResultInAmount,

    // Settings & Backup
    setThemeMode,
    cycleTheme,
    updateCurrency,
    toggleRollover,
    updateCategoryLimit,
    setAppLock,
    exportBackupJson,
    restoreBackupJson,
    importExpenses,

    // Toast
    snackbar,
    showToast,
    dismissSnackbar,

    // Initialized months
    initializedMonths,
  };
}
