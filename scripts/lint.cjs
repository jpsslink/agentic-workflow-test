// Lint mínimo do app de fixture: proíbe console.log e any explícito em src/.
const fs = require('fs'); const path = require('path');
const bad = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.tsx?$/.test(e.name)) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (/console\.log|: any\b/.test(l)) bad.push(`${f}:${i + 1}`); }); });
walk('src');
if (bad.length) { console.error('lint: ' + bad.join(', ')); process.exit(1); }
