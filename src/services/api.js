import { OBJECT_CONFIGS, clientMockStore } from './mockData.js';

const API_BASE = '/api';

// Helper to determine if we can reach backend or need mock fallback
let backendUnavailable = false;

// Mock CRUD implementations for offline/Vercel preview
const mockService = {
  getAuthStatus() {
    return {
      isAuthenticated: false,
      isDemoMode: true,
      user: {
        username: 'demo.developer@cloudvandana.dev',
        displayName: 'Demo Developer Org',
        email: 'demo@cloudvandana.com',
        instanceUrl: 'https://demo-dev-ed.develop.my.salesforce.com',
        orgId: '00D5j00000DEMOORG'
      },
      configured: false
    };
  },

  setMode(demoMode) {
    return { success: true, isDemoMode: demoMode };
  },

  logout() {
    return { success: true, message: 'Logged out successfully' };
  },

  getObjects() {
    return Object.values(OBJECT_CONFIGS).map(obj => ({
      name: obj.name,
      label: obj.label,
      singular: obj.singular,
      description: obj.description,
      icon: obj.icon,
      color: obj.color,
      fieldsCount: obj.fields.length
    }));
  },

  getObjectFields(objectName) {
    const config = OBJECT_CONFIGS[objectName];
    if (!config) throw new Error(`Object '${objectName}' is not supported`);
    return config;
  },

  getRecords(objectName, limit = 20, offset = 0, search = '') {
    const list = clientMockStore[objectName] || [];
    let filtered = list;

    if (search) {
      const q = search.toLowerCase();
      filtered = list.filter(r =>
        Object.values(r).some(val => val !== null && val !== undefined && String(val).toLowerCase().includes(q))
      );
    }

    const totalSize = filtered.length;
    const pageRecords = filtered.slice(offset, offset + limit);

    return {
      object: objectName,
      totalSize,
      offset,
      limit,
      hasMore: (offset + pageRecords.length) < totalSize,
      records: pageRecords
    };
  },

  getRecord(objectName, id) {
    const list = clientMockStore[objectName] || [];
    const item = list.find(r => r.Id === id);
    if (!item) throw new Error('Record not found');
    return item;
  },

  createRecord(objectName, data) {
    const list = clientMockStore[objectName] = clientMockStore[objectName] || [];
    const prefixes = { Account: '001', Opportunity: '006', Lead: '00Q', Contact: '003', Case: '500' };
    const prefix = prefixes[objectName] || 'REC';
    const newId = `${prefix}${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const newRecord = {
      Id: newId,
      ...data,
      CreatedDate: new Date().toISOString()
    };

    if (objectName === 'Case' && !newRecord.CaseNumber) {
      newRecord.CaseNumber = `000${Math.floor(1000 + Math.random() * 9000)}`;
    }

    list.unshift(newRecord);
    return { success: true, id: newId, record: newRecord };
  },

  updateRecord(objectName, id, data) {
    const list = clientMockStore[objectName] || [];
    const idx = list.findIndex(r => r.Id === id);
    if (idx === -1) throw new Error('Record not found');

    list[idx] = { ...list[idx], ...data, LastModifiedDate: new Date().toISOString() };
    return { success: true, id, record: list[idx] };
  },

  deleteRecord(objectName, id) {
    const list = clientMockStore[objectName] || [];
    const idx = list.findIndex(r => r.Id === id);
    if (idx === -1) throw new Error('Record not found');

    list.splice(idx, 1);
    return { success: true, id, message: 'Record deleted' };
  }
};

export const api = {
  // Auth endpoints
  async getAuthStatus() {
    if (backendUnavailable) return mockService.getAuthStatus();
    try {
      const res = await fetch(`${API_BASE}/auth/status`, { credentials: 'include' });
      if (!res.ok) throw new Error('Backend responded with error');
      return await res.json();
    } catch {
      backendUnavailable = true;
      return mockService.getAuthStatus();
    }
  },

  async setMode(demoMode) {
    if (backendUnavailable) return mockService.setMode(demoMode);
    try {
      const res = await fetch(`${API_BASE}/auth/mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ demoMode })
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return mockService.setMode(demoMode);
    }
  },

  async logout() {
    if (backendUnavailable) return mockService.logout();
    try {
      const res = await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return mockService.logout();
    }
  },

  // Salesforce Objects & Records endpoints
  async getObjects() {
    if (backendUnavailable) return mockService.getObjects();
    try {
      const res = await fetch(`${API_BASE}/salesforce/objects`, { credentials: 'include' });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      backendUnavailable = true;
      return mockService.getObjects();
    }
  },

  async getObjectFields(objectName) {
    if (backendUnavailable) return mockService.getObjectFields(objectName);
    try {
      const res = await fetch(`${API_BASE}/salesforce/${objectName}/fields`, { credentials: 'include' });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return mockService.getObjectFields(objectName);
    }
  },

  async getRecords(objectName, limit = 20, offset = 0, search = '') {
    if (backendUnavailable) return mockService.getRecords(objectName, limit, offset, search);
    try {
      const params = new URLSearchParams({
        limit: String(limit),
        offset: String(offset),
        search: search
      });
      const res = await fetch(`${API_BASE}/salesforce/${objectName}/records?${params.toString()}`, {
        credentials: 'include'
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return mockService.getRecords(objectName, limit, offset, search);
    }
  },

  async getRecord(objectName, id) {
    if (backendUnavailable) return mockService.getRecord(objectName, id);
    try {
      const res = await fetch(`${API_BASE}/salesforce/${objectName}/records/${id}`, {
        credentials: 'include'
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return mockService.getRecord(objectName, id);
    }
  },

  async createRecord(objectName, data) {
    if (backendUnavailable) return mockService.createRecord(objectName, data);
    try {
      const res = await fetch(`${API_BASE}/salesforce/${objectName}/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return mockService.createRecord(objectName, data);
    }
  },

  async updateRecord(objectName, id, data) {
    if (backendUnavailable) return mockService.updateRecord(objectName, id, data);
    try {
      const res = await fetch(`${API_BASE}/salesforce/${objectName}/records/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return mockService.updateRecord(objectName, id, data);
    }
  },

  async deleteRecord(objectName, id) {
    if (backendUnavailable) return mockService.deleteRecord(objectName, id);
    try {
      const res = await fetch(`${API_BASE}/salesforce/${objectName}/records/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return mockService.deleteRecord(objectName, id);
    }
  }
};
