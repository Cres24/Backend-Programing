const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const STAGES_DIR = path.resolve(__dirname, 'stages');
const OUT_DIR = path.resolve(__dirname, '..', 'report_screenshots');
const TMP_PROFILE = path.resolve(__dirname, 'edge_tmp_profile');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}
if (!fs.existsSync(TMP_PROFILE)) {
  fs.mkdirSync(TMP_PROFILE, { recursive: true });
}

const stages = [
  { id: '01', name: '01_exp1_2_home_empty' },
  { id: '02', name: '02_exp2_validation_error' },
  { id: '03', name: '03_exp2_layout_preview' },
  { id: '04', name: '04_exp2_booking_saved' },
  { id: '05', name: '05_exp2_bookings_json' },
  { id: '06', name: '06_exp3_dashboard_list' },
  { id: '07', name: '07_exp3_update_operation' },
  { id: '08', name: '08_exp3_alter_operation' },
  { id: '09', name: '09_exp3_delete_operation' },
  { id: '10', name: '10_exp3_altered_json' },
  { id: '11', name: '11_exp4_react_ui' },
  { id: '12', name: '12_exp4_update_count_thankyou' },
  { id: '13', name: '13_exp4_customers_json' },
  { id: '14', name: '14_mod3_q1' },
  { id: '15', name: '15_mod3_q2' },
  { id: '16', name: '16_mod3_q3' },
  { id: '17', name: '17_mod4_q1' },
  { id: '18', name: '18_mod4_q2' },
  { id: '19', name: '19_mod4_q3' },
  { id: '20', name: '20_mod5_q1' },
  { id: '21', name: '21_mod5_q2' },
  { id: '22', name: '22_mod5_q3' }
];

console.log(`Starting capture of ${stages.length} screenshots (1920x1080)...`);

const results = [];

for (const stage of stages) {
  const htmlFile = path.join(STAGES_DIR, `${stage.name}.html`);
  const pngFile = path.join(OUT_DIR, `${stage.name}.png`);

  if (!fs.existsSync(htmlFile)) {
    console.error(`Missing HTML file: ${htmlFile}`);
    results.push({ name: stage.name, status: 'MISSING_HTML' });
    continue;
  }

  const fileUrl = `file:///${htmlFile.replace(/\\/g, '/')}`;

  try {
    execFileSync(EDGE_PATH, [
      '--headless',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--no-first-run',
      '--no-default-browser-check',
      `--user-data-dir=${TMP_PROFILE}`,
      '--hide-scrollbars',
      '--window-size=1920,1080',
      `--screenshot=${pngFile}`,
      fileUrl
    ], { stdio: 'pipe' });

    if (fs.existsSync(pngFile)) {
      const stats = fs.statSync(pngFile);
      const buf = fs.readFileSync(pngFile);
      let width = 0;
      let height = 0;
      if (buf.length >= 24) {
        width = buf.readUInt32BE(16);
        height = buf.readUInt32BE(20);
      }

      console.log(`[CAPTURED] ${stage.name}.png -> Size: ${(stats.size / 1024).toFixed(1)} KB | Resolution: ${width}x${height}`);
      results.push({
        name: `${stage.name}.png`,
        status: 'OK',
        sizeKb: (stats.size / 1024).toFixed(1),
        resolution: `${width}x${height}`
      });
    } else {
      console.error(`[FAIL] Output file not found for ${stage.name}`);
      results.push({ name: `${stage.name}.png`, status: 'NOT_FOUND' });
    }
  } catch (err) {
    console.error(`[ERROR] capturing ${stage.name}:`, err.message);
    results.push({ name: `${stage.name}.png`, status: 'ERROR', error: err.message });
  }
}

console.log('\n======================================================');
console.log('SCREENSHOT CAPTURE SUMMARY:');
console.log(`Total: ${results.length} | Succeeded: ${results.filter(r => r.status === 'OK').length}`);
console.log('======================================================');
