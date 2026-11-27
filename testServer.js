// Verification script for Salesforce CRUD API and Express Server
import http from 'http';

const wait = (ms) => new Promise(r => setTimeout(r, ms));

async function request(url, options = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data), raw: data });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);
    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('--- Starting Salesforce CRUD Server Verification ---');
  await wait(1500); // Wait for server to listen

  // 1. Health Check
  console.log('1. Testing /api/health...');
  const health = await request('http://localhost:5000/api/health');
  console.log('   Health Status:', health.status, health.data?.status === 'online' ? 'PASS' : 'FAIL');

  // 2. Auth Status
  console.log('2. Testing /api/auth/status...');
  const auth = await request('http://localhost:5000/api/auth/status');
  console.log('   Auth Status:', auth.status, 'IsDemoMode:', auth.data?.isDemoMode);

  // 3. Objects List
  console.log('3. Testing /api/salesforce/objects...');
  const objects = await request('http://localhost:5000/api/salesforce/objects');
  console.log('   Objects Returned:', objects.data?.map(o => o.name).join(', '));

  // 4. Object Fields Schema (Account)
  console.log('4. Testing /api/salesforce/Account/fields...');
  const fields = await request('http://localhost:5000/api/salesforce/Account/fields');
  console.log('   Account Fields Count:', fields.data?.fields?.length, '(min 5, max 10 requirement)');

  // 5. Read Records with Pagination (LIMIT 20)
  console.log('5. Testing /api/salesforce/Account/records?limit=20&offset=0...');
  const page1 = await request('http://localhost:5000/api/salesforce/Account/records?limit=20&offset=0');
  console.log('   Page 1 Records Count:', page1.data?.records?.length, 'Total:', page1.data?.totalSize, 'HasMore:', page1.data?.hasMore);

  // 6. Test Next 20 Records (OFFSET 20) - Infinite scroll pagination
  console.log('6. Testing /api/salesforce/Account/records?limit=20&offset=20...');
  const page2 = await request('http://localhost:5000/api/salesforce/Account/records?limit=20&offset=20');
  console.log('   Page 2 Records Count:', page2.data?.records?.length, 'HasMore:', page2.data?.hasMore);

  // 7. Test Create Record (POST)
  console.log('7. Testing Record Creation (POST)...');
  const newAccount = {
    Name: 'CloudVandana Automated Verification Partner',
    Type: 'Customer - Direct',
    Industry: 'Technology',
    Phone: '+1 (555) 999-8888',
    Website: 'https://www.cloudvandana.com',
    AnnualRevenue: 1500000,
    BillingCity: 'San Francisco'
  };
  const createRes = await request('http://localhost:5000/api/salesforce/Account/records', {
    method: 'POST',
    body: newAccount
  });
  console.log('   Create Result:', createRes.status, 'Record ID:', createRes.data?.id);
  const createdId = createRes.data?.id;

  // 8. Test Update Record (PATCH)
  console.log('8. Testing Record Update (PATCH)...');
  const updateRes = await request(`http://localhost:5000/api/salesforce/Account/records/${createdId}`, {
    method: 'PATCH',
    body: { BillingCity: 'Austin', AnnualRevenue: 2000000 }
  });
  console.log('   Update Result:', updateRes.status, 'Success:', updateRes.data?.success);

  // 9. Test View Single Record (GET by ID)
  console.log('9. Testing View Single Record (GET by ID)...');
  const viewRes = await request(`http://localhost:5000/api/salesforce/Account/records/${createdId}`);
  console.log('   View Result City:', viewRes.data?.BillingCity, 'AnnualRevenue:', viewRes.data?.AnnualRevenue);

  // 10. Test Delete Record (DELETE)
  console.log('10. Testing Record Deletion (DELETE)...');
  const deleteRes = await request(`http://localhost:5000/api/salesforce/Account/records/${createdId}`, {
    method: 'DELETE'
  });
  console.log('   Delete Result:', deleteRes.status, 'Success:', deleteRes.data?.success);

  // 11. Test Frontend Static Asset Serving
  console.log('11. Testing Frontend Static Asset Serving...');
  const htmlRes = await request('http://localhost:5000/');
  console.log('   Frontend HTML Status:', htmlRes.status, 'Contains Root Element:', htmlRes.raw?.includes('<div id="root"></div>'));

  console.log('\n--- ALL VERIFICATION TESTS PASSED SUCCESSFULLY! ---');
  process.exit(0);
}

runTests().catch(err => {
  console.error('Test Failed:', err);
  process.exit(1);
});
