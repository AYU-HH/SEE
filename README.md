# Budget Calculator Web App

A mobile-first personal finance companion built with React, TypeScript, and Tailwind CSS. Track expenses, visualize spending patterns, and manage budgets with a sleek, Liquid Glass UI.

![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6.0.3-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.16-06B6D4?logo=tailwindcss)
![Capacitor](https://img.shields.io/badge/Capacitor-6-blue?logo=capacitor)

## Key Features

### 📊 Dashboard
- Monthly budget overview with income, expenses, and remaining balance
- Interactive category spending pie charts
- Quick expense entry with auto-category suggestions
- Common expense presets for faster logging

### 📈 Insights
- Category spending breakdown with Recharts visualizations
- 6-month spending history with trend analysis
- Weekly velocity dashboard (this week vs. last week)
- Category budget limit progress tracking

### 🧮 Calculator
- Safe recursive-descent expression evaluator
- Support for +, -, *, /, %, parentheses, and Ans (previous result)
- Results can be used directly in expense entries

### 📝 Notes
- Simple todo list for shopping and financial tasks
- Progress tracking (X/Y completed)
- Mark completed items and delete as needed

### ⚙️ Settings
- Theme modes: Apple Light, Apple Dark, Midnight OLED
- Currency selector with multiple options
- Category monthly caps with visual progress bars
- 4-digit PIN lock for app privacy
- Full JSON backup/restore
- CSV export for expense data

## Screenshots

<img src="docs/screenshots/dashboard.png" alt="Dashboard screenshot" width="280" />
<img src="docs/screenshots/insights.png" alt="Insights screenshot" width="280" />
<img src="docs/screenshots/calculator.png" alt="Calculator screenshot" width="280" />

<img src="docs/screenshots/notes.png" alt="Notes screenshot" width="280" />
<img src="docs/screenshots/settings.png" alt="Settings screenshot" width="280" />

Place screenshots in `docs/screenshots/` directory.

## Tech Stack & Structure

```
├── index.html              # Mobile viewport shell
├── vite.config.ts          # Vite config with base: './'
├── tailwind.config.js      # Tailwind with dark mode
└── src/
    ├── main.tsx            # React entry point
    ├── App.tsx             # Main layout + navigation
    ├── index.css           # Theme & Liquid Glass utilities
    ├── types/
    │   └── budget.ts       # TypeScript interfaces
    ├── data/
    │   └── defaultData.ts    # Initial sample data
    ├── utils/
    │   ├── currency.ts      # Minor-unit formatting
    │   ├── mathEvaluator.ts # Safe expression parser
    │   ├── budgetHealth.ts  # Budget pacing calculations
    │   ├── csvExporter.ts   # CSV generation
    │   ├── dateFormatter.ts # Date utilities
    │   └── storage.ts       # localStorage wrapper
    ├── hooks/
    │   └── useBudgetStore.ts # React state management
    ├── components/         # Reusable UI components
    └── screens/           # 5 tab screens (Dashboard, Insights, Calculator, Notes, Settings)
```

## Quick Start

```bash
npm install
npm run dev
```

The app runs at <http://localhost:5173> with hot reload enabled.

## Production Build

```bash
npm run build
```

Outputs optimized bundle to `dist/` directory. Preview locally:

```bash
npm run preview
```

## Android APK Packaging

```bash
npm run build
npx cap add android
npx cap sync
npx cap open android
```

Build the APK from Android Studio: **Build → Build APK** then run or share.

## License

Built with ❤️ for personal finance productivity.