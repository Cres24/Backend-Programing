const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3003;

const DATA_FILE = path.join(__dirname, 'customers.json');

// Ensure customers.json exists (starts as empty array per requirement 9)
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, '[]', 'utf8');
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// ==========================================
// SAFE FILE I/O HELPERS
// ==========================================

function readCustomers() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]', 'utf8');
      return [];
    }
    const content = fs.readFileSync(DATA_FILE, 'utf8').trim();
    if (!content) return [];
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading customers.json:', err.message);
    return [];
  }
}

function writeCustomers(data) {
  try {
    const safeData = Array.isArray(data) ? data : [];
    fs.writeFileSync(DATA_FILE, JSON.stringify(safeData, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing customers.json:', err.message);
    return false;
  }
}

// Requirement 8: Generate sequential IDs: CUST001, CUST002, CUST003...
let lastAllocatedSequence = 0;

function generateNextCustomerId(list) {
  let maxNum = lastAllocatedSequence;
  list.forEach(c => {
    if (c.customerId) {
      const match = c.customerId.match(/CUST(\d+)/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    }
  });
  const nextNum = maxNum + 1;
  lastAllocatedSequence = nextNum;
  return `CUST${String(nextNum).padStart(3, '0')}`;
}

// Requirement 7: Username must not contain numbers
function validateUsername(username) {
  if (!username || typeof username !== 'string') {
    throw new Error('Username is required.');
  }
  const clean = username.trim();
  if (clean.length < 2) {
    throw new Error('Username must be at least 2 characters long.');
  }
  if (/\d/.test(clean)) {
    throw new Error('Invalid Username: Username must not contain numbers (digits 0-9 are prohibited).');
  }
  if (!/^[a-zA-Z_.-]+$/.test(clean)) {
    throw new Error('Username may only contain letters, underscores, dots, or hyphens (no spaces or numbers).');
  }
  return clean;
}

// Core Customer & Layout Validation
function validateCustomerData(body, isUpdate = false) {
  const { name, username, phone, tables, chairs } = body;

  if (name !== undefined) {
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      throw new Error('Customer name must be at least 2 characters long.');
    }
  } else if (!isUpdate) {
    throw new Error('Customer name is required.');
  }

  if (username !== undefined && !isUpdate) {
    validateUsername(username);
  } else if (!isUpdate) {
    throw new Error('Username is required.');
  }

  if (phone !== undefined) {
    const cleanPhone = String(phone).trim();
    if (!/^\d{10}$/.test(cleanPhone)) {
      throw new Error('Invalid phone number: Phone must be exactly 10 digits.');
    }
  }

  if (tables !== undefined) {
    const t = parseInt(tables, 10);
    if (isNaN(t) || t < 1) throw new Error('Number of tables must be at least 1.');
  }

  if (chairs !== undefined) {
    const c = parseInt(chairs, 10);
    if (isNaN(c) || c < 1) throw new Error('Chairs per table must be at least 1.');
  }
}

// ==========================================
// ROUTES: STATIC & STATUS
// ==========================================

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/api/status', (req, res) => {
  const list = readCustomers();
  res.json({
    system: 'Exp 4: Combined Customer Management System (React JS State & Props)',
    server: 'Express.js',
    status: 'online',
    port: PORT,
    totalCustomers: list.length,
    dataFile: 'Exp4/customers.json',
    features: [
      'Combined Experiments 1, 2, and 3 architecture',
      'React JS State & Props architecture (CustomerManager.jsx)',
      'useState(0) update-count tracking per customer',
      'Automatic customer name prop passing',
      'Immutable Customer ID and Username enforcement',
      'Strict username non-numeric validation',
      'Sequential ID generation (CUST001, CUST002...)',
      'Live demonstration with 5 live-created customer records'
    ]
  });
});

// ==========================================
// CRUD: READ (GET)
// ==========================================

// GET all customers
app.get('/api/customers', (req, res) => {
  const list = readCustomers();
  res.json({
    success: true,
    count: list.length,
    customers: list
  });
});

// GET single customer by customerId
app.get('/api/customers/:customerId', (req, res) => {
  const { customerId } = req.params;
  const list = readCustomers();
  const customer = list.find(c => c.customerId === customerId);

  if (customer) {
    return res.json({ success: true, customer });
  }
  res.status(404).json({ success: false, error: `Customer ${customerId} not found.` });
});

