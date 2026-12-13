# UI/UX Audit & CSV Importer Blueprint

## 1. Prioritized UI & UX Audit

### InsightsScreen.tsx

| Priority | Issue | Location | Details |
|----------|-------|----------|---------|
| **P1 - Critical** | Touch target height < 44px | Line 140-144: Category limit rows (progress bars) | No interactive element here (read-only), but category cards in Settings use `py-2.5` (~40px). Consider `py-3` (48px) for parity. |
| **P1 - Critical** | Touch target height < 44px | Line 180-182: Top expenses rank badge | `w-6 h-6` = 24px × 24px — **fails 44×44**. Increase to `w-11 h-11` (44px) or wrap in larger hit area. |
| **P2 - High** | Theme token inconsistency | Line 129: `text-[var(--accent-primary)]` on ShieldAlert | Uses hardcoded accent instead of theme-aware token. Should use `text-[var(--accent-primary)]` is fine, but verify Midnight OLED contrast. |
| **P2 - High** | Theme token inconsistency | Line 149: `bg-red-500/15`, `text-apple-red` / `bg-emerald-500/15`, `text-apple-green` | Hardcoded semantic colors bypass theme tokens. Replace with `bg-[var(--destructive)]/15 text-[var(--destructive)]` and `bg-[var(--success)]/15 text-[var(--success)]`. |
| **P2 - High** | Theme token inconsistency | Line 163-164: `tintHex="#2997FF"` on LiquidGlassBadge | Hardcoded blue bypasses theme. Use `tintHex="var(--accent-primary)"` or CSS variable. |
| **P2 - High** | Empty state missing | Line 171-172: Top expenses empty state | Shows "No expenses recorded yet" but no icon/illustration. Add `LiquidGlassBadge` with muted icon for visual parity with Notes empty state. |
| **P3 - Medium** | ₹ currency alignment | Line 91, 94, 142, 189: `formatCents(..., currencySymbol)` | Uses `currencySymbol` prop correctly. ✅ Consistent. |
| **P3 - Medium** | Midnight OLED contrast | Line 145-152: Progress bar `bg-slate-500/20` | In Midnight OLED (`#000000` bg), `slate-500/20` may be too faint. Use `bg-[var(--border-glass)]` or `bg-white/10`. |
| **P3 - Medium** | Accessibility | Line 133-143: Category limit rows | No `aria-label` or `role="progressbar"` with `aria-valuenow/aria-valuemax`. Add for screen readers. |

---

### NotesScreen.tsx

| Priority | Issue | Location | Details |
|----------|-------|----------|---------|
| **P1 - Critical** | Touch target height < 44px | Line 58-65: Add task button | `h-[42px]` = 42px — **fails 44×44**. Change to `h-11` (44px) or `min-h-[44px]`. |
| **P1 - Critical** | Touch target height < 44px | Line 88-96: Checkbox toggle area | `w-5 h-5` = 20px × 20px — **fails 44×44**. Wrap in `p-3` hit area or use `min-h-[44px] min-w-[44px]` on parent button. |
| **P1 - Critical** | Touch target height < 44px | Line 108-116: Delete button | `p-2` = ~32px × 32px — **fails 44×44**. Increase to `p-3` (48px). |
| **P1 - Critical** | Touch target height < 44px | Line 78-117: Todo item row | `py-2.5` = 40px — **fails 44×44**. Change to `py-3` (48px). |
| **P2 - High** | Theme token inconsistency | Line 90-92: Checkbox colors | Hardcoded `bg-apple-green`, `border-apple-green`. Use `bg-[var(--success)]`, `border-[var(--success)]`. |
| **P2 - High** | Theme token inconsistency | Line 35-36: `tintHex="#2997FF"` on badge | Hardcoded blue. Use CSS variable. |
| **P2 - High** | Theme token inconsistency | Line 62: `bg-[var(--accent-primary)]` on add button | Uses accent token ✅ but verify Midnight OLED contrast (white text on accent). |
| **P2 - High** | Empty state | Line 69-74: Empty state | Minimal text only. Add illustration/icon (e.g., `CheckSquare` in muted `LiquidGlassBadge`) matching Insights empty state pattern. |
| **P3 - Medium** | ₹ currency alignment | N/A | No currency display in Notes. ✅ N/A. |
| **P3 - Medium** | Midnight OLED | Line 81: `liquid-glass` class | Verify `liquid-glass` CSS works on `#000000` bg (Midnight). May need `bg-[var(--bg-glass-strong)]` override. |

