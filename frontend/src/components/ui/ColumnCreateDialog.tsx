import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, X } from 'lucide-react';
import { clsx } from 'clsx';
import { ColumnDataType } from '../../types';

export interface ColumnCreateValue {
  label: string;
  dataType: ColumnDataType;
}

interface ColumnCreateDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  defaultLabel?: string;
  defaultDataType?: ColumnDataType;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: (value: ColumnCreateValue) => void;
  onCancel: () => void;
}

const COLUMN_DATA_TYPES: { value: ColumnDataType; label: string }[] = [
  { value: 'text', label: 'Plain Text' },
  { value: 'number', label: 'Number' },
  { value: 'percentage', label: 'Percentage (%)' },
  { value: 'currency', label: 'Currency (₹)' },
  { value: 'range', label: 'Range (min-max)' },
  { value: 'date', label: 'Date' },
];

export const ColumnCreateDialog: React.FC<ColumnCreateDialogProps> = ({
  isOpen,
  title,
  message,
  defaultLabel = 'New Column',
  defaultDataType = 'text',
  confirmLabel = 'Add Column',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) => {
  const [label, setLabel] = useState(defaultLabel);
  const [dataType, setDataType] = useState<ColumnDataType>(defaultDataType);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setLabel(defaultLabel);
      setDataType(defaultDataType);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [defaultDataType, defaultLabel, isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
        <div className="p-6 sm:p-8">
          <h3 className="text-xl font-black text-slate-900 mb-3 uppercase tracking-tight">{title}</h3>
          <p className="text-sm font-bold text-slate-500 mb-6 leading-relaxed">{message}</p>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Column Label</label>
              <input
                ref={inputRef}
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && label.trim()) onConfirm({ label: label.trim(), dataType });
                  if (e.key === 'Escape') onCancel();
                }}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 outline-none transition-colors focus:border-brand-purple focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Data Type</label>
              <select
                value={dataType}
                onChange={(e) => setDataType(e.target.value as ColumnDataType)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-900 outline-none transition-colors focus:border-brand-purple focus:bg-white"
              >
                {COLUMN_DATA_TYPES.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-6 py-3 text-xs font-black text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <X size={14} /> {cancelLabel}
            </button>
            <button
              onClick={() => onConfirm({ label: label.trim(), dataType })}
              disabled={!label.trim()}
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
