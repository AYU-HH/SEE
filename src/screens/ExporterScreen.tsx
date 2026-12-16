import { useState, useCallback } from 'react';
import { Download, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import { LiquidGlassCard, ModalDialog } from '../components/LiquidGlass';
import { useBudgetStore } from '../hooks/useBudgetStore';
import { generateCsvContent } from '../utils/csvExporter';
import { writeFileToCacheAndShare } from '../utils/fileReader';

export function ExporterScreen() {
  const { rawMonthExpenses, currentMonthYear, store } = useBudgetStore();
  const currencyCode = store.settings.currencyCode;
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle');
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExport = useCallback(async () => {
    if (rawMonthExpenses.length === 0) {
      setExportError('No expenses to export for current month');
      setExportStatus('error');
      return;
    }

    setExportStatus('exporting');
    setExportError(null);

    try {
      const csv = generateCsvContent(rawMonthExpenses, currencyCode);
      const now = new Date();
      const pad = (n: number) => n.toString().padStart(2, '0');
      const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
      const fileName = `expenses_${currentMonthYear}_${stamp}.csv`;

      await writeFileToCacheAndShare(fileName, csv, 'text/csv');

      setExportStatus('success');
    } catch (err) {
      setExportError('Failed to export CSV');
      setExportStatus('error');
      console.error(err);
    }
  }, [rawMonthExpenses, currentMonthYear, currencyCode]);

  const handleCloseModal = () => {
    setShowExportModal(false);
    setExportStatus('idle');
    setExportError(null);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full py-20 space-y-4 animate-tab-in">
      <LiquidGlassCard className="p-8 text-center max-w-xs w-full space-y-4">
        <FileSpreadsheet className="w-12 h-12 text-[var(--accent-primary)] mx-auto" />
        <h2 className="text-xl font-bold text-[var(--text-primary)]">
          CSV Exporter
        </h2>
        <p className="text-[var(--text-secondary)] text-sm">
          Export your {currentMonthYear} expenses to a CSV file
        </p>
        <p className="text-xs text-[var(--accent-primary)] font-medium">
          {rawMonthExpenses.length} expense{rawMonthExpenses.length !== 1 ? 's' : ''} to export
        </p>

        <button
          type="button"
          onClick={() => setShowExportModal(true)}
          disabled={rawMonthExpenses.length === 0 || exportStatus === 'exporting'}
          className="press-scale w-full py-3 px-4 rounded-xl bg-[var(--accent-primary)] text-white text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>{exportStatus === 'exporting' ? 'Exporting...' : 'Export CSV'}</span>
        </button>

        {exportStatus === 'success' && (
          <div className="flex items-center justify-center gap-2 text-apple-green text-sm font-medium">
            <CheckCircle className="w-4 h-4" />
            <span>Exported successfully!</span>
          </div>
        )}
      </LiquidGlassCard>

      <ModalDialog
        open={showExportModal}
        title="Export Expenses"
        onClose={handleCloseModal}
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)]">
            Export {rawMonthExpenses.length} expense{rawMonthExpenses.length !== 1 ? 's' : ''} for {currentMonthYear} as CSV.
          </p>

          {exportStatus === 'exporting' && (
            <div className="flex items-center justify-center gap-2 py-4">
              <div className="w-6 h-6 border-2 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
              <span className="text-sm font-medium">Exporting...</span>
            </div>
          )}

          {exportStatus === 'success' && (
            <div className="flex flex-col items-center gap-2 py-4 text-center">
              <CheckCircle className="w-10 h-10 text-apple-green" />
              <p className="text-sm font-semibold text-[var(--text-primary)]">Export Complete!</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Your CSV file has been saved and shared.
              </p>
            </div>
          )}

          {exportStatus === 'error' && (
            <div className="flex flex-col items-center gap-2 py-4 text-center">
              <AlertCircle className="w-10 h-10 text-apple-red" />
              <p className="text-sm font-semibold text-apple-red">Export Failed</p>
              <p className="text-xs text-[var(--text-secondary)]">{exportError}</p>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={exportStatus === 'idle' ? handleExport : handleCloseModal}
              className={`press-scale px-4 py-2 rounded-xl text-xs font-bold ${
                exportStatus === 'idle'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'border border-[var(--border-glass)] text-[var(--text-secondary)]'
              }`}
            >
              {exportStatus === 'idle' ? 'Export' : 'Close'}
            </button>
            {exportStatus !== 'idle' && (
              <button
                type="button"
                onClick={() => {
                  setExportStatus('idle');
                  setExportError(null);
                }}
                className="press-scale px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent-primary)] text-white"
              >
                Export Another
              </button>
            )}
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}