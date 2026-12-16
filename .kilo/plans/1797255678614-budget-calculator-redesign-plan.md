# Budget Calculator Redesign Plan

## Goal
Restructure Dashboard top bar, replace Calculator tab with CSV Exporter placeholder, remove Dashboard summary cards & pie chart card, clean up subtitles.

---

## Decisions Summary

| # | Decision | Choice |
|---|----------|--------|
| 1 | Top bar Export CSV button | Move into CSV Exporter tab (remove from top bar) |
| 2 | Mini pie chart design | Donut: Spent + Remaining segments, 48px diameter, health-colored Spent, center shows % used |
| 3 | Month selector | Native `<select>` dropdown of initialized months (newest first), left of title |
| 4 | CSV Exporter tab | Blank placeholder "CSV Exporter" with `Download` icon, replaces Calculator (3rd tab) |
| 5 | Subtitle removal | Remove 2 explanatory subtitles only (Dashboard pie card, Insights pie chart) |
| 6 | Dashboard removals | Remove StatCards (Income/Expenses/Remaining + Budget Health banner), Remove Category Pie Chart card, Remove MonthSwitcherHeader |
| 7 | New components consume store | `MiniPieChart` and `MonthSelector` call `useBudgetStore()` directly (no props) |
| 8 | Top bar layout | Flex: MonthSelector (flex-1) | Title (sm:hidden) | ThemeToggle + MiniPieChart |

---

## Phased Implementation

### Phase 1: Top Bar Restructure (`App.tsx`, new `MonthSelector.tsx`, new `MiniPieChart.tsx`)
- [ ] Remove Export CSV button from top bar (App.tsx lines 70-78)
- [ ] Create `MonthSelector.tsx` — consumes `useBudgetStore()` directly:
  - Reads `initializedMonths`, `currentMonthYear`, `setCurrentMonthYear`
  - Renders `<select>` with options = `Array.from(initializedMonths).sort().reverse()`
  - Falls back to current month if set empty
- [ ] Create `MiniPieChart.tsx` — consumes `useBudgetStore()` directly:
  - Reads `monthlyIncomeCents`, `totalExpensesCents`, `percentageUsed`, `budgetHealth`, `setActiveTab`
  - 48px diameter donut, inner radius 28px
  - Two segments: Spent (health-based color), Remaining (muted border color)
  - Center text: `${percentageUsed.toFixed(0)}%`
  - Tap → `setActiveTab('insights')`
  - Handles zero income: show "—" center, empty donut
- [ ] Update `App.tsx` top bar:
  - Replace `w-16` spacer with `<MonthSelector className="flex-1" />`
  - Add `sm:hidden` to title
  - Right group: ThemeToggle + `<MiniPieChart />`
  - Remove Export CSV button entirely

### Phase 2: Dashboard Cleanup (`DashboardScreen.tsx`)
- [ ] Remove `StatCards` import and usage (lines 69-77)
- [ ] Remove Category Pie Chart card block (lines 79-104)
- [ ] Remove `MonthSwitcherHeader` import and usage (line 63-67)
- [ ] Remove unused props from `DashboardScreenProps`:
  - `monthlyIncomeCents`, `totalExpensesCents`, `remainingBudgetCents`, `percentageUsed`, `health`, `onEditIncomeClick`
  - `rawMonthExpensesCount`, `rawMonthCategoryCount`, `onOpenInsights`
- [ ] Keep only: `AddExpenseCard`, `CommonExpensesSection`, `ExpensesListSection`
- [ ] Delete `src/components/StatCards.tsx` (unused)
- [ ] Delete `src/components/MonthSwitcherHeader.tsx` (unused)

### Phase 3: CSV Exporter Tab (`App.tsx`, new `ExporterScreen.tsx`, `types/budget.ts`)
- [ ] Update `AppTab` type in `types/budget.ts`: replace `'calculator'` with `'exporter'`
- [ ] Update `NAV_ITEMS` in `App.tsx`:
  ```ts
  { id: 'exporter', label: 'CSV Exporter', icon: Download }
  ```
- [ ] Create `ExporterScreen.tsx` — blank placeholder:
  - Centered `LiquidGlassCard` with "CSV Exporter" title + "Coming in next update" subtitle
- [ ] Remove `CalculatorScreen` import and render block (App.tsx lines 148-155)
- [ ] Add `ExporterScreen` import and render block for `activeTab === 'exporter'`

### Phase 4: Subtitle Cleanup
- [ ] `DashboardScreen.tsx`: Remove lines 94-96 ("Interactive breakdown across N categories")
- [ ] `CategoryPieChart.tsx`: Remove lines 71-73 ("Interactive spending distribution")

### Phase 5: Store Exposure & Polish
- [ ] `useBudgetStore.ts`: Add `initializedMonths` to return object (line 756-838)
- [ ] TypeScript: verify all prop types updated, no unused imports
- [ ] Run `npm run typecheck` and `npm run build`

---

## Affected Files

| File | Changes |
|------|---------|
| `src/App.tsx` | Top bar restructure, tab routing, imports |
| `src/hooks/useBudgetStore.ts` | Expose `initializedMonths` in return |
| `src/screens/DashboardScreen.tsx` | Remove StatCards, Pie Chart card, MonthSwitcherHeader, unused props |
| `src/components/StatCards.tsx` | **Delete** |
| `src/components/MonthSwitcherHeader.tsx` | **Delete** |
| `src/components/CategoryPieChart.tsx` | Remove subtitle |
| `src/types/budget.ts` | Update `AppTab` type |
| `src/screens/ExporterScreen.tsx` | **New** blank placeholder |
| `src/components/MonthSelector.tsx` | **New** dropdown (consumes store) |
| `src/components/MiniPieChart.tsx` | **New** 48px donut (consumes store) |

---

## Validation Checklist

- [ ] `npm run typecheck` passes
- [ ] `npm run build` passes
- [ ] Top bar fits on 375px mobile (no overflow)
- [ ] MiniPieChart shows correct % used, colors by health, tap opens Insights
- [ ] MonthSelector switches months correctly, shows all initialized months
- [ ] Bottom nav shows 5 tabs: Dashboard, Insights, CSV Exporter, Notes, Settings
- [ ] Dashboard shows only: AddExpenseCard, CommonExpensesSection, ExpensesListSection
- [ ] No console errors on tab switches
- [ ] `initializedMonths` exposed and accessible to MonthSelector

---

## Out of Scope

- Actual CSV Exporter functionality (user will build later)
- Date range picker for exports
- Multi-currency support
- Cloud sync / backup enhancements