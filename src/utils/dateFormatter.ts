const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function getCurrentMonthYear(date = new Date()): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${y}-${m}`;
}

export function shiftMonthYear(monthYear: string, delta: number): string {
  const parts = monthYear.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  if (!Number.isInteger(year) || !Number.isInteger(month)) {
    return getCurrentMonthYear();
  }
  const d = new Date(year, month + delta, 1);
  return getCurrentMonthYear(d);
}

export function formatMonthYearDisplay(monthYear: string): string {
  const parts = monthYear.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 0 || month > 11) {
    return monthYear;
  }
  return `${MONTHS_LONG[month]} ${year}`;
}

export function formatShortMonthLabel(monthYear: string): string {
  const parts = monthYear.split('-');
  const month = Number(parts[1]) - 1;
  if (!Number.isInteger(month) || month < 0 || month > 11) return monthYear;
  return MONTHS_SHORT[month];
}

function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatTimeOnly(timestampMillis: number): string {
  if (!timestampMillis) return '';
  const d = new Date(timestampMillis);
  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm}`;
}

export function formatTransactionDateTime(timestampMillis: number): string {
  if (!timestampMillis) return '';
  const tx = new Date(timestampMillis);
  const now = new Date();
  const timeStr = formatTimeOnly(timestampMillis);

  if (isSameCalendarDay(tx, now)) {
    return `Today, ${timeStr}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameCalendarDay(tx, yesterday)) {
    return `Yesterday, ${timeStr}`;
  }

  const month = MONTHS_SHORT[tx.getMonth()];
  const day = tx.getDate();
  if (tx.getFullYear() === now.getFullYear()) {
    return `${month} ${day} • ${timeStr}`;
  }
  return `${month} ${day}, ${tx.getFullYear()} • ${timeStr}`;
}

export function formatFullDateTime(timestampMillis: number): string {
  if (!timestampMillis) return '';
  const d = new Date(timestampMillis);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} at ${formatTimeOnly(timestampMillis)}`;
}

export function formatDayHeader(timestampMillis: number): string {
  if (!timestampMillis) return '';
  const tx = new Date(timestampMillis);
  const now = new Date();
  if (isSameCalendarDay(tx, now)) return 'Today';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameCalendarDay(tx, yesterday)) return 'Yesterday';

  return `${WEEKDAYS[tx.getDay()]}, ${MONTHS_SHORT[tx.getMonth()]} ${tx.getDate()}`;
}

/**
 * Converts epoch milliseconds to <input type="datetime-local" /> value string ("YYYY-MM-DDTHH:mm").
 */
export function toDateTimeLocalValue(timestampMillis: number): string {
  const d = new Date(timestampMillis);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Parses <input type="datetime-local" /> value string back into epoch milliseconds.
 */
export function fromDateTimeLocalValue(value: string): number | null {
  if (!value) return null;
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : null;
}
