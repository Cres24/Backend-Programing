/**
 * Experiment 4: Automated Demonstration Script
 * Demonstrates:
 * 1. Emptying JSON file before demonstration.
 * 2. Creating five customer records live (CUST001 to CUST005).
 * 3. Reading all records and single record.
 * 4. Updating a customer and verifying increasing update-count messages (1 time, 2 times, 3 times...).
 * 5. Verifying Customer ID and Username immutability.
 * 6. Verifying Username non-numeric validation.
 * 7. Deleting a customer record.
 */

const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

const app = require('./server.js');
const DATA_FILE = path.join(__dirname, 'customers.json');

// In-memory HTTP dispatcher for Express app
function testRequest(method, url, body = null) {
  return new Promise((resolve) => {
    const data = body ? JSON.stringify(body) : null;
    const req = new Readable({
      read() {
        if (data) this.push(Buffer.from(data));
        this.push(null);
      }
    });

    req.method = method;
    req.url = url;
    req.headers = {
      'content-type': 'application/json',
      ...(data ? { 'content-length': String(Buffer.byteLength(data)) } : {})
    };

    let resBody = '';
    const res = {
      statusCode: 200,
      headers: {},
      setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
      getHeader(k) { return this.headers[k.toLowerCase()]; },
      writeHead(status, headers = {}) {
        this.statusCode = status;
        Object.assign(this.headers, headers);
      },
      status(status) {
        this.statusCode = status;
        return this;
      },
      json(dataObj) {
        this.body = dataObj;
        resolve({ status: this.statusCode, body: dataObj });
      },
      send(dataStr) {
        resBody += dataStr;
        try { this.body = JSON.parse(resBody); } catch (e) { this.body = resBody; }
        resolve({ status: this.statusCode, body: this.body });
      },
      end(chunk) {
        if (chunk) resBody += chunk;
        try { this.body = JSON.parse(resBody); } catch (e) { this.body = resBody; }
        resolve({ status: this.statusCode, body: this.body });
      }
    };

    app(req, res);
  });
}

