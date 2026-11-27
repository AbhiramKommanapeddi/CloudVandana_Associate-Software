import React, { useState } from 'react';
import { AlertTriangle, Trash2, X, Loader2 } from 'lucide-react';

export default function DeleteConfirmModal({
  isOpen,
  objectConfig,
  record,
  onClose,
  onConfirm
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen || !record || !objectConfig) return null;

  const recordName = 
    record.Name || 
    record.Subject || 
    `${record.FirstName || ''} ${record.LastName || ''}`.trim() || 
    record.CaseNumber || 
    record.Id;

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm(record.Id);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        
        <div className="p-6">
          <div className="flex items-center space-x-3 text-rose-600 mb-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Delete {objectConfig.singular}?</h3>
              <p className="text-xs text-slate-500">Salesforce standard object record</p>
            </div>
          </div>

          <p className="text-xs text-slate-600 mb-4 leading-relaxed">
            Are you sure you want to delete <span className="font-semibold text-slate-900">"{recordName}"</span>?
            This will execute a REST API <code className="bg-slate-100 px-1 py-0.5 rounded text-rose-600 font-mono">DELETE</code> operation on Salesforce.
          </p>

          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-[11px] text-slate-500 font-mono mb-4">
            Record ID: <span className="text-slate-800">{record.Id}</span>
          </div>

          <div className="flex items-center justify-end space-x-2">
            <button
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={isDeleting}
              className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm transition-all disabled:opacity-50"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Record</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