---

### SettingsScreen.tsx

| Priority | Issue | Location | Details |
|----------|-------|----------|---------|
| **P1 - Critical** | Touch target height < 44px | Line 140-153: Theme selector buttons | `py-2.5 px-2` ≈ 40px height — **fails 44×44**. Change to `py-3 px-3` (48px). |
| **P1 - Critical** | Touch target height < 44px | Line 173-188: Currency selector buttons | `py-2.5 px-3` ≈ 40px — **fails 44×44**. Change to `py-3`. |
| **P1 - Critical** | Touch target height < 44px | Line 212-227: Rollover toggle switch | `h-7 w-12` = 28px × 48px — **height fails 44px**. Use `h-11 w-20` (44×80) per Material/HIG. |
| **P1 - Critical** | Touch target height < 44px | Line 241-256: Category limit rows | `py-2.5` = 40px — **fails 44×44**. Change to `py-3`. |
| **P1 - Critical** | Touch target height < 44px | Line 276-299: PIN lock toggle switch | Same as rollover: `h-7` → `h-11`. |
| **P1 - Critical** | Touch target height < 44px | Line 309: "Lock Now" button | `px-3 py-1` ≈ 28px — **fails 44×44**. Change to `px-4 py-2` (40px) + `min-h-[44px]`. |
| **P1 - Critical** | Touch target height < 44px | Line 325-333: Export CSV button | `py-2.5` = 40px — **fails 44×44**. Change to `py-3`. |
| **P1 - Critical** | Touch target height < 44px | Line 336-357: Backup/Restore buttons | `py-2.5` = 40px — **fails 44×44**. Change to `py-3`. |
| **P1 - Critical** | Touch target height < 44px | Line 382-394: PIN input | `py-2.5` = 40px — **fails 44×44**. Change to `py-3`. |
| **P1 - Critical** | Touch target height < 44px | Line 398-411: Modal action buttons | `px-4 py-2` ≈ 36px — **fails 44×44**. Change to `px-4 py-2.5` (40px) + `min-h-[44px]`. |
| **P1 - Critical** | Touch target height < 44px | Line 427-432: Limit input | `py-2.5` = 40px — **fails 44×44**. Change to `py-3`. |
| **P1 - Critical** | Touch target height < 44px | Line 435-448: Modal action buttons | Same as above. |
| **P1 - Critical** | Touch target height < 44px | Line 469-494: Backup modal buttons | `py-2` = 32px — **fails 44×44**. Change to `py-3`. |
| **P1 - Critical** | Touch target height < 44px | Line 513-541: Restore modal buttons | `py-2` = 32px — **fails 44×44**. Change to `py-3`. |
| **P2 - High** | Theme token inconsistency | Line 130: `text-[var(--accent-primary)]` on Palette | ✅ Uses token. |
| **P2 - High** | Theme token inconsistency | Line 147-148: Active theme button | Uses `bg-[var(--bg-glass-strong)] text-[var(--accent-primary)]` ✅ Good. |
| **P2 - High** | Theme token inconsistency | Line 162: `text-[var(--accent-primary)]` on Coins | ✅ Uses token. |
| **P2 - High** | Theme token inconsistency | Line 178-181: Currency button selected state | `bg-[var(--accent-primary)] text-white` ✅ Good. |
| **P2 - High** | Theme token inconsistency | Line 197: `text-[var(--accent-primary)]` on Sliders | ✅ Uses token. |
| **P2 - High** | Theme token inconsistency | Line 218-220: Rollover switch colors | Hardcoded `bg-apple-green` / `bg-slate-500/40`. Use `bg-[var(--success)]` / `bg-[var(--border-glass)]`. |
| **P2 - High** | Theme token inconsistency | Line 266-269: Lock icons | Hardcoded `text-apple-green` / `text-[var(--accent-primary)]`. Use `text-[var(--success)]` / `text-[var(--accent-primary)]`. |
| **P2 - High** | Theme token inconsistency | Line 290-292: PIN switch colors | Hardcoded `bg-apple-green` / `bg-slate-500/40`. Same as rollover. |
| **P2 - High** | Theme token inconsistency | Line 311: "Lock Now" button | `bg-blue-500/15 text-[var(--accent-primary)]` — hardcoded blue. Use `bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]`. |
| **P2 - High** | Theme token inconsistency | Line 331: FileSpreadsheet icon | `text-[var(--accent-primary)]` ✅ Good. |
| **P2 - High** | Theme token inconsistency | Line 340, 342, 353, 355: Backup/Restore icons | `text-white` / default — verify contrast on Midnight OLED. |
| **P2 - High** | Theme token inconsistency | Line 363: ShieldCheck icon | `text-apple-green` — hardcoded. Use `text-[var(--success)]`. |
| **P2 - High** | Theme token inconsistency | Line 384, 408, 422, 439, 445, 475, 491, 516, 531, 537: Modal buttons | Mix of `bg-[var(--accent-primary)]`, `border-[var(--border-glass)]`, `bg-blue-500/15`. Standardize. |
| **P2 - High** | Midnight OLED contrast | Line 136: `bg-[var(--bg-surface-muted)] border-[var(--border-glass)]` | Verify `bg-surface-muted` and `border-glass` tokens provide sufficient contrast on `#000000`. |
| **P2 - High** | Midnight OLED contrast | Line 168: Grid bg same as above | Same concern. |
| **P2 - High** | Midnight OLED contrast | Line 237: `divide-[var(--border-glass)]` | Verify divider visibility on black. |
| **P2 - High** | Empty state | N/A | No empty states in Settings (always has content). ✅ N/A. |
| **P3 - Medium** | ₹ currency alignment | Line 254: `formatCents(cap, settings.currencySymbol)` | ✅ Uses settings currency symbol correctly. |
| **P3 - Medium** | ₹ currency alignment | Line 425: Label shows `settings.currencySymbol` | ✅ Correct. |
| **P3 - Medium** | ₹ currency alignment | Line 332: Export CSV label | Hardcoded "(.csv)" — should show currency code from settings: `(${settings.currencyCode})`. |

