import { useMemo, useState } from 'react';
import { Plus, Zap, ChevronDown, ChevronUp, MoreHorizontal } from 'lucide-react';
import { type CommonPreset, getCategoryMeta } from '../types/budget';
import { formatCents } from '../utils/currency';
import { LiquidGlassBadge, LiquidGlassCard } from './LiquidGlass';

interface CommonExpensesSectionProps {
  presets: CommonPreset[];
  currencySymbol: string;
  onPresetClick: (preset: CommonPreset) => void;
  onAddCustomClick: () => void;
}

// Number of presets to show initially before "Show more"
const INITIAL_PRESET_COUNT = 4;
// Number of category pills to show initially
const INITIAL_CATEGORY_PILLS = 3;

export function CommonExpensesSection({
  presets,
  currencySymbol,
  onPresetClick,
  onAddCustomClick,
}: CommonExpensesSectionProps) {
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllPresets, setShowAllPresets] = useState(false);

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

  // Categories to display (progressive disclosure)
  const displayCategories = useMemo(() => {
    if (showAllCategories || distinctCategories.length <= INITIAL_CATEGORY_PILLS) {
      return distinctCategories;
    }
    return distinctCategories.slice(0, INITIAL_CATEGORY_PILLS);
  }, [distinctCategories, showAllCategories]);

  // Presets to display (progressive disclosure)
  const displayPresets = useMemo(() => {
    if (showAllPresets || filteredPresets.length <= INITIAL_PRESET_COUNT) {
      return filteredPresets;
    }
    return filteredPresets.slice(0, INITIAL_PRESET_COUNT);
  }, [filteredPresets, showAllPresets]);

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

      {/* Category Filter Pills - Progressive Disclosure */}
      {distinctCategories.length > 1 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedCategoryFilter(null)}
              className={`press-scale shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                selectedCategoryFilter === null
                  ? 'bg-[var(--accent-primary)] text-white border-transparent'
                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-glass)]'
              }`}
            >
              All ({presets.length})
            </button>
            {displayCategories.map((catName) => {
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
                  className={`press-scale shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                    !isSelected
                      ? 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-glass)]'
                      : ''
                  }`}
                >
                  {meta.icon} {meta.displayName} ({count})
                </button>
              );
            })}
            {distinctCategories.length > INITIAL_CATEGORY_PILLS && (
              <button
                type="button"
                onClick={() => setShowAllCategories(!showAllCategories)}
                className="press-scale shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold text-[var(--text-secondary)]/70 border border-[var(--border-glass)] bg-[var(--bg-surface-muted)]/50"
                aria-expanded={showAllCategories}
                aria-controls="category-pills-list"
              >
                {showAllCategories ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5 mr-1" />
                    Show Less
                  </>
                ) : (
                  <>
                    <MoreHorizontal className="w-3.5 h-3.5 mr-1" />
                    {distinctCategories.length - INITIAL_CATEGORY_PILLS} More
                  </>
                )}
              </button>
            )}
            {distinctCategories.length > INITIAL_CATEGORY_PILLS && (
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  showAllCategories ? 'disclose-enter' : 'disclose-exit'
                }`}
                style={{
                  maxHeight: showAllCategories ? '180px' : '0',
                  opacity: showAllCategories ? 1 : 0,
                }}
                aria-hidden={!showAllCategories}
              >
                <div className="pt-1.5">
                  {distinctCategories.slice(INITIAL_CATEGORY_PILLS).map((catName) => {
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
                        className={`press-scale shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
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
              </div>
            )}
          </div>
        </div>
      )}

      {/* Preset Chips - Progressive Disclosure */}
      <div className="flex flex-wrap gap-2" id="preset-chips-list">
        {displayPresets.map((preset) => {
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
              className="press-scale inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-left"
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

        {filteredPresets.length > INITIAL_PRESET_COUNT && (
          <div
            className={`overflow-hidden transition-all duration-300 ${
              showAllPresets ? 'disclose-enter' : 'disclose-exit'
            }`}
            style={{
              maxHeight: showAllPresets ? '200px' : '0',
              opacity: showAllPresets ? 1 : 0,
            }}
            aria-hidden={!showAllPresets}
          >
            <div className="pt-1.5 flex flex-wrap gap-2">
              {filteredPresets.slice(INITIAL_PRESET_COUNT).map((preset) => {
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
                    className="press-scale inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-left"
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
            </div>
          </div>
        )}
        {!showAllPresets && filteredPresets.length > INITIAL_PRESET_COUNT && (
          <button
            type="button"
            onClick={() => setShowAllPresets(true)}
            className="press-scale inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[var(--border-glass)] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] text-xs font-semibold"
          >
            <ChevronDown className="w-3.5 h-3.5" />
            <span>Show {filteredPresets.length - INITIAL_PRESET_COUNT} More</span>
          </button>
        )}

        <button
          type="button"
          onClick={onAddCustomClick}
          data-testid="add_custom_preset_btn"
          className="press-scale inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Custom Preset</span>
        </button>
      </div>
    </LiquidGlassCard>
  );
}
