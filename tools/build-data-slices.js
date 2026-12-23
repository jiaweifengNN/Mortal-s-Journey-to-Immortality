/* Build per-volume data slices from the canonical data.js.
 * Usage: node tools/build-data-slices.js
 * The source data.js is only read, never rewritten.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data');
const src = fs.readFileSync(path.join(root, 'data.js'), 'utf8');

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(src, ctx);
const D = ctx.window.XIUXIAN_DATA;
if (!D || !Array.isArray(D.logs) || !Array.isArray(D.eaten) || !Array.isArray(D.backup) || !Array.isArray(D.wants) || !Array.isArray(D.places)) {
  throw new Error('data.js does not contain the expected XIUXIAN_DATA shape');
}
if (!D.body || !Array.isArray(D.body.measurements) || !Array.isArray(D.body.exercise)) {
  throw new Error('data.js body must contain measurements and exercise arrays');
}

// Load the already-public attire data for summary counts only.
const actx = { window: {} };
vm.createContext(actx);
vm.runInContext(fs.readFileSync(path.join(root, 'attire', 'attire-data.js'), 'utf8'), actx);
const attire = actx.window.ATTIRE_DATA || { items: [] };

function write(name, header, payload) {
  const file = path.join(dataDir, name);
  fs.writeFileSync(file, header + '\n' + payload + '\n', 'utf8');
  return file;
}

function safeJson(value) {
  // Escape U+2028/U+2029 for old JS parsers while preserving all characters.
  return JSON.stringify(value).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

const logsData = { logs: D.logs };
const foodData = { eaten: D.eaten, backup: D.backup };
const wanderData = { wants: D.wants, places: D.places };
const bodyData = { measurements: D.body.measurements, exercise: D.body.exercise };

const header = '/* 自动生成：由 tools/build-data-slices.js 从 data.js 只读切片而来；请勿手改。 */';

write('logs-data.js', header, 'window.LOGS_DATA = ' + safeJson(logsData) + ';');
write('food-data.js', header, 'window.FOOD_DATA = ' + safeJson(foodData) + ';');
write('wander-data.js', header, 'window.WANDER_DATA = ' + safeJson(wanderData) + ';');
write('body-data.js', header, 'window.BODY_DATA = ' + safeJson(bodyData) + ';');

function countFoodDays() {
  return D.logs.filter(l => l.f && l.f.length).length;
}
const datedEaten = new Set(D.eaten.filter(s => s.date && s.n).map(s => s.n + '|' + s.date));
const logFoodRows = [];
D.logs.forEach(l => {
  if (!l.f || !l.f.length) return;
  const names = l.f.filter(f => !datedEaten.has(f + '|' + l.d));
  if (names.length) logFoodRows.push({ n: names.join('、'), d: l.d });
});
const wantCounts = {};
D.wants.forEach(w => { wantCounts[w.s] = (wantCounts[w.s] || 0) + 1; });
const attireCounts = { owned: 0, shortlist: 0, reject: 0 };
(attire.items || []).forEach(it => { if (Object.prototype.hasOwnProperty.call(attireCounts, it.status)) attireCounts[it.status]++; });
const dates = D.logs.map(l => l.d).filter(Boolean).sort();
const measureDates = D.body.measurements.map(m => m.d).filter(Boolean).sort();
const exerciseDates = D.body.exercise.map(e => e.d).filter(Boolean).sort();
const latestBodyDate = measureDates.concat(exerciseDates).sort().pop() || '';
const summary = {
  generatedFrom: 'data.js',
  latestLog: dates.length ? dates[dates.length - 1] : '',
  logs: D.logs.length,
  logDays: D.logs.filter(l => l.e && l.e.trim()).length,
  foodLogDays: countFoodDays(),
  eaten: D.eaten.length,
  backup: D.backup.length,
  shops: D.eaten.length + D.backup.length,
  logFoodRows: logFoodRows.length,
  recCount: D.eaten.filter(s => s.rec === true).length,
  wants: D.wants.length,
  wantCounts,
  places: D.places.length,
  went: D.places.filter(p => p.s !== '心向往之').length,
  wish: D.places.filter(p => p.s === '心向往之').length,
  attire: { total: attire.items.length, counts: attireCounts },
  body: {
    measurements: D.body.measurements.length,
    exercise: D.body.exercise.length,
    latest: latestBodyDate
  }
};
write('summary.js', '/* 自动生成：卷首页轻量摘要（不含业务明细）。 */', 'window.SUMMARY_DATA = ' + safeJson(summary) + ';');

console.log(JSON.stringify({
  logs: D.logs.length,
  eaten: D.eaten.length,
  backup: D.backup.length,
  wants: D.wants.length,
  places: D.places.length,
  bodyMeasurements: D.body.measurements.length,
  bodyExercise: D.body.exercise.length,
  summary
}, null, 2));
