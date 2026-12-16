# Budget Calculator — Personal Finance App

## Product Concept

**Budget Calculator** is a free, offline-first personal finance mobile/web app designed for everyday budgeting. It helps users track monthly income, set category spending limits, record expenses with one-tap presets, visualize spending with interactive charts, manage shopping/notes lists, and perform quick calculations — all without any cloud account or data leaving the device.

## Target Audience

- Primary: Young professionals and students in India (ages 18–35) managing monthly salaries/stipends
- Secondary: Household budget managers, freelancers, anyone wanting a simple zero-cloud finance tracker
- Global: English-speaking users in any country (currency selector supports INR, USD, EUR, GBP, JPY, CAD, AUD, SGD)

## Key Features

1. **Dashboard** — Live budget health: monthly income, total spent, remaining balance, pacing indicator (On Track / Caution / Overspent), quick-add expense form with category picker, custom amount, note, recurring toggle, transaction time, and smart "predicted amount" from selected preset.

2. **Insights** — Interactive category pie chart (tap slices to filter), week-over-week spending velocity comparison, monthly history bar chart (6 months), category budget limit progress bars (green/yellow/red), top 5 expenses ranked by total.

3. **Calculator** — Full math expression keypad (4×4 + Back/UseInAmount row), persistent "Ans" memory (survives app restarts), "Use in Amount" button to send result directly to expense form.

4. **Notes** — Shopping/task checklist with add/toggle/delete, completion counter badge.

5. **Settings** — 3 theme modes (Apple Light, Apple Dark, Midnight OLED), currency selector (8 currencies), unspent balance rollover toggle, per-category monthly caps (editable), 4-digit PIN lock (app startup + "Lock Now" button), full JSON backup/restore, CSV export/import.

## Design & UX

- "Liquid Glass" design system: frosted cards, subtle borders, micro-animations (press-scale on every button, tab transitions), respects prefers-reduced-motion.
- 3 professionally tuned themes with CSS custom properties — zero hardcoded colors.
- Fully responsive, works on mobile (Capacitor Android) and desktop web.
- Accessible: keyboard navigation, ARIA roles, focus rings, tooltip help text on every setting.

## Data & Privacy

- 100% on-device via localStorage (versioned schema, auto-migration).
- Zero network requests, zero analytics, zero cloud sync.
- Full JSON backup (all budgets, expenses, presets, notes, settings) + CSV export for spreadsheets.
- PIN lock encrypts nothing (client-side only) but gates UI access.

## Pricing & Business Model

**Completely free.** No ads, no subscriptions, no in-app purchases, no "pro" tier. Open-source (MIT). Built as a portfolio/showcase project demonstrating React 18 + TypeScript + Vite + Tailwind + Capacitor architecture.

## Main Claim

"Your money, your rules, your device — a beautiful, private budgeting companion that just works."