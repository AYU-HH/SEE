import type { Expense, CategoryMeta } from '../types/budget';
import { EXPENSE_CATEGORIES, suggestCategoryFromDescription } from '../types/budget';

export interface CsvColumnMapping {
  description: string | null;
  category: string | null;
  amount: string | null;
  date: string | null;
  note: string | null;
}

export interface ParsedCsvRow {
  description: string;
  category: string;
  amountCents: number;
  date: number; // timestamp
  note: string;
  rawRow: string[];
  rowIndex: number;
  inferredCategory: CategoryMeta;
  isDuplicate: boolean;
}

export interface CsvImportPreview {
  headers: string[];
  parsedRows: ParsedCsvRow[];
  totalRows: number;
  validRows: number;
  duplicates: number;
  errors: string[];
  existingExpenseKeys: string[];
}

export interface CsvPreset {
  name: string;
  mapping: CsvColumnMapping;
  dateFormat?: string;
  amountIsNegative?: boolean;
  skipRows?: number;
}

// Preset templates for common Indian bank/UPI CSV formats
export const CSV_PRESETS: CsvPreset[] = [
  {
    name: 'PhonePe',
    mapping: {
      description: 'Transaction Details',
      category: null,
      amount: 'Amount',
      date: 'Date',
      note: 'Remarks',
    },
    dateFormat: 'DD/MM/YYYY',
    skipRows: 0,
  },
  {
    name: 'Google Pay',
    mapping: {
      description: 'Description',
      category: null,
      amount: 'Amount',
      date: 'Date',
      note: 'Notes',
    },
    dateFormat: 'DD/MM/YYYY',
    skipRows: 0,
  },
  {
    name: 'Paytm',
    mapping: {
      description: 'Transaction Details',
      category: null,
      amount: 'Amount',
      date: 'Date',
      note: 'Remarks',
    },
    dateFormat: 'DD/MM/YYYY',
    skipRows: 0,
  },
  {
    name: 'HDFC Bank',
    mapping: {
      description: 'Narration',
      category: null,
      amount: 'Amount',
      date: 'Date',
      note: 'Remarks',
    },
    dateFormat: 'DD/MM/YYYY',
    skipRows: 0,
  },
  {
    name: 'SBI',
    mapping: {
      description: 'Description',
      category: null,
      amount: 'Amount',
      date: 'Date',
      note: 'Narration',
    },
    dateFormat: 'DD-MM-YYYY',
    skipRows: 0,
  },
  {
    name: 'ICICI Bank',
    mapping: {
      description: 'Transaction Description',
      category: null,
      amount: 'Amount',
      date: 'Value Date',
      note: 'Remarks',
    },
    dateFormat: 'DD/MM/YYYY',
    skipRows: 0,
  },
];

// Common header variations for auto-detection
const HEADER_VARIATIONS = {
  description: [
    'description', 'details', 'narration', 'transaction details',
    'transaction description', 'particulars', 'merchant', 'payee',
    'description of transaction', 'txn details'
  ],
  category: [
    'category', 'type', 'expense type', 'spending category',
    'category name', 'group'
  ],
  amount: [
    'amount', 'amt', 'value', 'debit', 'credit', 'withdrawal',
    'deposit', 'transaction amount', 'txn amount', 'dr', 'cr',
    'withdrawal amount', 'deposit amount'
  ],
  date: [
    'date', 'transaction date', 'txn date', 'value date',
    'posting date', 'booking date', 'date of transaction'
  ],
  note: [
    'note', 'notes', 'remarks', 'reference', 'ref', 'memo',
    'description', 'details', 'transaction reference', 'utr'
  ],
};

function normalizeHeader(header: string): string {
  return header.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
}

function detectColumnIndex(headers: string[], field: keyof typeof HEADER_VARIATIONS): number {
  const variations = HEADER_VARIATIONS[field];
  const normalizedHeaders = headers.map(normalizeHeader);

  for (const variation of variations) {
    const normalizedVariation = normalizeHeader(variation);
    const idx = normalizedHeaders.findIndex(h => h.includes(normalizedVariation) || normalizedVariation.includes(h));
    if (idx !== -1) return idx;
  }
  return -1;
}

export function autoDetectMapping(headers: string[]): CsvColumnMapping {
  return {
    description: headers[detectColumnIndex(headers, 'description')] ?? null,
    category: headers[detectColumnIndex(headers, 'category')] ?? null,
    amount: headers[detectColumnIndex(headers, 'amount')] ?? null,
    date: headers[detectColumnIndex(headers, 'date')] ?? null,
    note: headers[detectColumnIndex(headers, 'note')] ?? null,
  };
}

