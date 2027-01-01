/* Only does anything when the app runs as a page on claude.ai, where browser storage may not last.
   There it keeps a private copy of the log for the signed-in person: one settings document and one per month. */
(function () {
  'use strict';
  const W = window.W;
  // Where progress is kept: phone, waiting, claude or failed.
  W.where = 'phone';

  const plain = v => (Array.isArray(v) ? v.map(plain) : v && typeof v === 'object'
    ? Object.keys(v).sort().reduce((o, k) => { o[k] = plain(v[k]); return o; }, {}) : v);
  const text = v => JSON.stringify(plain(v));
  const split = s => {
    const out = { settings: { set: s.set } };
    const month = d => { const id = 'm-' + d.slice(0, 7); return (out[id] = out[id] || { log: [], days: {} }); };
    s.log.forEach(e => month(e.d).log.push(e));
    Object.keys(s.days).forEach(d => { month(d).days[d] = s.days[d]; });
    return out;
  };
  const join = docs => {
    const raw = { log: [], days: {}, set: {} };
    for (const id of Object.keys(docs)) {
      const d = docs[id] || {};
      if (id === 'settings') raw.set = d.set;
      else { raw.log = raw.log.concat(Array.isArray(d.log) ? d.log : []); Object.assign(raw.days, d.days); }
    }
    return W.clean(raw);
  };
  W.cloudParts = { split, join, text };

  const use = window.claude && window.claude.use;
  if (!use) return;
  W.where = 'waiting';
  let col = null, ready = false, busy = false, again = false, have = {};

  const push = async () => {
    // Nothing is written until the stored copy has been read, or an empty phone could overwrite it.
    if (!ready) return;
    if (busy) { again = true; return; }
    busy = true;
    try {
      do {
        again = false;
        const now = split(W.state);
        for (const id of Object.keys(now)) {
          const t = text(now[id]);
          if (have[id] === t) continue;
          await col.doc(id).set(now[id]);
          have[id] = t;
        }
        for (const id of Object.keys(have)) {
          if (now[id]) continue;
          await col.doc(id).delete();
          delete have[id];
        }
      } while (again);
      W.where = 'claude';
    } catch (e) { W.where = 'failed'; }
    busy = false;
  };
  W.cloud = { push };

  (async () => {
    const [db, user] = await Promise.all([use('db'), use('user')]);
    const id = db && user ? await user.id() : null;
    if (!id) { W.where = 'phone'; return; }
    col = db.collection('data/users/' + id);
    col.onSnapshot(snap => {
      if (snap.metadata.fromCache) return;
      const docs = {};
      have = {};
      snap.docs.forEach(d => { docs[d.id] = d.data(); have[d.id] = text(d.data()); });
      const before = text(W.state);
      W.state = W.merge(W.state, join(docs));
      ready = true;
      W.where = 'claude';
      if (text(W.state) !== before) { W.keep(); if (W.refresh) W.refresh(); }
      push();
    }, () => { ready = false; W.where = 'failed'; });
  })().catch(() => { W.where = 'failed'; });
})();
