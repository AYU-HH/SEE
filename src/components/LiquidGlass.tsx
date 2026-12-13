import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface TooltipProps {
  children: React.ReactNode;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
}

export function Tooltip({
  children,
  content,
  position = 'top',
  delay = 300,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [showTimeout, setShowTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [hideTimeout, setHideTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    if (hideTimeout) clearTimeout(hideTimeout);
    const timeout = setTimeout(() => setIsVisible(true), delay);
    setShowTimeout(timeout);
  };

  const hide = () => {
    if (showTimeout) clearTimeout(showTimeout);
    const timeout = setTimeout(() => setIsVisible(false), 100);
    setHideTimeout(timeout);
  };

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const arrowClasses = {
    top: 'border-t-[var(--accent-primary)] bottom-[-4px] left-1/2 -translate-x-1/2',
    bottom: 'border-b-[var(--accent-primary)] top-[-4px] left-1/2 -translate-x-1/2',
    left: 'border-l-[var(--accent-primary)] right-[-4px] top-1/2 -translate-y-1/2',
    right: 'border-r-[var(--accent-primary)] left-[-4px] top-1/2 -translate-y-1/2',
  };

  return (
    <span
      className="inline-flex relative"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {isVisible && (
        <div
          className={`absolute z-50 ${positionClasses[position]} whitespace-nowrap animate-tab-in pointer-events-none`}
          role="tooltip"
        >
          <div className="glass-modal px-3 py-1.5 rounded-lg text-[10.5px] font-medium text-[var(--text-primary)] shadow-lg">
            {content}
          </div>
          <div
            className={`absolute w-0 h-0 border-4 border-transparent ${arrowClasses[position]}`}
            aria-hidden="true"
          />
        </div>
      )}
    </span>
  );
}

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
        className={`liquid-glass press-scale w-full text-left rounded-[20px] transition-colors ${className}`}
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
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (open) {
      setIsVisible(true);
      setIsExiting(false);
    } else if (isVisible) {
      setIsExiting(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        onClose();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [open, isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`liquid-glass-strong w-full max-w-[390px] rounded-[24px] p-5 shadow-2xl pb-safe ${isExiting ? 'modal-exit' : 'modal-enter'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[var(--text-primary)]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="press-scale p-2 rounded-full hover:bg-[var(--accent-primary)]/15 text-[var(--text-secondary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