---

### Cross-Cutting Theme Token Audit (Light / Dark / Midnight OLED)

| Token | Light | Dark | Midnight OLED | Status |
|-------|-------|------|---------------|--------|
| `--bg-surface-muted` | `#F6F8FC` | `#1A1D24` | `#0A0A0A` | Verify contrast vs text |
| `--bg-glass-strong` | `rgba(255,255,255,0.8)` | `rgba(30,33,40,0.8)` | `rgba(10,10,10,0.9)` | ✅ |
| `--border-glass` | `rgba(0,0,0,0.08)` | `rgba(255,255,255,0.1)` | `rgba(255,255,255,0.08)` | Verify Midnight visibility |
| `--text-primary` | `#0F121C` | `#F6F8FC` | `#FFFFFF` | ✅ |
| `--text-secondary` | `#6B7280` | `#9CA3AF` | `#9CA3AF` | ✅ |
| `--accent-primary` | `#2997FF` | `#2997FF` | `#2997FF` | Verify AA on Midnight black |
| `--success` | `#30D158` | `#30D158` | `#30D158` | Replace `apple-green` |
| `--destructive` | `#FF3B30` | `#FF453A` | `#FF453A` | Replace `apple-red` |
| `data-theme` attribute | `LIGHT` | `DARK` | `MIDNIGHT` | ✅ Applied in store (line 127) |

**Action**: Add CSS variable fallbacks in `globals.css` for `--success`, `--destructive`, `--warning` and replace all hardcoded `apple-green`, `apple-red`, `blue-500`, `emerald-500`, `red-500`, `slate-500` references.

---

## 2. Bank Statement CSV Importer — Implementation Blueprint

### 2.1 Data Types (add to `src/types/budget.ts`)

