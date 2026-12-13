import { Calculator, Delete, Sparkles, Info } from 'lucide-react';
import { LiquidGlassBadge, LiquidGlassCard, Tooltip } from '../components/LiquidGlass';

interface CalculatorScreenProps {
  expression: string;
  display: string;
  onKeyClick: (key: string) => void;
  onUseInAmountClick: () => void;
}

interface CalcButtonDef {
  label: string;
  value: string;
  variant: 'number' | 'action' | 'operator' | 'equals';
  span?: number;
}

const KEY_ROWS: CalcButtonDef[][] = [
  [
    { label: 'C', value: 'C', variant: 'action' },
    { label: '(', value: '(', variant: 'action' },
    { label: ')', value: ')', variant: 'action' },
    { label: '÷', value: '/', variant: 'operator' },
  ],
  [
    { label: '7', value: '7', variant: 'number' },
    { label: '8', value: '8', variant: 'number' },
    { label: '9', value: '9', variant: 'number' },
    { label: '×', value: '*', variant: 'operator' },
  ],
  [
    { label: '4', value: '4', variant: 'number' },
    { label: '5', value: '5', variant: 'number' },
    { label: '6', value: '6', variant: 'number' },
    { label: '−', value: '-', variant: 'operator' },
  ],
  [
    { label: '1', value: '1', variant: 'number' },
    { label: '2', value: '2', variant: 'number' },
    { label: '3', value: '3', variant: 'number' },
    { label: '+', value: '+', variant: 'operator' },
  ],
  [
    { label: '0', value: '0', variant: 'number' },
    { label: '.', value: '.', variant: 'number' },
    { label: 'Ans', value: 'Ans', variant: 'action' },
    { label: '=', value: '=', variant: 'equals' },
  ],
];

export function CalculatorScreen({
  expression,
  display,
  onKeyClick,
  onUseInAmountClick,
}: CalculatorScreenProps) {
  const buttonStyle = (variant: CalcButtonDef['variant']) => {
    switch (variant) {
      case 'operator':
      case 'equals':
        return 'bg-amber-500 text-white border-amber-400/40 shadow-md shadow-amber-500/20';
      case 'action':
        return 'bg-slate-400/30 dark:bg-slate-600/50 text-[var(--text-primary)] border-[var(--border-glass)]';
      case 'number':
      default:
        return 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] border-[var(--border-glass)]';
    }
  };

  return (
    <div className="flex flex-col justify-center min-h-[calc(100vh-12rem)] animate-tab-in">
      <LiquidGlassCard testId="calculator_section" className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-center gap-2">
          <LiquidGlassBadge tintHex="#590907" className="w-7 h-7 rounded-full">
            <Calculator className="w-3.5 h-3.5" />
          </LiquidGlassBadge>
          <span className="text-[11px] font-bold tracking-widest text-[var(--accent-primary)] uppercase">
            MATH EXPRESSION CALCULATOR
          </span>
        </div>

        {/* Display */}
        <div
          data-testid="calculator_screen"
          className="h-24 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] px-4 py-3 flex flex-col justify-between items-end overflow-hidden"
        >
          <p className="text-xs text-[var(--text-secondary)]/80 truncate max-w-full">
            {expression || ' '}
          </p>
          <p className="text-3xl font-bold text-[var(--text-primary)] truncate max-w-full tracking-tight">
            {display}
          </p>
        </div>

        {/* Keypad */}
        <div className="space-y-2">
          {KEY_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="grid grid-cols-4 gap-2">
              {row.map((btn) => (
                <Tooltip
                  key={btn.label}
                  content={btn.label === 'Ans' ? 'Inserts the result of the last calculation. Tap again to use it in a new expression.' : ''}
                  position="top"
                >
                  <button
                    type="button"
                    onClick={() => onKeyClick(btn.value)}
                    data-testid={`calc_key_${btn.value}`}
                    className={`apple-press h-12 rounded-xl border text-lg font-bold flex items-center justify-center ${buttonStyle(
                      btn.variant
                    )}`}
                  >
                    {btn.label}
                  </button>
                </Tooltip>
              ))}
            </div>
          ))}

          {/* Bottom Row: Back + Use in Amount */}
          <div className="grid grid-cols-5 gap-2 pt-1">
            <button
              type="button"
              onClick={() => onKeyClick('Back')}
              data-testid="calc_key_backspace"
              className="col-span-2 apple-press h-12 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Delete className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={onUseInAmountClick}
              data-testid="calc_use_in_amount_btn"
              className="col-span-3 apple-press h-12 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              <span>Use in Amount</span>
            </button>
          </div>
        </div>
      </LiquidGlassCard>
    </div>
  );
}