function parseAmount(amountStr: string): number | null {
  if (!amountStr) return null;

  let cleaned = amountStr.trim();

  // Handle parentheses for negative (accounting format)
  const isParenNegative = cleaned.startsWith('(') && cleaned.endsWith(')');
  if (isParenNegative) {
    cleaned = cleaned.slice(1, -1);
  }

  // Handle Dr/Cr suffix
  const upper = cleaned.toUpperCase();
  let isNegative = isParenNegative;
  if (upper.endsWith(' DR')) {
    isNegative = true;
    cleaned = cleaned.slice(0, -3).trim();
  } else if (upper.endsWith(' CR')) {
    isNegative = false;
    cleaned = cleaned.slice(0, -3).trim();
  }

  // Remove currency symbols and commas
  cleaned = cleaned.replace(/[₹$€£,\s]/g, '');

  // Handle negative sign
  if (cleaned.startsWith('-')) {
    isNegative = true;
    cleaned = cleaned.slice(1);
  } else if (cleaned.startsWith('+')) {
    cleaned = cleaned.slice(1);
  }

  const amount = parseFloat(cleaned);
  if (isNaN(amount)) return null;

  return Math.round((isNegative ? -amount : amount) * 100);
}

const MONTH_MAP: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

function parseDate(dateStr: string, preferredFormat?: string): number | null {
  if (!dateStr) return null;

  const cleaned = dateStr.trim();
  if (!cleaned) return null;

  // Try preferred format first
  if (preferredFormat) {
    const result = tryParseFormat(cleaned, preferredFormat);
    if (result) return result;
  }

  // Try all supported formats
  const formats = ['DD/MM/YYYY', 'DD-MM-YYYY', 'YYYY-MM-DD', 'DD MMM YYYY'];
  for (const format of formats) {
    const result = tryParseFormat(cleaned, format);
    if (result) return result;
  }

  // Fallback: try native Date parsing
  const fallback = Date.parse(cleaned);
  if (!isNaN(fallback)) return fallback;

  // Reject invalid dates instead of falling back to Date.now()
  return null;
}

function tryParseFormat(dateStr: string, format: string): number | null {
  try {
    let day: number, month: number, year: number;

    if (format === 'DD/MM/YYYY') {
      const parts = dateStr.split('/');
      if (parts.length !== 3) return null;
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10) - 1;
      year = parseInt(parts[2], 10);
    } else if (format === 'DD-MM-YYYY') {
      const parts = dateStr.split('-');
      if (parts.length !== 3) return null;
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10) - 1;
      year = parseInt(parts[2], 10);
    } else if (format === 'YYYY-MM-DD') {
      const parts = dateStr.split('-');
      if (parts.length !== 3) return null;
      year = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10) - 1;
      day = parseInt(parts[2], 10);
    } else if (format === 'DD MMM YYYY') {
      const parts = dateStr.split(' ');
      if (parts.length !== 3) return null;
      day = parseInt(parts[0], 10);
      month = MONTH_MAP[parts[1].toLowerCase().slice(0, 3)];
      if (month === undefined) return null;
      year = parseInt(parts[2], 10);
    } else {
      return null;
    }

    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
    if (day < 1 || day > 31 || month < 0 || month > 11 || year < 1900 || year > 2100) return null;

    return new Date(year, month, day).getTime();
  } catch {
    return null;
  }
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function createDuplicateKey(row: ParsedCsvRow): string {
  const dateStr = new Date(row.date).toISOString().split('T')[0];
  return `${dateStr}|${row.description.toLowerCase()}|${row.amountCents}|${row.category.toLowerCase()}`;
}

function createExpenseKey(expense: { date: number; description: string; amountCents: number; category: string }): string {
  const dateStr = new Date(expense.date).toISOString().split('T')[0];
  return `${dateStr}|${expense.description.toLowerCase()}|${expense.amountCents}|${expense.category.toLowerCase()}`;
}