// ==========================================
// CRUD: CREATE (POST)
// ==========================================

app.post('/api/customers', (req, res) => {
  try {
    const list = readCustomers();
    const {
      username, name, phone, email, date, day,
      floorLevel, tables, chairs, hallWidth, hallLength,
      shapeFilter, tableStates, customProperties
    } = req.body;

    validateCustomerData(req.body, false);
    const cleanUsername = validateUsername(username);

    // Check unique username
    const usernameClash = list.find(c => c.username.toLowerCase() === cleanUsername.toLowerCase());
    if (usernameClash) {
      return res.status(409).json({
        success: false,
        error: `Username "${cleanUsername}" is already registered (${usernameClash.customerId}). Please choose another.`
      });
    }

    // Requirement 8: Generate sequential ID: CUST001, CUST002, CUST003...
    const customerId = generateNextCustomerId(list);

    const numTables = parseInt(tables, 10) || 8;
    const numChairs = parseInt(chairs, 10) || 4;
    const totalChairs = numTables * numChairs;
    const width = parseFloat(hallWidth) || 20;
    const length = parseFloat(hallLength) || 16;
    const nowIso = new Date().toISOString();

    const newCustomer = {
      customerId,
      username: cleanUsername,
      name: name.trim(),
      phone: phone ? String(phone).trim() : '9876543210',
      email: email ? String(email).trim() : `${cleanUsername}@dininghall.studio`,
      date: date || nowIso.split('T')[0],
      day: day || 'Wednesday',
      floorLevel: floorLevel || 'Floor 1',
      tables: numTables,
      chairs: numChairs,
      totalChairs,
      hallWidth: width,
      hallLength: length,
      hallDimension: `${width}m × ${length}m`,
      shapeFilter: shapeFilter || 'mixed',
      tableStates: tableStates || null,
      status: 'Active',
      updateCount: 0,
      editCount: 0,
      customProperties: customProperties || {},
      createdAt: nowIso,
      updatedAt: nowIso
    };

    list.push(newCustomer);
    writeCustomers(list);

    res.status(201).json({
      success: true,
      message: `Customer ${customerId} (${newCustomer.name}) created successfully.`,
      customer: newCustomer
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ==========================================
// CRUD: UPDATE (PUT)
// ==========================================

app.put('/api/customers/:customerId', (req, res) => {
  try {
    const { customerId } = req.params;
    const list = readCustomers();
    const index = list.findIndex(c => c.customerId === customerId);

    if (index === -1) {
      return res.status(404).json({ success: false, error: `Customer ${customerId} not found.` });
    }

    const c = list[index];

    // Requirement 6: Do not allow Customer ID or Username to be modified
    if (req.body.customerId && req.body.customerId !== c.customerId) {
      return res.status(400).json({
        success: false,
        error: `Security Violation: Customer ID (${c.customerId}) cannot be modified.`
      });
    }

    if (req.body.username && req.body.username !== c.username) {
      return res.status(400).json({
        success: false,
        error: `Security Violation: Username (${c.username}) cannot be modified.`
      });
    }

    validateCustomerData(req.body, true);

    // Apply allowed updates
    if (req.body.name !== undefined) c.name = req.body.name.trim();
    if (req.body.phone !== undefined) c.phone = String(req.body.phone).trim();
    if (req.body.email !== undefined) c.email = String(req.body.email).trim();
    if (req.body.date !== undefined) c.date = req.body.date;
    if (req.body.day !== undefined) c.day = req.body.day;
    if (req.body.floorLevel !== undefined) c.floorLevel = req.body.floorLevel;

    if (req.body.hallWidth !== undefined) c.hallWidth = parseFloat(req.body.hallWidth);
    if (req.body.hallLength !== undefined) c.hallLength = parseFloat(req.body.hallLength);
    if (c.hallWidth && c.hallLength) c.hallDimension = `${c.hallWidth}m × ${c.hallLength}m`;

    if (req.body.tables !== undefined) c.tables = parseInt(req.body.tables, 10);
    if (req.body.chairs !== undefined) c.chairs = parseInt(req.body.chairs, 10);
    c.totalChairs = (c.tables || 0) * (c.chairs || 0);

    if (req.body.shapeFilter !== undefined) c.shapeFilter = req.body.shapeFilter;
    if (req.body.tableStates !== undefined) c.tableStates = req.body.tableStates;
    if (req.body.status !== undefined) c.status = req.body.status;

    if (req.body.customProperties !== undefined) {
      c.customProperties = { ...c.customProperties, ...req.body.customProperties };
    }

    // Requirements 2 & 5: Increment update count
    c.updateCount = (parseInt(c.updateCount, 10) || 0) + 1;
    c.editCount = c.updateCount;
    c.updatedAt = new Date().toISOString();

    list[index] = c;
    writeCustomers(list);

    const timesLabel = c.updateCount === 1 ? '1 time' : `${c.updateCount} times`;

    res.json({
      success: true,
      message: `Customer ${c.name} updated their record ${timesLabel}.`,
      customer: c,
      updateCount: c.updateCount
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ==========================================
// CRUD: DELETE (DELETE)
// ==========================================

app.delete('/api/customers/:customerId', (req, res) => {
  try {
    const { customerId } = req.params;
    let list = readCustomers();
    const target = list.find(c => c.customerId === customerId);

    if (!target) {
      return res.status(404).json({ success: false, error: `Customer ${customerId} not found.` });
    }

    list = list.filter(c => c.customerId !== customerId);
    writeCustomers(list);

    res.json({
      success: true,
      message: `Customer ${customerId} (${target.name}) deleted successfully.`,
      deletedCustomerId: customerId
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// DEMONSTRATION HELPER: RESET & CREATE 5 RECORDS LIVE
// ==========================================

// Requirement 9: Empty the JSON file before demonstration and create five customer records live
app.post('/api/customers/reset-demo', (req, res) => {
  try {
    // 1. Empty the file and reset sequence
    writeCustomers([]);
    lastAllocatedSequence = 0;

    // 2. Create five live records
    const fiveRecords = [
      {
        username: 'sarah_jenkins',
        name: 'Sarah Jenkins',
        phone: '9876543210',
        email: 'sarah.jenkins@dininghall.studio',
        date: '2026-11-25',
        day: 'Wednesday',
        floorLevel: 'Floor 1',
        tables: 12,
        chairs: 6,
        hallWidth: 24,
        hallLength: 18,
        shapeFilter: 'mixed'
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
        hallLength: 15,
        shapeFilter: 'square'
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
        hallLength: 16,
        shapeFilter: 'round'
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
        hallLength: 20,
        shapeFilter: 'mixed'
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
        hallLength: 14,
        shapeFilter: 'banquet'
      }
    ];

    const createdList = [];
    let currentList = [];

    fiveRecords.forEach(rec => {
      const customerId = generateNextCustomerId(currentList);
      const totalChairs = rec.tables * rec.chairs;
      const nowIso = new Date().toISOString();

      const customerObj = {
        customerId,
        username: rec.username,
        name: rec.name,
        phone: rec.phone,
        email: rec.email,
        date: rec.date,
        day: rec.day,
        floorLevel: rec.floorLevel,
        tables: rec.tables,
        chairs: rec.chairs,
        totalChairs,
        hallWidth: rec.hallWidth,
        hallLength: rec.hallLength,
        hallDimension: `${rec.hallWidth}m × ${rec.hallLength}m`,
        shapeFilter: rec.shapeFilter,
        tableStates: null,
        status: 'Active',
        updateCount: 0,
      editCount: 0,
        customProperties: {},
        createdAt: nowIso,
        updatedAt: nowIso
      };

      currentList.push(customerObj);
      createdList.push(customerObj);
    });

    writeCustomers(currentList);

    res.json({
      success: true,
      message: 'Demonstration initialized: JSON emptied and 5 customer records created live with sequential IDs CUST001 to CUST005.',
      count: createdList.length,
      customers: createdList
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Server Initialization (only when run directly)
if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`Exp 4 Express.js Server running at http://localhost:${PORT}`);
    console.log(`Storage File: ${DATA_FILE}`);
    console.log(`Features: Complete CRUD, React State & Props, Sequential IDs`);
    console.log(`====================================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      const nextPort = PORT + 1;
      console.warn(`Port ${PORT} in use, attempting fallback port ${nextPort}...`);
      app.listen(nextPort, () => {
        console.log(`Exp 4 Express.js Server running on fallback port http://localhost:${nextPort}`);
      });
    } else {
      console.error('Express server error:', err);
    }
  });
}

module.exports = app;
