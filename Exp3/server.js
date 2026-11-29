const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Path to Exp 2 bookings.json (Read-Only Baseline Source - NEVER MODIFIED BY EXP 3)
const EXP2_FILE = path.resolve(__dirname, '../Exp2/bookings.json');
// Path to Exp 3 bookings.json (Where all Exp3-created and altered records are stored)
const EXP3_FILE = path.join(__dirname, 'bookings.json');
// Path to Exp 3 altered_bookings.json (Where dynamic properties & custom fields are stored)
const ALTERED_FILE = path.join(__dirname, 'altered_bookings.json');

// Ensure JSON files exist
if (!fs.existsSync(EXP3_FILE)) {
  fs.writeFileSync(EXP3_FILE, '[]', 'utf8');
}
if (!fs.existsSync(ALTERED_FILE)) {
  fs.writeFileSync(ALTERED_FILE, '[]', 'utf8');
}

// Protected Core Fields (Cannot be deleted or overwritten by custom schema alteration)
const CORE_FIELDS = [
  'reqId', 'id', 'name', 'phone', 'date', 'day',
  'hallWidth', 'hallLength', 'hallDimension',
  'tables', 'chairs', 'totalChairs',
  'tableType', 'shapeFilter', 'layoutStyle',
  'floorLevel', 'tableStates', 'status',
  'createdAt', 'updatedAt', 'alterationLog',
  'isAltered', 'isExp3Created', 'customProperties',
  'source', 'lastAlteredAt'
];

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// ==========================================
// SAFE FILE I/O HELPERS
// ==========================================

// Read baseline JSON from Exp 2 file (READ-ONLY BASELINE)
function readExp2Bookings() {
  try {
    if (!fs.existsSync(EXP2_FILE)) return [];
    const content = fs.readFileSync(EXP2_FILE, 'utf8').trim();
    if (!content) return [];
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading Exp 2 bookings.json:', err.message);
    return [];
  }
}

// Read Exp 3 bookings.json (New Exp3 records + altered Exp2 records)
function readExp3Bookings() {
  try {
    if (!fs.existsSync(EXP3_FILE)) {
      fs.writeFileSync(EXP3_FILE, '[]', 'utf8');
      return [];
    }
    const content = fs.readFileSync(EXP3_FILE, 'utf8').trim();
    if (!content) return [];
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading Exp 3 bookings.json:', err.message);
    return [];
  }
}

