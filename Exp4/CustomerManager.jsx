/**
 * Experiment 4: Customer Management System
 * Separate React JS file implementing State and Props
 * 
 * Requirements Implemented:
 * 1. Implements React State and Props hierarchy.
 * 2. Uses useState(0) to track customer update count.
 * 3. Passes customer name through props automatically.
 * 4. Calls an update-count function using the Update button's onClick.
 * 5. Displays message: "Customer [Name] updated their record [N] time(s)".
 * 6. Customer ID and Username are immutable during update.
 * 7. Username must not contain numbers.
 * 8. Generates sequential IDs: CUST001, CUST002, CUST003...
 */

const { useState, useEffect } = React;

// ==========================================
// COMPONENT 1: UPDATE NOTIFICATION BANNER (PROPS)
// Requirement 3: Customer name passed through props automatically
// Requirement 5: Display message with name and count (1 time, 2 times...)
// ==========================================
function UpdateNotificationBanner({ customerName, updateCount, lastActionTime }) {
  if (!customerName || updateCount === 0) return null;

  const timesLabel = updateCount === 1 ? '1 time' : `${updateCount} times`;

  return (
    <div className="update-feedback-banner" id="update-feedback-display">
      <div className="update-banner-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      </div>
      <div className="update-banner-content">
        <div className="update-banner-title">
          Thank You! Customer <strong>{customerName}</strong> updated their record <strong>{timesLabel}</strong>.
        </div>
        <div className="update-banner-meta">
          Update event registered in Exp4 JSON • Active Customer: {customerName} • Count: {updateCount}
        </div>
      </div>
      <div className="update-count-pill">
        {updateCount} {updateCount === 1 ? 'Update' : 'Updates'}
      </div>
    </div>
  );
}

