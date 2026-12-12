import { useMemo, useState } from 'react';
import { Plus, Zap } from 'lucide-react';
import { type CommonPreset, getCategoryMeta } from '../types/budget';
import { formatCents } from '../utils/currency';
import { LiquidGlassBadge, LiquidGlassCard } from './LiquidGlass';

interface CommonExpensesSectionProps {
  presets: CommonPreset[];
  currencySymbol: string;
  onPresetClick: (preset: CommonPreset) => void;
  onAddCustomClick: () => void;
}

export function CommonExpensesSection({
  presets,
  currencySymbol,
  onPresetClick,
  onAddCustomClick,
}: CommonExpensesSectionProps) {
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);

  const distinctCategories = useMemo(
    () => Array.from(new Set(presets.map((p) => p.category))),
    [presets]
  );

  const filteredPresets = useMemo(() => {
    if (!selectedCategoryFilter) return presets;
    return presets.filter(
      (p) => p.category.toLowerCase() === selectedCategoryFilter.toLowerCase()
    );
  }, [presets, selectedCategoryFilter]);

  return (
    <LiquidGlassCard testId="common_expenses_section" className="p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LiquidGlassBadge tintHex="#590907" className="w-7 h-7 rounded-full">
            <Zap className="w-3.5 h-3.5" />
          </LiquidGlassBadge>
          <span className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            QUICK ADD PRESETS
          </span>
        </div>
        <span className="text-[11px] font-medium text-[var(--text-secondary)]">
          {filteredPresets.length} templates
        </span>
      </div>

      {/* Category Filter Pills */}
      {distinctCategories.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategoryFilter(null)}
            className={`apple-press shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
              selectedCategoryFilter === null
                ? 'bg-[var(--accent-primary)] text-white border-transparent'
                : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-glass)]'
            }`}
          >
            All ({presets.length})
          </button>
          {distinctCategories.map((catName) => {
            const meta = getCategoryMeta(catName);
            const count = presets.filter(
              (p) => p.category.toLowerCase() === catName.toLowerCase()
            ).length;
            const isSelected =
              selectedCategoryFilter?.toLowerCase() === catName.toLowerCase();

            return (
              <button
                key={catName}
                type="button"
                onClick={() =>
                  setSelectedCategoryFilter(isSelected ? null : catName)
                }
                style={
                  isSelected
                    ? {
                        backgroundColor: `${meta.color}28`,
                        borderColor: meta.color,
                        color: meta.color,
                      }
                    : undefined
                }
                className={`apple-press shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                  !isSelected
                    ? 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-glass)]'
                    : ''
                }`}
              >
                {meta.icon} {meta.displayName} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Preset Chips */}
      <div className="flex flex-wrap gap-2">
        {filteredPresets.map((preset) => {
          const meta = getCategoryMeta(preset.category);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onPresetClick(preset)}
              style={{
                backgroundColor: `${meta.color}12`,
                borderColor: `${meta.color}55`,
              }}
              className="apple-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-left"
            >
              <span
                style={{
                  backgroundColor: `${meta.color}22`,
                  borderColor: `${meta.color}44`,
                  color: meta.color,
                }}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[9px] font-bold uppercase tracking-wide"
              >
                <span>{meta.icon}</span>
                <span>{meta.displayName}</span>
              </span>
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                {preset.name}
              </span>
              <span className="text-xs font-extrabold text-[var(--text-primary)]">
                {formatCents(preset.defaultAmountCents, currencySymbol)}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onAddCustomClick}
          data-testid="add_custom_preset_btn"
          className="apple-press inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Custom Preset</span>
        </button>
      </div>
    </LiquidGlassCard>
  );
}
