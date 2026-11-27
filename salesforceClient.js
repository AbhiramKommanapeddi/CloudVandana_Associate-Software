import axios from 'axios';
import { config } from './config.js';
import { OBJECT_CONFIGS } from './mockData.js';

export class SalesforceClient {
  constructor(authData) {
    this.accessToken = authData?.accessToken;
    this.refreshToken = authData?.refreshToken;
    this.instanceUrl = authData?.instanceUrl;
    this.userId = authData?.userId;
    this.orgId = authData?.orgId;
    this.username = authData?.username;
  }

  // Generate Salesforce OAuth 2.0 Authorization URL
  static getAuthorizationUrl(state = '') {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: config.salesforce.clientId,
      redirect_uri: config.salesforce.callbackUrl,
      scope: 'api refresh_token id web',
      prompt: 'consent',
      state: state
    });

    return `${config.salesforce.loginUrl}/services/oauth2/authorize?${params.toString()}`;
  }

  // Exchange authorization code for OAuth 2.0 tokens
  static async exchangeCodeForToken(code) {
    const tokenUrl = `${config.salesforce.loginUrl}/services/oauth2/token`;
    const params = new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      client_id: config.salesforce.clientId,
      client_secret: config.salesforce.clientSecret,
      redirect_uri: config.salesforce.callbackUrl
    });

    try {
      const response = await axios.post(tokenUrl, params.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      const data = response.data;

      // Extract user info from identity URL
      let userInfo = {};
      if (data.id) {
        try {
          const userRes = await axios.get(data.id, {
            headers: { Authorization: `Bearer ${data.access_token}` }
          });
          userInfo = userRes.data;
        } catch (err) {
          console.warn('Could not fetch user details from identity URL:', err.message);
        }
      }

      return {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        instanceUrl: data.instance_url,
        idUrl: data.id,
        issuedAt: data.issued_at,
        signature: data.signature,
        username: userInfo.username || 'Salesforce User',
        displayName: userInfo.display_name || userInfo.username || 'Salesforce User',
        email: userInfo.email || '',
        orgId: userInfo.organization_id || '',
        userId: userInfo.user_id || ''
      };
    } catch (error) {
      const errorMsg = error.response?.data?.error_description || error.response?.data?.error || error.message;
      throw new Error(`Failed to exchange authorization code: ${errorMsg}`);
    }
  }

  // Refresh access token using refresh_token
  async refreshAccessToken() {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    const tokenUrl = `${config.salesforce.loginUrl}/services/oauth2/token`;
    const params = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: this.refreshToken,
      client_id: config.salesforce.clientId,
      client_secret: config.salesforce.clientSecret
    });

    const response = await axios.post(tokenUrl, params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    this.accessToken = response.data.access_token;
    if (response.data.instance_url) {
      this.instanceUrl = response.data.instance_url;
    }
    return this.accessToken;
  }

  // Internal helper to perform authenticated request with auto-token-refresh
  async request(method, path, data = null, params = null) {
    if (!this.accessToken || !this.instanceUrl) {
      throw new Error('Salesforce client not authenticated');
    }

    const url = `${this.instanceUrl}${path}`;
    const makeCall = (token) => axios({
      method,
      url,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      data,
      params
    });

    try {
      const response = await makeCall(this.accessToken);
      return response.data;
    } catch (error) {
      // If token expired (401), try refreshing once
      if (error.response?.status === 401 && this.refreshToken) {
        try {
          const newToken = await this.refreshAccessToken();
          const retryResponse = await makeCall(newToken);
          return retryResponse.data;
        } catch (refreshErr) {
          throw new Error(`Session expired and refresh failed: ${refreshErr.message}`);
        }
      }

      // Format Salesforce API error message nicely
      const sfErrors = error.response?.data;
      let detailedMsg = error.message;
      if (Array.isArray(sfErrors) && sfErrors.length > 0) {
        detailedMsg = sfErrors.map(e => e.message).join('; ');
      } else if (sfErrors?.message) {
        detailedMsg = sfErrors.message;
      }
      throw new Error(detailedMsg);
    }
  }

  // Query records using SOQL with limit and offset pagination
  async queryRecords(objectName, limit = 20, offset = 0) {
    const objConfig = OBJECT_CONFIGS[objectName];
    if (!objConfig) {
      throw new Error(`Unsupported Salesforce object: ${objectName}`);
    }

    // Select Id and defined fields (minimum 5, maximum 10 fields)
    const fieldNames = ['Id', ...objConfig.fields.map(f => f.name)];
    // Ensure unique field names
    const uniqueFields = [...new Set(fieldNames)];

    // Build SOQL Query
    const soql = `SELECT ${uniqueFields.join(', ')} FROM ${objectName} ORDER BY CreatedDate DESC LIMIT ${limit} OFFSET ${offset}`;
    
    const apiPath = `/services/data/${config.salesforce.apiVersion}/query/`;
    const result = await this.request('GET', apiPath, null, { q: soql });

    return {
      totalSize: result.totalSize,
      done: result.done,
      records: result.records || [],
      limit: Number(limit),
      offset: Number(offset),
      hasMore: (offset + (result.records?.length || 0)) < result.totalSize
    };
  }

  // Get a single record by Id
  async getRecord(objectName, recordId) {
    const apiPath = `/services/data/${config.salesforce.apiVersion}/sobjects/${objectName}/${recordId}`;
    return await this.request('GET', apiPath);
  }

  // Create a record
  async createRecord(objectName, recordData) {
    const apiPath = `/services/data/${config.salesforce.apiVersion}/sobjects/${objectName}/`;
    // Clean read-only or system fields before sending
    const payload = { ...recordData };
    delete payload.Id;
    delete payload.CreatedDate;
    delete payload.CaseNumber; // Auto-number in Salesforce

    return await this.request('POST', apiPath, payload);
  }

  // Update a record
  async updateRecord(objectName, recordId, recordData) {
    const apiPath = `/services/data/${config.salesforce.apiVersion}/sobjects/${objectName}/${recordId}`;
    const payload = { ...recordData };
    delete payload.Id;
    delete payload.CreatedDate;
    delete payload.CaseNumber;

    await this.request('PATCH', apiPath, payload);
    return { success: true, id: recordId };
  }

  // Delete a record
  async deleteRecord(objectName, recordId) {
    const apiPath = `/services/data/${config.salesforce.apiVersion}/sobjects/${objectName}/${recordId}`;
    await this.request('DELETE', apiPath);
    return { success: true, id: recordId };
  }

  // Describe object to retrieve metadata and dynamic schema
  async describeObject(objectName) {
    const apiPath = `/services/data/${config.salesforce.apiVersion}/sobjects/${objectName}/describe`;
    return await this.request('GET', apiPath);
  }
}
