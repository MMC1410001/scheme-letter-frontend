import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, X } from 'lucide-react';
import { clsx } from 'clsx';

interface TextInputDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  defaultValue?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: (value: string) => void;
  onCancel: () => void;
}

export const TextInputDialog: React.FC<TextInputDialogProps> = ({
  isOpen,
  title,
  message,
  defaultValue = '',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) => {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setValue(defaultValue);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [defaultValue, isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
        <div className="p-6 sm:p-8">
          <h3 className="text-xl font-black text-slate-900 mb-3 uppercase tracking-tight">{title}</h3>
          <p className="text-sm font-bold text-slate-500 mb-6 leading-relaxed">{message}</p>

          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onConfirm(value.trim());
              if (e.key === 'Escape') onCancel();
            }}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 outline-none transition-colors focus:border-brand-purple focus:bg-white"
          />

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-6 py-3 text-xs font-black text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <X size={14} /> {cancelLabel}
            </button>
            <button
              onClick={() => onConfirm(value.trim())}
              disabled={!value.trim()}
              className={clsx(
                "px-6 py-3 text-white text-xs font-black rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 uppercase tracking-widest flex items-center gap-2 disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-md",
                "bg-brand-purple hover:bg-brand-purple/90"
              )}
            >
              <Check size={16} /> {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