async function runDemonstration() {
  console.log('================================================================');
  console.log('LAB 4: COMBINED CUSTOMER MANAGEMENT SYSTEM DEMONSTRATION');
  console.log('================================================================\n');

  const report = [];
  function logStep(stepNum, description, passed, detail = '') {
    const status = passed ? '[PASS]' : '[FAIL]';
    console.log(`${status} Step ${stepNum}: ${description}`);
    if (detail) console.log(`       -> ${detail}`);
    report.push({ stepNum, description, passed, detail });
  }

  // ---------------------------------------------------------------
  // Requirement 9: Empty JSON file before demonstration
  // ---------------------------------------------------------------
  fs.writeFileSync(DATA_FILE, '[]', 'utf8');
  const emptyCheck = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  logStep(1, 'Empty JSON file before demonstration (Requirement 9)', emptyCheck.length === 0, 'customers.json reset to []');

  // ---------------------------------------------------------------
  // Requirement 9: Create five customer records live
  // Requirement 8: Sequential IDs CUST001, CUST002, CUST003...
  // ---------------------------------------------------------------
  const liveCustomers = [
    {
      username: 'ishan_timalsina',
      name: 'Ishan Timalsina',
      phone: '9876543210',
      email: 'ishan.timalsina@dininghall.studio',
      date: '2026-11-25',
      day: 'Wednesday',
      floorLevel: 'Floor 1',
      tables: 12,
      chairs: 6,
      hallWidth: 24,
      hallLength: 18
    },
    {
      username: 'david_miller',
      name: 'David Miller',
      phone: '9812345678',
      email: 'david.miller@dininghall.studio',
      date: '2026-11-26',
      day: 'Thursday',
      floorLevel: 'Floor 2',
      tables: 8,
      chairs: 4,
      hallWidth: 20,
      hallLength: 15
    },
    {
      username: 'elena_rostova',
      name: 'Elena Rostova',
      phone: '9823456789',
      email: 'elena.rostova@dininghall.studio',
      date: '2026-11-27',
      day: 'Friday',
      floorLevel: 'Floor 1',
      tables: 10,
      chairs: 6,
      hallWidth: 22,
      hallLength: 16
    },
    {
      username: 'marcus_vance',
      name: 'Marcus Vance',
      phone: '9834567890',
      email: 'marcus.vance@dininghall.studio',
      date: '2026-11-28',
      day: 'Saturday',
      floorLevel: 'Floor 2',
      tables: 14,
      chairs: 8,
      hallWidth: 28,
      hallLength: 20
    },
    {
      username: 'priya_patel',
      name: 'Priya Patel',
      phone: '9845678901',
      email: 'priya.patel@dininghall.studio',
      date: '2026-11-29',
      day: 'Sunday',
      floorLevel: 'Floor 1',
      tables: 6,
      chairs: 4,
      hallWidth: 18,
      hallLength: 14
    }
  ];

  const createdIds = [];
  for (let i = 0; i < liveCustomers.length; i++) {
    const res = await testRequest('POST', '/api/customers', liveCustomers[i]);
    const cust = res.body.customer;
    createdIds.push(cust?.customerId);
  }

  const expectedIds = ['CUST001', 'CUST002', 'CUST003', 'CUST004', 'CUST005'];
  const sequentialMatch = expectedIds.every((id, idx) => createdIds[idx] === id);
  logStep(2, 'Create five customer records live with sequential IDs', sequentialMatch, `Generated: ${createdIds.join(', ')}`);

  // ---------------------------------------------------------------
  // Requirement 10: Demonstrate READ
  // ---------------------------------------------------------------
  const readAll = await testRequest('GET', '/api/customers');
  const readAllOk = (readAll.status === 200 && readAll.body.count === 5);
  logStep(3, 'Read all customer records (GET /api/customers)', readAllOk, `Retrieved ${readAll.body.count} records`);

  const readOne = await testRequest('GET', '/api/customers/CUST001');
  const readOneOk = (readOne.status === 200 && readOne.body.customer?.name === 'Ishan Timalsina');
  logStep(4, 'Read single customer record by ID (CUST001)', readOneOk, `Name: ${readOne.body.customer?.name}, Username: @${readOne.body.customer?.username}`);

  // ---------------------------------------------------------------
  // Requirement 7: Username must not contain numbers
  // ---------------------------------------------------------------
  const badUsernameRes = await testRequest('POST', '/api/customers', {
    username: 'user123',
    name: 'Invalid User',
    phone: '9876543210'
  });
  const rejectedNumber = (badUsernameRes.status === 400 && badUsernameRes.body.error.includes('Username must not contain numbers'));
  logStep(5, 'Reject username containing numbers (Requirement 7)', rejectedNumber, `Attempted "user123" -> Rejected with: "${badUsernameRes.body.error}"`);

  // ---------------------------------------------------------------
  // Requirement 6: Do not allow Customer ID or Username to be modified
  // ---------------------------------------------------------------
  const tamperIdRes = await testRequest('PUT', '/api/customers/CUST001', {
    customerId: 'CUST999',
    name: 'Sarah Modified'
  });
  const blockedIdTamper = (tamperIdRes.status === 400 && tamperIdRes.body.error.includes('Customer ID'));
  logStep(6, 'Prevent Customer ID modification during Update (Requirement 6)', blockedIdTamper, `Blocked: "${tamperIdRes.body.error}"`);

  const tamperUserRes = await testRequest('PUT', '/api/customers/CUST001', {
    username: 'new_ishan',
    name: 'Sarah Modified'
  });
  const blockedUserTamper = (tamperUserRes.status === 400 && tamperUserRes.body.error.includes('Username'));
  logStep(7, 'Prevent Username modification during Update (Requirement 6)', blockedUserTamper, `Blocked: "${tamperUserRes.body.error}"`);

  // ---------------------------------------------------------------
  // Requirement 2, 4, 5: Update Customer & Verify Increasing Update Count Messages
  // (1 time, 2 times, 3 times...)
  // ---------------------------------------------------------------
  // 1st Update
  const update1 = await testRequest('PUT', '/api/customers/CUST001', {
    tables: 14,
    chairs: 6
  });
  const u1Ok = (update1.status === 200 && update1.body.updateCount === 1 && update1.body.message === 'Customer Ishan Timalsina updated their record 1 time.');
  logStep(8, 'First Update on CUST001 (Requirement 2 & 5)', u1Ok, `Count: ${update1.body.updateCount} -> "${update1.body.message}"`);

  // 2nd Update
  const update2 = await testRequest('PUT', '/api/customers/CUST001', {
    hallLength: 22
  });
  const u2Ok = (update2.status === 200 && update2.body.updateCount === 2 && update2.body.message === 'Customer Ishan Timalsina updated their record 2 times.');
  logStep(9, 'Second Update on CUST001 (Requirement 2 & 5)', u2Ok, `Count: ${update2.body.updateCount} -> "${update2.body.message}"`);

  // 3rd Update
  const update3 = await testRequest('PUT', '/api/customers/CUST001', {
    day: 'Friday',
    date: '2026-11-27'
  });
  const u3Ok = (update3.status === 200 && update3.body.updateCount === 3 && update3.body.message === 'Customer Ishan Timalsina updated their record 3 times.');
  logStep(10, 'Third Update on CUST001 (Requirement 2 & 5)', u3Ok, `Count: ${update3.body.updateCount} -> "${update3.body.message}"`);

  // ---------------------------------------------------------------
  // Requirement 10: Demonstrate DELETE
  // ---------------------------------------------------------------
  const delRes = await testRequest('DELETE', '/api/customers/CUST005');
  const delOk = (delRes.status === 200 && delRes.body.success && delRes.body.deletedCustomerId === 'CUST005');
  logStep(11, 'Delete customer record (CUST005)', delOk, `Message: "${delRes.body.message}"`);

  const verifyDel = await testRequest('GET', '/api/customers/CUST005');
  const verifyDelOk = (verifyDel.status === 404);
  logStep(12, 'Verify deleted customer is no longer retrievable (404)', verifyDelOk, 'CUST005 confirmed removed from customers.json');

  const afterDelList = await testRequest('GET', '/api/customers');
  const listCountOk = (afterDelList.body.count === 4);
  logStep(13, 'Verify remaining active customer count', listCountOk, `Remaining: ${afterDelList.body.count} active records`);

  // ---------------------------------------------------------------
  // Verify Sequential ID Continues Correctly
  // ---------------------------------------------------------------
  const newCustRes = await testRequest('POST', '/api/customers', {
    username: 'zack_taylor',
    name: 'Zack Taylor',
    phone: '9867543210',
    tables: 8,
    chairs: 4
  });
  const seqOk = (newCustRes.status === 201 && newCustRes.body.customer?.customerId === 'CUST006');
  logStep(14, 'Sequential ID generation increments correctly to CUST006', seqOk, `New ID: ${newCustRes.body.customer?.customerId}`);

  console.log('\n================================================================');
  const allPassed = report.every(r => r.passed);
  console.log(`DEMONSTRATION SUMMARY: ${report.filter(r => r.passed).length} / ${report.length} STEPS PASSED`);
  console.log(`FINAL DEMO RESULT: ${allPassed ? '100% SUCCESS' : 'FAILURE'}`);
  console.log('================================================================');

  process.exit(allPassed ? 0 : 1);
}

runDemonstration();
