import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import ObjectSelector from './components/ObjectSelector';
import RecordTable from './components/RecordTable';
import RecordModal from './components/RecordModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import SetupGuideModal from './components/SetupGuideModal';
import Toast from './components/Toast';
import { api } from './services/api';
import { OBJECT_CONFIGS } from './services/mockData';

const PAGE_SIZE = 20;

const INITIAL_OBJECTS = Object.values(OBJECT_CONFIGS).map(obj => ({
  name: obj.name,
  label: obj.label,
  singular: obj.singular,
  description: obj.description,
  icon: obj.icon,
  color: obj.color,
  fieldsCount: obj.fields.length
}));

export default function App() {
  // State
  const [authStatus, setAuthStatus] = useState(null);
  const [objects, setObjects] = useState(INITIAL_OBJECTS);
  const [selectedObject, setSelectedObject] = useState('Account');
  const [objectConfig, setObjectConfig] = useState(OBJECT_CONFIGS['Account']);
  
  // Records & Pagination
  const [records, setRecords] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Modals & Notifications
  const [modalMode, setModalMode] = useState(null); // 'view' | 'create' | 'edit' | null
  const [activeRecord, setActiveRecord] = useState(null);
  const [deleteRecordTarget, setDeleteRecordTarget] = useState(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // 1. Initial Load: Check auth & get objects
  useEffect(() => {
    // Check URL parameters for auth redirects
    const params = new URLSearchParams(window.location.search);
    if (params.get('auth_success')) {
      showToast('Successfully authenticated with Salesforce!', 'success');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get('auth_error')) {
      showToast(`Auth Error: ${params.get('auth_error')}`, 'error');
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [auth, objs] = await Promise.all([
        api.getAuthStatus(),
        api.getObjects()
      ]);
      setAuthStatus(auth);
      setObjects(objs);
    } catch (err) {
      console.error('Failed to load initial metadata:', err);
    }
  };

  // 2. Fetch schema & records whenever selectedObject changes
  useEffect(() => {
    let isCancelled = false;

    const loadObjectData = async () => {
      setIsLoading(true);
      setRecords([]);
      setOffset(0);

      try {
        const config = await api.getObjectFields(selectedObject);
        if (isCancelled) return;
        setObjectConfig(config);

        const data = await api.getRecords(selectedObject, PAGE_SIZE, 0, searchTerm);
        if (isCancelled) return;

        setRecords(data.records || []);
        setTotalRecords(data.totalSize || 0);
        setHasMore(data.hasMore);
        setOffset(data.records?.length || 0);
      } catch (err) {
        if (!isCancelled) {
          setObjectConfig(OBJECT_CONFIGS[selectedObject] || null);
          showToast(err.message, 'error');
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    loadObjectData();

    return () => {
      isCancelled = true;
    };
  }, [selectedObject]);

  // 3. Load More Records on Scroll End (20 records per batch)
  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    try {
      const nextOffset = offset;
      const data = await api.getRecords(selectedObject, PAGE_SIZE, nextOffset, searchTerm);

      setRecords(prev => [...prev, ...(data.records || [])]);
      setOffset(prev => prev + (data.records?.length || 0));
      setHasMore(data.hasMore);
      setTotalRecords(data.totalSize || 0);
    } catch (err) {
      showToast(`Failed to load more records: ${err.message}`, 'error');
    } finally {
      setIsLoadingMore(false);
    }
  }, [selectedObject, offset, hasMore, isLoadingMore, searchTerm]);

  // 4. Refresh current object records
  const handleRefresh = async () => {
    setIsLoading(true);
    try {
      const data = await api.getRecords(selectedObject, PAGE_SIZE, 0, searchTerm);
      setRecords(data.records || []);
      setOffset(data.records?.length || 0);
      setTotalRecords(data.totalSize || 0);
      setHasMore(data.hasMore);
      showToast(`Refreshed ${objectConfig?.label || selectedObject} records`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // 5. Search handler
  const handleSearchChange = async (term) => {
    setSearchTerm(term);
    try {
      const data = await api.getRecords(selectedObject, PAGE_SIZE, 0, term);
      setRecords(data.records || []);
      setOffset(data.records?.length || 0);
      setTotalRecords(data.totalSize || 0);
      setHasMore(data.hasMore);
    } catch (err) {
      console.error(err);
    }
  };

  // 6. Auth actions
  const handleLogin = () => {
    window.location.href = '/api/auth/login';
  };

  const handleLogout = async () => {
    try {
      await api.logout();
      await loadInitialData();
      showToast('Logged out of Salesforce', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleDemo = async (newDemoMode) => {
    try {
      await api.setMode(newDemoMode);
      const auth = await api.getAuthStatus();
      setAuthStatus(auth);
      handleRefresh();
      showToast(`Switched to ${newDemoMode ? 'Demo Mode' : 'Live Salesforce Mode'}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // 7. Record CRUD Operations
  const handleSaveRecord = async (formData, mode) => {
    if (mode === 'create') {
      const result = await api.createRecord(selectedObject, formData);
      showToast(`Created new ${objectConfig.singular} successfully!`, 'success');
      handleRefresh();
      return result;
    } else if (mode === 'edit') {
      const result = await api.updateRecord(selectedObject, activeRecord.Id, formData);
      showToast(`Updated ${objectConfig.singular} successfully!`, 'success');
      // Update local state optimistically
      setRecords(prev => prev.map(r => r.Id === activeRecord.Id ? { ...r, ...formData } : r));
      return result;
    }
  };

  const handleDeleteRecord = async (recordId) => {
    try {
      await api.deleteRecord(selectedObject, recordId);
      // Remove from local list
      setRecords(prev => prev.filter(r => r.Id !== recordId));
      setTotalRecords(prev => Math.max(0, prev - 1));
      showToast(`Deleted ${objectConfig.singular} record`, 'success');
    } catch (err) {
      showToast(`Delete failed: ${err.message}`, 'error');
      throw err;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      
      {/* Top Navbar */}
      <Navbar
        authStatus={authStatus}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onToggleDemo={handleToggleDemo}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Banner if in Demo Mode */}
        {authStatus?.isDemoMode && (
          <div className="mb-6 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-l-4 border-amber-500 p-4 rounded-r-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                Currently Running in Interactive Demo Mode
              </p>
              <p className="text-[11px] text-amber-800 mt-0.5">
                Test all 5 objects (Account, Opportunity, Lead, Contact, Case), 20-record infinite scroll, and full CRUD operations. Connect your Salesforce Developer Org anytime using OAuth 2.0.
              </p>
            </div>
            <button
              onClick={() => setIsGuideOpen(true)}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shrink-0 transition-colors"
            >
              How to Connect Real Salesforce Org
            </button>
          </div>
        )}

        {/* Central Object Selector & Action Bar */}
        <ObjectSelector
          objects={objects}
          selectedObject={selectedObject}
          onSelectObject={setSelectedObject}
          onCreateClick={() => {
            setActiveRecord(null);
            setModalMode('create');
          }}
          onRefresh={handleRefresh}
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          totalRecords={totalRecords}
          isLoading={isLoading}
        />

        {/* Dynamic Records Table with Infinite Scroll Pagination */}
        <RecordTable
          objectConfig={objectConfig}
          records={records}
          onViewRecord={(record) => {
            setActiveRecord(record);
            setModalMode('view');
          }}
          onEditRecord={(record) => {
            setActiveRecord(record);
            setModalMode('edit');
          }}
          onDeleteRecord={(record) => {
            setDeleteRecordTarget(record);
          }}
          isLoading={isLoading}
          isLoadingMore={isLoadingMore}
          onLoadMore={handleLoadMore}
          hasMore={hasMore}
          totalRecords={totalRecords}
        />

      </main>

      {/* Record View / Create / Edit Modal */}
      <RecordModal
        isOpen={Boolean(modalMode)}
        mode={modalMode}
        objectConfig={objectConfig}
        record={activeRecord}
        onClose={() => {
          setModalMode(null);
          setActiveRecord(null);
        }}
        onSave={handleSaveRecord}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deleteRecordTarget)}
        objectConfig={objectConfig}
        record={deleteRecordTarget}
        onClose={() => setDeleteRecordTarget(null)}
        onConfirm={handleDeleteRecord}
      />

      {/* Setup Guide Modal */}
      <SetupGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Notification Toast */}
      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500">
          Salesforce Standard Objects CRUD Portal • Built with React, Vite, Tailwind CSS, Node.js & OAuth 2.0 REST API
        </div>
      </footer>

    </div>
  );
}
