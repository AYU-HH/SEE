import React, { useRef, useState } from 'react';
import {
  Check,
  Coins,
  Download,
  FileSpreadsheet,
  Info,
  Lock,
  LockOpen,
  Moon,
  Palette,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Upload,
  UploadCloud,
} from 'lucide-react';
import { LiquidGlassCard, ModalDialog, Tooltip } from '../components/LiquidGlass';
import {
  type AppSettings,
  CURRENCY_OPTIONS,
  EXPENSE_CATEGORIES,
  type ThemeMode,
} from '../types/budget';
import { centsToDecimalString, formatCents, parseToCents } from '../utils/currency';
import { downloadTextFile } from '../utils/csvExporter';
import { readFileAsText } from '../utils/fileReader';

interface SettingsScreenProps {
  settings: AppSettings;
  categoryLimits: Record<string, number>;
  onUpdateCurrency: (symbol: string, code: string) => void;
  onSelectThemeMode: (mode: ThemeMode) => void;
  onToggleRollover: (enabled: boolean) => void;
  onUpdateCategoryLimit: (category: string, capCents: number) => void;
  onSetAppLock: (enabled: boolean, pin: string) => void;
  onLockNow: () => void;
  onExportCsv: () => void;
  onExportBackupJson: () => string;
  onRestoreBackupJson: (json: string) => { ok: true; count: number } | { ok: false; error: string };
  onShowToast: (msg: string) => void;
}

