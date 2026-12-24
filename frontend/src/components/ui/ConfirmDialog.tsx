import React from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, X, Check } from 'lucide-react';
import { clsx } from 'clsx';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  icon?: React.ReactNode;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ 
  isOpen, 
  title, 
  message, 
  onConfirm, 
  onCancel,
  confirmLabel = 'Yes, Proceed',
  cancelLabel = 'Cancel',
  variant = 'danger',
  icon
}) => {
  if (!isOpen) return null;

  const isDanger = variant === 'danger';

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
        <div className="p-6 sm:p-8">
          <div className={clsx(
              "flex items-center justify-center w-16 h-16 rounded-full mb-6 relative",
              isDanger ? "bg-red-50 text-red-500" : "bg-indigo-50 text-indigo-600"
          )}>
            <div className={clsx(
                "absolute inset-0 rounded-full animate-ping",
                isDanger ? "bg-red-500/20" : "bg-indigo-500/20"
            )} style={{ animationDuration: '3s' }} />
            {icon || <AlertTriangle size={32} className="relative z-10" />}
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-3 uppercase tracking-tight">{title}</h3>
          <p className="text-sm font-bold text-slate-500 mb-8 leading-relaxed">{message}</p>
          
          <div className="flex items-center justify-end gap-3">
            <button 
              onClick={onCancel}
              className="px-6 py-3 text-xs font-black text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <X size={14} /> {cancelLabel}
            </button>
            <button 
              onClick={onConfirm}
              className={clsx(
                  "px-6 py-3 text-white text-xs font-black rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 uppercase tracking-widest flex items-center gap-2",
                  isDanger ? "bg-red-500 hover:bg-red-600" : "bg-indigo-600 hover:bg-indigo-700"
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
