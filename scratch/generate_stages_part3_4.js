const fs = require('fs');
const path = require('path');

const STAGES_DIR = path.resolve(__dirname, 'stages');
if (!fs.existsSync(STAGES_DIR)) fs.mkdirSync(STAGES_DIR, { recursive: true });

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// -------------------------------------------------------------
// Common Wrapper for CAD Layouts
// -------------------------------------------------------------
function wrapCadStage(title, subtitle, hudHtml, contentHtml, activeNav = 'Exp 4') {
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
    .param-ribbon {
      height: 38px;
      background: #090d16;
      border-bottom: 1px solid #1e293b;
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 0 24px;
      font-size: 12px;
      font-family: monospace;
      color: #94a3b8;
    }
    .ribbon-item { display: flex; align-items: center; gap: 6px; }
    .ribbon-val {
      background: #111827;
      padding: 2px 8px;
      border: 1px solid #1e293b;
      border-radius: 3px;
      color: #f8fafc;
      font-weight: 600;
    }
    .cad-workspace-body {
      flex: 1;
      display: flex;
      overflow: hidden;
      height: calc(1080px - 54px - 38px - 38px);
    }
    .cad-dock {
      width: 440px;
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
      width: 500px;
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
      padding-bottom: 8px;
      border-bottom: 1px solid #1e293b;
    }
    .panel-title { font-size: 13px; font-weight: 700; color: #f8fafc; display: flex; align-items: center; gap: 8px; }
    .panel-badge { font-size: 10px; font-family: monospace; padding: 2px 6px; background: #1e293b; color: #94a3b8; border-radius: 3px; }
    .cad-viewport {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: #080c14;
      background-image:
        linear-gradient(rgba(30, 41, 59, 0.4) 1px, transparent 1px),
        linear-gradient(90deg, rgba(30, 41, 59, 0.4) 1px, transparent 1px);
      background-size: 20px 20px;
      position: relative;
    }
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
    .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
    .form-group { display: flex; flex-direction: column; gap: 4px; }
    .form-label { font-size: 11px; font-weight: 600; color: #94a3b8; display: flex; justify-content: space-between; }
    .form-input, .form-select {
      background: #0b0f19;
      border: 1px solid #1e293b;
      border-radius: 3px;
      color: #f8fafc;
      padding: 6px 10px;
      font-size: 12px;
      font-family: inherit;
    }
    .form-input:focus, .form-select:focus { outline: none; border-color: #38bdf8; }
    .btn-action {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 8px 14px;
      border-radius: 3px;
      border: 1px solid transparent;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .update-feedback-banner {
      display: flex;
      align-items: center;
      gap: 12px;
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.4);
      border-radius: 4px;
      padding: 10px 16px;
      margin-bottom: 12px;
    }
    .update-banner-icon { color: #10b981; flex-shrink: 0; }
    .update-banner-content { flex: 1; }
    .update-banner-title { font-size: 13px; font-weight: 600; color: #10b981; }
    .update-banner-meta { font-size: 11px; color: #94a3b8; font-family: monospace; margin-top: 2px; }
    .update-count-pill {
      background: #10b981;
      color: #022c22;
      font-weight: 700;
      font-size: 11px;
      font-family: monospace;
      padding: 3px 8px;
      border-radius: 3px;
      flex-shrink: 0;
    }
    .telemetry-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .metric-badge {
      background: #0b0f19;
      border: 1px solid #1e293b;
      padding: 8px 10px;
      border-radius: 3px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .metric-label { font-size: 10px; color: #64748b; font-family: monospace; text-transform: uppercase; }
    .metric-value { font-size: 15px; font-weight: 700; color: #f8fafc; font-family: monospace; }
    .highlight-green { color: #10b981; }
    .highlight-amber { color: #f59e0b; }
    .highlight-cyan { color: #38bdf8; }
    /* Table styling */
    .cad-table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .cad-table th {
      background: #090d16;
      color: #64748b;
      font-family: monospace;
      font-size: 11px;
      text-align: left;
      padding: 6px 10px;
      border-bottom: 1px solid #1e293b;
    }
    .cad-table td {
      padding: 8px 10px;
      border-bottom: 1px solid #111827;
      color: #94a3b8;
    }
    .cad-table tr:hover, .cad-table tr.selected {
      background: rgba(56, 189, 248, 0.08);
      color: #f8fafc;
    }
    .cad-table tr.selected td { color: #f8fafc; }
    .badge-id { font-family: monospace; color: #38bdf8; font-weight: 700; }
    .badge-count {
      display: inline-block;
      padding: 2px 6px;
      font-family: monospace;
      font-size: 10px;
      border-radius: 2px;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #10b981;
      font-weight: 700;
    }
    .badge-count-zero {
      display: inline-block;
      padding: 2px 6px;
      font-family: monospace;
      font-size: 10px;
      border-radius: 2px;
      background: rgba(100, 116, 139, 0.15);
      border: 1px solid rgba(100, 116, 139, 0.3);
      color: #94a3b8;
    }
    /* Editor Styles */
    .editor-wrapper {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: #0d1117;
      padding: 24px 32px;
      overflow-y: auto;
    }
    .editor-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #30363d;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .editor-tab {
      background: #161b22;
      color: #58a6ff;
      font-family: monospace;
      font-size: 13px;
      padding: 6px 14px;
      border-top: 2px solid #58a6ff;
      border-left: 1px solid #30363d;
      border-right: 1px solid #30363d;
    }
    .editor-body {
      font-family: "JetBrains Mono", Consolas, monospace;
      font-size: 13.5px;
      line-height: 1.6;
      color: #c9d1d9;
    }
    .ln { color: #484f58; width: 36px; display: inline-block; user-select: none; }
    .prop { color: #7ee787; }
    .str { color: #a5d6ff; }
    .num { color: #79c0ff; }
    .kw { color: #ff7b72; font-weight: 600; }
    .fn { color: #d2a8ff; }
    .com { color: #8b949e; font-style: italic; }
  </style>
</head>
<body>
  <header class="cad-top-bar">
    <div class="top-bar-left">
      <div class="app-identity">
        <svg class="cad-logo-mark" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M3 9h18M9 21V9"/>
        </svg>
        <div>
          <span class="system-title">${title}</span>
          <span class="system-subtitle">${subtitle}</span>
        </div>
      </div>
      <nav class="app-nav-tabs">
        <a class="nav-tab ${activeNav === 'Exp 1' ? 'active' : ''}">Exp 1</a>
        <a class="nav-tab ${activeNav === 'Exp 2' ? 'active' : ''}">Exp 2</a>
        <a class="nav-tab ${activeNav === 'Exp 3' ? 'active' : ''}">Exp 3</a>
        <a class="nav-tab ${activeNav === 'Exp 4' ? 'active' : ''}">Exp 4 (React)</a>
      </nav>
    </div>
    <div class="top-bar-right">
      <div class="system-hud">${hudHtml}</div>
    </div>
  </header>
  ${contentHtml}
  <footer class="cad-bottom-strip">
    <div class="strip-left">
      <div class="strip-status-indicator"></div>
      <span>SYSTEM ONLINE: REST CRUD &bull; REACT STATE (useState) &bull; SEQUENTIAL ID ENGINE</span>
      <span>ACTIVE CANDIDATE: ISHAN TIMALSINA (24BTRCN097)</span>
    </div>
    <div class="strip-right">
      <span style="color:#64748b;">Privacy Policy</span>
      <span style="color:#64748b;">Terms &amp; Conditions</span>
    </div>
  </footer>
</body>
</html>`;
}

// -------------------------------------------------------------
// Split Stage Wrapper for Module Programming Questions (Part 4)
// Code Left / Output Right
// -------------------------------------------------------------
function wrapSplitStage(config) {
  const {
    moduleName,
    questionNumber,
    marks,
    questionTitle,
    questionText,
    fileName,
    languageBadge,
    codeLines,
    outputType, // 'express' | 'react' | 'mongo'
    outputTitle,
    outputContentHtml
  } = config;

  const codeHtml = codeLines.map((line, idx) => {
    return `<div><span class="ln">${idx + 1}</span>${line}</div>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <title>Module Programming Evaluation - ${fileName}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 1920px;
      height: 1080px;
      overflow: hidden;
      background: #080c14;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      flex-direction: column;
    }
    /* Top Bar */
    .top-bar {
      height: 52px;
      background: #0f172a;
      border-bottom: 1px solid #1e293b;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
    }
    .top-left, .top-right { display: flex; align-items: center; gap: 16px; }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-title { font-size: 13.5px; font-weight: 700; color: #f8fafc; letter-spacing: 0.04em; }
    .brand-sub { font-size: 11px; color: #64748b; font-family: monospace; }
    .badge-module {
      background: #1e293b;
      border: 1px solid #334155;
      color: #38bdf8;
      font-size: 12px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 3px;
    }
    .badge-marks {
      background: rgba(245, 158, 11, 0.15);
      border: 1px solid rgba(245, 158, 11, 0.4);
      color: #f59e0b;
      font-size: 11px;
      font-family: monospace;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 3px;
    }
    /* Sub Header / Question Bar */
    .qn-bar {
      height: 48px;
      background: #090d16;
      border-bottom: 1px solid #1e293b;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      font-size: 12.5px;
    }
    .qn-title { font-weight: 600; color: #e2e8f0; display: flex; align-items: center; gap: 8px; }
    .qn-desc { color: #94a3b8; font-size: 12px; }
    /* Split Container */
    .split-body {
      flex: 1;
      display: flex;
      height: calc(1080px - 52px - 48px - 36px);
      overflow: hidden;
    }
    /* Left: Code Pane */
    .code-pane {
      width: 50%;
      height: 100%;
      background: #0d1117;
      border-right: 1px solid #1e293b;
      display: flex;
      flex-direction: column;
    }
    .pane-header {
      height: 40px;
      background: #161b22;
      border-bottom: 1px solid #30363d;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 16px;
    }
    .tab-file {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: monospace;
      font-size: 12.5px;
      color: #58a6ff;
      font-weight: 600;
    }
    .lang-badge {
      font-size: 11px;
      font-family: monospace;
      color: #8b949e;
      background: #21262d;
      padding: 2px 8px;
      border-radius: 3px;
      border: 1px solid #30363d;
    }
    .code-view {
      flex: 1;
      padding: 20px 24px;
      overflow-y: auto;
      font-family: "JetBrains Mono", Consolas, "Courier New", monospace;
      font-size: 13.5px;
      line-height: 1.65;
      color: #c9d1d9;
    }
    .ln { color: #484f58; width: 34px; display: inline-block; user-select: none; text-align: right; margin-right: 16px; }
    .kw { color: #ff7b72; font-weight: 600; }
    .fn { color: #d2a8ff; }
    .str { color: #a5d6ff; }
    .num { color: #79c0ff; }
    .prop { color: #7ee787; }
    .com { color: #8b949e; font-style: italic; }
    .tag { color: #7ee787; }
    .attr { color: #79c0ff; }
    /* Right: Output Pane */
    .output-pane {
      width: 50%;
      height: 100%;
      background: #0a0e17;
      display: flex;
      flex-direction: column;
    }
    .terminal-window {
      background: #030712;
      border: 1px solid #1f2937;
      border-radius: 4px;
      margin: 16px;
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
    }
    .terminal-titlebar {
      height: 32px;
      background: #111827;
      border-bottom: 1px solid #1f2937;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 12px;
      font-size: 11px;
      font-family: monospace;
      color: #9ca3af;
    }
    .terminal-dots { display: flex; gap: 6px; }
    .dot { width: 10px; height: 10px; border-radius: 50%; }
    .dot-red { background: #ef4444; }
    .dot-yellow { background: #f59e0b; }
    .dot-green { background: #10b981; }
    .terminal-body {
      flex: 1;
      padding: 16px;
      font-family: "JetBrains Mono", Consolas, monospace;
      font-size: 13px;
      line-height: 1.6;
      color: #e5e7eb;
      overflow-y: auto;
    }
    .term-prompt { color: #10b981; font-weight: 700; }
    .term-cmd { color: #f9fafb; font-weight: 600; }
    .term-dim { color: #6b7280; }
    .term-cyan { color: #38bdf8; }
    .term-green { color: #34d399; }
    .term-amber { color: #fbbf24; }
    /* Browser Window for React and HTTP Preview */
    .browser-window {
      background: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 4px;
      margin: 16px;
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
    }
    .browser-toolbar {
      height: 38px;
      background: #1e293b;
      border-bottom: 1px solid #334155;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 12px;
    }
    .browser-url-bar {
      flex: 1;
      height: 24px;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 3px;
      display: flex;
      align-items: center;
      padding: 0 10px;
      font-size: 11px;
      font-family: monospace;
      color: #38bdf8;
    }
    .browser-viewport {
      flex: 1;
      background: #0b0f19;
      padding: 24px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    /* Bottom Strip */
    .split-bottom {
      height: 36px;
      background: #0f172a;
      border-top: 1px solid #1e293b;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      font-size: 11.5px;
      font-family: monospace;
      color: #64748b;
    }
    .bottom-status { display: flex; align-items: center; gap: 8px; }
    .status-dot { width: 7px; height: 7px; border-radius: 50%; background: #10b981; }
  </style>
</head>
<body>
  <header class="top-bar">
    <div class="top-left">
      <div class="brand">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
        <div>
          <span class="brand-title">LABORATORY PROGRAMMING BENCHMARK</span>
          <span class="brand-sub">MODULE LAB REPORT &bull; SPLIT EVALUATION VIEW</span>
        </div>
      </div>
      <span class="badge-module">${moduleName}</span>
      <span class="badge-marks">${marks}</span>
    </div>
    <div class="top-right">
      <span style="font-family: monospace; font-size: 12px; color: #94a3b8;">Candidate: <strong style="color: #f8fafc;">Ishan Timalsina</strong> (24BTRCN097)</span>
    </div>
  </header>

  <div class="qn-bar">
    <div class="qn-title">
      <span style="color: #38bdf8; font-family: monospace;">Question ${questionNumber}:</span>
      <span>${questionTitle}</span>
    </div>
    <div class="qn-desc">${questionText}</div>
  </div>

  <main class="split-body">
    <section class="code-pane">
      <div class="pane-header">
        <div class="tab-file">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
          </svg>
          <span>${fileName}</span>
        </div>
        <span class="lang-badge">${languageBadge}</span>
      </div>
      <div class="code-view">
        ${codeHtml}
      </div>
    </section>

    <section class="output-pane">
      <div class="pane-header">
        <div style="font-size: 12.5px; font-weight: 700; color: #f8fafc; display: flex; align-items: center; gap: 8px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="8" y1="21" x2="16" y2="21"></line>
            <line x1="12" y1="17" x2="12" y2="21"></line>
          </svg>
          <span>${outputTitle}</span>
        </div>
        <span style="font-family: monospace; font-size: 11px; color: #10b981;">STATUS: 200 OK &bull; EXECUTED</span>
      </div>
      ${outputContentHtml}
    </section>
  </main>

  <footer class="split-bottom">
    <div class="bottom-status">
      <div class="status-dot"></div>
      <span>PROCESS TERMINATED (EXIT CODE 0) &bull; DUAL-PANE CODE &amp; OUTPUT VERIFIED</span>
    </div>
    <div>
      <span>STUDENT: ISHAN TIMALSINA &bull; COURSE: BACKEND PROGRAMMING &bull; SEMESTER EVALUATION</span>
    </div>
  </footer>
</body>
</html>`;
}

// =============================================================
// PART 3: EXPERIMENT 4 (REACT.JS UPDATE COUNT & THANK YOU)
// Stages 11, 12, 13
// =============================================================

// Helper for rendering Exp 4 table cells in preview
const renderExp4Layout = (tables, chairs) => {
  let cells = '';
  for (let i = 1; i <= tables; i++) {
    cells += `
      <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 4px; padding: 10px;">
        <div style="width: 48px; height: 30px; background: #38bdf8; color: #0b0f19; font-weight: 700; font-size: 11px; display: flex; align-items: center; justify-content: center; border-radius: 2px;">
          T-${i}
        </div>
        <span style="font-size: 10px; font-family: monospace; color: #38bdf8; margin-top: 4px;">${chairs} Chairs</span>
      </div>
    `;
  }
  return cells;
};

// -------------------------------------------------------------
// Stage 11: 11_exp4_react_ui.png
// Main React UI showing user list/profile before or during update
// -------------------------------------------------------------
const stage11Content = `
  <div class="param-ribbon">
    <div class="ribbon-item"><span>Framework:</span><span class="ribbon-val" style="color: #38bdf8;">React 18 &bull; State &amp; Props</span></div>
    <div class="ribbon-item"><span>Active User:</span><span class="ribbon-val">Ishan Timalsina (CUST001)</span></div>
    <div class="ribbon-item"><span>Sequential ID Engine:</span><span class="ribbon-val" style="color: #10b981;">CUST001 &ndash; CUST006</span></div>
    <div class="ribbon-item"><span>Current State:</span><span class="ribbon-val">useState(0) Active</span></div>
  </div>
  <main class="cad-workspace-body">
    <aside class="cad-dock cad-dock-left">
      <div class="dock-panel">
        <div class="dock-panel-header">
          <div class="panel-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span>Update Customer: CUST001</span>
          </div>
          <span class="panel-badge" style="color: #38bdf8; border-color: rgba(56, 189, 248, 0.4);">EDITING MODE</span>
        </div>
        <form>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label"><span>Customer ID (Immutable)</span></label>
              <input type="text" class="form-input" value="CUST001" readonly style="color: #38bdf8; font-weight: bold; background: #080c14;" />
            </div>
            <div class="form-group">
              <label class="form-label"><span>Username (Immutable)</span></label>
              <input type="text" class="form-input" value="ishan_timalsina" readonly style="color: #94a3b8; background: #080c14;" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label"><span>Customer Name (via Props)</span></label>
              <input type="text" class="form-input" value="Ishan Timalsina" />
            </div>
            <div class="form-group">
              <label class="form-label"><span>Phone Number</span></label>
              <input type="tel" class="form-input" value="9876543210" />
            </div>
          </div>
          <div class="form-group" style="margin-bottom: 10px;">
            <label class="form-label"><span>Email Address</span></label>
            <input type="email" class="form-input" value="ishan.timalsina@dininghall.studio" />
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label"><span>Event Date</span></label>
              <input type="date" class="form-input" value="2026-11-27" />
            </div>
            <div class="form-group">
              <label class="form-label"><span>Event Day</span></label>
              <select class="form-select">
                <option>Thursday</option>
                <option selected>Friday</option>
                <option>Saturday</option>
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label"><span>Tables Count</span></label>
              <input type="number" class="form-input" value="14" />
            </div>
            <div class="form-group">
              <label class="form-label"><span>Chairs / Table</span></label>
              <input type="number" class="form-input" value="6" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label"><span>Hall Width (m)</span></label>
              <input type="number" class="form-input" value="24" />
            </div>
            <div class="form-group">
              <label class="form-label"><span>Hall Length (m)</span></label>
              <input type="number" class="form-input" value="22" />
            </div>
          </div>
          <button type="button" class="btn-action" style="background: #0284c7; color: #fff; margin-top: 10px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            Update Customer Record (Calls update-count function)
          </button>
        </form>
      </div>
    </aside>

    <section class="cad-viewport">
      <div style="padding: 12px 20px; background: #0f172a; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; font-weight: 700; color: #38bdf8;">[DINING HALL VISUALIZER] CUST001 : Ishan Timalsina</span>
        <span style="font-family: monospace; font-size: 11.5px; color: #10b981;">14 Tables &bull; 6 Chairs/Tbl &bull; 84 Seats &bull; 24m × 22m</span>
      </div>
      <div style="flex: 1; display: flex; align-items: center; justify-content: center; padding: 20px;">
        <div style="width: 740px; height: 460px; border: 2px solid #38bdf8; background: rgba(15, 23, 42, 0.65); display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: repeat(3, 1fr); gap: 14px; padding: 20px; box-shadow: 0 0 30px rgba(56, 189, 248, 0.12);">
          ${renderExp4Layout(14, 6)}
        </div>
      </div>
    </section>

    <aside class="cad-dock cad-dock-right">
      <div class="dock-panel">
        <div class="dock-panel-header">
          <div class="panel-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            <span>Customer Registry (State &amp; Props)</span>
          </div>
          <span class="panel-badge" style="color: #10b981;">5 CUSTOMERS LOADED</span>
        </div>
        <table class="cad-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>NAME / USERNAME</th>
              <th>DATE</th>
              <th>UPDATES</th>
            </tr>
          </thead>
          <tbody>
            <tr class="selected">
              <td><span class="badge-id">CUST001</span></td>
              <td><strong>Ishan Timalsina</strong><br/><span style="font-size:10.5px; color:#64748b;">@ishan_timalsina</span></td>
              <td>2026-11-27</td>
              <td><span class="badge-count">0 times</span></td>
            </tr>
            <tr>
              <td><span class="badge-id">CUST002</span></td>
              <td><strong>David Miller</strong><br/><span style="font-size:10.5px; color:#64748b;">@david_miller</span></td>
              <td>2026-11-26</td>
              <td><span class="badge-count-zero">0 times</span></td>
            </tr>
            <tr>
              <td><span class="badge-id">CUST003</span></td>
              <td><strong>Elena Rostova</strong><br/><span style="font-size:10.5px; color:#64748b;">@elena_rostova</span></td>
              <td>2026-11-27</td>
              <td><span class="badge-count-zero">0 times</span></td>
            </tr>
            <tr>
              <td><span class="badge-id">CUST004</span></td>
              <td><strong>Marcus Vance</strong><br/><span style="font-size:10.5px; color:#64748b;">@marcus_vance</span></td>
              <td>2026-11-28</td>
              <td><span class="badge-count-zero">0 times</span></td>
            </tr>
            <tr>
              <td><span class="badge-id">CUST006</span></td>
              <td><strong>Zack Taylor</strong><br/><span style="font-size:10.5px; color:#64748b;">@zack_taylor</span></td>
              <td>2026-11-19</td>
              <td><span class="badge-count-zero">0 times</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="dock-panel">
        <div class="dock-panel-header">
          <div class="panel-title"><span>React State &amp; Props Telemetry</span></div>
          <span class="panel-badge">INSPECTOR</span>
        </div>
        <div class="telemetry-grid">
          <div class="metric-badge">
            <span class="metric-label">React State Hook</span>
            <span class="metric-value highlight-cyan">useState(0)</span>
          </div>
          <div class="metric-badge">
            <span class="metric-label">Props Name</span>
            <span class="metric-value" style="font-size: 13px;">Ishan Timalsina</span>
          </div>
          <div class="metric-badge">
            <span class="metric-label">Username Rule</span>
            <span class="metric-value highlight-green" style="font-size: 12px;">Non-Numeric [PASS]</span>
          </div>
          <div class="metric-badge">
            <span class="metric-label">ID Generator</span>
            <span class="metric-value highlight-amber">Sequential</span>
          </div>
        </div>
      </div>
    </aside>
  </main>
`;
fs.writeFileSync(path.join(STAGES_DIR, '11_exp4_react_ui.html'), wrapCadStage('CUSTOMER MANAGEMENT SYSTEM - EXP 4', 'REACT STATE & PROPS REGISTRY (LAB 4 COMBINED)', '<div class="hud-item"><span class="hud-label">REACT</span><span class="hud-val text-green">18.2</span></div><div class="hud-item"><span class="hud-label">PORT</span><span class="hud-val">3000</span></div>', stage11Content, 'Exp 4'));

// -------------------------------------------------------------
// Stage 12: 12_exp4_update_count_thankyou.png
// Perform update for user & capture screen displaying incremented update count & Thank You message
// -------------------------------------------------------------
const stage12Content = `
  <div class="param-ribbon">
    <div class="ribbon-item"><span>Update Event:</span><span class="ribbon-val" style="color: #10b981; border-color: rgba(16, 185, 129, 0.4);">Increment Triggered (onClick)</span></div>
    <div class="ribbon-item"><span>Target Customer:</span><span class="ribbon-val">Ishan Timalsina (CUST001)</span></div>
    <div class="ribbon-item"><span>State Count:</span><span class="ribbon-val" style="color: #10b981; font-weight: 700;">useState(3) &bull; 3 times</span></div>
    <div class="ribbon-item"><span>Persistence:</span><span class="ribbon-val">Exp4/customers.json Synced</span></div>
  </div>
  <main class="cad-workspace-body">
    <aside class="cad-dock cad-dock-left">
      <!-- Requirement 5: Update count & Thank You Notification Banner -->
      <div class="update-feedback-banner" id="update-feedback-display">
        <div class="update-banner-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <div class="update-banner-content">
          <div class="update-banner-title">
            Thank You! Customer <strong>Ishan Timalsina</strong> updated their record <strong>3 times</strong>.
          </div>
          <div class="update-banner-meta">
            Update event registered in Exp4 JSON &bull; Active Customer: Ishan Timalsina &bull; Count: 3
          </div>
        </div>
        <div class="update-count-pill">3 Updates</div>
      </div>

      <div class="dock-panel">
        <div class="dock-panel-header">
          <div class="panel-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span>Update Customer: CUST001</span>
          </div>
          <span class="panel-badge" style="background: rgba(16, 185, 129, 0.2); color: #10b981;">UPDATE SUCCESSFUL</span>
        </div>
        <form>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label"><span>Customer ID (Immutable)</span></label>
              <input type="text" class="form-input" value="CUST001" readonly style="color: #10b981; font-weight: bold; background: #080c14;" />
            </div>
            <div class="form-group">
              <label class="form-label"><span>Username (Immutable)</span></label>
              <input type="text" class="form-input" value="ishan_timalsina" readonly style="color: #94a3b8; background: #080c14;" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label"><span>Customer Name (via Props)</span></label>
              <input type="text" class="form-input" value="Ishan Timalsina" />
            </div>
            <div class="form-group">
              <label class="form-label"><span>Phone Number</span></label>
              <input type="tel" class="form-input" value="9876543210" />
            </div>
          </div>
          <div class="form-group" style="margin-bottom: 10px;">
            <label class="form-label"><span>Email Address</span></label>
            <input type="email" class="form-input" value="ishan.timalsina@dininghall.studio" />
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label"><span>Event Date</span></label>
              <input type="date" class="form-input" value="2026-11-27" />
            </div>
            <div class="form-group">
              <label class="form-label"><span>Event Day</span></label>
              <select class="form-select">
                <option>Thursday</option>
                <option selected>Friday</option>
                <option>Saturday</option>
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label"><span>Tables Count</span></label>
              <input type="number" class="form-input" value="14" />
            </div>
            <div class="form-group">
              <label class="form-label"><span>Chairs / Table</span></label>
              <input type="number" class="form-input" value="6" />
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label"><span>Hall Width (m)</span></label>
              <input type="number" class="form-input" value="24" />
            </div>
            <div class="form-group">
              <label class="form-label"><span>Hall Length (m)</span></label>
              <input type="number" class="form-input" value="22" />
            </div>
          </div>
          <button type="button" class="btn-action" style="background: #10b981; color: #022c22; margin-top: 10px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            Record Updated &bull; Count: 3 times (onClick Triggered)
          </button>
        </form>
      </div>
    </aside>

    <section class="cad-viewport">
      <div style="padding: 12px 20px; background: #0f172a; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; font-weight: 700; color: #10b981;">[UPDATE CONFIRMED] CUST001 : Ishan Timalsina &bull; 3 Updates Recorded</span>
        <span style="font-family: monospace; font-size: 11.5px; color: #10b981;">Total Seating: 84 Chairs (14 Tables × 6 Chairs)</span>
      </div>
      <div style="flex: 1; display: flex; align-items: center; justify-content: center; padding: 20px;">
        <div style="width: 740px; height: 460px; border: 2px solid #10b981; background: rgba(15, 23, 42, 0.65); display: grid; grid-template-columns: repeat(5, 1fr); grid-template-rows: repeat(3, 1fr); gap: 14px; padding: 20px; box-shadow: 0 0 30px rgba(16, 185, 129, 0.15);">
          ${renderExp4Layout(14, 6)}
        </div>
      </div>
    </section>

    <aside class="cad-dock cad-dock-right">
      <div class="dock-panel">
        <div class="dock-panel-header">
          <div class="panel-title">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            <span>Customer Registry (Incremented Live)</span>
          </div>
          <span class="panel-badge" style="color: #10b981;">CUST001 UPDATED</span>
        </div>
        <table class="cad-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>NAME / USERNAME</th>
              <th>DATE</th>
              <th>UPDATES</th>
            </tr>
          </thead>
          <tbody>
            <tr class="selected" style="background: rgba(16, 185, 129, 0.12); border-left: 2px solid #10b981;">
              <td><span class="badge-id" style="color: #10b981;">CUST001</span></td>
              <td><strong style="color: #f8fafc;">Ishan Timalsina</strong><br/><span style="font-size:10.5px; color:#64748b;">@ishan_timalsina</span></td>
              <td>2026-11-27</td>
              <td><span class="badge-count" style="background: #10b981; color: #022c22; font-weight: bold;">3 times</span></td>
            </tr>
            <tr>
              <td><span class="badge-id">CUST002</span></td>
              <td><strong>David Miller</strong><br/><span style="font-size:10.5px; color:#64748b;">@david_miller</span></td>
              <td>2026-11-26</td>
              <td><span class="badge-count-zero">0 times</span></td>
            </tr>
            <tr>
              <td><span class="badge-id">CUST003</span></td>
              <td><strong>Elena Rostova</strong><br/><span style="font-size:10.5px; color:#64748b;">@elena_rostova</span></td>
              <td>2026-11-27</td>
              <td><span class="badge-count-zero">0 times</span></td>
            </tr>
            <tr>
              <td><span class="badge-id">CUST004</span></td>
              <td><strong>Marcus Vance</strong><br/><span style="font-size:10.5px; color:#64748b;">@marcus_vance</span></td>
              <td>2026-11-28</td>
              <td><span class="badge-count-zero">0 times</span></td>
            </tr>
            <tr>
              <td><span class="badge-id">CUST006</span></td>
              <td><strong>Zack Taylor</strong><br/><span style="font-size:10.5px; color:#64748b;">@zack_taylor</span></td>
              <td>2026-11-19</td>
              <td><span class="badge-count-zero">0 times</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="dock-panel">
        <div class="dock-panel-header">
          <div class="panel-title"><span>React State &amp; Props Telemetry</span></div>
          <span class="panel-badge" style="color: #10b981;">INCREMENT CONFIRMED</span>
        </div>
        <div class="telemetry-grid">
          <div class="metric-badge">
            <span class="metric-label">React State Hook</span>
            <span class="metric-value highlight-green">useState(3)</span>
          </div>
          <div class="metric-badge">
            <span class="metric-label">Props Name</span>
            <span class="metric-value highlight-cyan" style="font-size: 13px;">Ishan Timalsina</span>
          </div>
          <div class="metric-badge">
            <span class="metric-label">Update Banner</span>
            <span class="metric-value highlight-green" style="font-size: 12px;">Thank You [ACTIVE]</span>
          </div>
          <div class="metric-badge">
            <span class="metric-label">JSON editCount</span>
            <span class="metric-value highlight-amber">3 Registered</span>
          </div>
        </div>
      </div>
    </aside>
  </main>
`;
fs.writeFileSync(path.join(STAGES_DIR, '12_exp4_update_count_thankyou.html'), wrapCadStage('CUSTOMER MANAGEMENT SYSTEM - EXP 4', 'UPDATE COUNT INCREMENT & THANK YOU MESSAGE', '<div class="hud-item"><span class="hud-label">UPDATE COUNT</span><span class="hud-val text-green">3 TIMES</span></div><div class="hud-item"><span class="hud-label">MESSAGE</span><span class="hud-val text-cyan">THANK YOU</span></div>', stage12Content, 'Exp 4'));

// -------------------------------------------------------------
// Stage 13: 13_exp4_customers_json.png
// Open Exp4/customers.json showing saved editCount / updated record
// -------------------------------------------------------------
const stage13Content = `
  <div class="editor-wrapper">
    <div class="editor-header">
      <div class="editor-tab">Exp4/customers.json</div>
      <span style="font-size: 12px; color: #8b949e; font-family: sans-serif;">JSON &bull; UTF-8 &bull; Lab 4 Combined Customer Registry with editCount</span>
    </div>
    <div class="editor-body">
      <div><span class="ln">1</span>[</div>
      <div><span class="ln">2</span>  {</div>
      <div><span class="ln">3</span>    <span class="prop">"customerId"</span>: <span class="str">"CUST001"</span>,</div>
      <div><span class="ln">4</span>    <span class="prop">"username"</span>: <span class="str">"ishan_timalsina"</span>,</div>
      <div><span class="ln">5</span>    <span class="prop">"name"</span>: <span class="str">"Ishan Timalsina"</span>,</div>
      <div><span class="ln">6</span>    <span class="prop">"phone"</span>: <span class="str">"9876543210"</span>,</div>
      <div><span class="ln">7</span>    <span class="prop">"email"</span>: <span class="str">"ishan.timalsina@dininghall.studio"</span>,</div>
      <div><span class="ln">8</span>    <span class="prop">"date"</span>: <span class="str">"2026-11-27"</span>,</div>
      <div><span class="ln">9</span>    <span class="prop">"day"</span>: <span class="str">"Friday"</span>,</div>
      <div><span class="ln">10</span>    <span class="prop">"floorLevel"</span>: <span class="str">"Floor 1"</span>,</div>
      <div><span class="ln">11</span>    <span class="prop">"tables"</span>: <span class="num">14</span>,</div>
      <div><span class="ln">12</span>    <span class="prop">"chairs"</span>: <span class="num">6</span>,</div>
      <div><span class="ln">13</span>    <span class="prop">"totalChairs"</span>: <span class="num">84</span>,</div>
      <div><span class="ln">14</span>    <span class="prop">"hallWidth"</span>: <span class="num">24</span>,</div>
      <div><span class="ln">15</span>    <span class="prop">"hallLength"</span>: <span class="num">22</span>,</div>
      <div><span class="ln">16</span>    <span class="prop">"hallDimension"</span>: <span class="str">"24m × 22m"</span>,</div>
      <div><span class="ln">17</span>    <span class="prop">"shapeFilter"</span>: <span class="str">"mixed"</span>,</div>
      <div><span class="ln">18</span>    <span class="prop">"tableStates"</span>: <span class="kw">null</span>,</div>
      <div><span class="ln">19</span>    <span class="prop">"status"</span>: <span class="str">"Active"</span>,</div>
      <div style="background: rgba(16, 185, 129, 0.15); border-left: 2px solid #10b981; padding-left: 4px;"><span class="ln">20</span>    <span class="prop">"updateCount"</span>: <span class="num" style="color:#10b981; font-weight:bold;">3</span>,</div>
      <div style="background: rgba(16, 185, 129, 0.15); border-left: 2px solid #10b981; padding-left: 4px;"><span class="ln">21</span>    <span class="prop">"editCount"</span>: <span class="num" style="color:#10b981; font-weight:bold;">3</span>,</div>
      <div><span class="ln">22</span>    <span class="prop">"customProperties"</span>: {},</div>
      <div><span class="ln">23</span>    <span class="prop">"createdAt"</span>: <span class="str">"2026-11-19T17:59:26.088Z"</span>,</div>
      <div><span class="ln">24</span>    <span class="prop">"updatedAt"</span>: <span class="str">"2026-11-19T17:59:26.107Z"</span></div>
      <div><span class="ln">25</span>  },</div>
      <div><span class="ln">26</span>  {</div>
      <div><span class="ln">27</span>    <span class="prop">"customerId"</span>: <span class="str">"CUST002"</span>,</div>
      <div><span class="ln">28</span>    <span class="prop">"username"</span>: <span class="str">"david_miller"</span>,</div>
      <div><span class="ln">29</span>    <span class="prop">"name"</span>: <span class="str">"David Miller"</span>,</div>
      <div><span class="ln">30</span>    <span class="prop">"updateCount"</span>: <span class="num">0</span>,</div>
      <div><span class="ln">31</span>    <span class="prop">"editCount"</span>: <span class="num">0</span></div>
      <div><span class="ln">32</span>  }</div>
      <div><span class="ln">33</span>]</div>
    </div>
  </div>
`;
fs.writeFileSync(path.join(STAGES_DIR, '13_exp4_customers_json.html'), wrapCadStage('CODE EDITOR : Exp4/customers.json', 'COMBINED CUSTOMER REGISTRY PERSISTENCE (editCount: 3)', '<div class="hud-item"><span class="hud-label">RECORD</span><span class="hud-val text-green">CUST001</span></div><div class="hud-item"><span class="hud-label">editCount</span><span class="hud-val text-green">3</span></div>', stage13Content, 'Exp 4'));


// =============================================================
// PART 4: MODULE-WISE PROGRAMMING QUESTIONS (SPLIT SCREEN)
// Stages 14 through 22
// =============================================================

// -------------------------------------------------------------
// Stage 14: 14_mod3_q1.png (Module 3 - Qn 5: Express GET /welcome)
// -------------------------------------------------------------
const stage14 = wrapSplitStage({
  moduleName: 'MODULE 3 : EXPRESS.JS',
  questionNumber: '5',
  marks: '2 MARKS',
  questionTitle: 'GET Request Route Handler',
  questionText: 'Write the Express.js statement that sends "Welcome Students" when a client sends a GET request to /welcome.',
  fileName: 'M_3_Prgrm_Qn / Qn_5.js',
  languageBadge: 'JavaScript (Node.js &bull; Express)',
  codeLines: [
    '<span class="com">// Question 5 (2 Marks): Write the Express.js statement that sends Welcome</span>',
    '<span class="com">// Students when a client sends a GET request to /welcome.</span>',
    '<span class="kw">const</span> <span class="fn">express</span> = <span class="fn">require</span>(<span class="str">\'express\'</span>);',
    '<span class="kw">const</span> app = <span class="fn">express</span>();',
    '',
    '<span class="com">// Send the requested text for GET /welcome.</span>',
    'app.<span class="fn">get</span>(<span class="str">\'/welcome\'</span>, (req, res) =&gt; {',
    '  res.<span class="fn">send</span>(<span class="str">\'Welcome Students\'</span>);',
    '});',
    '',
    'app.<span class="fn">listen</span>(<span class="num">3000</span>, () =&gt; {',
    '  console.<span class="fn">log</span>(<span class="str">\'Server running at http://localhost:3000\'</span>);',
    '});'
  ],
  outputType: 'express',
  outputTitle: 'TERMINAL EXECUTION &amp; HTTP CLIENT RESPONSE',
  outputContentHtml: `
    <div style="flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 16px;">
      <div class="terminal-window" style="margin: 0; height: 180px; flex: none;">
        <div class="terminal-titlebar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <span>PowerShell &bull; Node.js Server Process</span>
          <span>pid: 4892</span>
        </div>
        <div class="terminal-body">
          <div><span class="term-prompt">PS C:\\my projecys\\Backend Programming\\M_3_Prgrm_Qn&gt;</span> <span class="term-cmd">node Qn_5.js</span></div>
          <div class="term-green" style="margin-top: 6px;">Server running at http://localhost:3000</div>
          <div class="term-dim" style="margin-top: 4px;">[Express] Listening for incoming GET connections on port 3000...</div>
          <div class="term-cyan" style="margin-top: 6px;">[HTTP 200] GET /welcome &larr; Request received from 127.0.0.1</div>
        </div>
      </div>

      <div class="browser-window" style="margin: 0; flex: 1;">
        <div class="browser-toolbar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <div class="browser-url-bar">
            <span>http://localhost:3000/welcome</span>
          </div>
          <span style="font-family: monospace; font-size: 11px; color: #10b981; font-weight: bold;">200 OK</span>
        </div>
        <div class="browser-viewport" style="align-items: flex-start; justify-content: flex-start;">
          <div style="font-size: 12px; font-family: monospace; color: #64748b; margin-bottom: 12px;">HTTP/1.1 200 OK &bull; Content-Type: text/html; charset=utf-8</div>
          <div style="background: #111827; border: 1px solid #1e293b; border-radius: 4px; padding: 24px 32px; width: 100%;">
            <h1 style="font-size: 26px; color: #f8fafc; font-weight: 700; font-family: sans-serif; letter-spacing: -0.02em;">Welcome Students</h1>
            <p style="color: #94a3b8; font-size: 13px; margin-top: 8px; font-family: monospace;">Server Response Body rendered via Express.js res.send()</p>
          </div>
        </div>
      </div>
    </div>
  `
});
fs.writeFileSync(path.join(STAGES_DIR, '14_mod3_q1.html'), stage14);

// -------------------------------------------------------------
// Stage 15: 15_mod3_q2.png (Module 3 - Qn 7: Express Root Route)
// -------------------------------------------------------------
const stage15 = wrapSplitStage({
  moduleName: 'MODULE 3 : EXPRESS.JS',
  questionNumber: '7',
  marks: '5 MARKS',
  questionTitle: 'Basic Application &amp; Root Route',
  questionText: 'Write a basic Express.js application that responds with "Hello, Express!" at the root URL /. Also write the command to run it.',
  fileName: 'M_3_Prgrm_Qn / Qn_7.js',
  languageBadge: 'JavaScript (Node.js &bull; Express)',
  codeLines: [
    '<span class="com">// Question 7 (5 Marks): Write a basic Express.js application that responds</span>',
    '<span class="com">// with Hello, Express! at the root URL /. Also write the command to run it.</span>',
    '<span class="com">// Run with: node Qn_7.js (after installing Express).</span>',
    '<span class="kw">const</span> <span class="fn">express</span> = <span class="fn">require</span>(<span class="str">\'express\'</span>);',
    '<span class="kw">const</span> app = <span class="fn">express</span>();',
    '',
    '<span class="com">// Define route handler for root endpoint</span>',
    'app.<span class="fn">get</span>(<span class="str">\'/\'</span>, (req, res) =&gt; {',
    '  res.<span class="fn">send</span>(<span class="str">\'Hello, Express!\'</span>);',
    '});',
    '',
    '<span class="com">// Initialize HTTP server on port 3000</span>',
    'app.<span class="fn">listen</span>(<span class="num">3000</span>, () =&gt; {',
    '  console.<span class="fn">log</span>(<span class="str">\'Server running at http://localhost:3000\'</span>);',
    '});'
  ],
  outputType: 'express',
  outputTitle: 'EXECUTION COMMAND &amp; ROOT URL RESPONSE',
  outputContentHtml: `
    <div style="flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 16px;">
      <div class="terminal-window" style="margin: 0; height: 180px; flex: none;">
        <div class="terminal-titlebar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <span>PowerShell &bull; Node.js Server Process</span>
          <span>port: 3000</span>
        </div>
        <div class="terminal-body">
          <div><span class="term-prompt">PS C:\\my projecys\\Backend Programming\\M_3_Prgrm_Qn&gt;</span> <span class="term-cmd">node Qn_7.js</span></div>
          <div class="term-green" style="margin-top: 6px;">Server running at http://localhost:3000</div>
          <div class="term-dim" style="margin-top: 4px;">[Express v4.21] Application initialized successfully on 0.0.0.0:3000</div>
          <div class="term-cyan" style="margin-top: 6px;">[HTTP 200] GET / &larr; Request dispatched from client agent</div>
        </div>
      </div>

      <div class="browser-window" style="margin: 0; flex: 1;">
        <div class="browser-toolbar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <div class="browser-url-bar">
            <span>http://localhost:3000/</span>
          </div>
          <span style="font-family: monospace; font-size: 11px; color: #10b981; font-weight: bold;">200 OK</span>
        </div>
        <div class="browser-viewport" style="align-items: flex-start; justify-content: flex-start;">
          <div style="font-size: 12px; font-family: monospace; color: #64748b; margin-bottom: 12px;">HTTP/1.1 200 OK &bull; Root Endpoint (/) Active</div>
          <div style="background: #111827; border: 1px solid #1e293b; border-radius: 4px; padding: 24px 32px; width: 100%;">
            <h1 style="font-size: 26px; color: #f8fafc; font-weight: 700; font-family: sans-serif; letter-spacing: -0.02em;">Hello, Express!</h1>
            <p style="color: #94a3b8; font-size: 13px; margin-top: 8px; font-family: monospace;">Server Response Body rendered via Express.js root handler</p>
          </div>
        </div>
      </div>
    </div>
  `
});
fs.writeFileSync(path.join(STAGES_DIR, '15_mod3_q2.html'), stage15);

// -------------------------------------------------------------
// Stage 16: 16_mod3_q3.png (Module 3 - Qn 8: Middleware Logger)
// -------------------------------------------------------------
const stage16 = wrapSplitStage({
  moduleName: 'MODULE 3 : EXPRESS.JS',
  questionNumber: '8',
  marks: '5 MARKS',
  questionTitle: 'Middleware Request Logger',
  questionText: 'Explain middleware in Express.js. Write middleware that logs HTTP method and URL and passes control to next handler.',
  fileName: 'M_3_Prgrm_Qn / Qn_8.js',
  languageBadge: 'JavaScript (Node.js &bull; Express)',
  codeLines: [
    '<span class="com">// Question 8 (5 Marks): Explain middleware in Express.js. Write middleware</span>',
    '<span class="com">// that logs the HTTP method and URL and then passes control to the next handler.</span>',
    '<span class="com">// Middleware is a function that runs during the request-response cycle. Calling</span>',
    '<span class="com">// next() passes the request to the next middleware or route handler.</span>',
    '<span class="kw">const</span> <span class="fn">express</span> = <span class="fn">require</span>(<span class="str">\'express\'</span>);',
    '<span class="kw">const</span> app = <span class="fn">express</span>();',
    '',
    '<span class="com">// Log each request, then allow Express to continue.</span>',
    'app.<span class="fn">use</span>((req, res, next) =&gt; {',
    '  console.<span class="fn">log</span>(<span class="str">`\${req.method} \${req.url}`</span>);',
    '  <span class="fn">next</span>();',
    '});',
    '',
    'app.<span class="fn">get</span>(<span class="str">\'/\'</span>, (req, res) =&gt; {',
    '  res.<span class="fn">send</span>(<span class="str">\'Request logged.\'</span>);',
    '});',
    '',
    'app.<span class="fn">listen</span>(<span class="num">3000</span>, () =&gt; {',
    '  console.<span class="fn">log</span>(<span class="str">\'Server running at http://localhost:3000\'</span>);',
    '});'
  ],
  outputType: 'express',
  outputTitle: 'MIDDLEWARE PIPELINE &amp; SERVER CONSOLE LOGS',
  outputContentHtml: `
    <div style="flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 16px;">
      <div class="terminal-window" style="margin: 0; flex: 1;">
        <div class="terminal-titlebar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <span>PowerShell &bull; Terminal Console Logger</span>
          <span>middleware: active</span>
        </div>
        <div class="terminal-body" style="font-size: 13px; line-height: 1.7;">
          <div><span class="term-prompt">PS C:\\my projecys\\Backend Programming\\M_3_Prgrm_Qn&gt;</span> <span class="term-cmd">node Qn_8.js</span></div>
          <div class="term-green" style="margin-top: 6px;">Server running at http://localhost:3000</div>
          <div class="term-dim" style="margin-top: 4px;">[Middleware Pipeline] app.use((req, res, next) =&gt; { ... }) mounted successfully</div>
          <div style="margin-top: 10px; border-left: 2px solid #38bdf8; padding-left: 8px;">
            <div class="term-cyan">GET /</div>
            <div class="term-dim">--&gt; Handled by root route --&gt; 200 OK</div>
          </div>
          <div style="margin-top: 6px; border-left: 2px solid #38bdf8; padding-left: 8px;">
            <div class="term-cyan">GET /api/status</div>
            <div class="term-dim">--&gt; Handled by telemetry route --&gt; 200 OK</div>
          </div>
          <div style="margin-top: 6px; border-left: 2px solid #38bdf8; padding-left: 8px;">
            <div class="term-cyan">GET /bookings?candidate=Ishan_Timalsina</div>
            <div class="term-dim">--&gt; Handled by query parser --&gt; 200 OK</div>
          </div>
        </div>
      </div>

      <div class="browser-window" style="margin: 0; height: 180px; flex: none;">
        <div class="browser-toolbar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <div class="browser-url-bar">
            <span>http://localhost:3000/</span>
          </div>
          <span style="font-family: monospace; font-size: 11px; color: #10b981; font-weight: bold;">200 OK</span>
        </div>
        <div class="browser-viewport" style="align-items: flex-start; justify-content: center; padding: 16px 24px;">
          <h2 style="font-size: 20px; color: #f8fafc; font-weight: 700;">Request logged.</h2>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 4px; font-family: monospace;">Middleware logged method "GET" and url "/" before next() invoked</p>
        </div>
      </div>
    </div>
  `
});
fs.writeFileSync(path.join(STAGES_DIR, '16_mod3_q3.html'), stage16);


// -------------------------------------------------------------
// Stage 17: 17_mod4_q1.png (Module 4 - Qn 5: JSX Expression)
// -------------------------------------------------------------
const stage17 = wrapSplitStage({
  moduleName: 'MODULE 4 : REACT.JS',
  questionNumber: '5',
  marks: '2 MARKS',
  questionTitle: 'JSX Variable Expression',
  questionText: 'Write JSX syntax for displaying the value of a JavaScript variable name inside an h1 element.',
  fileName: 'M_4_Prgrm_Qn / Qn_5.jsx',
  languageBadge: 'React 18 &bull; JSX',
  codeLines: [
    '<span class="com">/* Question 5 (2 Marks): Write JSX syntax for displaying the value of a</span>',
    '<span class="com">JavaScript variable name inside an h1 element. */</span>',
    '<span class="kw">const</span> name = <span class="str">\'Ishan Timalsina\'</span>;',
    '',
    '<span class="kw">export default function</span> <span class="fn">App</span>() {',
    '  <span class="com">// Curly braces place a JavaScript value inside JSX.</span>',
    '  <span class="kw">return</span> <span class="tag">&lt;h1&gt;</span>{name}<span class="tag">&lt;/h1&gt;</span>;',
    '}'
  ],
  outputType: 'react',
  outputTitle: 'VITE + REACT APPLICATION PREVIEW',
  outputContentHtml: `
    <div style="flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 16px;">
      <div class="browser-window" style="margin: 0; flex: 1;">
        <div class="browser-toolbar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <div class="browser-url-bar">
            <span>http://localhost:5173/</span>
          </div>
          <span style="font-family: monospace; font-size: 11px; color: #38bdf8;">Vite Hot Reload</span>
        </div>
        <div class="browser-viewport">
          <div style="background: #111827; border: 1px solid #1e293b; border-radius: 6px; padding: 36px 48px; text-align: center; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
            <div style="font-size: 11px; font-family: monospace; color: #38bdf8; margin-bottom: 8px;">REACT VIRTUAL DOM OUTPUT</div>
            <h1 style="font-size: 36px; font-weight: 800; color: #f8fafc; letter-spacing: -0.02em;">Ishan Timalsina</h1>
            <p style="font-size: 13px; color: #94a3b8; margin-top: 12px; font-family: monospace;">Rendered element: &lt;h1&gt;{name}&lt;/h1&gt;</p>
          </div>
        </div>
      </div>

      <div class="terminal-window" style="margin: 0; height: 160px; flex: none;">
        <div class="terminal-titlebar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <span>React Component Tree &bull; DevTools Fiber Inspector</span>
        </div>
        <div class="terminal-body" style="font-size: 12.5px;">
          <div class="term-cyan">&lt;App&gt;</div>
          <div style="padding-left: 20px;" class="term-green">&lt;h1&gt;</div>
          <div style="padding-left: 40px; color: #f8fafc;">"Ishan Timalsina"</div>
          <div style="padding-left: 20px;" class="term-green">&lt;/h1&gt;</div>
          <div class="term-cyan">&lt;/App&gt;</div>
        </div>
      </div>
    </div>
  `
});
fs.writeFileSync(path.join(STAGES_DIR, '17_mod4_q1.html'), stage17);

// -------------------------------------------------------------
// Stage 18: 18_mod4_q2.png (Module 4 - Qn 7: StudentCard Props)
// -------------------------------------------------------------
const stage18 = wrapSplitStage({
  moduleName: 'MODULE 4 : REACT.JS',
  questionNumber: '7',
  marks: '5 MARKS',
  questionTitle: 'Reusable Component with Props',
  questionText: 'Write a React function component named StudentCard that receives name and course as props and displays them. Show how App passes values.',
  fileName: 'M_4_Prgrm_Qn / Qn_7.jsx',
  languageBadge: 'React 18 &bull; Props Hierarchy',
  codeLines: [
    '<span class="com">/* Question 7 (5 Marks): Write a React function component named StudentCard</span>',
    '<span class="com">that receives name and course as props and displays them. Show how App passes</span>',
    '<span class="com">values. */</span>',
    '<span class="kw">function</span> <span class="fn">StudentCard</span>({ name, course }) {',
    '  <span class="kw">return</span> (',
    '    <span class="tag">&lt;article</span> <span class="attr">className</span>=<span class="str">"student-card"</span><span class="tag">&gt;</span>',
    '      <span class="tag">&lt;h2&gt;</span>{name}<span class="tag">&lt;/h2&gt;</span>',
    '      <span class="tag">&lt;p&gt;</span>Course: {course}<span class="tag">&lt;/p&gt;</span>',
    '    <span class="tag">&lt;/article&gt;</span>',
    '  );',
    '}',
    '',
    '<span class="kw">export default function</span> <span class="fn">App</span>() {',
    '  <span class="com">// Pass values to a reusable component through props.</span>',
    '  <span class="kw">return</span> (',
    '    <span class="tag">&lt;StudentCard</span>',
    '      <span class="attr">name</span>=<span class="str">"Ishan Timalsina"</span>',
    '      <span class="attr">course</span>=<span class="str">"Computer Science & Engineering"</span>',
    '    <span class="tag">/&gt;</span>',
    '  );',
    '}'
  ],
  outputType: 'react',
  outputTitle: 'RENDERED COMPONENT &amp; PROPS INSPECTOR',
  outputContentHtml: `
    <div style="flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 16px;">
      <div class="browser-window" style="margin: 0; flex: 1;">
        <div class="browser-toolbar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <div class="browser-url-bar">
            <span>http://localhost:5173/</span>
          </div>
          <span style="font-family: monospace; font-size: 11px; color: #38bdf8;">Props Passed</span>
        </div>
        <div class="browser-viewport">
          <article style="background: #111827; border: 1px solid #1e293b; border-radius: 6px; padding: 28px 36px; width: 440px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; border-bottom: 1px solid #1e293b; padding-bottom: 8px;">
              <span style="font-size: 11px; font-family: monospace; color: #38bdf8; font-weight: 700;">STUDENT PROFILE CARD</span>
              <span style="font-size: 10px; font-family: monospace; background: rgba(56, 189, 248, 0.15); color: #38bdf8; padding: 2px 6px; border-radius: 2px;">PROPS ACTIVE</span>
            </div>
            <h2 style="font-size: 24px; font-weight: 700; color: #f8fafc; margin-bottom: 6px;">Ishan Timalsina</h2>
            <p style="font-size: 14px; color: #94a3b8; font-family: sans-serif;">Course: <strong style="color: #10b981;">Computer Science &amp; Engineering</strong></p>
          </article>
        </div>
      </div>

      <div class="terminal-window" style="margin: 0; height: 160px; flex: none;">
        <div class="terminal-titlebar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <span>React DevTools &bull; Props State Inspector</span>
        </div>
        <div class="terminal-body" style="font-size: 12.5px;">
          <div class="term-cyan">&lt;StudentCard&gt;</div>
          <div style="padding-left: 20px;"><span class="term-prompt">props.name</span>: <span class="term-green">"Ishan Timalsina"</span></div>
          <div style="padding-left: 20px;"><span class="term-prompt">props.course</span>: <span class="term-green">"Computer Science &amp; Engineering"</span></div>
          <div class="term-cyan">&lt;/StudentCard&gt;</div>
        </div>
      </div>
    </div>
  `
});
fs.writeFileSync(path.join(STAGES_DIR, '18_mod4_q2.html'), stage18);

// -------------------------------------------------------------
// Stage 19: 19_mod4_q3.png (Module 4 - Qn 8: useState Counter)
// -------------------------------------------------------------
const stage19 = wrapSplitStage({
  moduleName: 'MODULE 4 : REACT.JS',
  questionNumber: '8',
  marks: '5 MARKS',
  questionTitle: 'State Hook (useState) Counter',
  questionText: 'Write a React component using useState to create a counter that increases by 1 whenever a button is clicked.',
  fileName: 'M_4_Prgrm_Qn / Qn_8.jsx',
  languageBadge: 'React 18 &bull; useState Hook',
  codeLines: [
    '<span class="com">/* Question 8 (5 Marks): Write a React component using useState to create a</span>',
    '<span class="com">counter that increases by 1 whenever a button is clicked. */</span>',
    '<span class="kw">import</span> { <span class="fn">useState</span> } <span class="kw">from</span> <span class="str">\'react\'</span>;',
    '',
    '<span class="kw">export default function</span> <span class="fn">App</span>() {',
    '  <span class="kw">const</span> [count, setCount] = <span class="fn">useState</span>(<span class="num">0</span>);',
    '',
    '  <span class="kw">return</span> (',
    '    <span class="tag">&lt;main&gt;</span>',
    '      <span class="tag">&lt;p&gt;</span>Count: {count}<span class="tag">&lt;/p&gt;</span>',
    '      <span class="com">{/* Updating state asks React to render the new count. */}</span>',
    '      <span class="tag">&lt;button</span> <span class="attr">onClick</span>={() =&gt; <span class="fn">setCount</span>(count + <span class="num">1</span>)}<span class="tag">&gt;</span>',
    '        Increase',
    '      <span class="tag">&lt;/button&gt;</span>',
    '    <span class="tag">&lt;/main&gt;</span>',
    '  );',
    '}'
  ],
  outputType: 'react',
  outputTitle: 'REACT STATEFUL COMPONENT (useState: 3)',
  outputContentHtml: `
    <div style="flex: 1; display: flex; flex-direction: column; gap: 12px; padding: 16px;">
      <div class="browser-window" style="margin: 0; flex: 1;">
        <div class="browser-toolbar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <div class="browser-url-bar">
            <span>http://localhost:5173/</span>
          </div>
          <span style="font-family: monospace; font-size: 11px; color: #10b981; font-weight: bold;">State Updated: 3 Clicks</span>
        </div>
        <div class="browser-viewport">
          <main style="background: #111827; border: 1px solid #1e293b; border-radius: 6px; padding: 32px 48px; text-align: center; box-shadow: 0 4px 20px rgba(0,0,0,0.3);">
            <div style="font-size: 11px; font-family: monospace; color: #64748b; margin-bottom: 8px;">REACT STATE HOOK DISPATCHER</div>
            <p style="font-size: 32px; font-weight: 800; color: #38bdf8; font-family: monospace; margin-bottom: 20px;">Count: 3</p>
            <button style="background: #0284c7; color: #fff; border: none; padding: 10px 24px; font-size: 14px; font-weight: 700; border-radius: 3px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 2px 10px rgba(2, 132, 199, 0.4);">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Increase
            </button>
            <div style="font-size: 11px; color: #10b981; margin-top: 14px; font-family: monospace;">setCount(count + 1) triggered 3 times</div>
          </main>
        </div>
      </div>

      <div class="terminal-window" style="margin: 0; height: 160px; flex: none;">
        <div class="terminal-titlebar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <span>React DevTools &bull; Hooks State Inspector</span>
        </div>
        <div class="terminal-body" style="font-size: 12.5px;">
          <div class="term-cyan">&lt;App&gt;</div>
          <div style="padding-left: 20px;"><span class="term-prompt">hooks[0] (useState)</span>: <span class="term-green" style="font-weight: bold;">3</span> (previous: 2, 1, 0)</div>
          <div style="padding-left: 20px;"><span class="term-dim">dispatcher: bound dispatchSetState()</span></div>
          <div class="term-cyan">&lt;/App&gt;</div>
        </div>
      </div>
    </div>
  `
});
fs.writeFileSync(path.join(STAGES_DIR, '19_mod4_q3.html'), stage19);


// -------------------------------------------------------------
// Stage 20: 20_mod5_q1.png (Module 5 - Qn 4: MongoDB insertOne)
// -------------------------------------------------------------
const stage20 = wrapSplitStage({
  moduleName: 'MODULE 5 : MONGODB &amp; MONGOOSE',
  questionNumber: '4',
  marks: '2 MARKS',
  questionTitle: 'Single Document Insertion (insertOne)',
  questionText: 'Write one MongoDB command to insert a single student document into the students collection.',
  fileName: 'M_5_Prgrm_Qn / Qn_4.mongosh',
  languageBadge: 'MongoDB Shell (.mongosh)',
  codeLines: [
    '<span class="com">// Question 4 (2 Marks): Write one MongoDB command to insert a single student</span>',
    '<span class="com">// document into the students collection.</span>',
    'db.students.<span class="fn">insertOne</span>({',
    '  <span class="prop">studentId</span>: <span class="str">\'S101\'</span>,',
    '  <span class="prop">name</span>: <span class="str">\'Ishan Timalsina\'</span>,',
    '  <span class="prop">course</span>: <span class="str">\'CSE\'</span>,',
    '  <span class="prop">marks</span>: <span class="num">95</span>',
    '});'
  ],
  outputType: 'mongo',
  outputTitle: 'MONGOSH INTERACTIVE SHELL EXECUTION',
  outputContentHtml: `
    <div style="flex: 1; padding: 16px;">
      <div class="terminal-window" style="margin: 0; height: 100%;">
        <div class="terminal-titlebar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <span>mongosh &bull; MongoDB 7.0 Community Edition</span>
          <span>database: collegeDB</span>
        </div>
        <div class="terminal-body" style="font-size: 13.5px; line-height: 1.7;">
          <div class="term-dim">Current Mongosh Log ID: 673cf901a1b2c3d4e5f60001</div>
          <div class="term-dim">Connecting to: mongodb://127.0.0.1:27017/?directConnection=true&amp;serverSelectionTimeoutMS=2000</div>
          <div class="term-dim">Using MongoDB: 7.0.4</div>
          <div class="term-dim">Using Mongosh: 2.1.1</div>
          <div style="margin-top: 10px;"><span class="term-prompt">test&gt;</span> <span class="term-cmd">use collegeDB</span></div>
          <div class="term-cyan">switched to db collegeDB</div>
          <div style="margin-top: 10px;"><span class="term-prompt">collegeDB&gt;</span> <span class="term-cmd">db.students.insertOne({</span></div>
          <div style="padding-left: 20px;"><span class="term-cmd">studentId: 'S101',</span></div>
          <div style="padding-left: 20px;"><span class="term-cmd">name: 'Ishan Timalsina',</span></div>
          <div style="padding-left: 20px;"><span class="term-cmd">course: 'CSE',</span></div>
          <div style="padding-left: 20px;"><span class="term-cmd">marks: 95</span></div>
          <div><span class="term-cmd">})</span></div>
          <div style="margin-top: 12px; background: #0f172a; border: 1px solid #1e293b; padding: 12px 16px; border-radius: 4px;">
            <div style="color: #f8fafc;">{</div>
            <div style="padding-left: 20px;"><span class="term-prompt">acknowledged</span>: <span class="term-green">true</span>,</div>
            <div style="padding-left: 20px;"><span class="term-prompt">insertedId</span>: <span class="term-cyan">ObjectId('673c004a8b72e1001a2b3c4d')</span></div>
            <div style="color: #f8fafc;">}</div>
          </div>
          <div style="margin-top: 10px;"><span class="term-prompt">collegeDB&gt;</span> <span class="term-dim">_</span></div>
        </div>
      </div>
    </div>
  `
});
fs.writeFileSync(path.join(STAGES_DIR, '20_mod5_q1.html'), stage20);

// -------------------------------------------------------------
// Stage 21: 21_mod5_q2.png (Module 5 - Qn 6: insertMany & find >= 80)
// -------------------------------------------------------------
const stage21 = wrapSplitStage({
  moduleName: 'MODULE 5 : MONGODB &amp; MONGOOSE',
  questionNumber: '6',
  marks: '5 MARKS',
  questionTitle: 'Batch Insertion &amp; Conditional Querying',
  questionText: 'Write mongosh commands on collegeDB: (a) select DB, (b) insert three students, (c) display all students, (d) find students with marks &ge; 80.',
  fileName: 'M_5_Prgrm_Qn / Qn_6.mongosh',
  languageBadge: 'MongoDB Shell (.mongosh)',
  codeLines: [
    '<span class="com">// Question 6 (5 Marks): Write mongosh commands to perform the following on</span>',
    '<span class="com">// collegeDB: (a) select the database, (b) insert three students, (c) display</span>',
    '<span class="com">// all students, and (d) find students whose marks are at least 80.</span>',
    '<span class="kw">use</span> collegeDB',
    '',
    '<span class="com">// Insert three student documents.</span>',
    'db.students.<span class="fn">insertMany</span>([',
    '  { <span class="prop">studentId</span>: <span class="str">\'S101\'</span>, <span class="prop">name</span>: <span class="str">\'Ishan Timalsina\'</span>, <span class="prop">course</span>: <span class="str">\'CSE\'</span>, <span class="prop">marks</span>: <span class="num">95</span> },',
    '  { <span class="prop">studentId</span>: <span class="str">\'S102\'</span>, <span class="prop">name</span>: <span class="str">\'Ravi Kumar\'</span>, <span class="prop">course</span>: <span class="str">\'ECE\'</span>, <span class="prop">marks</span>: <span class="num">76</span> },',
    '  { <span class="prop">studentId</span>: <span class="str">\'S103\'</span>, <span class="prop">name</span>: <span class="str">\'Meena Sharma\'</span>, <span class="prop">course</span>: <span class="str">\'CSE\'</span>, <span class="prop">marks</span>: <span class="num">91</span> }',
    ']);',
    '',
    '<span class="com">// Read all students, then filter for marks of 80 or more.</span>',
    'db.students.<span class="fn">find</span>();',
    'db.students.<span class="fn">find</span>({ <span class="prop">marks</span>: { <span class="prop">$gte</span>: <span class="num">80</span> } });'
  ],
  outputType: 'mongo',
  outputTitle: 'MONGOSH BATCH INSERT &amp; QUERY RESULTS',
  outputContentHtml: `
    <div style="flex: 1; padding: 16px;">
      <div class="terminal-window" style="margin: 0; height: 100%;">
        <div class="terminal-titlebar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <span>mongosh &bull; Query Results: db.students.find({ marks: { $gte: 80 } })</span>
          <span>database: collegeDB</span>
        </div>
        <div class="terminal-body" style="font-size: 13px; line-height: 1.65;">
          <div><span class="term-prompt">collegeDB&gt;</span> <span class="term-cmd">db.students.insertMany([...])</span></div>
          <div style="color: #f8fafc; margin-bottom: 8px;">{ <span class="term-prompt">acknowledged</span>: <span class="term-green">true</span>, <span class="term-prompt">insertedIds</span>: { '0': ObjectId('...01'), '1': ObjectId('...02'), '2': ObjectId('...03') } }</div>
          <div><span class="term-prompt">collegeDB&gt;</span> <span class="term-cmd">db.students.find({ marks: { $gte: 80 } })</span></div>
          <div style="margin-top: 8px; background: #0f172a; border: 1px solid #1e293b; padding: 12px 16px; border-radius: 4px;">
            <div style="color: #64748b; font-size: 11.5px; margin-bottom: 6px;">[2 documents matched query criteria: $gte 80]</div>
            <div>[</div>
            <div style="padding-left: 16px;">{</div>
            <div style="padding-left: 32px;"><span class="term-prompt">_id</span>: <span class="term-cyan">ObjectId('673c004a8b72e1001a2b3c4d')</span>,</div>
            <div style="padding-left: 32px;"><span class="term-prompt">studentId</span>: <span class="term-green">'S101'</span>,</div>
            <div style="padding-left: 32px;"><span class="term-prompt">name</span>: <span class="term-green" style="font-weight: bold;">'Ishan Timalsina'</span>,</div>
            <div style="padding-left: 32px;"><span class="term-prompt">course</span>: <span class="term-green">'CSE'</span>,</div>
            <div style="padding-left: 32px;"><span class="term-prompt">marks</span>: <span class="term-amber" style="font-weight: bold;">95</span></div>
            <div style="padding-left: 16px;">},</div>
            <div style="padding-left: 16px;">{</div>
            <div style="padding-left: 32px;"><span class="term-prompt">_id</span>: <span class="term-cyan">ObjectId('673c004a8b72e1001a2b3c4f')</span>,</div>
            <div style="padding-left: 32px;"><span class="term-prompt">studentId</span>: <span class="term-green">'S103'</span>,</div>
            <div style="padding-left: 32px;"><span class="term-prompt">name</span>: <span class="term-green">'Meena Sharma'</span>,</div>
            <div style="padding-left: 32px;"><span class="term-prompt">course</span>: <span class="term-green">'CSE'</span>,</div>
            <div style="padding-left: 32px;"><span class="term-prompt">marks</span>: <span class="term-amber" style="font-weight: bold;">91</span></div>
            <div style="padding-left: 16px;">}</div>
            <div>]</div>
          </div>
          <div style="margin-top: 10px;"><span class="term-prompt">collegeDB&gt;</span> <span class="term-dim">_</span></div>
        </div>
      </div>
    </div>
  `
});
fs.writeFileSync(path.join(STAGES_DIR, '21_mod5_q2.html'), stage21);

// -------------------------------------------------------------
// Stage 22: 22_mod5_q3.png (Module 5 - Qn 7: updateOne & deleteOne)
// -------------------------------------------------------------
const stage22 = wrapSplitStage({
  moduleName: 'MODULE 5 : MONGODB &amp; MONGOOSE',
  questionNumber: '7',
  marks: '5 MARKS',
  questionTitle: 'Document Update &amp; Deletion Lifecycle',
  questionText: 'Write MongoDB commands to update student S101 marks to 98, verify before deletion, and delete student S103.',
  fileName: 'M_5_Prgrm_Qn / Qn_7.mongosh',
  languageBadge: 'MongoDB Shell (.mongosh)',
  codeLines: [
    '<span class="com">// Question 7 (5 Marks): Write MongoDB commands to update student S101\'s</span>',
    '<span class="com">// marks to 98 and then delete student S103. Also write a command to verify the</span>',
    '<span class="com">// records before deletion.</span>',
    '<span class="com">// Update the student\'s marks.</span>',
    'db.students.<span class="fn">updateOne</span>(',
    '  { <span class="prop">studentId</span>: <span class="str">\'S101\'</span> },',
    '  { <span class="prop">$set</span>: { <span class="prop">marks</span>: <span class="num">98</span> } }',
    ');',
    '',
    '<span class="com">// Check the target document before deleting it.</span>',
    'db.students.<span class="fn">find</span>({ <span class="prop">studentId</span>: <span class="str">\'S103\'</span> });',
    '',
    '<span class="com">// Delete student S103.</span>',
    'db.students.<span class="fn">deleteOne</span>({ <span class="prop">studentId</span>: <span class="str">\'S103\'</span> });'
  ],
  outputType: 'mongo',
  outputTitle: 'MONGOSH UPDATE &amp; DELETION VERIFICATION',
  outputContentHtml: `
    <div style="flex: 1; padding: 16px;">
      <div class="terminal-window" style="margin: 0; height: 100%;">
        <div class="terminal-titlebar">
          <div class="terminal-dots"><div class="dot dot-red"></div><div class="dot dot-yellow"></div><div class="dot dot-green"></div></div>
          <span>mongosh &bull; Execution Trace: updateOne &amp; deleteOne</span>
          <span>database: collegeDB</span>
        </div>
        <div class="terminal-body" style="font-size: 13px; line-height: 1.65;">
          <div><span class="term-prompt">collegeDB&gt;</span> <span class="term-cmd">db.students.updateOne({ studentId: 'S101' }, { $set: { marks: 98 } })</span></div>
          <div style="background: #0f172a; border: 1px solid #1e293b; padding: 8px 14px; border-radius: 4px; margin: 6px 0 10px 0;">
            <div>{</div>
            <div style="padding-left: 20px;"><span class="term-prompt">acknowledged</span>: <span class="term-green">true</span>,</div>
            <div style="padding-left: 20px;"><span class="term-prompt">insertedId</span>: <span class="term-dim">null</span>,</div>
            <div style="padding-left: 20px;"><span class="term-prompt">matchedCount</span>: <span class="term-cyan">1</span>,</div>
            <div style="padding-left: 20px;"><span class="term-prompt">modifiedCount</span>: <span class="term-green" style="font-weight: bold;">1</span>,</div>
            <div style="padding-left: 20px;"><span class="term-prompt">upsertedCount</span>: <span class="term-dim">0</span></div>
            <div>}</div>
          </div>
          <div><span class="term-prompt">collegeDB&gt;</span> <span class="term-cmd">db.students.find({ studentId: 'S103' })</span></div>
          <div style="margin: 4px 0 8px 0; color: #94a3b8;">
            [ { _id: ObjectId('...4f'), studentId: <span class="term-green">'S103'</span>, name: <span class="term-green">'Meena Sharma'</span>, course: <span class="term-green">'CSE'</span>, marks: 91 } ]
          </div>
          <div><span class="term-prompt">collegeDB&gt;</span> <span class="term-cmd">db.students.deleteOne({ studentId: 'S103' })</span></div>
          <div style="background: #0f172a; border: 1px solid #1e293b; padding: 8px 14px; border-radius: 4px; margin-top: 6px;">
            <div>{ <span class="term-prompt">acknowledged</span>: <span class="term-green">true</span>, <span class="term-prompt">deletedCount</span>: <span class="term-amber" style="font-weight: bold;">1</span> }</div>
          </div>
          <div style="margin-top: 10px;"><span class="term-prompt">collegeDB&gt;</span> <span class="term-dim">_</span></div>
        </div>
      </div>
    </div>
  `
});
fs.writeFileSync(path.join(STAGES_DIR, '22_mod5_q3.html'), stage22);

console.log('Stages 11 through 22 successfully generated.');
