import React, { useState, useEffect } from 'react';
import { X, Check, AlertCircle, Calendar, Hash, FileText, Loader2 } from 'lucide-react';

export default function RecordModal({
  isOpen,
  mode, // 'view' | 'create' | 'edit'
  objectConfig,
  record,
  onClose,
  onSave
}) {
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (record && (mode === 'edit' || mode === 'view')) {
      setFormData({ ...record });
    } else {
      // Initialize blank form for create mode
      const initial = {};
      if (objectConfig?.fields) {
        objectConfig.fields.forEach(f => {
          initial[f.name] = '';
        });
      }
      setFormData(initial);
    }
    setErrors({});
  }, [record, mode, objectConfig]);

  if (!isOpen || !objectConfig) return null;

  const title = 
    mode === 'view' ? `View ${objectConfig.singular}` :
    mode === 'edit' ? `Edit ${objectConfig.singular}` :
    `Create New ${objectConfig.singular}`;

  const handleChange = (fieldName, value) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
    if (errors[fieldName]) {
      setErrors(prev => ({ ...prev, [fieldName]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    objectConfig.fields.forEach(field => {
      if (field.required && !field.readOnly) {
        const val = formData[field.name];
        if (val === undefined || val === null || String(val).trim() === '') {
          newErrors[field.name] = `${field.label} is required`;
        }
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'view') {
      onClose();
      return;
    }

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSave(formData, mode);
      onClose();
    } catch (err) {
      setErrors(prev => ({ ...prev, _form: err.message || 'Operation failed' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Standard Object: <span className="font-semibold text-blue-600">{objectConfig.name}</span>
              {record?.Id && <span className="ml-2 font-mono text-[11px] text-slate-400">ID: {record.Id}</span>}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            
            {errors._form && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errors._form}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {objectConfig.fields.map((field) => {
                const isReadOnly = mode === 'view' || field.readOnly;
                const value = formData[field.name] ?? '';

                // Textarea for description
                if (field.type === 'textarea') {
                  return (
                    <div key={field.name} className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {field.label}
                        {field.required && !isReadOnly && <span className="text-rose-500 ml-0.5">*</span>}
                      </label>
                      {isReadOnly ? (
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 whitespace-pre-wrap">
                          {value || <span className="text-slate-400 italic">None</span>}
                        </div>
                      ) : (
                        <textarea
                          rows={3}
                          value={value}
                          onChange={(e) => handleChange(field.name, e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          placeholder={`Enter ${field.label}...`}
                        />
                      )}
                    </div>
                  );
                }

                // Select Picklist
                if (field.type === 'select') {
                  return (
                    <div key={field.name} className="col-span-1">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {field.label}
                        {field.required && !isReadOnly && <span className="text-rose-500 ml-0.5">*</span>}
                      </label>
                      {isReadOnly ? (
                        <div className="px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 font-medium">
                          {value || <span className="text-slate-400 italic">Not set</span>}
                        </div>
                      ) : (
                        <select
                          value={value}
                          onChange={(e) => handleChange(field.name, e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        >
                          <option value="">-- Select {field.label} --</option>
                          {field.options?.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      )}
                      {errors[field.name] && (
                        <p className="text-[11px] text-rose-500 mt-1">{errors[field.name]}</p>
                      )}
                    </div>
                  );
                }

                // General input (text, date, number, currency, email, phone)
                const inputType = 
                  field.type === 'date' ? 'date' :
                  field.type === 'number' || field.type === 'currency' ? 'number' :
                  field.type === 'email' ? 'email' :
                  field.type === 'phone' ? 'tel' : 'text';

                return (
                  <div key={field.name} className="col-span-1">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {field.label}
                      {field.required && !isReadOnly && <span className="text-rose-500 ml-0.5">*</span>}
                    </label>

                    {isReadOnly ? (
                      <div className="px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 font-medium">
                        {field.type === 'currency' && value ? `$${Number(value).toLocaleString()}` : (value || <span className="text-slate-400 italic">None</span>)}
                      </div>
                    ) : (
                      <input
                        type={inputType}
                        value={value}
                        disabled={field.readOnly}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        className={`w-full bg-slate-50 border ${errors[field.name] ? 'border-rose-300 ring-rose-100' : 'border-slate-200'} rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 disabled:opacity-50`}
                        placeholder={`Enter ${field.label}...`}
                      />
                    )}

                    {errors[field.name] && (
                      <p className="text-[11px] text-rose-500 mt-1">{errors[field.name]}</p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Read-only audit fields in view mode */}
            {mode === 'view' && record?.CreatedDate && (
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Created: {new Date(record.CreatedDate).toLocaleString()}</span>
                <span>Object: {objectConfig.name}</span>
              </div>
            )}

          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
            >
              {mode === 'view' ? 'Close' : 'Cancel'}
            </button>

            {mode !== 'view' && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving to Salesforce...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{mode === 'create' ? 'Create Record' : 'Save Changes'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>

      </div>
    </div>
  );
}
