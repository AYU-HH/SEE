import React from 'react';
import { X } from 'lucide-react';

interface LiquidGlassCardProps {
  children: React.ReactNode;
  className?: string;
  tintHex?: string;
  onClick?: () => void;
  testId?: string;
}

export function LiquidGlassCard({
  children,
  className = '',
  tintHex,
  onClick,
  testId,
}: LiquidGlassCardProps) {
  const style: React.CSSProperties | undefined = tintHex
    ? {
        backgroundImage: `linear-gradient(135deg, ${tintHex}14 0%, ${tintHex}06 100%)`,
        borderColor: `${tintHex}33`,
      }
    : undefined;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={style}
        data-testid={testId}
        className={`liquid-glass apple-press w-full text-left rounded-[20px] transition-colors ${className}`}
      >
        {children}
      </button>
    );
  }

  return (
    <div
      style={style}
      data-testid={testId}
      className={`liquid-glass rounded-[20px] transition-colors bg-[var(--bg-glass)] ${className}`}
    >
      {children}
    </div>
  );
}

interface LiquidGlassBadgeProps {
  children: React.ReactNode;
  tintHex?: string;
  className?: string;
}

export function LiquidGlassBadge({
  children,
  tintHex = '#590907',
  className = '',
}: LiquidGlassBadgeProps) {
  return (
    <span
      style={{
        backgroundColor: `${tintHex}22`,
        borderColor: `${tintHex}44`,
        color: tintHex,
      }}
      className={`inline-flex items-center justify-center border rounded-lg ${className}`}
    >
      {children}
    </span>
  );
}

interface ModalDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function ModalDialog({ open, title, onClose, children }: ModalDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-tab-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="liquid-glass-strong w-full max-w-[390px] rounded-[24px] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[var(--text-primary)]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="apple-press p-2 rounded-full hover:bg-[var(--accent-primary)]/15 text-[var(--text-secondary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
