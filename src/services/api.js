const API_BASE = '/api';

export const api = {
  // Auth endpoints
  async getAuthStatus() {
    const res = await fetch(`${API_BASE}/auth/status`, { credentials: 'include' });
    if (!res.ok) throw new Error('Failed to fetch auth status');
    return res.json();
  },

  async setMode(demoMode) {
    const res = await fetch(`${API_BASE}/auth/mode`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ demoMode })
    });
    return res.json();
  },

  async logout() {
    const res = await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      credentials: 'include'
    });
    return res.json();
  },

  // Salesforce Objects & Records endpoints
  async getObjects() {
    const res = await fetch(`${API_BASE}/salesforce/objects`, { credentials: 'include' });
    if (!res.ok) throw new Error('Failed to fetch objects');
    return res.json();
  },

  async getObjectFields(objectName) {
    const res = await fetch(`${API_BASE}/salesforce/${objectName}/fields`, { credentials: 'include' });
    if (!res.ok) throw new Error(`Failed to fetch schema for ${objectName}`);
    return res.json();
  },

  async getRecords(objectName, limit = 20, offset = 0, search = '') {
    const params = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
      search: search
    });

    const res = await fetch(`${API_BASE}/salesforce/${objectName}/records?${params.toString()}`, {
      credentials: 'include'
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to fetch records' }));
      throw new Error(err.error || 'Failed to fetch records');
    }
    return res.json();
  },

  async getRecord(objectName, id) {
    const res = await fetch(`${API_BASE}/salesforce/${objectName}/records/${id}`, {
      credentials: 'include'
    });
    if (!res.ok) throw new Error('Failed to fetch record');
    return res.json();
  },

  async createRecord(objectName, data) {
    const res = await fetch(`${API_BASE}/salesforce/${objectName}/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to create record' }));
      throw new Error(err.error || 'Failed to create record');
    }
    return res.json();
  },

  async updateRecord(objectName, id, data) {
    const res = await fetch(`${API_BASE}/salesforce/${objectName}/records/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to update record' }));
      throw new Error(err.error || 'Failed to update record');
    }
    return res.json();
  },

  async deleteRecord(objectName, id) {
    const res = await fetch(`${API_BASE}/salesforce/${objectName}/records/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to delete record' }));
      throw new Error(err.error || 'Failed to delete record');
    }
    return res.json();
  }
};
