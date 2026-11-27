import React from 'react';
import { 
  Cloud, 
  LogIn, 
  LogOut, 
  HelpCircle, 
  ShieldCheck, 
  Sparkles, 
  ExternalLink,
  Database
} from 'lucide-react';

export default function Navbar({ 
  authStatus, 
  onLogin, 
  onLogout, 
  onToggleDemo, 
  onOpenGuide 
}) {
  const isDemo = authStatus?.isDemoMode;
  const isAuth = authStatus?.isAuthenticated;
  const user = authStatus?.user;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Cloud className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                  Salesforce CRUD Portal
                </h1>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  OAuth 2.0 API
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Standard Objects: Account, Opportunity, Lead, Contact, Case
              </p>
            </div>
          </div>

          {/* Right Controls: Mode Toggle, Setup Guide, Auth Status & Login Button */}
          <div className="flex items-center space-x-3">
            
            {/* Guide Button */}
            <button
              onClick={onOpenGuide}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200"
              title="Salesforce Dev Org & External Client App Setup Instructions"
            >
              <HelpCircle className="w-4 h-4 text-blue-600" />
              <span className="hidden md:inline">Setup Guide</span>
            </button>

            {/* Mode Switcher */}
            <button
              onClick={() => onToggleDemo(!isDemo)}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all border ${
                isDemo 
                  ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100' 
                  : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
              }`}
              title="Click to toggle between Demo Mode and Live Salesforce Mode"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isDemo ? 'Demo Mode (Mock Data)' : 'Live Salesforce Mode'}</span>
            </button>

            {/* Authentication Section */}
            {isAuth && !isDemo ? (
              <div className="flex items-center space-x-3 pl-2 border-l border-slate-200">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs border border-blue-300">
                    {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-semibold text-slate-900 leading-tight">
                      {user?.displayName || user?.username}
                    </p>
                    <p className="text-[10px] text-emerald-600 font-medium flex items-center">
                      <ShieldCheck className="w-3 h-3 mr-0.5 inline" /> Connected
                    </p>
                  </div>
                </div>

                <button
                  onClick={onLogout}
                  className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Log out of Salesforce"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onLogin}
                className="inline-flex items-center space-x-2 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-lg shadow-sm hover:shadow transition-all"
              >
                <LogIn className="w-4 h-4" />
                <span>Log In with Salesforce</span>
              </button>
            )}

          </div>

        </div>
      </div>
    </header>
  );
}