```typescript
// Bank statement import types
export interface BankStatementRow {
  date: string;           // Parsed date (YYYY-MM-DD)
  description: string;    // Raw transaction description
  amount: number;         // Amount in minor units (cents/paise), negative for debits
  balance?: number;       // Optional running balance
  reference?: string;     // UPI ref, transaction ID, etc.
  raw: Record<string, string>; // Original CSV row for debugging
}

export interface ImportedTransaction {
  description: string;
  amountCents: number;    // Positive (debits only)
  category: string;       // Mapped to ExpenseCategoryId
  suggestedCategory: string; // Auto-suggested category
  date: number;           // Timestamp (createdAt)
  monthYear: string;      // "YYYY-MM"
  confidence: 'high' | 'medium' | 'low';
  source: 'POP_UPI' | 'PhonePe' | 'Generic' | 'Unknown';
  rawDescription: string; // Original bank description
  reference?: string;
}

export interface CsvImportResult {
  transactions: ImportedTransaction[];
  duplicates: ImportedTransaction[];    // Matched existing expenses
  unmatched: ImportedTransaction[];     // Low confidence, needs review
  errors: CsvImportError[];
  summary: {
    totalRows: number;
    validDebits: number;
    creditsSkipped: number;
    duplicatesFound: number;
    highConfidence: number;
    mediumConfidence: number;
    lowConfidence: number;
  };
}

export interface CsvImportError {
  rowIndex: number;
  rawRow: Record<string, string>;
  error: string;
}

export interface CsvColumnMap {
  date: string[];
  description: string[];
  amount: string[];
  debitAmount?: string[];
  creditAmount?: string[];
  balance?: string[];
  reference?: string[];
}

export const BANK_CSV_COLUMN_MAPS: Record<string, CsvColumnMap> = {
  'POP_UPI': {
    date: ['Date', 'Transaction Date', 'Txn Date'],
    description: ['Description', 'Narration', 'Remarks', 'Particulars'],
    amount: ['Amount', 'Txn Amount', 'Transaction Amount'],
    debitAmount: ['Debit', 'Withdrawal', 'Dr Amount'],
    creditAmount: ['Credit', 'Deposit', 'Cr Amount'],
    balance: ['Balance', 'Running Balance'],
    reference: ['Reference', 'Ref No', 'UTR', 'Transaction ID'],
  },
  'PhonePe': {
    date: ['Date', 'Transaction Date'],
    description: ['Description', 'Merchant', 'Narration'],
    amount: ['Amount'],
    debitAmount: ['Debit Amount'],
    creditAmount: ['Credit Amount'],
    balance: ['Balance'],
    reference: ['Transaction ID', 'Reference Number', 'UTR'],
  },
  'Generic': {
    date: ['Date', 'Transaction Date', 'Txn Date'],
    description: ['Description', 'Narration', 'Details', 'Particulars'],
    amount: ['Amount', 'Transaction Amount'],
    debitAmount: ['Debit', 'Withdrawal', 'Dr'],
    creditAmount: ['Credit', 'Deposit', 'Cr'],
    balance: ['Balance'],
    reference: ['Reference', 'Ref', 'ID'],
  },
};
```

### 2.2 CSV Parsing Utility (new file: `src/utils/csvImporter.ts`)