// ==========================================
// COMPONENT 2: CUSTOMER FORM (PROPS & STATE)
// Requirement 4: Update button onClick calls update-count function
// Requirement 6: Customer ID and Username immutable
// Requirement 7: Username must not contain numbers
// ==========================================
function CustomerForm({
  formData,
  isEditing,
  onChange,
  onSubmit,
  onUpdateClick,
  onCancelEdit,
  formError
}) {
  return (
    <div className="dock-panel">
      <div className="dock-panel-header">
        <div className="panel-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span>{isEditing ? `Update Customer: ${formData.customerId}` : 'Create New Customer'}</span>
        </div>
        <span className={`panel-badge ${isEditing ? 'badge-amber' : 'badge-emerald'}`}>
          {isEditing ? 'Editing Record' : 'New Entry'}
        </span>
      </div>

      {formError && (
        <div className="msg-banner error" style={{ display: 'block', marginBottom: '10px' }}>
          [VALIDATION ERROR] {formError}
        </div>
      )}

      <form onSubmit={onSubmit}>
        <div className="form-grid-2">
          {/* Customer ID (Immutable) */}
          <div className="form-group">
            <label className="form-label">
              <span>Customer ID *</span>
              <span className="field-hint">{isEditing ? 'Immutable' : 'Auto (CUST00X)'}</span>
            </label>
            <input
              type="text"
              name="customerId"
              value={formData.customerId || ''}
              readOnly
              disabled
              className="form-input input-locked"
              placeholder="Auto-generated (CUST001...)"
              title="Customer ID is immutable and generated sequentially."
            />
          </div>

          {/* Username (Immutable when editing, No numbers allowed) */}
          <div className="form-group">
            <label className="form-label">
              <span>Username *</span>
              <span className="field-hint">{isEditing ? 'Immutable' : 'Letters only, no digits'}</span>
            </label>
            <input
              type="text"
              name="username"
              value={formData.username || ''}
              readOnly={isEditing}
              disabled={isEditing}
              onChange={onChange}
              required
              className={`form-input ${isEditing ? 'input-locked' : ''}`}
              placeholder="e.g. sarah_jenkins"
              title={isEditing ? 'Username is immutable and cannot be changed.' : 'Username must not contain any numbers.'}
            />
          </div>
        </div>

        <div className="form-grid-2">
          {/* Full Name */}
          <div className="form-group">
            <label className="form-label">
              <span>Customer Name *</span>
              <span className="field-hint">Min 2 chars</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name || ''}
              onChange={onChange}
              required
              className="form-input"
              placeholder="e.g. Sarah Jenkins"
            />
          </div>

          {/* Phone Number */}
          <div className="form-group">
            <label className="form-label">
              <span>Phone Number *</span>
              <span className="field-hint">10 digits</span>
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone || ''}
              onChange={onChange}
              maxLength="10"
              required
              className="form-input"
              placeholder="9876543210"
            />
          </div>
        </div>

        <div className="form-grid-2">
          {/* Email */}
          <div className="form-group">
            <label className="form-label"><span>Email Address</span></label>
            <input
              type="email"
              name="email"
              value={formData.email || ''}
              onChange={onChange}
              className="form-input"
              placeholder="sarah@dininghall.studio"
            />
          </div>

          {/* Floor Level */}
          <div className="form-group">
            <label className="form-label"><span>Floor Level *</span></label>
            <select
              name="floorLevel"
              value={formData.floorLevel || 'Floor 1'}
              onChange={onChange}
              className="form-select"
            >
              <option value="Floor 1">Floor 1 (Ground CAD Hall)</option>
              <option value="Floor 2">Floor 2 (Upper Balcony)</option>
            </select>
          </div>
        </div>

        <div className="form-grid-2">
          {/* Reservation Date */}
          <div className="form-group">
            <label className="form-label"><span>Reservation Date *</span></label>
            <input
              type="date"
              name="date"
              value={formData.date || ''}
              onChange={onChange}
              required
              className="form-input"
            />
          </div>

          {/* Day of Week */}
          <div className="form-group">
            <label className="form-label"><span>Day *</span></label>
            <select
              name="day"
              value={formData.day || 'Wednesday'}
              onChange={onChange}
              className="form-select"
            >
              <option value="Monday">Monday</option>
              <option value="Tuesday">Tuesday</option>
              <option value="Wednesday">Wednesday</option>
              <option value="Thursday">Thursday</option>
              <option value="Friday">Friday</option>
              <option value="Saturday">Saturday</option>
              <option value="Sunday">Sunday</option>
            </select>
          </div>
        </div>

        {/* Spatial Seating Specifications (Exp1 & Exp2 Architecture) */}
        <div style={{ marginTop: '8px', borderTop: '1px solid var(--border-grid)', paddingTop: '8px' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '6px', textTransform: 'uppercase' }}>
            Dining Hall Spatial Specifications
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label"><span>Hall Width (m)</span></label>
              <input
                type="number"
                name="hallWidth"
                value={formData.hallWidth || 20}
                min="8"
                max="60"
                onChange={onChange}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label"><span>Hall Length (m)</span></label>
              <input
                type="number"
                name="hallLength"
                value={formData.hallLength || 16}
                min="8"
                max="60"
                onChange={onChange}
                className="form-input"
              />
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label"><span>Number of Tables</span></label>
              <input
                type="number"
                name="tables"
                value={formData.tables || 8}
                min="1"
                max="40"
                onChange={onChange}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label"><span>Chairs / Table</span></label>
              <input
                type="number"
                name="chairs"
                value={formData.chairs || 4}
                min="1"
                max="12"
                onChange={onChange}
                className="form-input"
              />
            </div>
          </div>
          <div className="metric-badge" style={{ marginTop: '4px', padding: '4px 8px' }}>
            <span className="metric-label">Auto-Calculated Total Seating</span>
            <span className="metric-value highlight-green" style={{ fontSize: '0.85rem' }}>
              {(parseInt(formData.tables, 10) || 0) * (parseInt(formData.chairs, 10) || 0)} Total Chairs
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
          {isEditing ? (
            <>
              {/* Requirement 4: Call update-count function using the Update button's onClick */}
              <button
                type="button"
                id="btn-update-customer"
                className="btn-submit-booking"
                style={{ background: 'var(--accent-amber)', color: '#2e1700', flex: 2 }}
                onClick={onUpdateClick}
              >
                Update Customer Record
              </button>
              <button
                type="button"
                className="secondary-btn"
                style={{ flex: 1 }}
                onClick={onCancelEdit}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="submit"
              id="btn-create-customer"
              className="btn-submit-booking"
              style={{ background: 'var(--accent-emerald)', color: '#022c22', flex: 1 }}
            >
              Create Customer Record (CUST00X)
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

// ==========================================
// COMPONENT 3: CUSTOMER TABLE & REGISTRY (PROPS)
// ==========================================
function CustomerRegistryTable({
  customers,
  activeCustomerId,
  onSelectCustomer,
  onEditCustomer,
  onDeleteCustomer,
  onResetDemo
}) {
  return (
    <div className="dock-panel">
      <div className="dock-panel-header">
        <div className="panel-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="9" y1="21" x2="9" y2="9" />
          </svg>
          <span>Customer Records Registry</span>
        </div>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <span className="reg-id-badge">{customers.length} Customers</span>
          <button
            type="button"
            className="secondary-btn"
            style={{ fontSize: '0.68rem', padding: '2px 6px', color: 'var(--accent-cyan)' }}
            onClick={onResetDemo}
            title="Empty JSON and create 5 customer records live (Requirement 9)"
          >
            Demo: Create 5 Live
          </button>
        </div>
      </div>

      {customers.length === 0 ? (
        <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
          No customer records in Exp4/customers.json.<br />
          <button
            type="button"
            className="primary-btn"
            style={{ marginTop: '8px', fontSize: '0.72rem', padding: '4px 10px' }}
            onClick={onResetDemo}
          >
            Initialize 5 Live Records (Demo)
          </button>
        </div>
      ) : (
        <div className="recent-list" style={{ maxHeight: '360px', overflowY: 'auto' }}>
          {customers.map(c => {
            const isActive = (c.customerId === activeCustomerId);
            const totalSeats = c.totalChairs || (c.tables * c.chairs);
            return (
              <div
                key={c.customerId}
                className={`reg-card ${isActive ? 'is-active-edit' : ''}`}
                onClick={() => onSelectCustomer(c)}
              >
                <div className="reg-card-top">
                  <div className="reg-card-name">
                    <span>{c.name}</span>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginLeft: '4px' }}>
                      (@{c.username})
                    </span>
                  </div>
                  <div className="reg-card-badges">
                    <span className="reg-id-badge">{c.customerId}</span>
                    <span className="reg-altered-badge" title="Number of times updated">
                      {c.updateCount || 0} {c.updateCount === 1 ? 'Update' : 'Updates'}
                    </span>
                  </div>
                </div>

                <div className="reg-details-grid">
                  <div className="reg-detail-item">
                    <span>Phone:</span>
                    <strong>{c.phone}</strong>
                  </div>
                  <div className="reg-detail-item">
                    <span>Date:</span>
                    <strong>{c.date} ({c.day})</strong>
                  </div>
                  <div className="reg-detail-item">
                    <span>Floor:</span>
                    <strong>{c.floorLevel}</strong>
                  </div>
                  <div className="reg-detail-item">
                    <span>Seating:</span>
                    <strong>{c.tables} Tbl • {totalSeats} Seats</strong>
                  </div>
                </div>

                <div className="reg-actions-row" onClick={e => e.stopPropagation()}>
                  <button
                    type="button"
                    className="btn-reg-action btn-alter"
                    onClick={() => onEditCustomer(c)}
                    title="Edit Customer Record"
                  >
                    Edit / Update
                  </button>
                  <button
                    type="button"
                    className="btn-reg-action btn-view-blueprint"
                    onClick={() => onSelectCustomer(c)}
                    title="Render Floor Plan Blueprint"
                  >
                    Blueprint
                  </button>
                  <button
                    type="button"
                    className="btn-reg-action btn-delete"
                    onClick={() => onDeleteCustomer(c.customerId, c.name)}
                    title="Delete Customer Record"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ==========================================
// COMPONENT 4: ARCHITECTURAL FLOOR PLAN VISUALIZER (PROPS)
// Integrates Experiments 1 & 2 Blueprint Visualizer
// ==========================================
function DiningHallVisualizer({ customer }) {
  if (!customer) {
    return (
      <div className="cad-canvas-empty" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
        Select a customer to render their architectural dining hall floor plan.
      </div>
    );
  }

  const width = parseFloat(customer.hallWidth) || 20;
  const length = parseFloat(customer.hallLength) || 16;
  const numTables = parseInt(customer.tables, 10) || 8;
  const chairsPerTable = parseInt(customer.chairs, 10) || 4;
  const totalChairs = numTables * chairsPerTable;
  const area = width * length;

  // Generate table layout coordinates
  const tablesArray = [];
  const cols = Math.ceil(Math.sqrt(numTables * (width / length)));
  const rows = Math.ceil(numTables / cols);

  for (let i = 0; i < numTables; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    tablesArray.push({
      id: i + 1,
      row: r,
      col: c
    });
  }

  return (
    <div className="visualizer-wrapper">
      <div className="canvas-header-spec">
        <div>
          <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
            [ARCHITECTURAL DRAFTING] {customer.customerId} : {customer.name}
          </span>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
            @{customer.username} • {customer.floorLevel} • {width}m × {length}m ({area} m²) • {numTables} Tables • {totalChairs} Seats
          </div>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <span className="metric-badge" style={{ padding: '2px 8px' }}>
            <span className="metric-label">Update Count:</span>
            <span className="metric-value highlight-amber">{customer.updateCount || 0}</span>
          </span>
          <span className="metric-badge" style={{ padding: '2px 8px' }}>
            <span className="metric-label">Density:</span>
            <span className="metric-value highlight-green">{(totalChairs / area).toFixed(2)} seats/m²</span>
          </span>
        </div>
      </div>

      {/* Blueprint Grid Floor */}
      <div className="cad-blueprint-floor" style={{ padding: '20px', minHeight: '340px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          className="cad-hall-boundary"
          style={{
            width: '90%',
            maxWidth: '560px',
            minHeight: '280px',
            border: '2px solid var(--accent-cyan)',
            background: 'rgba(15, 23, 42, 0.4)',
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
            gap: '12px',
            padding: '16px'
          }}
        >
          {tablesArray.map(t => (
            <div
              key={t.id}
              className="blueprint-table-cell"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                borderRadius: 'var(--radius-xs)',
                padding: '6px'
              }}
            >
              <div style={{ width: '42px', height: '28px', background: 'var(--accent-amber)', borderRadius: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2e1700', fontSize: '0.65rem', fontWeight: 700 }}>
                T-{t.id}
              </div>
              <div style={{ fontSize: '0.62rem', color: 'var(--accent-cyan)', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
                {chairsPerTable} Chairs
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// MAIN COMPONENT: CUSTOMER MANAGER
// Requirement 1: Separate React JS file implementing State and Props
// Requirement 2: Use useState(0) to track customer update count
// ==========================================
function CustomerManager() {
  const [customers, setCustomers] = useState([]);
  const [activeCustomer, setActiveCustomer] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formError, setFormError] = useState('');

  // Requirement 2: useState(0) to track customer update count
  const [updateCount, setUpdateCount] = useState(0);

  // Requirement 3: Pass customer name through props automatically
  const [customerNameForProps, setCustomerNameForProps] = useState('');

  const [formData, setFormData] = useState({
    customerId: '',
    username: '',
    name: '',
    phone: '',
    email: '',
    date: new Date().toISOString().split('T')[0],
    day: 'Wednesday',
    floorLevel: 'Floor 1',
    hallWidth: 20,
    hallLength: 16,
    tables: 8,
    chairs: 4
  });

  const BASE_URL = '';

  // Load customers from backend on mount
  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      const res = await fetch(`${BASE_URL}/api/customers`);
      const data = await res.json();
      if (data.success) {
        setCustomers(data.customers || []);
        if (data.customers && data.customers.length > 0 && !activeCustomer) {
          selectCustomer(data.customers[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
    }
  }

  function selectCustomer(cust) {
    setActiveCustomer(cust);
    // Sync updateCount state with selected customer's recorded updates
    setUpdateCount(cust.updateCount || 0);
    // Automatically set customer name for prop passing
    setCustomerNameForProps(cust.name || '');
  }

  function handleEditCustomer(cust) {
    setIsEditing(true);
    setFormError('');
    setActiveCustomer(cust);
    setUpdateCount(cust.updateCount || 0);
    setCustomerNameForProps(cust.name || '');
    setFormData({
      customerId: cust.customerId,
      username: cust.username,
      name: cust.name,
      phone: cust.phone,
      email: cust.email || '',
      date: cust.date,
      day: cust.day,
      floorLevel: cust.floorLevel || 'Floor 1',
      hallWidth: cust.hallWidth || 20,
      hallLength: cust.hallLength || 16,
      tables: cust.tables || 8,
      chairs: cust.chairs || 4
    });
  }

  function handleCancelEdit() {
    setIsEditing(false);
    setFormError('');
    if (activeCustomer) {
      selectCustomer(activeCustomer);
    }
  }

  function handleFormChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }

  // ==========================================
  // CREATE CUSTOMER HANDLER (POST)
  // Requirement 7: Username must not contain numbers
  // Requirement 8: Generate sequential IDs: CUST001, CUST002...
  // ==========================================
  async function handleCreateCustomer(e) {
    e.preventDefault();
    setFormError('');

    // Requirement 7: Validate username has NO numbers
    if (/\d/.test(formData.username)) {
      setFormError('Username must not contain numbers (digits 0-9 are prohibited).');
      return;
    }

    if (formData.name.trim().length < 2) {
      setFormError('Customer name must be at least 2 characters.');
      return;
    }

    if (!/^\d{10}$/.test(formData.phone.trim())) {
      setFormError('Phone number must be exactly 10 digits.');
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/api/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create customer record.');
      }

      // Success
      await loadCustomers();
      selectCustomer(data.customer);

      // Reset form
      setFormData({
        customerId: '',
        username: '',
        name: '',
        phone: '',
        email: '',
        date: new Date().toISOString().split('T')[0],
        day: 'Wednesday',
        floorLevel: 'Floor 1',
        hallWidth: 20,
        hallLength: 16,
        tables: 8,
        chairs: 4
      });
    } catch (err) {
      setFormError(err.message);
    }
  }

  // ==========================================
  // UPDATE CUSTOMER HANDLER (PUT)
  // Requirement 2: Track update count via useState(0)
  // Requirement 3: Pass customer name automatically through props
  // Requirement 4: Call update-count function via Update button's onClick
  // Requirement 5: Display message with customer name and count
  // Requirement 6: Do not allow Customer ID or Username to be modified
  // ==========================================
  async function handleUpdateCountClick(e) {
    if (e && e.preventDefault) e.preventDefault();
    setFormError('');

    if (!formData.customerId) {
      setFormError('No customer selected for update.');
      return;
    }

    // Requirement 6: Verify Customer ID and Username have not been tampered with
    if (activeCustomer) {
      if (formData.customerId !== activeCustomer.customerId) {
        setFormError('Security violation: Customer ID cannot be modified.');
        return;
      }
      if (formData.username !== activeCustomer.username) {
        setFormError('Security violation: Username cannot be modified.');
        return;
      }
    }

    if (formData.name.trim().length < 2) {
      setFormError('Customer name must be at least 2 characters.');
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/api/customers/${formData.customerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Update failed on server.');
      }

      // Requirement 2: Update count in state
      const newCount = data.updateCount || (updateCount + 1);
      setUpdateCount(newCount);

      // Requirement 3: Update customer name for automatic prop passing
      setCustomerNameForProps(data.customer.name);

      // Refresh customers list
      await loadCustomers();
      setActiveCustomer(data.customer);
      setIsEditing(false);
    } catch (err) {
      setFormError(err.message);
    }
  }

  // ==========================================
  // DELETE CUSTOMER HANDLER (DELETE)
  // ==========================================
  async function handleDeleteCustomer(customerId, name) {
    if (!confirm(`Are you sure you want to delete customer ${customerId} (${name})?`)) {
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/api/customers/${customerId}`, {
        method: 'DELETE'
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Deletion failed.');
      }

      if (activeCustomer && activeCustomer.customerId === customerId) {
        setActiveCustomer(null);
        setUpdateCount(0);
        setCustomerNameForProps('');
      }

      await loadCustomers();
    } catch (err) {
      alert('[DELETE ERROR] ' + err.message);
    }
  }

  // ==========================================
  // RESET DEMO HANDLER
  // Requirement 9: Empty JSON and create 5 customer records live
  // ==========================================
  async function handleResetDemo() {
    try {
      const res = await fetch(`${BASE_URL}/api/customers/reset-demo`, {
        method: 'POST'
      });
      const data = await res.json();

      if (data.success) {
        await loadCustomers();
        if (data.customers && data.customers.length > 0) {
          selectCustomer(data.customers[0]);
        }
        setIsEditing(false);
        setFormError('');
      }
    } catch (err) {
      alert('[DEMO ERROR] ' + err.message);
    }
  }

  return (
    <div className="cad-workspace-body">
      {/* ZONE 1: LEFT DOCK (CUSTOMER FORM) */}
      <aside className="cad-dock cad-dock-left">
        <CustomerForm
          formData={formData}
          isEditing={isEditing}
          onChange={handleFormChange}
          onSubmit={handleCreateCustomer}
          onUpdateClick={handleUpdateCountClick}
          onCancelEdit={handleCancelEdit}
          formError={formError}
        />
      </aside>

      {/* ZONE 2: CENTER HERO (DRAFTING CANVAS & NOTIFICATION BANNER) */}
      <section className="cad-viewport">
        {/* Requirement 3 & 5: Prop-driven Update Notification Banner */}
        <UpdateNotificationBanner
          customerName={customerNameForProps}
          updateCount={updateCount}
          lastActionTime={new Date().toLocaleTimeString()}
        />

        <DiningHallVisualizer customer={activeCustomer} />
      </section>

      {/* ZONE 3: RIGHT DOCK (CUSTOMER REGISTRY & CRUD) */}
      <aside className="cad-dock cad-dock-right">
        <CustomerRegistryTable
          customers={customers}
          activeCustomerId={activeCustomer ? activeCustomer.customerId : null}
          onSelectCustomer={selectCustomer}
          onEditCustomer={handleEditCustomer}
          onDeleteCustomer={handleDeleteCustomer}
          onResetDemo={handleResetDemo}
        />
      </aside>
    </div>
  );
}

// Render component to root container
const rootElement = document.getElementById('react-root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<CustomerManager />);
}
