import type { Expense } from '../types/budget';
import { centsToDecimalString } from './currency';

function escapeCsvField(field: string): string {
  if (!field) return '""';
  const hasSpecialChars = field.includes(',') || field.includes('"') || field.includes('\n') || field.includes('\r');
  const escaped = field.replace(/"/g, '""');
  return hasSpecialChars ? `"${escaped}"` : escaped;
}

function formatIsoDateTime(timestamp: number): string {
  const d = new Date(timestamp);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function generateCsvContent(expenses: Expense[], currencyCode = 'INR'): string {
  const header = `ID,Month,Date,Description,Category,Amount (${currencyCode}),Note,IsRecurring\n`;
  const rows = expenses.map((expense) => {
    const dateStr = formatIsoDateTime(expense.createdAt);
    const amountFormatted = centsToDecimalString(expense.amountCents);

    return [
      escapeCsvField(expense.id),
      escapeCsvField(expense.monthYear),
      escapeCsvField(dateStr),
      escapeCsvField(expense.description),
      escapeCsvField(expense.category),
      amountFormatted,
      escapeCsvField(expense.note),
      expense.isRecurring ? 'true' : 'false',
    ].join(',');
  });

  return header + rows.join('\n') + (rows.length > 0 ? '\n' : '');
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function exportExpensesToCsv(expenses: Expense[], monthYear: string, currencyCode = 'INR'): void {
  const csv = generateCsvContent(expenses, currencyCode);
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
  downloadTextFile(`expenses_${monthYear}_${stamp}.csv`, csv, 'text/csv;charset=utf-8;');
}