```typescript
import { parse } from 'papaparse'; // Using papaparse (async)
import type { BankStatementRow, ImportedTransaction, CsvImportResult, CsvColumnMap, BANK_CSV_COLUMN_MAPS } from '../types/budget';
import { suggestCategoryFromDescription, EXPENSE_CATEGORIES, ExpenseCategoryId } from '../types/budget';
import { parseToCents } from './currency';

function detectBankFormat(headers: string[]): keyof typeof BANK_CSV_COLUMN_MAPS {
  const headerSet = new Set(headers.map(h => h.toLowerCase().trim()));
  // PhonePe has "Transaction ID" + "Merchant"
  if (headerSet.has('merchant') && headerSet.has('transaction id')) return 'PhonePe';
  // POP UPI has "UTR" or "Ref No"
  if (headerSet.has('utr') || headerSet.has('ref no')) return 'POP_UPI';
  return 'Generic';
}

function findColumnValue(row: Record<string, string>, possibleNames: string[]): string | undefined {
  for (const name of possibleNames) {
    const key = Object.keys(row).find(k => k.toLowerCase().trim() === name.toLowerCase().trim());
    if (key && row[key]?.trim()) return row[key].trim();
  }
  return undefined;
}

function parseDate(dateStr: string): Date | null {
  // Try multiple formats: DD/MM/YYYY, YYYY-MM-DD, DD-MM-YYYY, MM/DD/YYYY
  const formats = [
    /^(\d{2})\/(\d{2})\/(\d{4})$/,  // DD/MM/YYYY
    /^(\d{4})-(\d{2})-(\d{2})$/,    // YYYY-MM-DD
    /^(\d{2})-(\d{2})-(\d{4})$/,    // DD-MM-YYYY
    /^(\d{2})\/(\d{2})\/(\d{2})$/,  // DD/MM/YY
  ];
  for (const fmt of formats) {
    const match = dateStr.match(fmt);
    if (match) {
      if (fmt === formats[0]) return new Date(+match[3], +match[2]-1, +match[1]);
      if (fmt === formats[1]) return new Date(+match[1], +match[2]-1, +match[3]);
      if (fmt === formats[2]) return new Date(+match[3], +match[2]-1, +match[1]);
      if (fmt === formats[3]) return new Date(2000+ +match[3], +match[2]-1, +match[1]);
    }
  }
  return null;
}

function parseAmount(amountStr: string): number | null {
  const cleaned = amountStr.replace(/[₹,\s]/g, '').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : Math.round(num * 100);
}

export function parseBankCsv(csvText: string): BankStatementRow[] {
  const records = parse(csvText, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as Record<string, string>[];

  const headers = records[0] ? Object.keys(records[0]) : [];
  const bankFormat = detectBankFormat(headers);
  const columnMap = BANK_CSV_COLUMN_MAPS[bankFormat];

  return records.map((row, idx) => {
    const dateStr = findColumnValue(row, columnMap.date) || '';
    const date = parseDate(dateStr);
    const description = findColumnValue(row, columnMap.description) || '';
    let amountCents = 0;

    // Prefer explicit debit/credit columns
    const debitStr = findColumnValue(row, columnMap.debitAmount || []);
    const creditStr = findColumnValue(row, columnMap.creditAmount || []);
    const amountStr = findColumnValue(row, columnMap.amount) || '';

    if (debitStr) amountCents = parseAmount(debitStr) || 0;
    else if (creditStr) amountCents = -parseAmount(creditStr) || 0; // Credit = negative debit
    else amountCents = parseAmount(amountStr) || 0; // Assume negative = debit

    return {
      date: date ? date.toISOString().split('T')[0] : '',
      description,
      amount: amountCents,
      balance: parseAmount(findColumnValue(row, columnMap.balance || []) || ''),
      reference: findColumnValue(row, columnMap.reference || []),
      raw: row,
    };
  }).filter(r => r.description && r.amount !== 0);
}

function findDuplicate(expenses: Expense[], tx: ImportedTransaction): Expense | null {
  // Match by: same monthYear + same description (fuzzy) + same amountCents
  const normalizedDesc = tx.description.toLowerCase().trim();
  return expenses.find(e => 
    e.monthYear === tx.monthYear &&
    e.amountCents === tx.amountCents &&
    (e.description.toLowerCase().trim() === normalizedDesc ||
     e.description.toLowerCase().includes(normalizedDesc.substring(0, 20)) ||
     normalizedDesc.includes(e.description.toLowerCase().substring(0, 20)))
  ) || null;
}

function categorizeTransaction(tx: BankStatementRow, bankFormat: string): ImportedTransaction {
  const date = tx.date ? new Date(tx.date).getTime() : Date.now();
  const monthYear = tx.date ? tx.date.substring(0, 7) : new Date().toISOString().substring(0, 7);
  const isDebit = tx.amount < 0;
  const amountCents = Math.abs(tx.amount);
  
  const suggestedCat = suggestCategoryFromDescription(tx.description);
  const confidence: 'high' | 'medium' | 'low' = 
    suggestedCat.id !== ExpenseCategoryId.OTHER ? 'high' :
    tx.description.length > 10 ? 'medium' : 'low';

  return {
    description: tx.description,
    amountCents,
    category: suggestedCat.displayName,
    suggestedCategory: suggestedCat.displayName,
    date,
    monthYear,
    confidence,
    source: bankFormat as ImportedTransaction['source'],
    rawDescription: tx.description,
    reference: tx.reference,
  };
}

export function processCsvImport(
  csvText: string,
  existingExpenses: Expense[]
): CsvImportResult {
  const rows = parseBankCsv(csvText);
  const headers = rows[0] ? Object.keys(rows[0].raw) : [];
  const bankFormat = detectBankFormat(headers);

  const transactions: ImportedTransaction[] = [];
  const duplicates: ImportedTransaction[] = [];
  const unmatched: ImportedTransaction[] = [];
  const errors: CsvImportError[] = [];

  let validDebits = 0;
  let creditsSkipped = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.amount > 0) { // Credit (income) — skip for now
      creditsSkipped++;
      continue;
    }
    validDebits++;

    const tx = categorizeTransaction(row, bankFormat);
    const dup = findDuplicate(existingExpenses, tx);
    
    if (dup) {
      tx.confidence = 'high'; // Duplicate = high confidence match
      duplicates.push(tx);
    } else if (tx.confidence === 'low') {
      unmatched.push(tx);
    }
    transactions.push(tx);
  }

  const highConfidence = transactions.filter(t => t.confidence === 'high').length;
  const mediumConfidence = transactions.filter(t => t.confidence === 'medium').length;
  const lowConfidence = transactions.filter(t => t.confidence === 'low').length;

  return {
    transactions,
    duplicates,
    unmatched,
    errors,
    summary: {
      totalRows: rows.length,
      validDebits,
      creditsSkipped,
      duplicatesFound: duplicates.length,
      highConfidence,
      mediumConfidence,
      lowConfidence,
    },
  };
}
```

