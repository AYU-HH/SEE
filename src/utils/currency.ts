/**
 * Formats integer minor units (cents/paise) into a formatted currency string.
 * Avoids floating-point drift by keeping all calculations in integer minor units.
 */
export function formatCents(cents: number, symbol = '₹'): string {
  const safeCents = Number.isFinite(cents) ? Math.round(cents) : 0;
  const isNegative = safeCents < 0;
  const absCents = Math.abs(safeCents);
  const units = Math.floor(absCents / 100);
  const remainder = absCents % 100;

  const locale = symbol === '₹' || symbol === 'Rs.' ? 'en-IN' : 'en-US';
  const formattedUnits = units.toLocaleString(locale);
  const formattedRemainder = remainder.toString().padStart(2, '0');
  const spacing = symbol.length > 2 ? ' ' : '';
  const prefix = `${isNegative ? '-' : ''}${symbol}${spacing}`;

  return `${prefix}${formattedUnits}.${formattedRemainder}`;
}

/**
 * Converts integer minor units into a clean decimal input string, e.g. 14550 -> "145.50".
 */
export function centsToDecimalString(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.round(cents) : 0;
  const isNegative = safeCents < 0;
  const absCents = Math.abs(safeCents);
  const units = Math.floor(absCents / 100);
  const remainder = (absCents % 100).toString().padStart(2, '0');
  return `${isNegative ? '-' : ''}${units}.${remainder}`;
}

/**
 * Parses a user-entered string (e.g. "1,450.50", "₹500", "45") into integer minor units.
 * Returns null if invalid.
 */
export function parseToCents(input: string): number | null {
  const cleaned = input
    .trim()
    .replace(/,/g, '')
    .replace(/₹|Rs\.?|INR|\$|€|£|¥|C\$|A\$/gi, '')
    .trim();

  if (!cleaned || !/^-?\d*(\.\d+)?$/.test(cleaned) || cleaned === '.' || cleaned === '-') {
    return null;
  }

  const num = Number(cleaned);
  if (!Number.isFinite(num)) {
    return null;
  }
  return Math.round(num * 100);
}
