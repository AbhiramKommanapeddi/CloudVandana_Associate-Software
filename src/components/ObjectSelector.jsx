import React from 'react';
import { 
  Building2, 
  TrendingUp, 
  Target, 
  Users, 
  Briefcase, 
  ChevronDown, 
  Plus, 
  Search, 
  RotateCw,
  SlidersHorizontal
} from 'lucide-react';

// Icon mapping for standard objects
const OBJECT_ICONS = {
  Account: Building2,
  Opportunity: TrendingUp,
  Lead: Target,
  Contact: Users,
  Case: Briefcase
};

export default function ObjectSelector({
  objects,
  selectedObject,
  onSelectObject,
  onCreateClick,
  onRefresh,
  searchTerm,
  onSearchChange,
  totalRecords,
  isLoading
}) {
  const currentObj = objects.find(o => o.name === selectedObject) || {
    name: selectedObject,
    label: selectedObject,
    singular: selectedObject
  };

  const IconComponent = OBJECT_ICONS[selectedObject] || Building2;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Central Object Dropdown & Label */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
            Standard Object:
          </label>

          {/* Central UI Dropdown */}
          <div className="relative inline-block w-full sm:w-72">
            <div className="relative flex items-center">
              <div className="absolute left-3.5 pointer-events-none text-blue-600">
                <IconComponent className="w-5 h-5" />
              </div>

              <select
                id="salesforce-object-dropdown"
                value={selectedObject}
                onChange={(e) => onSelectObject(e.target.value)}
                className="w-full appearance-none bg-slate-50 hover:bg-slate-100/80 border-2 border-blue-500/30 hover:border-blue-500 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 rounded-xl py-2.5 pl-11 pr-10 text-sm font-semibold text-slate-900 cursor-pointer transition-all shadow-xs"
              >
                <option value="Account">🏢 Account (Accounts)</option>
                <option value="Opportunity">📈 Opportunity (Opportunities)</option>
                <option value="Lead">🎯 Lead (Leads)</option>
                <option value="Contact">👥 Contact (Contacts)</option>
                <option value="Case">💼 Case (Cases / Support)</option>
              </select>

              <div className="absolute right-3.5 pointer-events-none text-slate-400">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="hidden lg:block text-xs text-slate-500 pl-2 border-l border-slate-200">
            <p className="font-medium text-slate-700">{currentObj.description || 'Salesforce Standard Object'}</p>
            <p className="text-[11px] text-slate-400">Total available: <span className="font-semibold text-slate-600">{totalRecords}</span> records</p>
          </div>
        </div>

        {/* Action Controls: Search, Refresh, Create Button */}
        <div className="flex items-center flex-wrap sm:flex-nowrap gap-2.5">
          
          {/* Quick Search */}
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Filter ${currentObj.label}...`}
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2.5 text-slate-600 hover:text-blue-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors border border-slate-200 disabled:opacity-50"
            title="Reload records"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          {/* "+ New Record" Primary Button */}
          <button
            onClick={onCreateClick}
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm hover:shadow-md transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New {currentObj.singular || selectedObject}</span>
          </button>

        </div>

      </div>
    </div>
  );
}