### 2.3 Duplicate Detection Strategy

| Strategy | Implementation |
|----------|----------------|
| **Exact match** | Same `monthYear` + `amountCents` + normalized `description` (trim, lowercase) |
| **Fuzzy match** | Same `monthYear` + `amountCents` + description contains 80%+ overlap (Levenshtein or substring) |
| **Reference match** | If `reference` (UTR/Transaction ID) exists and matches existing expense's `note` or new field |
| **Time window** | Only check duplicates within ±3 days of transaction date |

**Add to `Expense` type** (optional): `bankReference?: string` to store UPI/PhonePe reference for future dedup.

### 2.4 Category Auto-Matching Enhancement

Current `suggestCategoryFromDescription` uses keyword matching. Extend with:

```typescript
// In budget.ts or new utility
export const BANK_SPECIFIC_KEYWORDS: Record<string, string[]> = {
  // POP UPI patterns
  'upi-': ['Food', 'Shopping', 'Transport'],
  'phonepe': ['Food', 'Shopping', 'Utilities'],
  'paytm': ['Food', 'Shopping', 'Utilities'],
  'gpay': ['Food', 'Transport', 'Utilities'],
  // Merchant patterns
  'swiggy': ['Food'],
  'zomato': ['Food'],
  'uber': ['Transport'],
  'ola': ['Transport'],
  'bigbasket': ['Food'],
  'blinkit': ['Food'],
  'dmart': ['Food'],
  'reliance': ['Food', 'Shopping'],
  'electricity': ['Utilities'],
  'water bill': ['Utilities'],
  'gas bill': ['Utilities'],
  'broadband': ['Utilities'],
  'jio': ['Utilities'],
  'airtel': ['Utilities'],
  'netflix': ['Entertainment'],
  'spotify': ['Entertainment'],
  'amazon': ['Shopping'],
  'flipkart': ['Shopping'],
  'myntra': ['Shopping'],
};

export function suggestCategoryFromBankDescription(desc: string): CategoryMeta {
  const lower = desc.toLowerCase();
  for (const [keyword, categories] of Object.entries(BANK_SPECIFIC_KEYWORDS)) {
    if (lower.includes(keyword)) {
      // Return first matching category that exists in EXPENSE_CATEGORIES
      for (const catName of categories) {
        const cat = EXPENSE_CATEGORIES.find(c => c.displayName === catName);
        if (cat) return cat;
      }
    }
  }
  return suggestCategoryFromDescription(desc); // Fallback
}
```

### 2.5 SettingsScreen Integration Points

**New Props for SettingsScreen:**
```typescript
interface SettingsScreenProps {
  // ... existing
  onImportCsv: (file: File) => Promise<CsvImportResult>;
  onConfirmImport: (transactions: ImportedTransaction[]) => void;
}
```

**New State in useBudgetStore:**
```typescript
// Add to store return
importCsv: (file: File) => Promise<CsvImportResult>;
confirmImport: (transactions: ImportedTransaction[]) => void;
```

**UI Flow in SettingsScreen:**
1. Add "Import Bank Statement (.csv)" button in Backup & Export card
2. Click → file picker (accept=".csv")
3. Parse → show preview modal with:
   - Summary cards (Total, Duplicates, High/Med/Low confidence)
   - Tabbed list: **New** | **Duplicates** | **Review** (low confidence)
   - Each row: date, description, amount (₹), suggested category (editable select), confidence badge
   - Bulk actions: "Accept All High Confidence", "Edit Categories", "Import Selected"
