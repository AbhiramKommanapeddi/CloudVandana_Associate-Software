import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-200">
      <div className={`flex items-center space-x-3 px-4 py-3 rounded-xl shadow-lg border text-xs font-medium ${
        isSuccess 
          ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
          : 'bg-rose-50 text-rose-900 border-rose-200'
      }`}>
        {isSuccess ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        ) : (
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
        )}
        <span>{toast.message}</span>
        <button
          onClick={onClose}
          className="p-1 hover:bg-black/5 rounded-lg text-slate-400 hover:text-slate-600 transition-colors ml-2"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