export function parseCsvContent(
  csvText: string,
  mapping: CsvColumnMapping,
  preset?: CsvPreset,
  existingExpenses?: { date: number; description: string; amountCents: number; category: string }[]
): CsvImportPreview {
  // RFC 4180 compliant CSV parsing
  const lines = parseCsvLines(csvText);
  if (lines.length < 2) {
    return {
      headers: [],
      parsedRows: [],
      totalRows: 0,
      validRows: 0,
      duplicates: 0,
      errors: ['CSV file appears empty or invalid'],
      existingExpenseKeys: [],
    };
  }

  const skipRows = preset?.skipRows ?? 0;
  const headerLine = lines[skipRows];
  const headers = headerLine.map(h => h.trim());

  const dataLines = lines.slice(skipRows + 1);
  const parsedRows: ParsedCsvRow[] = [];
  const errors: string[] = [];
  const seenKeys = new Set<string>();

  // Build set of existing expense keys for cross-file deduplication
  const existingExpenseKeys = new Set<string>();
  if (existingExpenses) {
    for (const exp of existingExpenses) {
      existingExpenseKeys.add(createExpenseKey(exp));
    }
  }

  // Get column indices from mapping
  const descIdx = mapping.description ? headers.indexOf(mapping.description) : -1;
  const catIdx = mapping.category ? headers.indexOf(mapping.category) : -1;
  const amtIdx = mapping.amount ? headers.indexOf(mapping.amount) : -1;
  const dateIdx = mapping.date ? headers.indexOf(mapping.date) : -1;
  const noteIdx = mapping.note ? headers.indexOf(mapping.note) : -1;

  const preferredDateFormat = preset?.dateFormat;

  for (let i = 0; i < dataLines.length; i++) {
    const row = dataLines[i];
    if (row.length === 1 && row[0] === '') continue; // Skip empty rows

    // Pad with empty strings if needed
    if (row.length < headers.length) {
      while (row.length < headers.length) row.push('');
    }

    const description = descIdx >= 0 ? row[descIdx] : '';
    const category = catIdx >= 0 ? row[catIdx] : '';
    const amountStr = amtIdx >= 0 ? row[amtIdx] : '';
    const dateStr = dateIdx >= 0 ? row[dateIdx] : '';
    const note = noteIdx >= 0 ? row[noteIdx] : '';

    // Parse amount
    const amountCents = parseAmount(amountStr);
    if (amountCents === null) {
      errors.push(`Row ${i + skipRows + 2}: Invalid amount "${amountStr}"`);
      continue;
    }

    // Parse date (reject if invalid - no fallback to Date.now())
    const date = parseDate(dateStr, preferredDateFormat);
    if (date === null) {
      errors.push(`Row ${i + skipRows + 2}: Invalid date "${dateStr}"`);
      continue;
    }

    // Infer category from description if not provided
    const inferredCategory = category
      ? EXPENSE_CATEGORIES.find(c => c.displayName.toLowerCase() === category.toLowerCase())
        ?? suggestCategoryFromDescription(description)
      : suggestCategoryFromDescription(description);

    const parsedRow: ParsedCsvRow = {
      description: description || 'Unknown',
      category: category || inferredCategory.displayName,
      amountCents: amountCents, // Preserve sign: negative = expense, positive = income/refund
      date,
      note: note || '',
      rawRow: row,
      rowIndex: i + skipRows + 2,
      inferredCategory,
      isDuplicate: false,
    };

    // Check for duplicates (intra-file + cross-file)
    const dupKey = createDuplicateKey(parsedRow);
    if (seenKeys.has(dupKey) || existingExpenseKeys.has(dupKey)) {
      parsedRow.isDuplicate = true;
    } else {
      seenKeys.add(dupKey);
    }

    parsedRows.push(parsedRow);
  }

  const validRows = parsedRows.filter(r => !r.isDuplicate).length;
  const duplicates = parsedRows.filter(r => r.isDuplicate).length;

  return {
    headers,
    parsedRows,
    totalRows: dataLines.length,
    validRows,
    duplicates,
    errors,
    existingExpenseKeys: Array.from(existingExpenseKeys),
  };
}

function parseCsvLines(csvText: string): string[][] {
  const lines: string[][] = [];
  let currentLine: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      currentLine.push(currentField.trim());
      currentField = '';
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      // Handle \r\n or \n
      if (char === '\r' && nextChar === '\n') i++;
      currentLine.push(currentField.trim());
      currentField = '';
      lines.push(currentLine);
      currentLine = [];
    } else {
      currentField += char;
    }
  }

  // Push the last field and line
  if (currentField.length > 0 || currentLine.length > 0) {
    currentLine.push(currentField.trim());
    lines.push(currentLine);
  }

  return lines;
}

export function createExpenseFromParsedRow(
  row: ParsedCsvRow,
  monthYear: string
): Expense {
  return {
    id: generateId(),
    monthYear,
    description: row.description,
    amountCents: row.amountCents,
    category: row.category,
    isCommon: false,
    note: row.note,
    isRecurring: false,
    createdAt: row.date,
  };
}

export function getMonthYearFromDate(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}