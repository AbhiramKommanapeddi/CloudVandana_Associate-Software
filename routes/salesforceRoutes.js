import express from 'express';
import { OBJECT_CONFIGS, mockStore } from '../mockData.js';
import { SalesforceClient } from '../salesforceClient.js';

const router = express.Router();

// Helper to check if using demo/mock mode
const isDemo = (req) => {
  if (req.session?.isDemoMode === true) return true;
  if (!req.session?.salesforceAuth) return true; // Default fallback to demo if unauthenticated
  return false;
};

// Helper to get Salesforce client from session
const getClient = (req) => {
  const auth = req.session?.salesforceAuth;
  if (!auth) return null;
  return new SalesforceClient(auth);
};

// GET /api/salesforce/objects - Get list of standard objects with metadata
router.get('/objects', (req, res) => {
  const objects = Object.values(OBJECT_CONFIGS).map(obj => ({
    name: obj.name,
    label: obj.label,
    singular: obj.singular,
    description: obj.description,
    icon: obj.icon,
    color: obj.color,
    fieldsCount: obj.fields.length
  }));
  res.json(objects);
});

// GET /api/salesforce/:object/fields - Get field schema for an object
router.get('/:object/fields', (req, res) => {
  const { object } = req.params;
  const objConfig = OBJECT_CONFIGS[object];
  if (!objConfig) {
    return res.status(404).json({ error: `Object '${object}' is not supported` });
  }
  res.json(objConfig);
});

// GET /api/salesforce/:object/records - Get paginated records (default 20 records)
router.get('/:object/records', async (req, res) => {
  const { object } = req.params;
  const limit = parseInt(req.query.limit, 10) || 20;
  const offset = parseInt(req.query.offset, 10) || 0;
  const search = (req.query.search || '').trim().toLowerCase();

  const objConfig = OBJECT_CONFIGS[object];
  if (!objConfig) {
    return res.status(404).json({ error: `Object '${object}' is not supported` });
  }

  // Handle Demo / Mock Mode
  if (isDemo(req)) {
    let list = mockStore[object] || [];

    // Optional search filter
    if (search) {
      list = list.filter(item => {
        return Object.values(item).some(val => 
          val && String(val).toLowerCase().includes(search)
        );
      });
    }

    const totalSize = list.length;
    const records = list.slice(offset, offset + limit);
    const hasMore = (offset + records.length) < totalSize;

    return res.json({
      totalSize,
      records,
      limit,
      offset,
      hasMore,
      isDemo: true
    });
  }

  // Handle Live Salesforce REST API
  try {
    const client = getClient(req);
    if (!client) {
      return res.status(401).json({ error: 'Not authenticated with Salesforce' });
    }

    const result = await client.queryRecords(object, limit, offset);
    res.json({
      ...result,
      isDemo: false
    });
  } catch (err) {
    console.error(`Salesforce query error for ${object}:`, err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/salesforce/:object/records/:id - Get single record
router.get('/:object/records/:id', async (req, res) => {
  const { object, id } = req.params;
  const objConfig = OBJECT_CONFIGS[object];
  if (!objConfig) {
    return res.status(404).json({ error: `Object '${object}' is not supported` });
  }

  if (isDemo(req)) {
    const list = mockStore[object] || [];
    const record = list.find(r => r.Id === id);
    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }
    return res.json(record);
  }

  try {
    const client = getClient(req);
    const record = await client.getRecord(object, id);
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/salesforce/:object/records - Create a new record
router.post('/:object/records', async (req, res) => {
  const { object } = req.params;
  const recordData = req.body;
  const objConfig = OBJECT_CONFIGS[object];

  if (!objConfig) {
    return res.status(404).json({ error: `Object '${object}' is not supported` });
  }

  // Validate required fields
  for (const field of objConfig.fields) {
    if (field.required && !recordData[field.name]) {
      return res.status(400).json({ error: `Field '${field.label}' (${field.name}) is required` });
    }
  }

  if (isDemo(req)) {
    const list = mockStore[object] || [];
    const newId = `DEMO${Date.now()}`;
    const newRecord = {
      Id: newId,
      ...recordData,
      CreatedDate: new Date().toISOString()
    };

    if (object === 'Case') {
      newRecord.CaseNumber = `000${1040 + list.length + 1}`;
    }

    // Insert at beginning of list
    list.unshift(newRecord);
    return res.status(201).json({ id: newId, success: true, record: newRecord });
  }

  try {
    const client = getClient(req);
    const result = await client.createRecord(object, recordData);
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/salesforce/:object/records/:id - Update an existing record
router.patch('/:object/records/:id', async (req, res) => {
  const { object, id } = req.params;
  const updateData = req.body;
  const objConfig = OBJECT_CONFIGS[object];

  if (!objConfig) {
    return res.status(404).json({ error: `Object '${object}' is not supported` });
  }

  if (isDemo(req)) {
    const list = mockStore[object] || [];
    const index = list.findIndex(r => r.Id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Record not found' });
    }

    list[index] = {
      ...list[index],
      ...updateData
    };

    return res.json({ success: true, id, record: list[index] });
  }

  try {
    const client = getClient(req);
    const result = await client.updateRecord(object, id, updateData);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/salesforce/:object/records/:id - Delete a record
router.delete('/:object/records/:id', async (req, res) => {
  const { object, id } = req.params;
  const objConfig = OBJECT_CONFIGS[object];

  if (!objConfig) {
    return res.status(404).json({ error: `Object '${object}' is not supported` });
  }

  if (isDemo(req)) {
    const list = mockStore[object] || [];
    const index = list.findIndex(r => r.Id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Record not found' });
    }

    mockStore[object].splice(index, 1);
    return res.json({ success: true, id });
  }

  try {
    const client = getClient(req);
    const result = await client.deleteRecord(object, id);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
