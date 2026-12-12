/**
 * Safe recursive-descent mathematical expression evaluator (no eval / Function).
 * Supports +, -, *, ×, /, ÷, parentheses (), decimals, %, and 'Ans' substitution.
 */

let lastAnswer = 0;

export function getLastAnswer(): number {
  return lastAnswer;
}

export function setLastAnswer(value: number): void {
  if (Number.isFinite(value)) {
    lastAnswer = value;
  }
}

export type EvalResult =
  | { ok: true; value: number; formatted: string }
  | { ok: false; error: string };

export function formatCalcResult(value: number): string {
  if (!Number.isFinite(value)) return 'Error';
  if (Math.abs(value) < 1e-10) return '0';
  if (Number.isInteger(value) && Math.abs(value) < 1e12) {
    return value.toFixed(0);
  }
  const rounded = Math.round(value * 1000000) / 1000000;
  return parseFloat(rounded.toFixed(4)).toString();
}

export function evaluateExpression(expression: string, ansValue = lastAnswer): EvalResult {
  const sanitized = expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/ans/gi, `(${ansValue})`)
    .replace(/\s+/g, '');

  if (!sanitized) {
    return { ok: false, error: 'Expression is empty' };
  }

  let pos = 0;
  const peek = (): string => (pos < sanitized.length ? sanitized[pos] : '');
  const consume = (): string => (pos < sanitized.length ? sanitized[pos++] : '');

  const parsePrimary = (): number => {
    const c = peek();
    if (c === '(') {
      consume();
      const inner = parseExpression();
      if (peek() !== ')') {
        throw new Error('Missing closing parenthesis');
      }
      consume();
      return inner;
    }

    if ((c >= '0' && c <= '9') || c === '.') {
      const start = pos;
      let hasDot = false;
      while (
        (peek() >= '0' && peek() <= '9') ||
        (!hasDot && peek() === '.')
      ) {
        if (peek() === '.') hasDot = true;
        consume();
      }
      const numStr = sanitized.slice(start, pos);
      const parsed = Number(numStr);
      if (!Number.isFinite(parsed) || numStr === '.') {
        throw new Error(`Invalid number: ${numStr}`);
      }
      return parsed;
    }

    throw new Error(`Unexpected token at position ${pos}`);
  };

  const parseFactor = (): number => {
    let sign = 1;
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      if (op === '-') sign *= -1;
    }

    let value = parsePrimary() * sign;
    while (peek() === '%') {
      consume();
      value /= 100;
    }
    return value;
  };

  const parseTerm = (): number => {
    let left = parseFactor();
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parseFactor();
      if (op === '/') {
        if (right === 0) throw new Error('Division by zero');
        left /= right;
      } else {
        left *= right;
      }
    }
    return left;
  };

  const parseExpression = (): number => {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  try {
    const result = parseExpression();
    if (pos < sanitized.length) {
      return { ok: false, error: `Unexpected character '${sanitized[pos]}'` };
    }
    if (!Number.isFinite(result)) {
      return { ok: false, error: 'Math error' };
    }
    lastAnswer = result;
    return {
      ok: true,
      value: result,
      formatted: formatCalcResult(result),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid expression',
    };
  }
}
