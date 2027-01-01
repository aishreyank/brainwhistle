/* Brainwhistle core: scoring, planning, storage, clock and sound.
   Nothing here touches the page while it loads, so the tests can run it in Node. */
(function (root) {
  'use strict';
  const W = root.W = root.W || {};

  W.games = {};
  W.order = ['lanterns', 'bellwether', 'sardine', 'luggage', 'weight', 'pie', 'turnkey', 'namedrop', 'smalltalk']; // add new games at the end: backups store the position
  W.firstDay = ['lanterns', 'sardine', 'namedrop', 'weight', 'luggage', 'smalltalk', 'bellwether', 'turnkey', 'pie'];
  W.social = ['namedrop', 'smalltalk'];
  W.sizes = [3, 4, 5, 7];
  W.MAX = 12;
  W.speed = 1; // the tests raise this to play rounds faster

  /* ---------- helpers ---------- */
  W.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  W.rnd = (a, b) => a + Math.random() * (b - a);
  W.int = (a, b) => Math.floor(W.rnd(a, b + 1));
  W.pick = a => a[Math.floor(Math.random() * a.length)];
  W.range = n => Array.from({ length: n }, (_, i) => i);
  W.shuffle = (list, r = Math.random) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  // Same text in, same numbers out, so one date always gives the same plan.
  W.seeded = text => {
    let h = 2166136261;
    for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* ---------- dates: always the phone's own calendar day ---------- */
  const two = n => String(n).padStart(2, '0');
  W.day = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  W.parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  W.addDays = (s, n) => { const d = W.parseDay(s); d.setDate(d.getDate() + n); return W.day(d); };

  /* ---------- grit: levels 1 to 12 shown as real sharpening-stone numbers ---------- */
  W.GRIT = [220, 320, 400, 600, 800, 1000, 1500, 2000, 3000, 4000, 6000, 8000];
  W.grit = level => {
    const x = W.clamp(level, 1, W.MAX) - 1, i = Math.min(W.MAX - 2, Math.floor(x));
    return Math.round((W.GRIT[i] + (W.GRIT[i + 1] - W.GRIT[i]) * (x - i)) / 10) * 10;
  };

  /* ---------- everything below is worked out from the log of finished rounds ---------- */
  const blank = () => ({ v: 1, log: [], days: {}, set: { size: 4, sound: true, since: 0, t: 0 } });
  W.blank = blank;
  W.state = blank();

  W.rounds = (log, g) => log.filter(e => e.g === g);
  // The last five rounds, newest counting most.
  W.rating = (log, g) => {
    const last = W.rounds(log, g).slice(-5).reverse();
    if (!last.length) return null;
    let sum = 0, weight = 0;
    last.forEach((e, i) => { sum += (5 - i) * e.l; weight += 5 - i; });
    return sum / weight;
  };
  W.overall = log => {
    const r = W.order.map(g => W.rating(log, g)).filter(v => v !== null);
    return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null;
  };
  W.best = (log, g) => W.rounds(log, g).reduce((m, e) => Math.max(m, e.s), 0);
  W.startLevel = (log, g) => { const r = W.rating(log, g); return r === null ? 1 : Math.max(1, r - 0.7); };

  // Skills left alone longest come first, then the bluntest ones. One of the first three is always about people's names,
  // and a longer plan only ever adds to a shorter one.
  W.makePlan = (log, day, size) => {
    const past = log.filter(e => e.d < day);
    if (!past.length) return W.firstDay.slice(0, size);
    const last = {}, rate = {};
    past.forEach(e => { last[e.g] = e.d; });
    W.order.forEach(g => { rate[g] = W.rating(past, g) || 0; });
    const all = W.shuffle(W.order, W.seeded(day))
      .sort((a, b) => (last[a] || '').localeCompare(last[b] || '') || rate[a] - rate[b]);
    const at = all.findIndex(g => W.social.includes(g));
    if (at > 2) all.splice(2, 0, all.splice(at, 1)[0]);
    return all.slice(0, size);
  };
  W.plan = (s, day) => s.days[day] || W.makePlan(s.log, day, s.set.size);

  const byDay = log => {
    const m = {};
    for (const e of log) (m[e.d] = m[e.d] || new Set()).add(e.g);
    return m;
  };
  W.playedOn = (log, day) => byDay(log)[day] || new Set();
  W.doneDays = s => {
    const ix = byDay(s.log);
    return new Set(Object.keys(s.days).filter(d => ix[d] && s.days[d].every(g => ix[d].has(g))));
  };
  // Today not being finished yet does not break a streak.
  W.streak = (s, today) => {
    const done = W.doneDays(s);
    let d = done.has(today) ? today : W.addDays(today, -1), n = 0;
    while (done.has(d)) { n++; d = W.addDays(d, -1); }
    return n;
  };
  W.bestStreak = s => {
    const done = W.doneDays(s);
    let best = 0;
    for (const d of done) {
      if (done.has(W.addDays(d, -1))) continue;
      let n = 1, x = d;
      while (done.has(x = W.addDays(x, 1))) n++;
      best = Math.max(best, n);
    }
    return best;
  };

  W.record = (s, e) => {
    const plan = W.plan(s, e.d);
    s.log.push(e);
    s.log.sort((a, b) => a.t - b.t);
    s.days[e.d] = plan;
  };
  W.setSize = (s, size, today, now = Date.now()) => {
    s.set.size = size;
    s.set.t = now;
    if (s.days[today]) s.days[today] = W.makePlan(s.log, today, size);
  };

  /* ---------- saving: a backup or a synced copy is checked before it is trusted ---------- */
  const isDay = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  const num = (v, a, b) => typeof v === 'number' && isFinite(v) && v >= a && v <= b;
  W.clean = raw => {
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.log)) return null;
    const out = blank(), seen = new Set();
    for (const e of raw.log) {
      if (!e || !num(e.t, 1, 1e14) || seen.has(e.t) || !isDay(e.d) || !W.order.includes(e.g)) continue;
      if (!num(e.s, 0, 1e7) || !num(e.l, 1, W.MAX)) continue;
      seen.add(e.t);
      out.log.push({ t: e.t, d: e.d, g: e.g, s: Math.round(e.s), l: e.l, c: num(e.c, 0, 1e4) ? e.c : 0, n: num(e.n, 0, 1e4) ? e.n : 0 });
    }
    out.log.sort((a, b) => a.t - b.t);
    const days = raw.days && typeof raw.days === 'object' ? raw.days : {};
    for (const d of Object.keys(days)) {
      if (!isDay(d) || !Array.isArray(days[d])) continue;
      const plan = [...new Set(days[d])].filter(g => W.order.includes(g));
      if (plan.length) out.days[d] = plan;
    }
    const set = raw.set && typeof raw.set === 'object' ? raw.set : {};
    if (W.sizes.includes(set.size)) out.set.size = set.size;
    if (typeof set.sound === 'boolean') out.set.sound = set.sound;
    if (num(set.since, 0, 1e14)) out.set.since = set.since;
    if (num(set.t, 0, 1e14)) out.set.t = set.t;
    return out;
  };
  // Joining two copies never loses a round or un-finishes a day.
  W.merge = (a, b) => {
    const out = W.clean({ log: a.log.concat(b.log), days: {}, set: b.set.t > a.set.t ? b.set : a.set });
    out.log = out.log.filter(e => e.t >= out.set.since);
    const ix = byDay(out.log), full = (p, d) => ix[d] && p.every(g => ix[d].has(g));
    for (const d of new Set(Object.keys(a.days).concat(Object.keys(b.days)))) {
      const p = a.days[d], q = b.days[d];
      out.days[d] = !p || (q && !full(p, d) && full(q, d)) ? q : p;
    }
    return out;
  };

  // Starting over is stored as a moment in time, so an older copy on another device cannot bring old rounds back.
  W.reset = (s, now = Date.now()) => ({ ...blank(), set: { ...s.set, since: now, t: now } });
  W.restore = (s, backup, now = Date.now()) => {
    const open = x => ({ ...x, set: { ...x.set, since: 0 } });
    const out = W.merge(open(s), open(backup));
    out.set.t = now;
    return out;
  };

  W.toCode = s => 'WS1.' + btoa(JSON.stringify({
    log: s.log.map(e => [e.t, e.d, W.order.indexOf(e.g), e.s, e.l, e.c, e.n]), days: s.days, set: s.set
  }));
  W.fromCode = text => {
    try {
      const m = /^WS1\.([A-Za-z0-9+/=]+)$/.exec(String(text).replace(/\s+/g, ''));
      if (!m) return null;
      const raw = JSON.parse(atob(m[1]));
      raw.log = raw.log.map(([t, d, g, s, l, c, n]) => ({ t, d, g: W.order[g], s, l, c, n }));
      return W.clean(raw);
    } catch (e) { return null; }
  };

  // The app's first name was Whetstone. The saved names keep it so nobody loses progress.
  const KEY = 'whetstone.v1';
  W.saved = true;
  W.load = () => {
    try { W.state = W.clean(JSON.parse(localStorage.getItem(KEY))) || blank(); } catch (e) { W.state = blank(); }
  };
  W.keep = () => {
    try { localStorage.setItem(KEY, JSON.stringify(W.state)); W.saved = true; } catch (e) { W.saved = false; }
  };
  W.save = () => { W.keep(); if (W.cloud) W.cloud.push(); };

  /* ---------- a clock that stops when the game is paused ---------- */
  W.Clock = class {
    constructor() { this.t = 0; this.jobs = []; }
    after(ms, fn) { const job = { at: this.t + ms, fn }; this.jobs.push(job); return job; }
    wait(ms) { return new Promise(done => this.after(ms, done)); }
    cancel(job) { this.jobs = this.jobs.filter(j => j !== job); }
    clear() { this.jobs = []; }
    tick(dt) {
      this.t += dt;
      const due = this.jobs.filter(j => j.at <= this.t).sort((a, b) => a.at - b.at);
      if (!due.length) return;
      this.jobs = this.jobs.filter(j => j.at > this.t);
      due.forEach(j => j.fn());
    }
  };

  /* ---------- sound: every note is made here, there are no audio files ---------- */
  W.sound = (() => {
    let ac, out;
    const tone = (f, len, o = {}) => {
      if (!W.state.set.sound || !ac || ac.state !== 'running') return;
      const t = ac.currentTime + (o.at || 0), g = ac.createGain(), v = ac.createOscillator();
      v.type = o.type || 'triangle';
      v.frequency.setValueAtTime(f, t);
      if (o.to) v.frequency.exponentialRampToValueAtTime(o.to, t + len);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(o.vol || 0.18, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      v.connect(g);
      g.connect(out);
      v.start(t);
      v.stop(t + len + 0.02);
    };
    const note = i => 392 * Math.pow(2, [0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5));
    return {
      // iPhones only allow sound after a touch, and stop it again after a call.
      unlock() {
        const A = root.AudioContext || root.webkitAudioContext;
        if (!A) return;
        try {
          // Plays alongside music or a podcast instead of stopping it, and stays quiet when the phone is on silent.
          if (!ac && root.navigator && root.navigator.audioSession) root.navigator.audioSession.type = 'ambient';
          if (!ac) { ac = new A(); out = ac.createGain(); out.gain.value = 0.8; out.connect(ac.destination); }
          if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
        } catch (e) { /* the game plays on in silence */ }
      },
      tap() { tone(660, 0.05, { type: 'sine', vol: 0.07 }); },
      good(n = 0) { const f = note(Math.min(n, 8)); tone(f, 0.13); tone(f * 1.5, 0.2, { at: 0.07 }); },
      bad() { tone(196, 0.22, { to: 130, vol: 0.16 }); },
      note(i) { tone(note(i), 0.4, { type: 'sine', vol: 0.2 }); tone(note(i) * 2, 0.2, { type: 'sine', vol: 0.05 }); },
      bell(f = 1320) { [[1, 0.2, 0.9], [2.76, 0.09, 0.5], [5.4, 0.04, 0.25]].forEach(([k, vol, len]) => tone(f * k, len, { type: 'sine', vol })); },
      count() { tone(440, 0.09, { vol: 0.12 }); },
      go() { tone(660, 0.22, { vol: 0.16 }); },
      end() { [0, 2, 3, 5].forEach((i, k) => tone(note(i), 0.3 + k * 0.08, { at: k * 0.1, vol: 0.16 })); }
    };
  })();
})(typeof window !== 'undefined' ? window : globalThis);
