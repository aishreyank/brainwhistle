const test = require('node:test'), assert = require('node:assert');
const { W } = require('./load');
const levels = W.range(12).map(i => i + 1), sum = a => a.reduce((x, y) => x + y, 0);
const each = (times, fn) => levels.forEach(L => { for (let i = 0; i < times; i++) fn(L); });

test('every game has what the app needs to show and run it', () => {
  assert.deepEqual(Object.keys(W.games).sort(), W.order.slice().sort());
  for (const id of W.order) {
    const g = W.games[id];
    for (const k of ['name', 'skill', 'c', 'on', 'how', 'art', 'start', 'up', 'down']) assert.ok(g[k], `${id} has no ${k}`);
    assert.ok(!!g.secs !== !!g.rounds, id + ' is either timed or counted');
    assert.match(g.art(), /^<svg[\s\S]+<\/svg>$/);
  }
  assert.equal(new Set(W.order.map(g => W.games[g].skill)).size, W.order.length);
});

test('Lanterns: never more steps than lanterns, all inside the pond, none overlapping, even after a turn', () => {
  each(40, L => {
    const s = W.games.lanterns.spec(L), pts = W.games.lanterns.spots(s.count);
    assert.ok(s.length <= s.count && s.beat > 300);
    assert.equal(pts.length, s.count);
    pts.forEach((a, i) => {
      assert.ok(Math.hypot(a.x - 0.5, a.y - 0.5) <= 0.401);
      pts.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 0.19));
    });
  });
});

test('Bellwether: always more quiet sheep than ringing ones is not required, but some must be quiet', () => {
  levels.forEach(L => { const s = W.games.bellwether.spec(L); assert.ok(s.bells >= 2 && s.flock - s.bells >= 4 && s.time < 8000); });
});

test('Odd Sardine: exactly one fish differs in the way that matters', () => {
  each(300, L => {
    const t = W.games.sardine.make(L), look = f => [f.stripes, f.eye, f.fin, f.tail].join() + (t.mixed ? '' : f.flip);
    const most = look(t.fish[(t.odd + 1) % t.fish.length]);
    assert.equal(t.fish.length, t.cols * t.rows);
    assert.deepEqual(t.fish.map((f, i) => (look(f) === most ? -1 : i)).filter(i => i >= 0), [t.odd], `level ${L}, ${t.kind}`);
  });
});

test('Left Luggage: each rule in play points to a different bay', () => {
  each(200, L => {
    const s = W.games.luggage.spec(L), c = W.games.luggage.deal(s), to = s.traits.map(t => c[t]);
    assert.equal(new Set(to).size, s.traits.length);
    to.forEach(b => assert.ok(b >= 0 && b < s.bays));
  });
});

test('Make Weight: always solvable, never by a shorter route, numbers all different', () => {
  each(60, L => {
    const j = W.games.weight.make(L), n = j.weights.length;
    assert.equal(sum(j.pick.map(i => j.weights[i])), j.goal);
    assert.equal(new Set(j.weights).size, n);
    assert.ok(j.goal >= 3 && j.weights.every(v => v !== 0));
    for (let m = 1; m < 1 << n; m++) {
      const c = j.weights.filter((_, i) => m >> i & 1);
      if (c.length < j.pick.length) assert.notEqual(sum(c), j.goal);
    }
  });
});

test("Printer's Pie: words fit their length, spills never already spell a word, other real answers count", () => {
  for (const [n, list] of Object.entries(W.words)) {
    assert.ok(list.length >= 45);
    assert.equal(new Set(list).size, list.length);
    for (const w of list) {
      assert.equal(w.length, +n);
      const s = W.games.pie.spill(w);
      assert.ok(!W.isWord(s));
      assert.equal([...s].sort().join(), [...w].sort().join());
    }
  }
  for (const w of ['onset', 'notes', 'canoe', 'could', 'danger', 'hornet', 'allergy', 'integral', 'crumpets']) assert.ok(W.isWord(w), w);
  for (const w of ['xyzzy', 'enots', '', 'ston']) assert.ok(!W.isWord(w));
  levels.forEach(L => assert.ok(W.words[W.games.pie.size(L)]));
});

test('Turnkey: one key fits, the rest are flipped or cut differently, and no two wrong keys match', () => {
  each(300, L => {
    const t = W.games.turnkey.make(L), id = k => k.flip + k.cuts.join(), want = id(t.target);
    assert.equal(t.keys.filter(k => k.ok).length, 1);
    assert.equal(t.keys.filter(k => id(k) === want).length, 1);
    assert.equal(id(t.keys.find(k => k.ok)), want);
    assert.equal(new Set(t.keys.map(id)).size, t.keys.length);
    t.keys.forEach(k => assert.ok(k.cuts.every(c => c >= 0 && c <= 3)));
  });
});

test('people: hair, names and facts never repeat in a group, and every look can be drawn', () => {
  each(150, L => {
    for (const id of W.social) {
      const s = W.games[id].spec(L), cast = W.people.cast(s.count, s), flat = cast.flatMap(q => q.facts);
      assert.equal(cast.length, s.count);
      for (const k of [q => q.look.style, q => q.label, q => q.name]) assert.equal(new Set(cast.map(k)).size, s.count, `${id} level ${L}`);
      assert.equal(flat.length, s.count * (s.facts || 0));
      assert.equal(new Set(flat).size, flat.length);
      cast.filter(q => q.look.style === 'scarf').forEach(q => assert.ok(!q.near && !q.look.bindi && W.people.names.f.flat().some(g => g.scarf && g.includes(q.name)), q.name));
      if (s.facts === 2) cast.forEach(q => assert.notEqual(q.facts[0].split(' ')[0], q.facts[1].split(' ')[0]));
      cast.forEach(q => assert.doesNotMatch(W.art.portrait(q.look), /undefined|NaN/));
    }
  });
  const every = [W.people.names, W.people.local].flatMap(x => Object.values(x).flat(3));
  assert.equal(new Set(every).size, every.length);
});

test('Name Drop: the right name is offered exactly once, and all choices differ', () => {
  each(150, L => {
    const s = W.games.namedrop.spec(L), cast = W.people.cast(s.count, s);
    cast.forEach(q => { const o = W.people.options(q, cast, s.options, s); assert.equal(o.length, s.options); assert.equal(new Set(o).size, s.options); assert.equal(o.filter(x => x === q.label).length, 1); });
  });
});

test('Small Talk: questions never repeat and each points to one person', () => {
  each(150, L => {
    const s = W.games.smalltalk.spec(L), cast = W.people.cast(s.count, s), qs = W.games.smalltalk.questions(cast, s.asks);
    assert.equal(qs.length, s.asks);
    assert.equal(new Set(qs.map(q => q.text)).size, s.asks);
    qs.forEach(q => assert.equal(cast.filter(w => q.text === `Find ${w.name}` || w.facts.some(f => q.text === `Who ${f}?`)).length, 1));
  });
});
