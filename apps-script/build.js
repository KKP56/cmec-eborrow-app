// Builds the files to paste into the Google Apps Script editor:  node apps-script/build.js
//   dist/Code.gs, dist/Index.html, dist/Style.html, dist/App.html, dist/appsscript.json
//   dist/SeedData.gs  — the current data in data/eborrow.db (contains personal data: do not share or commit)
// Options:  --no-data  skip SeedData.gs
const fs = require('fs');
const path = require('path');

const HERE = __dirname;
const ROOT = path.join(HERE, '..');
const SRC = path.join(HERE, 'src');
const DIST = path.join(HERE, 'dist');
fs.mkdirSync(DIST, { recursive: true });

const read = (p) => fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const write = (name, text) => { fs.writeFileSync(path.join(DIST, name), text); console.log('  dist/' + name + '  (' + Math.round(Buffer.byteLength(text) / 1024) + ' KB)'); };

console.log('Building Apps Script files...');
write('Code.gs', read(path.join(SRC, 'Code.gs')));
write('appsscript.json', read(path.join(SRC, 'appsscript.json')));
write('Index.html', read(path.join(SRC, 'Index.html')));
const extraCss = `
.brand-mark { display: inline-grid; place-items: center; height: 40px; min-width: 40px; padding: 0 6px; border-radius: 10px; background: var(--blue); color: #fff; font-size: .72rem; font-weight: 700; letter-spacing: .5px; }
.bd-item { display: flex; gap: 12px; align-items: center; padding-bottom: 12px; margin-bottom: 4px; border-bottom: 1px solid var(--line, #e5eaf2); }
.bd-thumb { width: 64px; height: 64px; border-radius: 10px; object-fit: contain; background: var(--blue-50); flex: none; display: grid; place-items: center; }
.bd-list { margin: 0; }
.bd-row { display: grid; grid-template-columns: 120px 1fr; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--line, #e5eaf2); }
.bd-row:last-child { border-bottom: 0; }
.bd-row dt { color: var(--muted); }
.bd-row dd { margin: 0; overflow-wrap: anywhere; }
[hidden] { display: none !important; }
/* dialog field labels: dark and semi-bold, like the "ผู้ยืม" heading */
.modal label { color: var(--text); font-weight: 600; font-size: .92rem; margin-bottom: 6px; }
/* dialogs: only the dialog scrolls, the page behind stays put */
html:has(.modal-bg), body:has(.modal-bg) { overflow: hidden; }
.modal-bg { overscroll-behavior: contain; }
.modal { overscroll-behavior: contain; }
.modal-head { z-index: 5; }
.top-list { display: flex; flex-direction: column; gap: 10px; }
.top-row { display: flex; align-items: center; gap: 10px; }
.top-rank { width: 22px; text-align: center; font-weight: 700; color: var(--muted); flex: none; }
.top-thumb { width: 52px; height: 52px; border-radius: 10px; object-fit: contain; background: var(--blue-50); flex: none; display: grid; place-items: center; }
.top-info { flex: 1; min-width: 0; }
.top-name { font-size: .88rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.top-bar { height: 10px; background: var(--blue-50); border-radius: 6px; margin-top: 6px; overflow: hidden; }
.top-bar span { display: block; height: 100%; background: #1e5bb8; border-radius: 6px; }
.top-count { font-weight: 700; color: var(--text); white-space: nowrap; flex: none; }
/* login page: same split layout as the first (Node) version, shown full screen over the app */
.login-full { position: fixed; inset: 0; z-index: 90; overflow: auto; background: #fff; }
.login-full .login-card .field label { color: var(--text); font-weight: 600; }
.login-full .login-card h1 { margin: 0 0 6px; }
.login-full .back { display: inline-block; margin-top: 26px; color: #fff; opacity: .85; font-size: .9rem; position: relative; z-index: 1; }
.login-full .register .field-row { gap: 10px; }
.rules { margin-top: 14px; padding: 12px 14px; border-radius: 12px; background: #fff8e6; border: 1px solid #f3d58a; font-size: .9rem; line-height: 1.55; }
.rules ol { margin: 6px 0 0; padding-left: 20px; }
.rules li { margin-bottom: 4px; }
.rules-accept { white-space: normal; display: flex; gap: 8px; align-items: flex-start; margin-top: 12px; font-weight: 600; cursor: pointer; }
.rules-accept input { width: 18px; height: 18px; margin-top: 3px; flex: none; }
.rules-warn { margin: 8px 0 0; color: #b42318; font-weight: 600; }
`;
write('Style.html', '<style>\n' + read(path.join(ROOT, 'public', 'css', 'style.css')) + extraCss + '</style>\n');
write('App.html', '<script>\n' + read(path.join(SRC, 'app.js')) + '\n</script>\n');

if (process.argv.includes('--no-data')) process.exit(0);

// ---------- export current data ----------
const dbFile = path.join(ROOT, 'data', 'eborrow.db');
if (!fs.existsSync(dbFile)) { console.log('  (no data/eborrow.db — skipped SeedData.gs)'); process.exit(0); }
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(dbFile, { readOnly: true });
const all = (sql) => db.prepare(sql).all().map((r) => ({ ...r }));

const users = {};
all('SELECT id,name,department,phone FROM users').forEach((u) => { users[u.id] = u; });
const who = (id) => users[id] || { name: '(ผู้ใช้ที่ถูกลบ)', department: '', phone: '' };

const data = {
  Items: all('SELECT id,code,name,category,description,status,created_at FROM items ORDER BY id').map((i) => ({ ...i, image: '' })),
  Bookings: all('SELECT * FROM bookings ORDER BY id').map((b) => ({
    id: b.id, item_id: b.item_id, borrower_name: who(b.user_id).name, department: who(b.user_id).department || '', phone: who(b.user_id).phone || '',
    start_date: b.start_date, end_date: b.end_date, start_time: b.start_time, end_time: b.end_time, purpose: b.purpose || '',
    status: b.status, created_by: b.created_by && b.created_by !== b.user_id ? who(b.created_by).name : '', created_at: b.created_at,
  })),
  Reports: all('SELECT * FROM reports ORDER BY id').map((r) => ({
    id: r.id, item_id: r.item_id, reporter_name: who(r.user_id).name, department: who(r.user_id).department || '', phone: who(r.user_id).phone || '',
    detail: r.detail, status: r.status, admin_note: r.admin_note || '', created_at: r.created_at,
  })),
  Usage: all('SELECT month,item_id,count FROM usage_monthly ORDER BY month,item_id'),
};
write('SeedData.gs', '// Data exported from data/eborrow.db on ' + new Date().toISOString() + ' — contains personal data, delete this file from the Apps Script project after importSeedData()\nconst SEED_DATA = ' + JSON.stringify(data, null, 1) + ';\n');
console.log('  Items ' + data.Items.length + ', Bookings ' + data.Bookings.length + ', Reports ' + data.Reports.length + ', Usage ' + data.Usage.length);