// Write to Exp 3 bookings.json (EXP 2 IS NEVER TOUCHED)
function writeExp3Bookings(data) {
  try {
    const safeData = Array.isArray(data) ? data : [];
    fs.writeFileSync(EXP3_FILE, JSON.stringify(safeData, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing to Exp 3 bookings.json:', err.message);
    return false;
  }
}

// Read Exp 3 altered_bookings.json (Dynamic Custom Properties)
function readAlteredProps() {
  try {
    if (!fs.existsSync(ALTERED_FILE)) {
      fs.writeFileSync(ALTERED_FILE, '[]', 'utf8');
      return [];
    }
    const content = fs.readFileSync(ALTERED_FILE, 'utf8').trim();
    if (!content) return [];
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading altered_bookings.json:', err.message);
    return [];
  }
}

// Write to Exp 3 altered_bookings.json
function writeAlteredProps(data) {
  try {
    const safeData = Array.isArray(data) ? data : [];
    fs.writeFileSync(ALTERED_FILE, JSON.stringify(safeData, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing to altered_bookings.json:', err.message);
    return false;
  }
}

// Get custom properties for a given reqId
function getCustomProps(reqId) {
  const list = readAlteredProps();
  const entry = list.find(item => item.reqId === reqId);
  return entry && entry.customProperties ? { ...entry.customProperties } : {};
}

// Set custom properties for a given reqId
function setCustomProps(reqId, newProps, merge = true) {
  const list = readAlteredProps();
  let entry = list.find(item => item.reqId === reqId);
  if (!entry) {
    entry = { reqId, customProperties: {} };
    list.push(entry);
  }
  if (!entry.customProperties) entry.customProperties = {};

  if (merge) {
    entry.customProperties = { ...entry.customProperties, ...newProps };
  } else {
    entry.customProperties = { ...newProps };
  }
  writeAlteredProps(list);
  return entry.customProperties;
}

// Remove custom properties for a given reqId (prevent orphaned records)
function removeCustomProps(reqId) {
  let list = readAlteredProps();
  list = list.filter(item => item.reqId !== reqId);
  writeAlteredProps(list);
}

// Generate unique reqId (e.g. REQ-1001, REQ-1002, ...)
function generateNextReqId() {
  const exp2 = readExp2Bookings();
  const exp3 = readExp3Bookings();
  const allReqIds = [...exp2.map(b => b.reqId), ...exp3.map(b => b.reqId)].filter(Boolean);

  let maxNum = 1000;
  allReqIds.forEach(id => {
    const match = id.match(/REQ-(\d+)/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxNum) maxNum = num;
    }
  });
  return `REQ-${maxNum + 1}`;
}

// Merge Exp2 baseline, Exp3 altered/created, and dynamic properties
function getAllMergedBookings() {
  const exp2List = readExp2Bookings();
  const exp3List = readExp3Bookings();
  const alteredPropsList = readAlteredProps();

  // Create lookup for altered properties
  const propsMap = new Map();
  alteredPropsList.forEach(item => {
    if (item && item.reqId) {
      propsMap.set(item.reqId, item.customProperties || {});
    }
  });

  const mergedMap = new Map();

  // 1. Process Exp 2 baseline records
  exp2List.forEach(b => {
    const altered = exp3List.find(a => a.reqId === b.reqId);
    if (altered) {
      // Prioritize Exp 3 altered copy
      const copy = JSON.parse(JSON.stringify(altered));
      copy.isAltered = true;
      copy.isExp3Created = false;
      copy.source = 'Exp3/bookings.json (Altered)';
      mergedMap.set(b.reqId, copy);
    } else {
      // Use Exp 2 original
      const copy = JSON.parse(JSON.stringify(b));
      copy.isAltered = false;
      copy.isExp3Created = false;
      copy.source = 'Exp2/bookings.json (Baseline)';
      mergedMap.set(b.reqId, copy);
    }
  });

  // 2. Add Exp 3-created records that are not in Exp 2
  exp3List.forEach(b => {
    if (!mergedMap.has(b.reqId)) {
      const copy = JSON.parse(JSON.stringify(b));
      copy.isExp3Created = true;
      copy.source = 'Exp3/bookings.json (Created)';
      mergedMap.set(b.reqId, copy);
    }
  });

  // 3. Attach custom dynamic properties & auto-calculate total chairs
  const results = Array.from(mergedMap.values()).map(booking => {
    const numTables = parseInt(booking.tables, 10) || 0;
    const numChairs = parseInt(booking.chairs, 10) || 0;
    booking.totalChairs = numTables * numChairs;

    const custom = propsMap.get(booking.reqId) || {};
    booking.customProperties = { ...custom };

    // Also attach dynamic properties directly to booking if not colliding with core fields
    Object.keys(custom).forEach(key => {
      if (!CORE_FIELDS.includes(key)) {
        booking[key] = custom[key];
      }
    });

    return booking;
  });

  return results;
}

// Input validation
function validateBookingData(body, isUpdate = true) {
  const { name, phone, date, day, hallWidth, hallLength, tables, chairs } = body;

  if (name !== undefined) {
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      throw new Error('Customer name must be at least 2 characters long.');
    }
  } else if (!isUpdate) {
    throw new Error('Customer name is required.');
  }

  if (phone !== undefined) {
    const cleanPhone = String(phone).trim();
    if (!/^\d{10}$/.test(cleanPhone)) {
      throw new Error('Invalid phone number: Phone must be exactly 10 digits (digits only, e.g. 9876543210).');
    }
  } else if (!isUpdate) {
    throw new Error('Phone number is required.');
  }

  if (date !== undefined) {
    if (!date) throw new Error('Event date is required.');
    const todayStr = new Date().toISOString().split('T')[0];
    if (date < todayStr) {
      throw new Error(`Registration date error: Cannot set a past date (${date}). Select today (${todayStr}) or a future date.`);
    }
  } else if (!isUpdate) {
    throw new Error('Event date is required.');
  }

  if (day !== undefined) {
    if (!day || typeof day !== 'string' || !day.trim()) {
      throw new Error('Event day is required.');
    }
  } else if (!isUpdate) {
    throw new Error('Event day is required.');
  }

  if (hallWidth !== undefined) {
    const w = parseFloat(hallWidth);
    if (isNaN(w) || w <= 0) throw new Error('Hall width must be a positive number.');
  }

  if (hallLength !== undefined) {
    const l = parseFloat(hallLength);
    if (isNaN(l) || l <= 0) throw new Error('Hall length must be a positive number.');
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

// Extract any non-core custom fields from request body
function extractCustomFieldsFromBody(body) {
  const custom = {};
  if (body.customProperties && typeof body.customProperties === 'object') {
    Object.assign(custom, body.customProperties);
  }
  Object.keys(body).forEach(key => {
    if (!CORE_FIELDS.includes(key) && key !== 'customProperties') {
      custom[key] = body[key];
    }
  });
  return custom;
}

// ==========================================
// ROUTES: STATIC & SYSTEM STATUS
// ==========================================

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/api/exp3-json', (req, res) => {
  res.sendFile(EXP3_FILE);
});

app.get('/api/altered-json', (req, res) => {
  res.sendFile(ALTERED_FILE);
});

app.get('/api/status', (req, res) => {
  const exp2List = readExp2Bookings();
  const exp3List = readExp3Bookings();
  const alteredProps = readAlteredProps();
  const allMerged = getAllMergedBookings();

  res.json({
    experiment: 'Exp 3: Dining Hall Reservation Studio (CRUD, Dynamic Properties & Schema Alteration)',
    server: 'Express.js',
    status: 'online',
    port: PORT,
    storage: {
      exp2Baseline: 'Exp2/bookings.json (Read-Only Baseline)',
      exp3Core: 'Exp3/bookings.json (Exp3 Created & Altered Records)',
      exp3AlteredProps: 'Exp3/altered_bookings.json (Dynamic Properties & Custom Fields)'
    },
    counts: {
      exp2Total: exp2List.length,
      exp3Total: exp3List.length,
      customPropsTotal: alteredProps.length,
      allMergedTotal: allMerged.length
    },
    features: [
      'Full CREATE in Exp3: Creates new reservations saved in Exp3/bookings.json',
      'Full READ: Merges Exp2 baseline with Exp3 core records and dynamic properties',
      'Full UPDATE: Updates core fields in Exp3 and custom fields in altered_bookings.json',
      'Full DELETE: Deletes Exp3 records or reverts altered Exp2 records back to baseline',
      'Dynamic Properties: Attach custom fields per reservation in altered_bookings.json',
      'Alter Schema: Add/Delete custom columns globally or per-reservation',
      'Five-Point Alterations: Full phone, name, schedule, dimensions, and seating plan alters'
    ]
  });
});

// ==========================================
// ROUTES: READ (GET)
// ==========================================

// GET all bookings (merged by default; supports ?onlyExp3=true or ?all=true)
app.get(['/bookings', '/api/bookings'], (req, res) => {
  if (req.query.onlyExp3 === 'true') {
    const exp3List = readExp3Bookings();
    const propsList = readAlteredProps();
    const propsMap = new Map(propsList.map(p => [p.reqId, p.customProperties || {}]));

    const result = exp3List.map(b => {
      const copy = { ...b };
      copy.totalChairs = (parseInt(b.tables, 10) || 0) * (parseInt(b.chairs, 10) || 0);
      copy.customProperties = propsMap.get(b.reqId) || {};
      return copy;
    });
    return res.json({ success: true, count: result.length, bookings: result });
  }

  const merged = getAllMergedBookings();
  res.json({ success: true, count: merged.length, bookings: merged });
});

// GET baseline Exp 2 bookings for the selector dropdown
app.get('/api/exp2-bookings', (req, res) => {
  const exp2List = readExp2Bookings();
  const exp3List = readExp3Bookings();

  const formatted = exp2List.map(b => {
    const altered = exp3List.find(a => a.reqId === b.reqId);
    return {
      ...b,
      totalChairs: (parseInt(b.tables, 10) || 0) * (parseInt(b.chairs, 10) || 0),
      isAltered: !!altered,
      hasExp3AlteredCopy: !!altered
    };
  });

  res.json({ success: true, count: formatted.length, bookings: formatted });
});

// GET latest booking
app.get(['/latest', '/api/latest'], (req, res) => {
  const merged = getAllMergedBookings();
  const latest = merged.length > 0 ? merged[merged.length - 1] : null;
  res.json({ success: true, booking: latest });
});

// GET single booking by reqId (retrieves merged core + dynamic properties)
app.get(['/bookings/:reqId', '/api/bookings/:reqId'], (req, res) => {
  const { reqId } = req.params;
  const merged = getAllMergedBookings();
  const found = merged.find(b => b.reqId === reqId);

  if (found) {
    return res.json({
      success: true,
      booking: found,
      source: found.source,
      isAltered: found.isAltered,
      isExp3Created: found.isExp3Created
    });
  }

  res.status(404).json({ success: false, error: `Reservation ${reqId} not found in Exp 3 or Exp 2.` });
});

// ==========================================
// ROUTES: CREATE (POST)
// ==========================================

app.post(['/book', '/api/book', '/api/bookings'], (req, res) => {
  try {
    const {
      name, phone, date, day,
      hallWidth, hallLength,
      tables, chairs,
      tableType, shapeFilter, layoutStyle, floorLevel, tableStates, status
    } = req.body;

    validateBookingData(req.body, false);

    const width = parseFloat(hallWidth);
    const length = parseFloat(hallLength);
    const numTables = parseInt(tables, 10);
    const numChairs = parseInt(chairs, 10);
    const totalChairs = numTables * numChairs;

    // Check date/floor clashes across all active reservations
    const mergedList = getAllMergedBookings();
    const floor = floorLevel || 'Floor 1';
    const clash = mergedList.find(b => b.date === date && (b.floorLevel || 'Floor 1') === floor);
    if (clash) {
      return res.status(409).json({
        success: false,
        error: `${floor} is already reserved on ${date} (${clash.reqId} - ${clash.name}).`
      });
    }

    const reqId = generateNextReqId();
    const nowIso = new Date().toISOString();

    const newBooking = {
      reqId,
      id: Date.now(),
      name: name.trim(),
      phone: String(phone).trim(),
      date,
      day: day.trim(),
      hallDimension: `${width}m × ${length}m`,
      hallWidth: width,
      hallLength: length,
      tables: numTables,
      chairs: numChairs,
      totalChairs,
      tableType: tableType || 'auto',
      shapeFilter: shapeFilter || 'mixed',
      layoutStyle: layoutStyle || 'standard',
      floorLevel: floor,
      tableStates: tableStates || null,
      status: status || 'Confirmed',
      isExp3Created: true,
      isAltered: false,
      alterationLog: [
        {
          alterationId: 1,
          timestamp: nowIso,
          changes: ['Registration created directly in Exp 3 CAD Studio']
        }
      ],
      createdAt: nowIso,
      updatedAt: nowIso
    };

    // Save core record to Exp3/bookings.json (Exp 2 is NOT touched!)
    const exp3List = readExp3Bookings();
    exp3List.push(newBooking);
    writeExp3Bookings(exp3List);

    // Save any custom dynamic properties to altered_bookings.json
    const customFields = extractCustomFieldsFromBody(req.body);
    if (Object.keys(customFields).length > 0) {
      setCustomProps(reqId, customFields, false);
      newBooking.customProperties = customFields;
      Object.assign(newBooking, customFields);
    } else {
      newBooking.customProperties = {};
    }

    res.status(201).json({
      success: true,
      message: `Reservation ${reqId} created successfully in Exp 3.`,
      savedIn: 'Exp3/bookings.json',
      booking: newBooking
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ==========================================
// ROUTES: UPDATE (PUT) - Core + Dynamic Properties
// ==========================================

app.put(['/update/:reqId', '/api/bookings/:reqId'], (req, res) => {
  try {
    const { reqId } = req.params;
    const exp3List = readExp3Bookings();
    const exp2List = readExp2Bookings();

    // Find existing target in Exp 3 or baseline in Exp 2
    let targetBooking = exp3List.find(b => b.reqId === reqId);
    let isExistingInExp3 = !!targetBooking;

    if (!targetBooking) {
      const exp2Original = exp2List.find(b => b.reqId === reqId);
      if (!exp2Original) {
        return res.status(404).json({ success: false, error: `Reservation ${reqId} not found in Exp 2 or Exp 3.` });
      }
      targetBooking = JSON.parse(JSON.stringify(exp2Original));
      targetBooking.isExp3Created = false;
    } else {
      targetBooking = JSON.parse(JSON.stringify(targetBooking));
    }

    validateBookingData(req.body, true);

    const b = targetBooking;
    const {
      name, phone, date, day,
      hallWidth, hallLength,
      tables, chairs,
      tableType, shapeFilter, layoutStyle, floorLevel, tableStates, status
    } = req.body;

    const changesMade = [];

    if (phone !== undefined && String(phone).trim() !== b.phone) {
      changesMade.push(`Phone updated from ${b.phone} to ${String(phone).trim()}`);
      b.phone = String(phone).trim();
    }
    if (name !== undefined && name.trim() !== b.name) {
      changesMade.push(`Name altered from "${b.name}" to "${name.trim()}"`);
      b.name = name.trim();
    }
    if (date !== undefined && date !== b.date) {
      changesMade.push(`Date altered from ${b.date} to ${date}`);
      b.date = date;
    }
    if (day !== undefined && day !== b.day) {
      changesMade.push(`Day altered from ${b.day} to ${day}`);
      b.day = day;
    }
    if (hallWidth !== undefined) b.hallWidth = parseFloat(hallWidth);
    if (hallLength !== undefined) b.hallLength = parseFloat(hallLength);
    if (b.hallWidth && b.hallLength) b.hallDimension = `${b.hallWidth}m × ${b.hallLength}m`;

    if (tables !== undefined) b.tables = parseInt(tables, 10);
    if (chairs !== undefined) b.chairs = parseInt(chairs, 10);
    b.totalChairs = (parseInt(b.tables, 10) || 0) * (parseInt(b.chairs, 10) || 0);

    if (tableType !== undefined) b.tableType = tableType;
    if (shapeFilter !== undefined) b.shapeFilter = shapeFilter;
    if (layoutStyle !== undefined) b.layoutStyle = layoutStyle;
    if (floorLevel !== undefined) b.floorLevel = floorLevel;
    if (tableStates !== undefined) b.tableStates = tableStates;
    if (status !== undefined) b.status = status;

    if (!Array.isArray(b.alterationLog)) {
      b.alterationLog = [];
    }

    const nowIso = new Date().toISOString();
    const logEntry = {
      alterationId: b.alterationLog.length + 1,
      timestamp: nowIso,
      changes: changesMade.length > 0 ? changesMade : ['Reservation parameters updated']
    };

    b.alterationLog.push(logEntry);
    b.lastAlteredAt = nowIso;
    b.updatedAt = nowIso;
    b.isAltered = true;

    // Save core record in Exp3/bookings.json (Exp 2 remains pristine)
    if (isExistingInExp3) {
      const idx = exp3List.findIndex(x => x.reqId === reqId);
      exp3List[idx] = b;
    } else {
      exp3List.push(b);
    }
    writeExp3Bookings(exp3List);

    // Update custom dynamic properties if provided
    const customFields = extractCustomFieldsFromBody(req.body);
    if (Object.keys(customFields).length > 0) {
      const updatedCustom = setCustomProps(reqId, customFields, true);
      b.customProperties = updatedCustom;
      Object.assign(b, updatedCustom);
    } else {
      b.customProperties = getCustomProps(reqId);
      Object.assign(b, b.customProperties);
    }

    res.json({
      success: true,
      message: `Reservation ${reqId} updated successfully in Exp 3.`,
      savedIn: 'Exp3/bookings.json',
      booking: b
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Support POST /update for form submissions
app.post('/update', (req, res) => {
  const reqId = req.body.reqId;
  if (!reqId) {
    return res.status(400).json({ success: false, error: 'Request ID (reqId) is required for update.' });
  }
  req.params = { reqId };
  return app._router.handle(req, res, () => {});
});

// ==========================================
// ROUTES: 5-POINT ALTERATIONS (PATCH)
// ==========================================

// PATCH /alter/:reqId - Handles 5 core categories saved to Exp3/bookings.json:
// 1. Phone number
// 2. Customer Name
// 3. Date & Day (Schedule)
// 4. Hall Dimensions (Width & Length)
// 5. Seating Plan (Tables & Chairs -> totalChairs)
app.patch(['/alter/:reqId', '/api/bookings/:reqId/alter'], (req, res) => {
  try {
    const { reqId } = req.params;
    const exp3List = readExp3Bookings();
    const exp2List = readExp2Bookings();

    let targetBooking = exp3List.find(b => b.reqId === reqId);
    let isExistingInExp3 = !!targetBooking;

    if (!targetBooking) {
      const exp2Original = exp2List.find(b => b.reqId === reqId);
      if (!exp2Original) {
        return res.status(404).json({ success: false, error: `Registration ${reqId} not found in Exp 2 or Exp 3.` });
      }
      targetBooking = JSON.parse(JSON.stringify(exp2Original));
      targetBooking.isExp3Created = false;
    } else {
      targetBooking = JSON.parse(JSON.stringify(targetBooking));
    }

    validateBookingData(req.body, true);

    const b = targetBooking;
    const changesMade = [];

    // Change 1: Alter Phone Number
    if (req.body.phone !== undefined && String(req.body.phone).trim() !== b.phone) {
      const oldPhone = b.phone;
      b.phone = String(req.body.phone).trim();
      changesMade.push(`Change 1 [Phone]: Updated phone from ${oldPhone} to ${b.phone}`);
    }

    // Change 2: Alter Customer Name
    if (req.body.name !== undefined && req.body.name.trim() !== b.name) {
      const oldName = b.name;
      b.name = req.body.name.trim();
      changesMade.push(`Change 2 [Customer Name]: Altered name from "${oldName}" to "${b.name}"`);
    }

    // Change 3: Alter Event Schedule (Date & Day)
    if ((req.body.date !== undefined && req.body.date !== b.date) || (req.body.day !== undefined && req.body.day !== b.day)) {
      const oldSchedule = `${b.day}, ${b.date}`;
      if (req.body.date) b.date = req.body.date;
      if (req.body.day) b.day = req.body.day;
      changesMade.push(`Change 3 [Schedule]: Rescheduled from (${oldSchedule}) to (${b.day}, ${b.date})`);
    }

    // Change 4: Alter Hall Dimensions (Width & Length)
    if (req.body.hallWidth !== undefined || req.body.hallLength !== undefined) {
      const oldDim = `${b.hallWidth}m × ${b.hallLength}m`;
      if (req.body.hallWidth) b.hallWidth = parseFloat(req.body.hallWidth);
      if (req.body.hallLength) b.hallLength = parseFloat(req.body.hallLength);
      b.hallDimension = `${b.hallWidth}m × ${b.hallLength}m`;
      changesMade.push(`Change 4 [Dimensions]: Altered hall space from ${oldDim} to ${b.hallDimension}`);
    }

    // Change 5: Alter Seating Capacity & Layout (Tables & Chairs)
    if (req.body.tables !== undefined || req.body.chairs !== undefined || req.body.shapeFilter !== undefined) {
      const oldSeating = `${b.tables} tables, ${b.chairs} chairs/table`;
      if (req.body.tables !== undefined) b.tables = parseInt(req.body.tables, 10);
      if (req.body.chairs !== undefined) b.chairs = parseInt(req.body.chairs, 10);
      b.totalChairs = (parseInt(b.tables, 10) || 0) * (parseInt(b.chairs, 10) || 0);

      if (req.body.shapeFilter !== undefined) b.shapeFilter = req.body.shapeFilter;
      if (req.body.tableStates !== undefined) b.tableStates = req.body.tableStates;
      changesMade.push(`Change 5 [Seating]: Altered capacity from [${oldSeating}] to [${b.tables} tables, ${b.chairs} chairs/table, total: ${b.totalChairs}]`);
    }

    if (req.body.floorLevel !== undefined) b.floorLevel = req.body.floorLevel;
    if (req.body.status !== undefined) b.status = req.body.status;

    if (changesMade.length === 0) {
      changesMade.push('Parameters re-confirmed (matching existing values).');
    }

    if (!Array.isArray(b.alterationLog)) {
      b.alterationLog = [];
    }

    const nowIso = new Date().toISOString();
    const logEntry = {
      alterationId: b.alterationLog.length + 1,
      timestamp: nowIso,
      changes: changesMade
    };

    b.alterationLog.push(logEntry);
    b.lastAlteredAt = nowIso;
    b.updatedAt = nowIso;
    b.isAltered = true;

    // Save into Exp3/bookings.json (Exp 2 remains untouched!)
    if (isExistingInExp3) {
      const idx = exp3List.findIndex(x => x.reqId === reqId);
      exp3List[idx] = b;
    } else {
      exp3List.push(b);
    }
    writeExp3Bookings(exp3List);

    // Save custom properties if provided
    const customFields = extractCustomFieldsFromBody(req.body);
    if (Object.keys(customFields).length > 0) {
      const updatedCustom = setCustomProps(reqId, customFields, true);
      b.customProperties = updatedCustom;
      Object.assign(b, updatedCustom);
    } else {
      b.customProperties = getCustomProps(reqId);
      Object.assign(b, b.customProperties);
    }

    res.json({
      success: true,
      message: `Successfully altered registration ${reqId}. Saved to Exp 3 bookings.json (Exp 2 untouched).`,
      savedIn: 'Exp3/bookings.json',
      changesCount: changesMade.length,
      changesMade,
      booking: b
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST /alter fallback for HTML forms
app.post('/alter', (req, res) => {
  const reqId = req.body.reqId;
  if (!reqId) {
    return res.status(400).json({ success: false, error: 'Request ID (reqId) is required to alter registration.' });
  }
  req.params = { reqId };
  return app._router.handle(req, res, () => {});
});

// ==========================================
// ROUTES: DYNAMIC PROPERTIES & ALTER SCHEMA
// ==========================================

// GET /api/alter/fields - List all currently defined dynamic columns and protected core fields
app.get('/api/alter/fields', (req, res) => {
  const alteredList = readAlteredProps();
  const fieldCounts = {};

  alteredList.forEach(entry => {
    if (entry.customProperties) {
      Object.keys(entry.customProperties).forEach(key => {
        fieldCounts[key] = (fieldCounts[key] || 0) + 1;
      });
    }
  });

  res.json({
    success: true,
    coreFields: CORE_FIELDS,
    customFields: Object.keys(fieldCounts),
    fieldUsage: fieldCounts
  });
});

// POST /alter/add-field - Add a custom column to a specific reservation or all reservations
app.post(['/alter/add-field', '/api/alter/add-field'], (req, res) => {
  try {
    const { target, reqId, fieldName, defaultValue } = req.body;

    if (!fieldName || typeof fieldName !== 'string' || !fieldName.trim()) {
      return res.status(400).json({ success: false, error: 'Field name is required.' });
    }

    const cleanField = fieldName.trim();

    if (CORE_FIELDS.includes(cleanField)) {
      return res.status(400).json({
        success: false,
        error: `Cannot add "${cleanField}": It is a protected core system property.`
      });
    }

    const val = defaultValue !== undefined ? defaultValue : '';
    let propsList = readAlteredProps();

    if (target === 'all') {
      // Add column across all known reservations
      const allMerged = getAllMergedBookings();
      allMerged.forEach(b => {
        let entry = propsList.find(p => p.reqId === b.reqId);
        if (!entry) {
          entry = { reqId: b.reqId, customProperties: {} };
          propsList.push(entry);
        }
        if (!entry.customProperties) entry.customProperties = {};
        entry.customProperties[cleanField] = val;
      });
      writeAlteredProps(propsList);

      return res.json({
        success: true,
        message: `Field "${cleanField}" added to all reservations with default value "${val}".`,
        fieldName: cleanField,
        defaultValue: val,
        target: 'all',
        affectedCount: allMerged.length
      });
    }

    // Individual reservation target
    if (!reqId) {
      return res.status(400).json({
        success: false,
        error: 'Target is individual reservation, but no reqId was provided.'
      });
    }

    let entry = propsList.find(p => p.reqId === reqId);
    if (!entry) {
      entry = { reqId, customProperties: {} };
      propsList.push(entry);
    }
    if (!entry.customProperties) entry.customProperties = {};
    entry.customProperties[cleanField] = val;
    writeAlteredProps(propsList);

    res.json({
      success: true,
      message: `Field "${cleanField}" added to reservation ${reqId} with default value "${val}".`,
      fieldName: cleanField,
      defaultValue: val,
      target: reqId
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /alter/delete-field - Delete a custom column from a specific reservation or all reservations
app.post(['/alter/delete-field', '/api/alter/delete-field'], (req, res) => {
  try {
    const { target, reqId, fieldName } = req.body;

    if (!fieldName || typeof fieldName !== 'string' || !fieldName.trim()) {
      return res.status(400).json({ success: false, error: 'Field name is required.' });
    }

    const cleanField = fieldName.trim();

    if (CORE_FIELDS.includes(cleanField)) {
      return res.status(400).json({
        success: false,
        error: `Cannot delete protected core property "${cleanField}". Only custom properties can be removed.`
      });
    }

    let propsList = readAlteredProps();

    if (target === 'all') {
      propsList.forEach(entry => {
        if (entry.customProperties && cleanField in entry.customProperties) {
          delete entry.customProperties[cleanField];
        }
      });
      writeAlteredProps(propsList);

      return res.json({
        success: true,
        message: `Custom column "${cleanField}" removed from all reservations.`,
        fieldName: cleanField,
        target: 'all'
      });
    }

    if (!reqId) {
      return res.status(400).json({
        success: false,
        error: 'Target is individual reservation, but no reqId was provided.'
      });
    }

    const entry = propsList.find(p => p.reqId === reqId);
    if (entry && entry.customProperties && cleanField in entry.customProperties) {
      delete entry.customProperties[cleanField];
      writeAlteredProps(propsList);
    }

    res.json({
      success: true,
      message: `Custom property "${cleanField}" removed from reservation ${reqId}.`,
      fieldName: cleanField,
      target: reqId
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// ROUTES: DELETE
// ==========================================

// DELETE /delete/:reqId or DELETE /api/bookings/:reqId
// 1. Removes from Exp 3 bookings.json.
// 2. Removes custom properties from altered_bookings.json (prevents orphaned records).
// 3. If the record originated from Exp 2, deleting its Exp 3 altered copy cleanly
//    reverts it back to its original baseline version in Exp 2!
// 4. Exp 2 baseline file is NEVER deleted or modified.
app.delete(['/delete/:reqId', '/api/bookings/:reqId'], (req, res) => {
  try {
    const { reqId } = req.params;
    let exp3List = readExp3Bookings();
    const exp2List = readExp2Bookings();

    const inExp3 = exp3List.some(b => b.reqId === reqId);
    const inExp2 = exp2List.some(b => b.reqId === reqId);

    if (!inExp3 && !inExp2) {
      return res.status(404).json({
        success: false,
        error: `Reservation ${reqId} not found in Exp 3 or Exp 2.`
      });
    }

    // Remove from Exp 3 bookings.json if present
    if (inExp3) {
      exp3List = exp3List.filter(b => b.reqId !== reqId);
      writeExp3Bookings(exp3List);
    }

    // Always remove custom properties from altered_bookings.json to avoid orphaned records
    removeCustomProps(reqId);

    if (inExp2) {
      // Reverted to Exp 2 baseline
      return res.json({
        success: true,
        message: `Altered copy of ${reqId} removed from Exp 3; registration has reverted to its original Exp 2 baseline. Exp 2 remains untouched.`,
        revertedToOriginal: true,
        reqId
      });
    }

    // Pure Exp 3 created record deleted
    res.json({
      success: true,
      message: `Exp 3 reservation ${reqId} deleted successfully.`,
      revertedToOriginal: false,
      reqId
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /cancel and POST /delete fallback for backwards compatibility
app.post(['/cancel', '/delete'], (req, res) => {
  const { reqId } = req.body || {};
  if (!reqId) {
    return res.status(400).json({ success: false, error: 'Request ID (reqId) is required to delete.' });
  }
  req.params = { reqId };
  return app._router.handle(req, res, () => {});
});

// Catch-all 404
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint Not Found', path: req.originalUrl });
});

// Server Initialization (only when run directly)
if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`Exp 3 Express.js Server running at http://localhost:${PORT}`);
    console.log(`Read-Only Source Baseline: ${EXP2_FILE}`);
    console.log(`Exp 3 Core Storage:        ${EXP3_FILE}`);
    console.log(`Dynamic Altered Storage:   ${ALTERED_FILE}`);
    console.log(`Features: Full CRUD, Dynamic Properties, Schema Alteration, 5-Point Alterations`);
    console.log(`====================================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      const nextPort = PORT + 1;
      console.warn(`Port ${PORT} in use, attempting fallback port ${nextPort}...`);
      app.listen(nextPort, () => {
        console.log(`Exp 3 Express.js Server running on fallback port http://localhost:${nextPort}`);
      });
    } else {
      console.error('Express server error:', err);
    }
  });
}

module.exports = app;
