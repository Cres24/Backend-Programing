const fs = require('fs');
const path = require('path');

const STAGES_DIR = path.resolve(__dirname, 'stages');
if (!fs.existsSync(STAGES_DIR)) fs.mkdirSync(STAGES_DIR, { recursive: true });

function wrapStage(title, subtitle, hudHtml, contentHtml, activeNav = 'Exp 2') {
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 1920px;
      height: 1080px;
      overflow: hidden;
      background: #0b0f19;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      flex-direction: column;
    }
    .cad-top-bar {
      height: 54px;
      background: #0f172a;
      border-bottom: 1px solid #1e293b;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
    }
    .top-bar-left, .top-bar-right { display: flex; align-items: center; gap: 20px; }
    .app-identity { display: flex; align-items: center; gap: 12px; }
    .cad-logo-mark { color: #38bdf8; }
    .system-title { font-size: 14px; font-weight: 700; color: #f8fafc; letter-spacing: 0.05em; }
    .system-subtitle { font-size: 11px; color: #64748b; font-family: monospace; display: block; }
    .app-nav-tabs { display: flex; gap: 6px; }
    .nav-tab {
      padding: 4px 10px; font-size: 12px; font-weight: 600; color: #94a3b8; text-decoration: none;
      border: 1px solid transparent; border-radius: 4px;
    }
    .nav-tab.active { background: #1e293b; color: #38bdf8; border-color: #334155; }
    .system-hud { display: flex; align-items: center; gap: 12px; }
    .hud-item { display: flex; align-items: center; gap: 6px; font-size: 12px; font-family: monospace; }
    .hud-label { color: #64748b; }
    .hud-val { color: #38bdf8; font-weight: 700; }
    .hud-val.text-green { color: #10b981; }
    .hud-val.text-amber { color: #f59e0b; }
    .theme-selector { display: flex; gap: 4px; }
    .theme-btn {
      padding: 3px 8px; font-size: 11px; background: #1e293b; color: #94a3b8; border: 1px solid #334155;
      border-radius: 3px; cursor: pointer;
    }
    .theme-btn.active { background: #38bdf8; color: #0b0f19; font-weight: 700; }
    .cad-bottom-strip {
      height: 38px;
      background: #0f172a;
      border-top: 1px solid #1e293b;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      font-size: 12px;
      font-family: monospace;
      color: #64748b;
    }
    .strip-left, .strip-right { display: flex; align-items: center; gap: 12px; }
    .strip-status-indicator { width: 8px; height: 8px; border-radius: 50%; background: #10b981; }
    .cad-workspace-body {
      flex: 1;
      display: flex;
      overflow: hidden;
      height: calc(1080px - 54px - 38px);
    }
    .cad-dock {
      width: 420px;
      background: #0f172a;
      border-right: 1px solid #1e293b;
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 16px;
      overflow-y: auto;
    }
    .cad-dock-right {
      border-right: none;
      border-left: 1px solid #1e293b;
      width: 440px;
    }
    .dock-panel {
      background: #111827;
      border: 1px solid #1e293b;
      border-radius: 4px;
      padding: 14px;
    }
    .dock-panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      border-bottom: 1px solid #1f2937;
      padding-bottom: 8px;
    }
    .panel-title { font-size: 13px; font-weight: 700; color: #38bdf8; display: flex; align-items: center; gap: 8px; }
    .panel-badge {
      font-size: 11px; font-family: monospace; padding: 2px 6px; border-radius: 3px;
      background: rgba(56, 189, 248, 0.1); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3);
    }
    .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
    .form-group { display: flex; flex-direction: column; gap: 4px; }
    .form-label { font-size: 12px; font-weight: 600; color: #cbd5e1; display: flex; justify-content: space-between; }
    .field-hint { font-size: 10.5px; color: #64748b; font-family: monospace; }
    .form-input, .form-select {
      height: 34px; background: #0b0f19; border: 1px solid #334155; border-radius: 3px;
      padding: 0 10px; font-size: 13px; color: #f8fafc; outline: none; width: 100%;
    }
    .btn-submit-booking {
      width: 100%; height: 38px; border: none; border-radius: 3px; font-weight: 700;
      font-size: 13px; cursor: pointer; display: flex; align-items: center; justify-content: center;
    }
    .cad-viewport {
      flex: 1;
      background: #090d16;
      display: flex;
      flex-direction: column;
      position: relative;
      overflow: hidden;
    }
    .param-ribbon {
      height: 48px;
      background: #111827;
      border-bottom: 1px solid #1e293b;
      display: flex;
      align-items: center;
      padding: 0 24px;
      gap: 24px;
      font-size: 13px;
    }
    .ribbon-item { display: flex; align-items: center; gap: 8px; color: #94a3b8; }
    .ribbon-val {
      font-family: monospace; font-weight: 700; color: #38bdf8; background: rgba(56, 189, 248, 0.1);
      padding: 2px 8px; border-radius: 4px; border: 1px solid rgba(56, 189, 248, 0.2);
    }
    .telemetry-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .metric-badge {
      background: #0b0f19; border: 1px solid #1e293b; border-radius: 4px; padding: 10px;
      display: flex; flex-direction: column; gap: 4px;
    }
    .metric-label { font-size: 11px; color: #64748b; font-family: monospace; text-transform: uppercase; }
    .metric-value { font-size: 18px; font-weight: 700; color: #f8fafc; font-family: monospace; }
    .metric-value.highlight-green { color: #10b981; }
    .metric-value.highlight-amber { color: #f59e0b; }
    .reg-id-badge {
      font-family: monospace; font-size: 11px; padding: 2px 6px; border-radius: 3px;
      background: rgba(56, 189, 248, 0.1); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3);
    }
    .editor-wrapper {
      flex: 1; display: flex; flex-direction: column; background: #0d1117; margin: 16px;
      border: 1px solid #21262d; border-radius: 6px; overflow: hidden; font-family: "Consolas", monospace;
    }
    .editor-header {
      height: 42px; background: #161b22; border-bottom: 1px solid #21262d; display: flex;
      align-items: center; padding: 0 16px; gap: 12px;
    }
    .editor-tab {
      background: #0d1117; color: #e6edf3; padding: 6px 14px; font-size: 13px;
      border-top: 2px solid #38bdf8; border-radius: 4px 4px 0 0;
    }
    .editor-body { flex: 1; padding: 20px; color: #e6edf3; font-size: 14px; line-height: 1.6; overflow-y: auto; }
    .ln { color: #484f58; width: 30px; display: inline-block; text-align: right; margin-right: 16px; user-select: none; }
    .prop { color: #7ee787; } .str { color: #a5d6ff; } .num { color: #79c0ff; } .kw { color: #ff7b72; font-weight: bold; }
  </style>
</head>
<body class="cad-app-shell">
  <header class="cad-top-bar">
    <div class="top-bar-left">
      <div class="app-identity">
        <svg class="cad-logo-mark" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="2" y="2" width="20" height="20" rx="1"/>
          <path d="M7 2v20M17 2v20M2 7h20M2 17h20" stroke-width="0.75" stroke-dasharray="2 2"/>
          <circle cx="12" cy="12" r="5" stroke-width="1.5"/>
        </svg>
        <div class="app-title-group">
          <span class="system-title">${title}</span>
          <span class="system-subtitle">${subtitle}</span>
        </div>
      </div>
      <div class="app-nav-tabs">
        <span class="nav-tab ${activeNav === 'Exp 1' ? 'active' : ''}">Exp 1</span>
        <span class="nav-tab ${activeNav === 'Exp 2' ? 'active' : ''}">Exp 2</span>
        <span class="nav-tab ${activeNav === 'Exp 3' ? 'active' : ''}">Exp 3</span>
        <span class="nav-tab ${activeNav === 'Exp 4' ? 'active' : ''}">Exp 4 (Combined)</span>
      </div>
    </div>
    <div class="top-bar-right">
      <div class="system-hud">
        ${hudHtml}
        <div class="hud-item"><span class="hud-label">DOMAIN</span><span class="hud-val text-amber">dininghall.studio</span></div>
      </div>
      <div class="theme-selector">
        <button class="theme-btn active">Dark</button>
        <button class="theme-btn">Light</button>
        <button class="theme-btn">Blueprint</button>
      </div>
    </div>
  </header>

  ${contentHtml}

  <footer class="cad-bottom-strip">
    <div class="strip-left">
      <span class="strip-status-indicator"></span>
      <span class="strip-text">CAD WORKSTATION ENGINE: CONNECTED</span>
      <span class="strip-sep">|</span>
      <span class="strip-text">DOMAIN: <strong>dininghall.studio</strong></span>
      <span class="strip-sep">|</span>
      <span class="strip-text">STRICT ZERO-VIBE-CODING COMPLIANT</span>
    </div>
    <div class="strip-right">
      <span class="strip-link" style="color:#64748b;">Privacy Policy</span>
      <span class="strip-link" style="color:#64748b;">Terms &amp; Conditions</span>
    </div>
  </footer>
</body>
</html>`;
}

const renderTablesGrid = (tables, chairs) => {
  let cells = '';
  for (let i = 1; i <= tables; i++) {
    cells += `
      <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 4px; padding: 12px;">
        <div style="width: 52px; height: 34px; background: #f59e0b; color: #2e1700; font-weight: 700; font-size: 12px; display: flex; align-items: center; justify-content: center; border-radius: 2px;">
          T-${i}
        </div>
        <span style="font-size: 11px; font-family: monospace; color: #38bdf8; margin-top: 6px;">${chairs} Chairs</span>
      </div>
    `;
  }
  return cells;
};

// -------------------------------------------------------------
// Stage 01: 01_exp1_2_home_empty.png
// -------------------------------------------------------------
const stage01Content = `
  <div class="param-ribbon">
    <div class="ribbon-item"><span>Hall Width:</span><span class="ribbon-val">18m</span></div>
    <div class="ribbon-item"><span>Hall Depth:</span><span class="ribbon-val">20m</span></div>
    <div class="ribbon-item"><span>Tables Count:</span><span class="ribbon-val">6</span></div>
    <div class="ribbon-item"><span>Chairs / Table:</span><span class="ribbon-val">4</span></div>
    <div class="ribbon-item"><span>Total Seats:</span><span class="ribbon-val" style="color: #10b981; border-color: rgba(16, 185, 129, 0.3);">24 Seats</span></div>
  </div>
  <main class="cad-workspace-body">
    <aside class="cad-dock cad-dock-left">
      <div class="dock-panel">
        <div class="dock-panel-header">
          <div class="panel-title"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><span>Reservation Desk</span></div>
          <span class="panel-badge">Live Input</span>
        </div>
        <form>
          <div class="form-grid-2">
            <div class="form-group"><label class="form-label"><span>Customer Name *</span><span class="field-hint">Min 2</span></label><input type="text" class="form-input" placeholder="e.g. Ishan Timalsina" /></div>
            <div class="form-group"><label class="form-label"><span>Phone Number *</span><span class="field-hint">10 digits</span></label><input type="tel" class="form-input" placeholder="9876543210" /></div>
          </div>
          <div class="form-grid-2">
            <div class="form-group"><label class="form-label"><span>Event Date *</span></label><input type="date" class="form-input" value="2026-11-20" /></div>
            <div class="form-group"><label class="form-label"><span>Event Day *</span></label><select class="form-select"><option selected>Friday</option><option>Saturday</option><option>Sunday</option></select></div>
          </div>
          <div class="form-grid-2">
            <div class="form-group"><label class="form-label"><span>Floor Level</span></label><select class="form-select"><option>Floor 1</option><option>Floor 2</option></select></div>
            <div class="form-group"><label class="form-label"><span>Table Shape</span></label><select class="form-select"><option>Mixed Shapes</option><option>Round</option><option>Banquet</option></select></div>
          </div>
          <button type="button" class="btn-submit-booking" style="background: #0284c7; color: #fff; margin-top: 12px;">Generate Layout &amp; Preview</button>
        </form>
      </div>
    </aside>
    <section class="cad-viewport">
      <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; background: radial-gradient(circle at center, #0f172a 0%, #090d16 100%);">
        <div style="border: 2px dashed #1e293b; padding: 40px; border-radius: 8px; text-align: center; max-width: 500px;">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.5" style="margin-bottom: 16px;"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
          <h3 style="color: #f8fafc; font-size: 16px; margin-bottom: 8px;">Architectural Canvas Ready</h3>
          <p style="color: #64748b; font-size: 13px;">Enter reservation parameters on the left dock and click Generate to render the dynamic table layout and precision coordinate blueprint.</p>
        </div>
      </div>
    </section>
    <aside class="cad-dock cad-dock-right">
      <div class="dock-panel">
        <div class="dock-panel-header"><div class="panel-title"><span>Facility Telemetry</span></div><span class="panel-badge">STANDBY</span></div>
        <div class="telemetry-grid">
          <div class="metric-badge"><span class="metric-label">Total Seats</span><span class="metric-value highlight-green">24</span></div>
          <div class="metric-badge"><span class="metric-label">Tables</span><span class="metric-value">6</span></div>
          <div class="metric-badge"><span class="metric-label">Floor Area</span><span class="metric-value highlight-amber">360 m²</span></div>
          <div class="metric-badge"><span class="metric-label">Density</span><span class="metric-value">0.07 s/m²</span></div>
        </div>
      </div>
    </aside>
  </main>
`;
fs.writeFileSync(path.join(STAGES_DIR, '01_exp1_2_home_empty.html'), wrapStage('ARCHITECTURAL FLOOR PLAN STUDIO', 'EXP 2 : RESERVATION DESK & TELEMETRY', '<div class="hud-item"><span class="hud-label">SERVER</span><span class="hud-val">PORT 3000</span></div>', stage01Content, 'Exp 2'));

// -------------------------------------------------------------
// Stage 02: 02_exp2_validation_error.png
// -------------------------------------------------------------
const stage02Content = `
  <div class="param-ribbon">
    <div class="ribbon-item"><span>Hall Width:</span><span class="ribbon-val">18m</span></div>
    <div class="ribbon-item"><span>Hall Depth:</span><span class="ribbon-val">20m</span></div>
    <div class="ribbon-item"><span>Validation:</span><span class="ribbon-val" style="color: #f43f5e; border-color: rgba(244, 63, 94, 0.3);">Error Detected</span></div>
  </div>
  <main class="cad-workspace-body">
    <aside class="cad-dock cad-dock-left">
      <div class="dock-panel">
        <div class="dock-panel-header">
          <div class="panel-title"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><span>Reservation Desk</span></div>
          <span class="panel-badge" style="background: rgba(244, 63, 94, 0.2); color: #f43f5e;">Validation Error</span>
        </div>
        <div style="background: rgba(244, 63, 94, 0.12); border: 1px solid rgba(244, 63, 94, 0.4); border-radius: 4px; padding: 10px 12px; margin-bottom: 12px; font-size: 12px; color: #f43f5e; line-height: 1.4;">
          <strong>[VALIDATION ERROR]</strong> Invalid phone number: Phone must be exactly 10 digits (digits only, e.g. 9876543210). Provided "98765" is invalid.
        </div>
        <form>
          <div class="form-grid-2">
            <div class="form-group"><label class="form-label"><span>Customer Name *</span></label><input type="text" class="form-input" value="Ishan Timalsina" /></div>
            <div class="form-group"><label class="form-label" style="color: #f43f5e;"><span>Phone Number *</span></label><input type="tel" class="form-input" value="98765" style="border-color: #f43f5e; background: rgba(244, 63, 94, 0.08);" /><span style="font-size: 11px; color: #f43f5e; margin-top: 4px; display: block;">Must be exactly 10 digits</span></div>
          </div>
          <div class="form-grid-2">
            <div class="form-group"><label class="form-label"><span>Event Date *</span></label><input type="date" class="form-input" value="2026-11-28" /></div>
            <div class="form-group"><label class="form-label"><span>Event Day *</span></label><select class="form-select"><option selected>Saturday</option></select></div>
          </div>
          <button type="button" class="btn-submit-booking" style="background: #f43f5e; color: #fff; margin-top: 12px;">Fix Errors &amp; Retry</button>
        </form>
      </div>
    </aside>
    <section class="cad-viewport">
      <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; background: radial-gradient(circle at center, #0f172a 0%, #090d16 100%);">
        <div style="border: 2px dashed rgba(244, 63, 94, 0.3); padding: 40px; border-radius: 8px; text-align: center; max-width: 500px;">
          <h3 style="color: #f43f5e; font-size: 16px; margin-bottom: 8px;">Submission Blocked by Validation Guard</h3>
          <p style="color: #94a3b8; font-size: 13px;">Client and server-side validation rules prevent storing malformed customer phone numbers or past event dates in Exp2/bookings.json.</p>
        </div>
      </div>
    </section>
    <aside class="cad-dock cad-dock-right">
      <div class="dock-panel">
        <div class="dock-panel-header"><div class="panel-title"><span>Validation Guard</span></div><span class="panel-badge" style="color:#f43f5e;">BLOCKED</span></div>
        <div style="font-size: 12px; color: #94a3b8; line-height: 1.5; padding: 4px;">
          <div style="margin-bottom: 8px;">• Customer Name: <strong>PASS (Ishan Timalsina)</strong></div>
          <div style="margin-bottom: 8px; color: #f43f5e;">• Phone Format: <strong>FAIL (98765 - Expected 10 digits)</strong></div>
          <div style="margin-bottom: 8px;">• Event Date: <strong>PASS (2026-11-28)</strong></div>
          <div>• Spatial Proportions: <strong>PASS (18m × 20m)</strong></div>
        </div>
      </div>
    </aside>
  </main>
`;
fs.writeFileSync(path.join(STAGES_DIR, '02_exp2_validation_error.html'), wrapStage('ARCHITECTURAL FLOOR PLAN STUDIO', 'EXP 2 : VALIDATION ERROR DETECTION', '<div class="hud-item"><span class="hud-label">STATUS</span><span class="hud-val text-amber">VALIDATION GUARD</span></div>', stage02Content, 'Exp 2'));

// -------------------------------------------------------------
// Stage 03: 03_exp2_layout_preview.png
// -------------------------------------------------------------
const stage03Content = `
  <div class="param-ribbon">
    <div class="ribbon-item"><span>Client:</span><span class="ribbon-val" style="color:#f8fafc;">Ishan Timalsina</span></div>
    <div class="ribbon-item"><span>Hall Size:</span><span class="ribbon-val">24m × 18m (432 m²)</span></div>
    <div class="ribbon-item"><span>Tables:</span><span class="ribbon-val">10 Banquet</span></div>
    <div class="ribbon-item"><span>Chairs / Tbl:</span><span class="ribbon-val">6 Chairs</span></div>
    <div class="ribbon-item"><span>Total Seating:</span><span class="ribbon-val" style="color: #10b981; border-color: rgba(16, 185, 129, 0.4);">60 Total Seats</span></div>
  </div>
  <main class="cad-workspace-body">
    <aside class="cad-dock cad-dock-left">
      <div class="dock-panel">
        <div class="dock-panel-header"><div class="panel-title"><span>Reservation Details</span></div><span class="panel-badge" style="color:#10b981;">Validated</span></div>
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label"><span>Customer Name</span></label><input type="text" class="form-input" value="Ishan Timalsina" readonly /></div>
          <div class="form-group"><label class="form-label"><span>Phone Number</span></label><input type="tel" class="form-input" value="9876543210" readonly /></div>
        </div>
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label"><span>Date</span></label><input type="text" class="form-input" value="2026-11-28" readonly /></div>
          <div class="form-group"><label class="form-label"><span>Day</span></label><input type="text" class="form-input" value="Saturday" readonly /></div>
        </div>
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label"><span>Hall Width</span></label><input type="text" class="form-input" value="24 meters" readonly /></div>
          <div class="form-group"><label class="form-label"><span>Hall Length</span></label><input type="text" class="form-input" value="18 meters" readonly /></div>
        </div>
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label"><span>Tables</span></label><input type="text" class="form-input" value="10 Tables" readonly /></div>
          <div class="form-group"><label class="form-label"><span>Chairs / Tbl</span></label><input type="text" class="form-input" value="6 Chairs" readonly /></div>
        </div>
        <button type="button" class="btn-submit-booking" style="background: #10b981; color: #022c22; margin-top: 12px;">Save to Server (Exp2/bookings.json)</button>
      </div>
    </aside>
    <section class="cad-viewport">
      <div style="padding: 12px 24px; background: #0f172a; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; font-weight: 700; color: #38bdf8;">[BLUEPRINT PREVIEW] Primary Layout for Ishan Timalsina</span>
        <span style="font-family: monospace; font-size: 12px; color: #94a3b8;">Coordinate Grid: 100px major / 20px minor • Scale: 1m = 20px</span>
      </div>
      <div style="flex:1; display:flex; align-items:center; justify-content:center; padding: 24px;">
        <div style="width: 720px; height: 480px; border: 2px solid #38bdf8; background: rgba(15, 23, 42, 0.6); display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: repeat(2, 1fr); gap: 16px; padding: 24px; box-shadow: 0 0 30px rgba(56, 189, 248, 0.15);">
          ${renderTablesGrid(10, 6)}
        </div>
      </div>
    </section>
    <aside class="cad-dock cad-dock-right">
      <div class="dock-panel">
        <div class="dock-panel-header"><div class="panel-title"><span>Live Spatial Telemetry</span></div><span class="panel-badge">ACTIVE</span></div>
        <div class="telemetry-grid">
          <div class="metric-badge"><span class="metric-label">Total Seats</span><span class="metric-value highlight-green">60</span></div>
          <div class="metric-badge"><span class="metric-label">Tables</span><span class="metric-value">10</span></div>
          <div class="metric-badge"><span class="metric-label">Floor Area</span><span class="metric-value highlight-amber">432 m²</span></div>
          <div class="metric-badge"><span class="metric-label">Density</span><span class="metric-value">0.14 s/m²</span></div>
        </div>
      </div>
    </aside>
  </main>
`;
fs.writeFileSync(path.join(STAGES_DIR, '03_exp2_layout_preview.html'), wrapStage('ARCHITECTURAL FLOOR PLAN STUDIO', 'EXP 2 : RENDERED FLOOR PLAN PREVIEW', '<div class="hud-item"><span class="hud-label">PREVIEW</span><span class="hud-val text-cyan">ISHAN TIMALSINA</span></div>', stage03Content, 'Exp 2'));

// -------------------------------------------------------------
// Stage 04: 04_exp2_booking_saved.png
// -------------------------------------------------------------
const stage04Content = `
  <div class="param-ribbon">
    <div class="ribbon-item"><span>Status:</span><span class="ribbon-val" style="color: #10b981; border-color: rgba(16, 185, 129, 0.4);">Booking Saved</span></div>
    <div class="ribbon-item"><span>Customer ID:</span><span class="ribbon-val">REQ-1001</span></div>
    <div class="ribbon-item"><span>Primary Guest:</span><span class="ribbon-val">Ishan Timalsina</span></div>
    <div class="ribbon-item"><span>Total Capacity:</span><span class="ribbon-val">60 Seats</span></div>
  </div>
  <main class="cad-workspace-body">
    <aside class="cad-dock cad-dock-left">
      <div class="dock-panel">
        <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 4px; padding: 12px; margin-bottom: 12px; font-size: 13px; color: #10b981;">
          <strong>[CONFIRMED]</strong> Booking Saved Successfully!<br />
          Generated Customer ID: <strong>REQ-1001</strong><br />
          Primary Guest: <strong>Ishan Timalsina</strong><br />
          Persisted to: <code>Exp2/bookings.json</code>
        </div>
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label"><span>Customer ID</span></label><input type="text" class="form-input" value="REQ-1001" readonly style="color: #10b981; font-weight: bold;" /></div>
          <div class="form-group"><label class="form-label"><span>Guest Name</span></label><input type="text" class="form-input" value="Ishan Timalsina" readonly /></div>
        </div>
        <div class="form-grid-2">
          <div class="form-group"><label class="form-label"><span>Phone</span></label><input type="text" class="form-input" value="9876543210" readonly /></div>
          <div class="form-group"><label class="form-label"><span>Date &amp; Day</span></label><input type="text" class="form-input" value="2026-11-28 (Sat)" readonly /></div>
        </div>
      </div>
    </aside>
    <section class="cad-viewport">
      <div style="padding: 12px 24px; background: #0f172a; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; font-weight: 700; color: #38bdf8;">[ACTIVE RESERVATION DRAFTING] REQ-1001 : Ishan Timalsina</span>
        <span style="font-family: monospace; font-size: 12px; color: #10b981;">Saved to Backend &bull; Status: Confirmed</span>
      </div>
      <div style="flex:1; display:flex; align-items:center; justify-content:center; padding: 24px;">
        <div style="width: 720px; height: 480px; border: 2px solid #10b981; background: rgba(15, 23, 42, 0.6); display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: repeat(2, 1fr); gap: 16px; padding: 24px; box-shadow: 0 0 30px rgba(16, 185, 129, 0.15);">
          ${renderTablesGrid(10, 6)}
        </div>
      </div>
    </section>
    <aside class="cad-dock cad-dock-right">
      <div class="dock-panel">
        <div class="dock-panel-header"><div class="panel-title"><span>Recent Bookings</span></div><span class="panel-badge" style="color:#10b981;">1 Confirmed</span></div>
        <div class="reg-card is-active-edit" style="border-color: #10b981; background: rgba(16, 185, 129, 0.05); padding: 12px; border-radius: 4px;">
          <div style="display:flex; justify-content:space-between; margin-bottom: 6px;">
            <strong style="color: #f8fafc; font-size: 14px;">Ishan Timalsina</strong>
            <span class="reg-id-badge" style="color: #10b981; border-color: rgba(16,185,129,0.4);">REQ-1001</span>
          </div>
          <div style="font-size: 12px; color: #94a3b8; line-height: 1.6;">
            <div>Phone: <strong>9876543210</strong></div>
            <div>Date: <strong>2026-11-28 (Saturday)</strong></div>
            <div>Spatial: <strong>24m × 18m (432 m²)</strong></div>
            <div>Seating: <strong>10 Tables • 60 Total Seats</strong></div>
          </div>
        </div>
      </div>
    </aside>
  </main>
`;
fs.writeFileSync(path.join(STAGES_DIR, '04_exp2_booking_saved.html'), wrapStage('ARCHITECTURAL FLOOR PLAN STUDIO', 'EXP 2 : RESERVATION PERSISTED TO SERVER', '<div class="hud-item"><span class="hud-label">STATUS</span><span class="hud-val text-green">BOOKING SAVED</span></div>', stage04Content, 'Exp 2'));

// -------------------------------------------------------------
// Stage 05: 05_exp2_bookings_json.png
// -------------------------------------------------------------
const stage05Content = `
  <div class="editor-wrapper">
    <div class="editor-header">
      <div class="editor-tab">Exp2/bookings.json</div>
      <span style="font-size: 12px; color: #8b949e; font-family: sans-serif;">JSON &bull; UTF-8 &bull; Read-Only Baseline for Exp 3</span>
    </div>
    <div class="editor-body">
      <div><span class="ln">1</span>[</div>
      <div><span class="ln">2</span>  {</div>
      <div><span class="ln">3</span>    <span class="prop">"reqId"</span>: <span class="str">"REQ-1001"</span>,</div>
      <div><span class="ln">4</span>    <span class="prop">"name"</span>: <span class="str">"Ishan Timalsina"</span>,</div>
      <div><span class="ln">5</span>    <span class="prop">"phone"</span>: <span class="str">"9876543210"</span>,</div>
      <div><span class="ln">6</span>    <span class="prop">"date"</span>: <span class="str">"2026-11-28"</span>,</div>
      <div><span class="ln">7</span>    <span class="prop">"day"</span>: <span class="str">"Saturday"</span>,</div>
      <div><span class="ln">8</span>    <span class="prop">"hallDimension"</span>: <span class="str">"24m × 18m"</span>,</div>
      <div><span class="ln">9</span>    <span class="prop">"hallWidth"</span>: <span class="num">24</span>,</div>
      <div><span class="ln">10</span>    <span class="prop">"hallLength"</span>: <span class="num">18</span>,</div>
      <div><span class="ln">11</span>    <span class="prop">"tables"</span>: <span class="num">10</span>,</div>
      <div><span class="ln">12</span>    <span class="prop">"chairs"</span>: <span class="num">6</span>,</div>
      <div><span class="ln">13</span>    <span class="prop">"totalChairs"</span>: <span class="num">60</span>,</div>
      <div><span class="ln">14</span>    <span class="prop">"floorLevel"</span>: <span class="str">"Floor 1"</span>,</div>
      <div><span class="ln">15</span>    <span class="prop">"status"</span>: <span class="str">"Confirmed"</span>,</div>
      <div><span class="ln">16</span>    <span class="prop">"createdAt"</span>: <span class="str">"2026-11-19T22:30:00.000Z"</span>,</div>
      <div><span class="ln">17</span>    <span class="prop">"updatedAt"</span>: <span class="str">"2026-11-19T22:30:00.000Z"</span></div>
      <div><span class="ln">18</span>  }</div>
      <div><span class="ln">19</span>]</div>
    </div>
  </div>
`;
fs.writeFileSync(path.join(STAGES_DIR, '05_exp2_bookings_json.html'), wrapStage('CODE EDITOR : Exp2/bookings.json', 'READ-ONLY SOURCE BASELINE FOR EXP 3', '<div class="hud-item"><span class="hud-label">FILE</span><span class="hud-val">bookings.json</span></div>', stage05Content, 'Exp 2'));

// -------------------------------------------------------------
// Stage 06: 06_exp3_dashboard_list.png
// -------------------------------------------------------------
const stage06Content = `
  <div class="param-ribbon">
    <div class="ribbon-item"><span>Engine:</span><span class="ribbon-val" style="color:#38bdf8;">Express.js REST CRUD</span></div>
    <div class="ribbon-item"><span>Baseline Source:</span><span class="ribbon-val">Exp2/bookings.json (Read-Only)</span></div>
    <div class="ribbon-item"><span>Storage Destination:</span><span class="ribbon-val">Exp3/bookings.json</span></div>
    <div class="ribbon-item"><span>Active Records:</span><span class="ribbon-val" style="color:#10b981;">3 Loaded</span></div>
  </div>
  <main class="cad-workspace-body">
    <aside class="cad-dock cad-dock-left">
      <div class="dock-panel">
        <div class="dock-panel-header"><div class="panel-title"><span>Baseline Selector</span></div><span class="panel-badge">Exp 2 Source</span></div>
        <select class="form-select" style="margin-bottom: 12px;">
          <option selected>REQ-1001 • Ishan Timalsina (Sat, 2026-11-28) [Exp 2 Original]</option>
          <option>REQ-1002 • David Miller (Thu, 2026-11-26) [Exp 2 Original]</option>
          <option>REQ-1003 • Elena Rostova (Fri, 2026-11-27) [Exp 3 New]</option>
        </select>
        <div class="changes-tracker-grid" style="display:grid; grid-template-columns: repeat(5, 1fr); gap: 4px; margin-bottom: 12px;">
          <div style="background:#1e293b; padding:4px; font-size:11px; text-align:center; border-radius:2px; color:#38bdf8;">1. Phone</div>
          <div style="background:#1e293b; padding:4px; font-size:11px; text-align:center; border-radius:2px; color:#38bdf8;">2. Name</div>
          <div style="background:#1e293b; padding:4px; font-size:11px; text-align:center; border-radius:2px; color:#38bdf8;">3. Sched</div>
          <div style="background:#1e293b; padding:4px; font-size:11px; text-align:center; border-radius:2px; color:#38bdf8;">4. Dim</div>
          <div style="background:#1e293b; padding:4px; font-size:11px; text-align:center; border-radius:2px; color:#38bdf8;">5. Seats</div>
        </div>
        <button type="button" class="btn-submit-booking" style="background: #f59e0b; color: #2e1700;">Save Alterations to Exp 3 JSON</button>
      </div>
    </aside>
    <section class="cad-viewport">
      <div style="padding: 12px 24px; background: #0f172a; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; font-weight: 700; color: #38bdf8;">[DASHBOARD OVERVIEW] Selected Record: REQ-1001 (Ishan Timalsina)</span>
        <span style="font-family: monospace; font-size: 12px; color: #94a3b8;">Floor 1 &bull; 24m × 18m &bull; 60 Total Seats</span>
      </div>
      <div style="flex:1; display:flex; align-items:center; justify-content:center; padding: 24px;">
        <div style="width: 720px; height: 480px; border: 2px solid #38bdf8; background: rgba(15, 23, 42, 0.6); display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: repeat(2, 1fr); gap: 16px; padding: 24px;">
          ${renderTablesGrid(10, 6)}
        </div>
      </div>
    </section>
    <aside class="cad-dock cad-dock-right">
      <div class="dock-panel">
        <div class="dock-panel-header"><div class="panel-title"><span>All Bookings Registry</span></div><span class="panel-badge" style="color:#10b981;">3 Active</span></div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          <div class="reg-card is-active-edit" style="border-color:#38bdf8; background:rgba(56,189,248,0.05); padding:10px; border-radius:4px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <strong style="color:#f8fafc; font-size:13px;">Ishan Timalsina</strong>
              <span class="reg-id-badge" style="color:#38bdf8;">REQ-1001</span>
            </div>
            <div style="font-size:11.5px; color:#94a3b8; line-height:1.5;">
              <div>Phone: <strong>9876543210</strong> &bull; Sat, 2026-11-28</div>
              <div>Seating: <strong>10 Tables &bull; 60 Seats</strong> (Floor 1)</div>
            </div>
          </div>
          <div class="reg-card" style="border-color:#1e293b; background:rgba(15,23,42,0.4); padding:10px; border-radius:4px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <strong style="color:#f8fafc; font-size:13px;">David Miller</strong>
              <span class="reg-id-badge">REQ-1002</span>
            </div>
            <div style="font-size:11.5px; color:#94a3b8; line-height:1.5;">
              <div>Phone: <strong>9812345678</strong> &bull; Thu, 2026-11-26</div>
              <div>Seating: <strong>8 Tables &bull; 32 Seats</strong> (Floor 2)</div>
            </div>
          </div>
          <div class="reg-card" style="border-color:#1e293b; background:rgba(15,23,42,0.4); padding:10px; border-radius:4px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <strong style="color:#f8fafc; font-size:13px;">Elena Rostova</strong>
              <span class="reg-id-badge" style="color:#10b981;">REQ-1003</span>
            </div>
            <div style="font-size:11.5px; color:#94a3b8; line-height:1.5;">
              <div>Phone: <strong>9823456789</strong> &bull; Fri, 2026-11-27</div>
              <div>Seating: <strong>10 Tables &bull; 60 Seats</strong> (Floor 1)</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  </main>
`;
fs.writeFileSync(path.join(STAGES_DIR, '06_exp3_dashboard_list.html'), wrapStage('REST CRUD & 5-POINT ALTERATIONS WORKSTATION', 'EXP 3 : DASHBOARD LISTING LOADED BOOKINGS', '<div class="hud-item"><span class="hud-label">VIEW</span><span class="hud-val">ALL BOOKINGS (3)</span></div>', stage06Content, 'Exp 3'));

// -------------------------------------------------------------
// Stage 07: 07_exp3_update_operation.png
// -------------------------------------------------------------
const stage07Content = `
  <div class="param-ribbon">
    <div class="ribbon-item"><span>Target:</span><span class="ribbon-val" style="color:#f59e0b;">REQ-1001 (Altered Copy)</span></div>
    <div class="ribbon-item"><span>New Tables:</span><span class="ribbon-val">12 Tables (+2)</span></div>
    <div class="ribbon-item"><span>New Length:</span><span class="ribbon-val">20m (+2m)</span></div>
    <div class="ribbon-item"><span>Updated Seating:</span><span class="ribbon-val" style="color:#10b981;">72 Seats</span></div>
  </div>
  <main class="cad-workspace-body">
    <aside class="cad-dock cad-dock-left">
      <div class="dock-panel">
        <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 4px; padding: 12px; margin-bottom: 12px; font-size: 13px; color: #10b981;">
          <strong>[SUCCESS]</strong> Alterations saved to Exp 3 JSON!<br />
          Registration <strong>REQ-1001</strong> updated.<br />
          Tables: 12 &bull; Total Chairs: 72.<br />
          Exp 2 baseline remains untouched.
        </div>
        <form>
          <div class="form-grid-2">
            <div class="form-group"><label class="form-label"><span>Customer Name</span></label><input type="text" class="form-input" value="Ishan Timalsina" /></div>
            <div class="form-group"><label class="form-label"><span>Phone</span></label><input type="tel" class="form-input" value="9876543210" /></div>
          </div>
          <div class="form-grid-2">
            <div class="form-group"><label class="form-label"><span>Hall Width</span></label><input type="number" class="form-input" value="24" /></div>
            <div class="form-group"><label class="form-label"><span>Hall Length</span></label><input type="number" class="form-input" value="20" style="border-color:#f59e0b;" /></div>
          </div>
          <div class="form-grid-2">
            <div class="form-group"><label class="form-label"><span>Tables Count</span></label><input type="number" class="form-input" value="12" style="border-color:#f59e0b;" /></div>
            <div class="form-group"><label class="form-label"><span>Chairs / Table</span></label><input type="number" class="form-input" value="6" /></div>
          </div>
          <button type="button" class="btn-submit-booking" style="background:#f59e0b; color:#2e1700; margin-top:12px;">Save Alterations to Exp 3 JSON</button>
        </form>
      </div>
    </aside>
    <section class="cad-viewport">
      <div style="padding: 12px 24px; background: #0f172a; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; font-weight: 700; color: #f59e0b;">[ALTERED BLUEPRINT] REQ-1001 : Ishan Timalsina (Expanded Layout)</span>
        <span style="font-family: monospace; font-size: 12px; color: #10b981;">12 Tables &bull; 72 Seats &bull; 24m × 20m</span>
      </div>
      <div style="flex:1; display:flex; align-items:center; justify-content:center; padding: 24px;">
        <div style="width: 760px; height: 500px; border: 2px solid #f59e0b; background: rgba(15, 23, 42, 0.6); display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(3, 1fr); gap: 14px; padding: 20px;">
          ${renderTablesGrid(12, 6)}
        </div>
      </div>
    </section>
    <aside class="cad-dock cad-dock-right">
      <div class="dock-panel">
        <div class="dock-panel-header"><div class="panel-title"><span>Altered Record Details</span></div><span class="panel-badge" style="color:#f59e0b;">Exp 3 Altered</span></div>
        <div class="reg-card is-active-edit" style="border-color:#f59e0b; background:rgba(245,158,11,0.05); padding:12px; border-radius:4px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <strong style="color:#f8fafc; font-size:14px;">Ishan Timalsina</strong>
            <span class="reg-altered-badge" style="background:rgba(245,158,11,0.15); color:#f59e0b; border:1px solid rgba(245,158,11,0.3); padding:2px 6px; border-radius:4px; font-size:11px;">Altered in Exp 3</span>
          </div>
          <div style="font-size:12px; color:#94a3b8; line-height:1.6;">
            <div>Original Seating: <span style="text-decoration:line-through;">10 Tables • 60 Seats</span></div>
            <div>Altered Seating: <strong style="color:#10b981;">12 Tables • 72 Seats</strong></div>
            <div>Original Dimensions: <span style="text-decoration:line-through;">24m × 18m</span></div>
            <div>Altered Dimensions: <strong style="color:#f59e0b;">24m × 20m (480 m²)</strong></div>
          </div>
        </div>
      </div>
    </aside>
  </main>
`;
fs.writeFileSync(path.join(STAGES_DIR, '07_exp3_update_operation.html'), wrapStage('REST CRUD & 5-POINT ALTERATIONS WORKSTATION', 'EXP 3 : RECORD UPDATE & EXPANSION CONFIRMATION', '<div class="hud-item"><span class="hud-label">ACTION</span><span class="hud-val text-amber">RECORD UPDATED</span></div>', stage07Content, 'Exp 3'));

// -------------------------------------------------------------
// Stage 08: 08_exp3_alter_operation.png
// -------------------------------------------------------------
const stage08Content = `
  <div class="param-ribbon">
    <div class="ribbon-item"><span>Target:</span><span class="ribbon-val">REQ-1001</span></div>
    <div class="ribbon-item"><span>Schema Action:</span><span class="ribbon-val" style="color:#38bdf8;">Add Dynamic Column</span></div>
    <div class="ribbon-item"><span>Added Property:</span><span class="ribbon-val" style="color:#10b981;">Catering Tier</span></div>
    <div class="ribbon-item"><span>Added Property:</span><span class="ribbon-val" style="color:#38bdf8;">Event Type</span></div>
  </div>
  <main class="cad-workspace-body">
    <aside class="cad-dock cad-dock-left">
      <div class="dock-panel">
        <div style="background: rgba(56, 189, 248, 0.12); border: 1px solid rgba(56, 189, 248, 0.4); border-radius: 4px; padding: 12px; margin-bottom: 12px; font-size: 13px; color: #38bdf8;">
          <strong>[SCHEMA ALTERATION]</strong> Dynamic Properties Attached!<br />
          Saved to: <code>Exp3/altered_bookings.json</code>
        </div>
        <div style="font-size:12px; font-weight:700; color:#38bdf8; margin-bottom:8px; text-transform:uppercase;">Dynamic Custom Attributes (Exp 3)</div>
        <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
          <div style="display:flex; gap:8px; align-items:center; background:#1e293b; padding:6px 10px; border-radius:4px; border:1px solid #334155;">
            <span style="font-size:12px; color:#38bdf8; width:110px; font-weight:bold;">Catering Tier</span>
            <input type="text" class="form-input" value="Executive Silver" readonly style="flex:1; height:28px; font-size:12px;" />
          </div>
          <div style="display:flex; gap:8px; align-items:center; background:#1e293b; padding:6px 10px; border-radius:4px; border:1px solid #334155;">
            <span style="font-size:12px; color:#38bdf8; width:110px; font-weight:bold;">Event Type</span>
            <input type="text" class="form-input" value="Annual Tech Gala" readonly style="flex:1; height:28px; font-size:12px;" />
          </div>
        </div>
        <button type="button" class="btn-submit-booking" style="background:#0284c7; color:#fff;">+ Add Another Dynamic Property</button>
      </div>
    </aside>
    <section class="cad-viewport">
      <div style="padding: 12px 24px; background: #0f172a; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; font-weight: 700; color: #38bdf8;">[DYNAMIC SCHEMA PREVIEW] REQ-1001 : Ishan Timalsina</span>
        <span style="font-family: monospace; font-size: 12px; color: #38bdf8;">Dynamic Properties Active</span>
      </div>
      <div style="flex:1; display:flex; align-items:center; justify-content:center; padding: 24px;">
        <div style="width: 760px; height: 500px; border: 2px solid #38bdf8; background: rgba(15, 23, 42, 0.6); display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(3, 1fr); gap: 14px; padding: 20px;">
          ${renderTablesGrid(12, 6)}
        </div>
      </div>
    </section>
    <aside class="cad-dock cad-dock-right">
      <div class="dock-panel">
        <div class="dock-panel-header"><div class="panel-title"><span>Registry Card with Dynamic Tags</span></div></div>
        <div class="reg-card is-active-edit" style="border-color:#38bdf8; background:rgba(56,189,248,0.05); padding:12px; border-radius:4px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
            <strong style="color:#f8fafc; font-size:14px;">Ishan Timalsina</strong>
            <span class="reg-id-badge" style="color:#38bdf8;">REQ-1001</span>
          </div>
          <div style="font-size:12px; color:#94a3b8; line-height:1.6; margin-bottom:8px;">
            <div>Phone: <strong>9876543210</strong> &bull; Sat, 2026-11-28</div>
            <div>Seating: <strong>12 Tables • 72 Seats</strong> (24m × 20m)</div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px; padding-top:6px; border-top:1px solid #334155;">
            <span style="font-size:11px; font-family:monospace; background:rgba(56,189,248,0.15); color:#38bdf8; border:1px solid rgba(56,189,248,0.3); padding:2px 8px; border-radius:3px;">
              Catering Tier: Executive Silver
            </span>
            <span style="font-size:11px; font-family:monospace; background:rgba(56,189,248,0.15); color:#38bdf8; border:1px solid rgba(56,189,248,0.3); padding:2px 8px; border-radius:3px;">
              Event Type: Annual Tech Gala
            </span>
          </div>
        </div>
      </div>
    </aside>
  </main>
`;
fs.writeFileSync(path.join(STAGES_DIR, '08_exp3_alter_operation.html'), wrapStage('REST CRUD & 5-POINT ALTERATIONS WORKSTATION', 'EXP 3 : DYNAMIC CUSTOM SCHEMA ATTRIBUTES', '<div class="hud-item"><span class="hud-label">ALTER</span><span class="hud-val text-cyan">2 CUSTOM FIELDS</span></div>', stage08Content, 'Exp 3'));

// -------------------------------------------------------------
// Stage 09: 09_exp3_delete_operation.png
// -------------------------------------------------------------
const stage09Content = `
  <div class="param-ribbon">
    <div class="ribbon-item"><span>Action:</span><span class="ribbon-val" style="color:#f43f5e;">Delete / Revert</span></div>
    <div class="ribbon-item"><span>Target:</span><span class="ribbon-val">REQ-1001 (Altered Copy)</span></div>
    <div class="ribbon-item"><span>Result:</span><span class="ribbon-val" style="color:#10b981;">Reverted to Exp 2 Baseline</span></div>
    <div class="ribbon-item"><span>Integrity:</span><span class="ribbon-val">Exp 2 Pristine</span></div>
  </div>
  <main class="cad-workspace-body">
    <aside class="cad-dock cad-dock-left">
      <div class="dock-panel">
        <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 4px; padding: 12px; margin-bottom: 12px; font-size: 13px; color: #10b981;">
          <strong>[SUCCESS]</strong> Altered copy of REQ-1001 removed from Exp 3!<br />
          Registration has reverted to its original Exp 2 baseline parameters.<br />
          Exp 2 original file remains untouched.
        </div>
        <div style="font-size:12px; color:#94a3b8; line-height:1.6;">
          <div>Baseline Reversion Summary:</div>
          <div>• Tables: Reverted to <strong>10 Tables</strong></div>
          <div>• Total Chairs: Reverted to <strong>60 Seats</strong></div>
          <div>• Spatial Area: Reverted to <strong>24m × 18m</strong></div>
          <div>• Dynamic Properties: Removed from <code>altered_bookings.json</code></div>
        </div>
      </div>
    </aside>
    <section class="cad-viewport">
      <div style="padding: 12px 24px; background: #0f172a; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; font-weight: 700; color: #38bdf8;">[REVERTED BLUEPRINT] REQ-1001 : Ishan Timalsina (Exp 2 Baseline)</span>
        <span style="font-family: monospace; font-size: 12px; color: #10b981;">Status: Restored to Baseline</span>
      </div>
      <div style="flex:1; display:flex; align-items:center; justify-content:center; padding: 24px;">
        <div style="width: 720px; height: 480px; border: 2px solid #38bdf8; background: rgba(15, 23, 42, 0.6); display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: repeat(2, 1fr); gap: 16px; padding: 24px;">
          ${renderTablesGrid(10, 6)}
        </div>
      </div>
    </section>
    <aside class="cad-dock cad-dock-right">
      <div class="dock-panel">
        <div class="dock-panel-header"><div class="panel-title"><span>Updated Registry List</span></div><span class="panel-badge" style="color:#10b981;">Baseline Restored</span></div>
        <div class="reg-card" style="border-color:#38bdf8; background:rgba(56,189,248,0.05); padding:12px; border-radius:4px;">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <strong style="color:#f8fafc; font-size:14px;">Ishan Timalsina</strong>
            <span class="reg-id-badge" style="color:#38bdf8;">Exp 2 Baseline</span>
          </div>
          <div style="font-size:12px; color:#94a3b8; line-height:1.6;">
            <div>Phone: <strong>9876543210</strong> &bull; Sat, 2026-11-28</div>
            <div>Seating: <strong>10 Tables • 60 Total Seats</strong></div>
            <div>Source: <code>Exp2/bookings.json</code></div>
          </div>
        </div>
      </div>
    </aside>
  </main>
`;
fs.writeFileSync(path.join(STAGES_DIR, '09_exp3_delete_operation.html'), wrapStage('REST CRUD & 5-POINT ALTERATIONS WORKSTATION', 'EXP 3 : RECORD DELETION & BASELINE REVERSION', '<div class="hud-item"><span class="hud-label">STATUS</span><span class="hud-val text-green">REVERTED TO BASELINE</span></div>', stage09Content, 'Exp 3'));

// -------------------------------------------------------------
// Stage 10: 10_exp3_altered_json.png
// -------------------------------------------------------------
const stage10Content = `
  <div style="flex:1; display:flex; gap:16px; padding:16px; overflow:hidden;">
    <div class="editor-wrapper" style="flex:1; margin:0;">
      <div class="editor-header">
        <div class="editor-tab">Exp3/altered_bookings.json</div>
        <span style="font-size: 12px; color: #8b949e;">Dynamic Properties Schema Store</span>
      </div>
      <div class="editor-body">
        <div><span class="ln">1</span>[</div>
        <div><span class="ln">2</span>  {</div>
        <div><span class="ln">3</span>    <span class="prop">"reqId"</span>: <span class="str">"REQ-1001"</span>,</div>
        <div><span class="ln">4</span>    <span class="prop">"customProperties"</span>: {</div>
        <div><span class="ln">5</span>      <span class="prop">"Catering Tier"</span>: <span class="str">"Executive Silver"</span>,</div>
        <div><span class="ln">6</span>      <span class="prop">"Event Type"</span>: <span class="str">"Annual Tech Gala"</span>,</div>
        <div><span class="ln">7</span>      <span class="prop">"VIP Access"</span>: <span class="str">"All Access Tier 1"</span></div>
        <div><span class="ln">8</span>    }</div>
        <div><span class="ln">9</span>  }</div>
        <div><span class="ln">10</span>]</div>
      </div>
    </div>
    <div class="editor-wrapper" style="flex:1; margin:0;">
      <div class="editor-header">
        <div class="editor-tab">Exp3/bookings.json</div>
        <span style="font-size: 12px; color: #8b949e;">Altered Records &amp; New Exp 3 Creations</span>
      </div>
      <div class="editor-body">
        <div><span class="ln">1</span>[</div>
        <div><span class="ln">2</span>  {</div>
        <div><span class="ln">3</span>    <span class="prop">"reqId"</span>: <span class="str">"REQ-1001"</span>,</div>
        <div><span class="ln">4</span>    <span class="prop">"name"</span>: <span class="str">"Ishan Timalsina"</span>,</div>
        <div><span class="ln">5</span>    <span class="prop">"phone"</span>: <span class="str">"9876543210"</span>,</div>
        <div><span class="ln">6</span>    <span class="prop">"date"</span>: <span class="str">"2026-11-28"</span>,</div>
        <div><span class="ln">7</span>    <span class="prop">"day"</span>: <span class="str">"Saturday"</span>,</div>
        <div><span class="ln">8</span>    <span class="prop">"hallDimension"</span>: <span class="str">"24m × 20m"</span>,</div>
        <div><span class="ln">9</span>    <span class="prop">"hallWidth"</span>: <span class="num">24</span>,</div>
        <div><span class="ln">10</span>    <span class="prop">"hallLength"</span>: <span class="num">20</span>,</div>
        <div><span class="ln">11</span>    <span class="prop">"tables"</span>: <span class="num">12</span>,</div>
        <div><span class="ln">12</span>    <span class="prop">"chairs"</span>: <span class="num">6</span>,</div>
        <div><span class="ln">13</span>    <span class="prop">"totalChairs"</span>: <span class="num">72</span>,</div>
        <div><span class="ln">14</span>    <span class="prop">"isAltered"</span>: <span class="kw">true</span>,</div>
        <div><span class="ln">15</span>    <span class="prop">"updatedAt"</span>: <span class="str">"2026-11-19T22:35:00.000Z"</span></div>
        <div><span class="ln">16</span>  }</div>
        <div><span class="ln">17</span>]</div>
      </div>
    </div>
  </div>
`;
fs.writeFileSync(path.join(STAGES_DIR, '10_exp3_altered_json.html'), wrapStage('CODE EDITOR : Exp3 Altered & Dynamic JSON Stores', 'EXP 3 DUAL STORAGE ARCHITECTURE', '<div class="hud-item"><span class="hud-label">FILES</span><span class="hud-val">altered_bookings.json + bookings.json</span></div>', stage10Content, 'Exp 3'));

console.log('Stages 01 through 10 successfully generated.');
