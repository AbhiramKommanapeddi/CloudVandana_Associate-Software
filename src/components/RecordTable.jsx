import React, { useRef, useEffect } from 'react';
import { 
  Eye, 
  Edit3, 
  Trash2, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  DollarSign, 
  Calendar, 
  Loader2,
  FileQuestion
} from 'lucide-react';

// Format field value based on its type
const renderCellValue = (record, field) => {
  const val = record[field.name];

  if (val === undefined || val === null || val === '') {
    return <span className="text-slate-300 italic text-xs">—</span>;
  }

  // Currency
  if (field.type === 'currency') {
    return (
      <span className="font-semibold text-slate-800">
        ${Number(val).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
      </span>
    );
  }

  // URL / Website
  if (field.type === 'url') {
    const href = String(val).startsWith('http') ? val : `https://${val}`;
    return (
      <a 
        href={href} 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-1 font-medium truncate max-w-[180px]"
      >
        <span>{val.replace(/^https?:\/\/(www\.)?/, '')}</span>
        <ExternalLink className="w-3 h-3 shrink-0" />
      </a>
    );
  }

  // Email
  if (field.type === 'email') {
    return (
      <a href={`mailto:${val}`} className="text-slate-700 hover:text-blue-600 hover:underline">
        {val}
      </a>
    );
  }

  // Phone
  if (field.type === 'phone') {
    return <span className="text-slate-700 font-mono text-xs">{val}</span>;
  }

  // Date
  if (field.type === 'date') {
    return (
      <span className="inline-flex items-center gap-1 text-slate-600 text-xs">
        <Calendar className="w-3 h-3 text-slate-400" />
        {new Date(val).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
      </span>
    );
  }

  // Picklist / Status / Stage badge styling
  if (field.type === 'select') {
    const str = String(val).toLowerCase();
    let badgeClass = 'bg-slate-100 text-slate-700 border-slate-200';

    if (str.includes('won') || str.includes('converted') || str.includes('active') || str.includes('direct')) {
      badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    } else if (str.includes('lost') || str.includes('closed') || str.includes('high') || str.includes('escalated')) {
      badgeClass = 'bg-rose-50 text-rose-700 border-rose-200';
    } else if (str.includes('working') || str.includes('negotiation') || str.includes('medium') || str.includes('prospect')) {
      badgeClass = 'bg-amber-50 text-amber-700 border-amber-200';
    } else if (str.includes('new') || str.includes('qualification') || str.includes('low') || str.includes('open')) {
      badgeClass = 'bg-sky-50 text-sky-700 border-sky-200';
    }

    return (
      <span className={`inline-block px-2.5 py-0.5 text-[11px] font-semibold rounded-full border ${badgeClass}`}>
        {val}
      </span>
    );
  }

  // Probability %
  if (field.name === 'Probability') {
    return (
      <div className="flex items-center gap-2">
        <div className="w-12 bg-slate-200 rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-blue-600 h-1.5 rounded-full" 
            style={{ width: `${Math.min(Number(val), 100)}%` }} 
          />
        </div>
        <span className="text-xs font-medium text-slate-700">{val}%</span>
      </div>
    );
  }

  return <span className="text-slate-800 text-xs font-medium">{String(val)}</span>;
};

export default function RecordTable({
  objectConfig,
  records,
  onViewRecord,
  onEditRecord,
  onDeleteRecord,
  isLoading,
  isLoadingMore,
  onLoadMore,
  hasMore,
  totalRecords
}) {
  const sentinelRef = useRef(null);

  // Setup infinite scroll observer: detects when scroll end sentinel enters viewport
  useEffect(() => {
    if (!sentinelRef.current || !hasMore || isLoading || isLoadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          onLoadMore();
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, isLoading, isLoadingMore, onLoadMore]);

  if (!objectConfig) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-3" />
        <p className="text-slate-600 text-sm">Loading object configuration...</p>
      </div>
    );
  }

  // Display fields configured for table view (minimum 5, maximum 10 fields)
  const displayFields = objectConfig.fields.filter(f => f.inTable !== false);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
      
      {/* Table Header Bar */}
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <span>{objectConfig.label}</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
              {displayFields.length} Fields Displayed
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Showing records loaded via Salesforce SOQL REST API (20 records per batch)
          </p>
        </div>

        <div className="text-xs text-slate-600 font-medium">
          Showing <span className="font-bold text-blue-600">{records.length}</span> of{' '}
          <span className="font-bold text-slate-800">{totalRecords}</span> total records
        </div>
      </div>

      {/* Responsive Table Container with internal scroll */}
      <div className="overflow-x-auto max-h-[620px] overflow-y-auto relative">
        <table className="w-full text-left border-collapse">
          {/* Sticky Table Header */}
          <thead className="bg-slate-100/90 backdrop-blur sticky top-0 z-10 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4 w-12 text-center text-slate-400">#</th>
              {displayFields.map((field) => (
                <th key={field.name} className="py-3 px-4 whitespace-nowrap">
                  {field.label}
                  {field.required && <span className="text-rose-500 ml-0.5">*</span>}
                </th>
              ))}
              <th className="py-3 px-4 text-right whitespace-nowrap sticky right-0 bg-slate-100/95 backdrop-blur z-20">
                Actions
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100">
            {records.length > 0 ? (
              records.map((record, index) => (
                <tr 
                  key={record.Id || index}
                  className="hover:bg-blue-50/40 transition-colors group"
                >
                  {/* Row index */}
                  <td className="py-3 px-4 text-center text-xs font-mono text-slate-400">
                    {index + 1}
                  </td>

                  {/* Dynamic field cells */}
                  {displayFields.map((field) => (
                    <td key={field.name} className="py-3 px-4 whitespace-nowrap">
                      {renderCellValue(record, field)}
                    </td>
                  ))}

                  {/* Actions column: View, Update/Edit, Delete */}
                  <td className="py-3 px-4 text-right whitespace-nowrap sticky right-0 bg-white group-hover:bg-blue-50/40 transition-colors z-10 border-l border-slate-100">
                    <div className="flex items-center justify-end space-x-1.5">
                      
                      {/* View Button */}
                      <button
                        onClick={() => onViewRecord(record)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-100/70 rounded-lg transition-colors"
                        title="View record details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Edit / Update Button */}
                      <button
                        onClick={() => onEditRecord(record)}
                        className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-100/70 rounded-lg transition-colors"
                        title="Edit / Update record"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {/* Delete Button */}
                      <button
                        onClick={() => onDeleteRecord(record)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-100/70 rounded-lg transition-colors"
                        title="Delete record from Salesforce"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>
                  </td>
                </tr>
              ))
            ) : !isLoading ? (
              <tr>
                <td colSpan={displayFields.length + 2} className="py-16 text-center text-slate-500">
                  <div className="max-w-sm mx-auto">
                    <FileQuestion className="w-12 h-12 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-700">No {objectConfig.label} found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      No records match the current filters or the Salesforce object has no data.
                    </p>
                  </div>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>

        {/* Loading Overlay for initial fetch */}
        {isLoading && records.length === 0 && (
          <div className="py-16 text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600 mb-2" />
            <p className="text-sm font-medium text-slate-600">Fetching records from Salesforce API...</p>
          </div>
        )}

        {/* Infinite Scroll End Sentinel & Loading Next 20 Records */}
        <div ref={sentinelRef} className="py-4 text-center">
          {isLoadingMore ? (
            <div className="inline-flex items-center space-x-2 text-xs font-semibold text-blue-600 bg-blue-50 px-4 py-2 rounded-full border border-blue-200">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading next 20 records on scroll end...</span>
            </div>
          ) : hasMore ? (
            <button
              onClick={onLoadMore}
              className="text-xs font-medium text-slate-500 hover:text-blue-600 hover:underline py-1"
            >
              Scroll down to load next 20 records (or click here)
            </button>
          ) : records.length > 0 ? (
            <span className="text-xs text-slate-400">
              ✓ All {records.length} {objectConfig.label} records loaded
            </span>
          ) : null}
        </div>
      </div>

      {/* Footer Info */}
      <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
        <div>
          Pagination: <span className="font-mono font-semibold">20 records / scroll</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            REST API Active
          </span>
        </div>
      </div>

    </div>
  );
}
