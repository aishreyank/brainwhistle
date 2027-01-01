const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { W, root } = require('./load');
let clock = 1e12;
const round = (d, g, l = 3, s = 100) => ({ t: clock++, d, g, s, l, c: 5, n: 6 });
const finish = (s, d) => W.plan(s, d).slice().forEach(g => W.record(s, round(d, g)));

test('grit runs from 220 to 8000 and always rises with the level', () => {
  assert.equal(W.grit(1), 220);
  assert.equal(W.grit(12), 8000);
  assert.equal(W.grit(0), 220);
  for (let l = 1; l < 12; l += 0.1) assert.ok(W.grit(l + 0.1) >= W.grit(l));
});

test('rating favours recent rounds and uses only the last five', () => {
  const log = [9, 1, 1, 1, 1, 1].map(l => round('2027-01-01', 'pie', l));
  assert.equal(W.rating(log, 'pie'), 1);
  assert.ok(W.rating([round('2027-01-01', 'pie', 2), round('2027-01-01', 'pie', 6)], 'pie') > 4);
  assert.equal(W.rating([], 'pie'), null);
  assert.equal(W.startLevel([], 'pie'), 1);
});

test('the daily plan is the same all day, has no repeats, and reaches every skill', () => {
  for (const size of W.sizes) {
    const s = W.blank(), seen = {};
    s.set.size = size;
    for (let i = 0; i < 60; i++) {
      const d = W.addDays('2027-01-01', i), plan = W.plan(s, d);
      assert.equal(new Set(plan).size, size);
      assert.ok(plan.some(g => W.social.includes(g)), 'a names game every day');
      W.sizes.forEach(n => { const k = Math.min(n, size); assert.deepEqual(W.makePlan(s.log, d, n).slice(0, k), plan.slice(0, k)); });
      W.record(s, round(d, plan[0]));
      assert.deepEqual(W.plan(s, d), plan);
      plan.slice(1).forEach(g => W.record(s, round(d, g)));
      plan.forEach(g => { assert.ok(i - (seen[g] ?? i) <= Math.ceil(7 / (size - 1)) + 1, `${g} waited too long at size ${size}`); seen[g] = i; });
    }
    assert.equal(Object.keys(seen).length, W.order.length);
  }
});

test('changing the size mid-day keeps the rounds already in the plan', () => {
  const s = W.blank(), d = '2027-03-01';
  const before = W.plan(s, d).slice();
  W.record(s, round(d, before[0]));
  W.setSize(s, 7, d);
  assert.deepEqual(W.plan(s, d).slice(0, 4), before);
  W.setSize(s, 3, d);
  assert.deepEqual(W.plan(s, d), before.slice(0, 3));
});

test('streaks: across new year, unfinished today, a missed day, half-finished days', () => {
  const s = W.blank();
  ['2026-12-30', '2026-12-31', '2027-01-01'].forEach(d => finish(s, d));
  assert.equal(W.streak(s, '2027-01-01'), 3);
  assert.equal(W.streak(s, '2027-01-02'), 3, 'today still open');
  W.record(s, round('2027-01-02', W.plan(s, '2027-01-02')[0]));
  assert.equal(W.streak(s, '2027-01-02'), 3, 'half done does not count yet');
  assert.equal(W.streak(s, '2027-01-03'), 0, 'yesterday was not finished');
  finish(s, '2027-01-05');
  assert.equal(W.streak(s, '2027-01-05'), 1);
  assert.equal(W.bestStreak(s), 3);
});

test('a day is the same length on paper when the clocks change', () => {
  let d = '2027-01-01';
  for (let i = 0; i < 400; i++) { const n = W.addDays(d, 1); assert.notEqual(n, d); assert.equal(W.addDays(n, -1), d); d = n; }
  assert.equal(d, '2028-02-05');
});

test('joining two copies keeps every round from both', () => {
  const a = W.blank(), b = W.blank();
  finish(a, '2027-02-01');
  finish(b, '2027-02-02');
  W.record(b, round('2027-02-01', 'pie'));
  for (const m of [W.merge(a, b), W.merge(b, a)]) {
    assert.equal(m.log.length, a.log.length + b.log.length);
    assert.ok(W.doneDays(m).has('2027-02-01') && W.doneDays(m).has('2027-02-02'));
  }
  assert.deepEqual(W.merge(a, a), W.merge(a, W.blank()));
});