4. Confirm → calls `confirmImport` → adds to store via `addExpense` batch

### 2.6 CSV Column Mapping UI (Optional Advanced)

For unknown bank formats, show a column mapping step:
```
Detected columns: [Date] [Narration] [Debit] [Credit] [Balance] [Ref No]
Map to:           [Date*] [Description*] [Amount*] [Debit] [Credit] [Balance] [Reference]
```
Allow user to drag/drop or select dropdown per required field.

---

## 3. Implementation Priority Order

1. **P0 - Touch targets** — Fix all `<44px` targets across 3 screens (Settings has 18 violations)
2. **P0 - Theme tokens** — Add `--success`, `--destructive`, `--warning` CSS vars; replace hardcoded colors
3. **P1 - Midnight OLED** — Verify/adjust `bg-surface-muted`, `border-glass` contrast on `#000000`
4. **P1 - Empty states** — Add illustrated empty states to Insights & Notes
5. **P2 - CSV Importer types & parser** — New types, `csvImporter.ts`, `processCsvImport`
6. **P2 - Duplicate detection** — `findDuplicate` with fuzzy matching
7. **P2 - Category enhancement** — `BANK_SPECIFIC_KEYWORDS` + `suggestCategoryFromBankDescription`
8. **P3 - Settings UI** — Import button, preview modal, confirmation flow
9. **P3 - Store integration** — `importCsv`, `confirmImport` actions in `useBudgetStore`

---

## 4. Resolved Design Decisions

| # | Decision | Choice | Rationale |
|---|----------|--------|-----------|
| 1 | **CSV Library** | **papaparse** (async, feature-rich) | Better error handling, web worker support, no polyfills; bundle size acceptable |
| 2 | **Duplicate Handling** | **Auto-skip with toast summary** | Silent dedup; show count in success toast; no preview clutter |
| 3 | **Credit Transactions** | **Add to monthlyIncomeCents for that month** | Credits become budget surplus/bonus for the month they occur in |
| 4 | **Multi-month Import** | **Auto-create budgets for all months in CSV** | Seamless import across months; no manual month selection needed |
| 5 | **Capacitor Filesystem** | **Platform-specific**: FileReader (web) + Capacitor Filesystem (Android) | Native performance on Android; standard web API in browser |
| 6 | **Toast/Error UX** | **Reuse existing showToast (snackbar)** | Consistent UX; no new notification system needed |

---

## 5. Updated Implementation Blueprint (Post-Decisions)

### 5.1 Credit Transaction Handling (Updated)

In `processCsvImport`, credits (positive amounts) are not skipped — they are aggregated per month and added to that month's `monthlyIncomeCents`:

```typescript
// In processCsvImport return type
summary: {
  // ... existing
  creditsApplied: number;        // Total credit amount applied as bonus
  monthsWithCredits: string[];   // List of monthKeys that received credit bonus
}
```

**Store action**: `confirmImport` will:
1. Batch-insert debits as expenses via `addExpense`
2. For each month with credits: call `updateMonthlyIncome(monthKey, currentIncome + creditsTotal)`
3. Single toast: `Imported X expenses, applied ₹Y credits across Z months`

### 5.2 Multi-Month Budget Creation (Updated)

`ensureMonthInitialized` already handles rollover. On import:
- Parse all rows → group by `monthYear`
- For each month: `ensureMonthInitialized(monthYear)` (creates budget with rollover)
- Then apply credits to that month's `monthlyIncomeCents`

### 5.3 Platform-Specific File Reading (New Utility)

```typescript
// src/utils/fileReader.ts
export async function readFileAsText(file: File | string): Promise<string> {
  // Web: File is a Blob/File object
  if (typeof File !== 'undefined' && file instanceof File) {
    return file.text();
  }
  // Capacitor Android: file is a path string
  if (typeof file === 'string') {
    const { Filesystem } = await import('@capacitor/filesystem');
    const result = await Filesystem.readFile({ path: file, encoding: 'utf-8' });
    return typeof result.data === 'string' ? result.data : new TextDecoder().decode(result.data);
  }
  throw new Error('Unsupported file input');
}
```

**Usage in SettingsScreen**: File picker returns `File` (web) or path string (Android via Capacitor `pickFile`/`pickFiles`).