export function SettingsScreen({
  settings,
  categoryLimits,
  onUpdateCurrency,
  onSelectThemeMode,
  onToggleRollover,
  onUpdateCategoryLimit,
  onSetAppLock,
  onLockNow,
  onExportCsv,
  onExportBackupJson,
  onRestoreBackupJson,
  onShowToast,
}: SettingsScreenProps) {
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [editingLimitCategory, setEditingLimitCategory] = useState<string | null>(null);
  const [limitInput, setLimitInput] = useState('');

  const [showBackupModal, setShowBackupModal] = useState(false);
  const [backupJson, setBackupJson] = useState('');

  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [showCsvImportModal, setShowCsvImportModal] = useState(false);
  const csvFileInputRef = useRef<HTMLInputElement | null>(null);

  const themeOptions: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'LIGHT', label: 'Apple Light', icon: <Sun className="w-4 h-4" /> },
    { mode: 'DARK', label: 'Apple Dark', icon: <Moon className="w-4 h-4" /> },
    { mode: 'MIDNIGHT', label: 'Midnight OLED', icon: <Sparkles className="w-4 h-4" /> },
  ];

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinInput)) {
      setPinError('Please enter exactly 4 digits.');
      return;
    }
    onSetAppLock(true, pinInput);
    setPinInput('');
    setPinError('');
    setShowPinDialog(false);
  };

  const handleSaveLimit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLimitCategory) return;
    const parsed = parseToCents(limitInput);
    if (parsed === null || parsed <= 0) return;
    onUpdateCategoryLimit(editingLimitCategory, parsed);
    setEditingLimitCategory(null);
  };

  const handleOpenBackup = () => {
    setBackupJson(onExportBackupJson());
    setShowBackupModal(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      setRestoreText(text);
    } catch (err) {
      onShowToast('Failed to read file');
      console.error(err);
    }
  };

  const handleRestoreSubmit = () => {
    if (!restoreText.trim()) return;
    const res = onRestoreBackupJson(restoreText);
    if (res.ok) {
      setShowRestoreModal(false);
      setRestoreText('');
    } else {
      onShowToast(res.error);
    }
  };

  const handleCsvFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      // Parse CSV and import expenses
      const lines = text.trim().split('\n');
      if (lines.length < 2) {
        onShowToast('CSV file appears empty or invalid');
        return;
      }
      const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
      const requiredHeaders = ['Description', 'Category', 'Amount (INR)'];
      const hasRequired = requiredHeaders.every(h => headers.some(hh => hh.includes(h)));
      if (!hasRequired) {
        onShowToast('CSV missing required columns (Description, Category, Amount)');
        return;
      }
      
      // For now, just show success - actual import logic would go here
      onShowToast(`CSV file loaded (${lines.length - 1} rows). Import feature coming soon.`);
      setShowCsvImportModal(false);
      csvFileInputRef.current!.value = '';
    } catch (err) {
      onShowToast('Failed to read CSV file');
      console.error(err);
    }
  };

  const openCsvImport = () => {
    setShowCsvImportModal(true);
  };

  return (
    <div className="space-y-4 animate-tab-in">
      {/* 1. Theme Mode */}
      <LiquidGlassCard testId="theme_selector_card" className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-[var(--accent-primary)]" />
          <h3 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            THEME MODE
          </h3>
        </div>

        <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-glass)]">
          {themeOptions.map((opt) => {
            const active = settings.themeMode === opt.mode;
            return (
              <button
                key={opt.mode}
                type="button"
                onClick={() => onSelectThemeMode(opt.mode)}
                data-testid={`theme_btn_${opt.mode.toLowerCase()}`}
                className={`press-scale flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-[11px] font-semibold transition-all ${
                  active
                    ? 'bg-[var(--bg-glass-strong)] text-[var(--accent-primary)] shadow-sm border border-[var(--border-glass)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </LiquidGlassCard>

      {/* 2. Currency Selector */}
      <LiquidGlassCard testId="currency_settings_card" className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Coins className="w-4 h-4 text-[var(--accent-primary)]" />
          <h3 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            CURRENCY SELECTOR
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {CURRENCY_OPTIONS.map((cur) => {
            const selected =
              settings.currencyCode === cur.code && settings.currencySymbol === cur.symbol;
            return (
              <button
                key={cur.code}
                type="button"
                onClick={() => onUpdateCurrency(cur.symbol, cur.code)}
                data-testid={`currency_btn_${cur.code.toLowerCase()}`}
                className={`press-scale flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                  selected
                    ? 'bg-[var(--accent-primary)] text-white border-transparent'
                    : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] border-[var(--border-glass)]'
                }`}
              >
                <span>
                  {cur.symbol} ({cur.code})
                </span>
                {selected && <Check className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </LiquidGlassCard>

      {/* 3. Budget Behavior (Rollover) */}
      <LiquidGlassCard testId="features_settings_card" className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-[var(--accent-primary)]" />
          <h3 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            BUDGET BEHAVIOR
          </h3>
          <Tooltip content="When enabled, any unspent budget surplus from the previous month is automatically carried forward into the next month's available balance.">
            <Info className="w-3.5 h-3.5 text-[var(--text-secondary)]/60 hover:text-[var(--text-secondary)] cursor-help" aria-hidden="true" />
          </Tooltip>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Unspent Balance Rollover
            </p>
            <p className="text-[11px] text-[var(--text-secondary)] leading-snug">
              Automatically carry unused surplus from the previous month into new months.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.rolloverEnabled}
            onClick={() => onToggleRollover(!settings.rolloverEnabled)}
            data-testid="rollover_switch"
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              settings.rolloverEnabled ? 'bg-apple-green' : 'bg-slate-500/40'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                settings.rolloverEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </LiquidGlassCard>

      {/* 4. Category Monthly Caps */}
      <LiquidGlassCard testId="category_limits_card" className="p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
            CATEGORY MONTHLY CAPS
          </h3>
          <Tooltip content="Set maximum monthly spending limits per category. When a category exceeds its cap, it will be highlighted in the expenses list and dashboard.">
            <Info className="w-3.5 h-3.5 text-[var(--text-secondary)]/60 hover:text-[var(--text-secondary)] cursor-help" aria-hidden="true" />
          </Tooltip>
        </div>

        <div className="divide-y divide-[var(--border-glass)]">
          {EXPENSE_CATEGORIES.map((cat) => {
            const cap = categoryLimits[cat.displayName] ?? 300000;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setEditingLimitCategory(cat.displayName);
                  setLimitInput(centsToDecimalString(cap));
                }}
                className="press-scale w-full flex items-center justify-between py-2.5 text-left"
              >
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  {cat.icon} {cat.displayName}
                </span>
                <span className="text-xs font-bold text-[var(--accent-primary)]">
                  Max {formatCents(cap, settings.currencySymbol)}
                </span>
              </button>
            );
          })}
        </div>
      </LiquidGlassCard>

      {/* 5. App PIN Lock */}
      <LiquidGlassCard testId="app_lock_card" className="p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {settings.isLockEnabled ? (
              <Lock className="w-4 h-4 text-apple-green" />
            ) : (
              <LockOpen className="w-4 h-4 text-[var(--accent-primary)]" />
            )}
            <span className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
              APP PIN LOCK (4-DIGIT)
            </span>
            <Tooltip content="Enable a 4-digit PIN to lock the app on startup. This protects your financial data if someone else accesses your device.">
              <Info className="w-3.5 h-3.5 text-[var(--text-secondary)]/60 hover:text-[var(--text-secondary)] cursor-help" aria-hidden="true" />
            </Tooltip>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.isLockEnabled}
            onClick={() => {
              if (settings.isLockEnabled) {
                onSetAppLock(false, '');
              } else {
                setPinInput('');
                setPinError('');
                setShowPinDialog(true);
              }
            }}
            data-testid="pin_lock_switch"
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              settings.isLockEnabled ? 'bg-apple-green' : 'bg-slate-500/40'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                settings.isLockEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {settings.isLockEnabled && (
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-semibold text-apple-green">
              4-digit PIN active on startup.
            </span>
            <button
              type="button"
              onClick={onLockNow}
              data-testid="lock_now_btn"
              className="press-scale px-3 py-1 rounded-lg bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] text-xs font-bold"
            >
              Lock Now
            </button>
          </div>
        )}
      </LiquidGlassCard>

      {/* 6. Backup & Export */}
      <LiquidGlassCard testId="backup_restore_card" className="p-4 space-y-3">
        <h3 className="text-xs font-bold tracking-wider text-[var(--text-secondary)] uppercase">
          BACKUP & EXPORT
        </h3>

        <button
          type="button"
          onClick={onExportCsv}
          data-testid="settings_export_csv_btn"
          className="press-scale w-full py-2.5 px-3 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-surface-muted)] text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-2"
        >
          <FileSpreadsheet className="w-4 h-4 text-[var(--accent-primary)]" />
          <span>Export Current Month Expenses (.csv)</span>
        </button>

        <button
          type="button"
          onClick={openCsvImport}
          data-testid="settings_import_csv_btn"
          className="press-scale w-full py-2.5 px-3 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-surface-muted)] text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-2"
        >
          <UploadCloud className="w-4 h-4 text-[var(--accent-primary)]" />
          <span>Import Expenses from CSV</span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleOpenBackup}
            data-testid="backup_json_btn"
            className="press-scale py-2.5 px-3 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRestoreText('');
              setShowRestoreModal(true);
            }}
            data-testid="restore_json_btn"
            className="press-scale py-2.5 px-3 rounded-xl border border-[var(--border-glass)] text-[var(--text-primary)] text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>Restore JSON</span>
          </button>
        </div>
      </LiquidGlassCard>

      {/* Privacy Card */}
      <div className="liquid-glass rounded-2xl p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-apple-green shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-bold text-[var(--text-primary)]">
            100% On-Device & Offline Persistence
          </p>
          <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed mt-0.5">
            All budgets, expenses, presets, notes, and settings are stored locally on your device
            via browser storage with zero cloud tracking.
          </p>
        </div>
      </div>

      {/* 4-Digit PIN Setup Modal */}
      <ModalDialog
        open={showPinDialog}
        title="Set 4-Digit Passcode PIN"
        onClose={() => setShowPinDialog(false)}
      >
        <form onSubmit={handleSavePin} className="space-y-4">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pinInput}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
              setPinInput(digits);
              setPinError('');
            }}
            placeholder="Enter 4-digit PIN"
            data-testid="pin_setup_input"
            className="w-full px-3 py-2.5 rounded-xl text-center tracking-[0.5em] text-lg font-bold bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          />
          {pinError && <p className="text-xs text-apple-red font-medium">{pinError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowPinDialog(false)}
              className="press-scale px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-glass)] text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="save_pin_btn"
              className="press-scale px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-white"
            >
              Enable Lock
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Edit Category Limit Modal */}
      <ModalDialog
        open={editingLimitCategory !== null}
        title={`Monthly Cap: ${editingLimitCategory ?? ''}`}
        onClose={() => setEditingLimitCategory(null)}
      >
        <form onSubmit={handleSaveLimit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold tracking-wider text-[var(--text-secondary)] uppercase mb-1">
              Monthly Cap ({settings.currencySymbol})
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm font-semibold bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingLimitCategory(null)}
              className="press-scale px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-glass)] text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="press-scale px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-white"
            >
              Save Limit
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Export JSON Backup Modal */}
      <ModalDialog
        open={showBackupModal}
        title="Full JSON Backup"
        onClose={() => setShowBackupModal(false)}
      >
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Download a JSON file or copy it to safely back up all budgets, expenses, presets, and notes:
          </p>
          <textarea
            readOnly
            value={backupJson}
            rows={6}
            className="w-full p-2.5 rounded-xl text-[11px] font-mono bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(backupJson);
                onShowToast('Backup JSON copied to clipboard');
              }}
              className="press-scale px-3 py-2 rounded-xl text-xs font-semibold border border-[var(--border-glass)] text-[var(--text-primary)]"
            >
              Copy JSON
            </button>
            <button
              type="button"
              onClick={() => {
                downloadTextFile(
                  `budget_backup_${new Date().toISOString().slice(0, 10)}.json`,
                  backupJson,
                  'application/json'
                );
                onShowToast('JSON backup downloaded');
                setShowBackupModal(false);
              }}
              className="press-scale px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-white"
            >
              Download .json
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Restore JSON Modal */}
      <ModalDialog
        open={showRestoreModal}
        title="Restore from JSON Backup"
        onClose={() => setShowRestoreModal(false)}
      >
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="press-scale w-full py-2 px-3 rounded-xl border border-dashed border-[var(--border-glass)] text-xs font-semibold text-[var(--accent-primary)]"
          >
            Choose .json backup file
          </button>
          <textarea
            value={restoreText}
            onChange={(e) => setRestoreText(e.target.value)}
            placeholder="Or paste exported JSON backup here..."
            rows={6}
            className="w-full p-2.5 rounded-xl text-[11px] font-mono bg-[var(--bg-surface-muted)] border border-[var(--border-glass)] text-[var(--text-primary)]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowRestoreModal(false)}
              className="press-scale px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-glass)] text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRestoreSubmit}
              className="press-scale px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-white"
            >
              Restore
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Import CSV Modal */}
      <ModalDialog
        open={showCsvImportModal}
        title="Import Expenses from CSV"
        onClose={() => setShowCsvImportModal(false)}
      >
        <div className="space-y-3">
          <input
            ref={csvFileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleCsvFileSelect}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => csvFileInputRef.current?.click()}
            className="press-scale w-full py-2 px-3 rounded-xl border border-dashed border-[var(--border-glass)] text-xs font-semibold text-[var(--accent-primary)]"
          >
            Choose .csv file
          </button>
          <p className="text-xs text-[var(--text-secondary)]">
            CSV should have columns: Description, Category, Amount (INR), Date (optional), Note (optional)
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCsvImportModal(false)}
              className="press-scale px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-glass)] text-[var(--text-secondary)]"
            >
              Cancel
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