test('erasing stays erased when an old copy syncs, and a backup still restores', () => {
  const old = W.blank();
  finish(old, '2027-02-01');
  const code = W.toCode(old), now = clock + 1000, empty = W.reset(old, now);
  assert.equal(empty.log.length, 0);
  assert.equal(W.merge(empty, old).log.length, 0);
  assert.equal(W.merge(old, empty).log.length, 0);
  const back = W.restore(empty, W.fromCode(code), now + 1);
  assert.equal(back.log.length, old.log.length);
  assert.equal(W.merge(empty, back).log.length, old.log.length, 'the restore outranks the earlier erase');
});

test('backup codes survive line breaks, and anything else is refused', () => {
  const s = W.blank();
  finish(s, '2027-02-01');
  const code = W.toCode(s);
  assert.deepEqual(W.fromCode(code), W.clean(s));
  assert.deepEqual(W.fromCode('  ' + code.replace(/(.{40})/g, '$1\n') + ' '), W.clean(s));
  for (const bad of ['', 'hello', 'WS1.', 'WS1.!!!', 'WS1.' + btoa('{}'), 'WS1.' + btoa('null'), code.slice(0, -9), null, undefined]) assert.equal(W.fromCode(bad), null);
});

test('a tampered copy cannot bring in markup, unknown games or silly numbers', () => {
  const ok = round('2027-02-01', 'pie');
  const c = W.clean({
    log: [ok, { ...ok }, { ...ok, t: 5, g: '<img src=x>' }, { ...ok, t: 6, d: '<b>' }, { ...ok, t: 7, s: '9' }, { ...ok, t: 8, l: 99 }, { ...ok, t: 9, c: '<i>' }, null, 3],
    days: { '2027-02-01': ['pie', 'pie', 'nope'], '<b>': ['pie'], '2027-02-02': 'pie' }, set: { size: 99, sound: 'yes', t: 'x', since: -1 }
  });
  assert.deepEqual(c.log.map(e => e.t), [9, ok.t]);
  assert.equal(c.log[0].c, 0);
  assert.deepEqual(c.days, { '2027-02-01': ['pie'] });
  assert.deepEqual(c.set, W.blank().set);
  for (const bad of [null, 1, 'x', {}, { log: 3 }]) assert.equal(W.clean(bad), null);
});

test('the synced copy splits by month and joins back to the same thing', () => {
  const s = W.blank(), { split, join, text } = W.cloudParts;
  ['2026-12-31', '2027-01-01', '2027-02-10'].forEach(d => finish(s, d));
  const parts = split(s);
  assert.deepEqual(Object.keys(parts).sort(), ['m-2026-12', 'm-2027-01', 'm-2027-02', 'settings']);
  assert.equal(text(join(parts)), text(W.clean(s)));
  assert.equal(text({ a: 1, b: { d: 1, c: 2 } }), text({ b: { c: 2, d: 1 }, a: 1 }));
  const busy = W.blank();
  busy.set.size = 7;
  for (let i = 1; i <= 31; i++) for (let k = 0; k < 4; k++) W.order.forEach(g => W.record(busy, round(`2027-01-${String(i).padStart(2, '0')}`, g, 11.25, 123456)));
  assert.ok(JSON.stringify(split(busy)['m-2027-01']).length < 200 * 1024, 'a very heavy month still fits in one document');
});

test('the clock only moves when ticked, and cleared jobs never run', () => {
  const c = new W.Clock(), ran = [];
  c.after(100, () => ran.push('b'));
  c.after(50, () => ran.push('a'));
  const gone = c.after(60, () => ran.push('never'));
  c.cancel(gone);
  c.tick(49);
  assert.deepEqual(ran, []);
  c.tick(60);
  assert.deepEqual(ran, ['a', 'b']);
  c.after(1, () => ran.push('never'));
  c.clear();
  c.tick(1000);
  assert.deepEqual(ran, ['a', 'b']);
});

test('every file the app loads exists and is stored for offline use', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), stored = [...sw.matchAll(/'([\w./-]+\.\w+)'/g)].map(m => m[1]);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), css = fs.readFileSync(path.join(root, 'css/app.css'), 'utf8');
  const used = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).concat([...css.matchAll(/url\(\.\.\/([^)]+)\)/g)].map(m => m[1]),
    JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'))).icons.map(i => i.src));
  for (const f of used) assert.ok(stored.includes(f), f + ' is not stored offline');
  for (const f of stored) assert.ok(fs.existsSync(path.join(root, f)), f + ' is missing');
});
