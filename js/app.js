/* The screens: today, games, progress, settings, and the path through a round. */
(function () {
  'use strict';
  const W = window.W, $ = (s, r = document) => r.querySelector(s);
  const app = $('#app'), view = $('#view'), tabs = $('#tabs'), bar = $('meta[name=theme-color]');
  const fmt = n => n.toLocaleString();
  const names = { today: 'Today', games: 'Games', progress: 'Progress', settings: 'Settings' };
  const inClaude = !!(window.claude && window.claude.use);
  const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const iPhone = /iPhone|iPod/.test(navigator.userAgent);
  let tab = 'today', busy = false, day = W.day(), pick = null, draft = '';

  const hues = g => `--c:${g.c};--on:${g.on};--hi:${W.mix(g.c, '#ffffff', 0.3)};--lo:${W.mix(g.c, '#1a0410', 0.34)}`;
  const gritOf = id => { const r = W.rating(W.state.log, id); return r === null ? null : W.grit(r); };
  const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
  const flag = (k, v) => { try { if (v === undefined) return localStorage.getItem('whetstone.' + k); localStorage.setItem('whetstone.' + k, v); } catch (e) { /* asks again next time */ } return null; };

  // A game paints the whole screen in its own colour; every other screen uses the app's.
  const paint = g => {
    busy = !!g;
    app.className = g ? 'game' : '';
    app.style.cssText = g ? hues(g) : '';
    document.body.style.background = g ? g.c : '';
    tabs.hidden = !!g;
    bar.content = g ? g.c : getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    view.scrollTop = 0;
  };

  /* ---------- today ---------- */
  const wide = [86, 93, 88, 97, 90, 98, 94], shift = [2, -2, 2.5, -1, 2, -0.5, 1];
  const week = () => {
    const now = W.day(), dow = (W.parseDay(now).getDay() + 6) % 7, done = W.doneDays(W.state);
    return W.range(7).map(i => {
      const d = W.addDays(now, i - dow), full = W.parseDay(d).toLocaleDateString('en', { weekday: 'long' });
      const how = done.has(d) ? 'on' : d === now ? 'now' : '';
      return `<li class="${how}" aria-label="${full}${done.has(d) ? ', done' : ''}"><i></i>${full[0]}</li>`;
    }).join('');
  };
  const today = () => {
    day = W.day();
    const s = W.state, plan = W.plan(s, day), done = W.playedOn(s.log, day), left = plan.filter(g => !done.has(g));
    const next = left[0], name = W.parseDay(day).toLocaleDateString('en', { weekday: 'long' }), run = W.streak(s, day);
    const mins = Math.max(1, Math.round(left.reduce((t, g) => t + (W.games[g].secs || W.games[g].takes) + 15, 0) / 60));
    const title = !s.log.length ? 'Your first stack' : next ? `${name}\u2019s stack` : `${name} is done`;
    const sub = !s.log.length ? `${plural(plan.length, 'round')}, about ${plural(mins, 'minute')}. Each one adjusts to you as you play.`
      : next ? `${plural(left.length, 'round')} to go, about ${plural(mins, 'minute')}.` : 'A new stack will be waiting tomorrow.';
    const tip = iPhone && !installed && !inClaude && !flag('tip');
    view.innerHTML = `<section class="today">
      <header class="top"><b class="logo">Brainwhistle</b>${run ? `<span class="run">${run}-day streak</span>` : ''}</header>
      ${tip ? '<div class="tip"><p><b>Keep it on your iPhone:</b> tap Share, then Add to Home Screen.</p><button class="sm" data-do="tip">Got it</button></div>' : ''}
      <h1>${title}</h1><p class="sub">${sub}</p>
      <div class="stack n${plan.length}">${plan.map((id, i) => {
        const g = W.games[id], k = wide.length - plan.length + i, n = gritOf(id);
        return `<button class="slab${done.has(id) ? ' done' : id === next ? ' next' : ''}" data-open="${id}" style="${hues(g)};--w:${wide[k]}%;--x:${shift[k]}%">
          <span class="nm"><b>${g.name}</b><i>${g.skill}</i></span>
          <span class="gr">${done.has(id) ? W.icon.check : n ? fmt(n) : 'New'}</span></button>`;
      }).join('')}<div class="bench"></div></div>
      ${next ? `<button class="go" data-open="${next}">${left.length < plan.length ? 'Carry on with' : 'Start with'} ${W.games[next].name}</button>`
        : '<button class="go" data-tab="games">Play something else</button>'}
      <ul class="week">${week()}</ul>
    </section>`;
  };

  /* ---------- games ---------- */
  const games = () => {
    view.innerHTML = `<section class="all"><header class="top"><h1>Games</h1></header><div class="bands">${W.order.map(id => {
      const g = W.games[id], n = gritOf(id);
      return `<button class="band" data-open="${id}" style="${hues(g)}"><span class="nm"><b>${g.name}</b><i>${g.skill}</i>
        <em>${n ? `${fmt(n)} grit, best ${fmt(W.best(W.state.log, id))}` : 'Not played yet'}</em></span>${g.art()}</button>`;
    }).join('')}</div></section>`;
  };

  /* ---------- progress ---------- */
  const progress = () => {
    const s = W.state, log = s.log, all = W.overall(log);
    const why = '<p class="sub">Grit is how fine a sharpening stone is. You start at 220, and 8,000 is the finest here. Each number follows your last five rounds.</p>';
    if (all === null) {
      view.innerHTML = `<section class="prog"><header class="top"><h1>Progress</h1></header>
        <div class="none"><div class="stack n3">${['turnkey', 'sardine', 'lanterns'].map((g, i) => `<div class="slab" style="${hues(W.games[g])};--w:${[62, 78, 92][i]}%;--x:0%"></div>`).join('')}<div class="bench"></div></div>
        <h2>No rounds yet</h2>${why}<button class="go" data-tab="today">Go to today\u2019s stack</button></div></section>`;
      return;
    }
    const played = W.order.filter(g => W.rounds(log, g).length);
    if (!played.includes(pick)) pick = log[log.length - 1].g;
    const rows = W.rounds(log, pick).slice(-30), now = W.day(), done = W.doneDays(s);
    const back = (W.parseDay(now).getDay() + 6) % 7 + 28;
    view.innerHTML = `<section class="prog"><header class="top"><h1>Progress</h1></header>
      <p class="hero"><b>${fmt(W.grit(all))}</b> grit overall</p>${why}
      <dl class="kpi"><div><dt>Rounds played</dt><dd>${fmt(log.length)}</dd></div><div><dt>Stacks finished</dt><dd>${fmt(done.size)}</dd></div><div><dt>Longest streak</dt><dd>${plural(W.bestStreak(s), 'day')}</dd></div></dl>
      <h2>Each skill</h2>
      <ul class="meters">${W.order.map(id => {
        const r = W.rating(log, id), g = W.games[id];
        return `<li><span>${g.skill}</span><div class="track"><i style="width:${r === null ? 0 : Math.max(3, (r - 1) / (W.MAX - 1) * 100)}%"></i></div><b>${r === null ? 'New' : fmt(W.grit(r))}</b></li>`;
      }).join('')}</ul>
      <h2>Round by round</h2>
      <div class="chips" role="group" aria-label="Choose a game">${played.map(id => `<button data-pick="${id}" aria-pressed="${id === pick}">${W.games[id].name}</button>`).join('')}</div>
      <div class="trend"></div>
      <details><summary>Show these rounds as a table</summary><table><thead><tr><th>Day</th><th>Grit</th><th>Score</th><th>Right</th></tr></thead><tbody>
        ${rows.slice().reverse().map(r => `<tr><td>${W.when(r.d)}</td><td>${fmt(W.grit(r.l))}</td><td>${fmt(r.s)}</td><td>${r.c} of ${r.n}</td></tr>`).join('')}</tbody></table></details>
      <h2>Last five weeks</h2>
      <ul class="cal">${W.range(back + 1).map(i => {
        const d = W.addDays(now, i - back), some = W.playedOn(log, d).size;
        return `<li class="${done.has(d) ? 'on' : some ? 'some' : ''}${d === now ? ' now' : ''}" aria-label="${W.when(d)}: ${done.has(d) ? 'stack finished' : some ? plural(some, 'game') : 'rest'}"><i></i></li>`;
      }).join('')}</ul>
      <p class="key"><span><i class="on"></i>Stack finished</span><span><i class="some"></i>Some rounds</span><span><i></i>Rest</span></p>
    </section>`;
    const chips = $('.chips', view), on = $('[aria-pressed=true]', chips);
    chips.scrollLeft = on.offsetLeft - (chips.clientWidth - on.offsetWidth) / 2;
    W.charts.trend($('.trend', view), rows);
  };

  /* ---------- settings ---------- */
  const kept = () => ({
    phone: W.saved ? 'Your progress is saved on this phone only. Copy a backup now and then, and before you change phones.'
      : 'This browser is not letting the app save, so progress will be lost when you close it. Copy a backup before you leave.',
    waiting: 'Looking for your saved progress\u2026',
    claude: 'Your progress is saved privately to your Claude account, so it is there on any device where you open this page.',
    failed: 'Your saved progress could not be reached just now. New rounds are kept on this phone until it can.'
  })[W.where];
  const settings = () => {
    const set = W.state.set;
    view.innerHTML = `<section class="sets"><header class="top"><h1>Settings</h1></header>
      <h2>Rounds a day</h2><div class="seg" role="group" aria-label="Rounds a day">${W.sizes.map(n => `<button data-size="${n}" aria-pressed="${n === set.size}">${n}</button>`).join('')}</div>
      <p class="sub">A round takes a minute or two. Every day includes at least one game about people\u2019s names.</p>
      <div class="row"><span><b>Sound</b><br>Follows your phone\u2019s silent switch</span><button class="sw" role="switch" aria-checked="${set.sound}" aria-label="Sound" data-do="sound"><i></i></button></div>
      ${!installed && !inClaude ? '<h2>Put it on your Home Screen</h2><ol><li>Open this page in Safari on your iPhone.</li><li>Tap the Share button.</li><li>Choose Add to Home Screen, then Add.</li></ol>' : ''}
      <h2>Your progress</h2><p class="sub">${kept()}</p>
      <button class="alt" data-do="copy">Copy a backup</button>
      <label for="code">Restore from a backup</label><textarea id="code" rows="3" placeholder="Paste your backup here" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea>
      <button class="alt" data-do="restore">Restore</button>
      <p class="note" role="status"></p>
      <button class="alt" data-do="reset">Erase all progress</button>
      <h2>What the scores mean</h2><p class="sub">They show how you are doing at these nine games, and practice will raise them. Whether that carries over to everyday memory or focus is still debated by researchers, so enjoy it as a daily habit. It is not a medical or IQ test.</p>
      ${inClaude ? '' : '<p class="links"><a href="privacy.html">Privacy</a><a href="font-licence.txt" target="_blank" rel="noopener">Font licence</a></p>'}
    </section>`;
    $('#code').value = draft;
  };
  const note = t => { $('.note', view).textContent = t; };
  const copy = async () => {
    const code = W.toCode(W.state);
    try { await navigator.clipboard.writeText(code); note('Backup copied. Paste it somewhere safe, such as a note to yourself.'); }
    catch (e) { const box = $('#code'); box.value = draft = code; box.focus(); box.select(); note('Copying was blocked, so your backup is in the box above. Select it and copy it yourself.'); }
  };
  const restore = () => {
    const b = W.fromCode($('#code').value);
    if (!b) { note('That is not a Brainwhistle backup. Check that you pasted all of it.'); return; }
    const had = W.state.log.length;
    W.state = W.restore(W.state, b);
    W.save();
    draft = '';
    settings();
    note(`Restored. ${plural(W.state.log.length - had, 'round')} added.`);
  };
  const reset = el => {
    if (el.dataset.sure) { W.state = W.reset(W.state); W.save(); settings(); note('All progress erased.'); return; }
    el.dataset.sure = 1;
    el.textContent = 'Tap again to erase everything';
    setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.textContent = 'Erase all progress'; } }, 4000);
  };

  /* ---------- a round: how to play, play, result ---------- */
  const intro = id => {
    const g = W.games[id], n = gritOf(id);
    day = W.day();
    paint(g);
    view.innerHTML = `<section class="intro"><header class="hud"><button class="ic" data-do="back" aria-label="Back">${W.icon.back}</button></header>
      <div class="cover">${g.art()}</div>
      <h1>${g.name}</h1><p class="sk">${g.skill}${n ? `, ${fmt(n)} grit. Best score ${fmt(W.best(W.state.log, id))}` : ''}</p>
      <div class="how">${g.how.map(t => `<p>${t}</p>`).join('')}</div>
      <button class="go" data-play="${id}">Start</button></section>`;
  };
  const play = id => {
    const g = W.games[id];
    paint(g);
    W.play(view, id, W.startLevel(W.state.log, id), { done: r => result(id, r), quit: () => show(tab), again: () => play(id) });
  };
  const result = (id, r) => {
    const s = W.state, g = W.games[id], was = gritOf(id), top = W.best(s.log, id), whole = W.doneDays(s).has(day);
    paint(g);
    if (!r.n) {
      view.innerHTML = `<section class="result"><h1>No answers this time</h1><p class="sub">Nothing was scored, so this round was not saved.</p><div class="push"></div>
        <button class="go" data-play="${id}">Try again</button><button class="alt" data-do="back">Back</button></section>`;
      return;
    }
    W.record(s, { t: Date.now(), d: day, g: id, s: r.s, l: r.l, c: r.c, n: r.n });
    W.save();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const now = gritOf(id), done = W.playedOn(s.log, day), next = W.plan(s, day).find(x => !done.has(x)), ended = !whole && !next;
    view.innerHTML = `<section class="result"><h1>${top && r.s > top ? 'New best' : 'Round done'}</h1>
      <p class="big">${fmt(r.s)}</p><p class="sub">${r.c} of ${r.n} right</p>
      <p class="move">${was === null ? `You start at <b>${fmt(now)} grit</b>` : was === now ? `Steady at <b>${fmt(now)} grit</b>` : `${g.skill} went from ${fmt(was)} to <b>${fmt(now)} grit</b>`}</p>
      <div class="scores"></div>
      ${next ? `<button class="go" data-open="${next}">Next: ${W.games[next].name}</button>` : `<button class="go" data-tab="today">${ended ? 'Finish today\u2019s stack' : 'Back to today'}</button>`}
      <button class="alt" data-play="${id}">Play again</button>${next ? '<button class="alt" data-tab="today">Stop here</button>' : ''}</section>`;
    W.charts.scores($('.scores', view), W.rounds(s.log, id).slice(-8));
  };

  /* ---------- moving around ---------- */
  const pages = { today, games, progress, settings };
  const show = name => {
    tab = name;
    paint(null);
    tabs.innerHTML = Object.keys(names).map(t => `<button data-tab="${t}"${t === name ? ' aria-current="page"' : ''}>${W.icon[t]}<span>${names[t]}</span></button>`).join('');
    pages[name]();
  };
  W.refresh = () => { if (!busy && !draft) { const y = view.scrollTop; show(tab); view.scrollTop = y; } };

  app.addEventListener('click', e => {
    const el = e.target.closest('button');
    if (!el) return;
    const d = el.dataset;
    if (d.tab) show(d.tab);
    else if (d.open) intro(d.open);
    else if (d.play) play(d.play);
    else if (d.pick) { pick = d.pick; const y = view.scrollTop; progress(); view.scrollTop = y; }
    else if (d.size) { W.setSize(W.state, +d.size, W.day()); W.save(); settings(); }
    else if (d.do === 'back') show(tab);
    else if (d.do === 'tip') { flag('tip', '1'); today(); }
    else if (d.do === 'sound') { W.state.set.sound = !W.state.set.sound; W.state.set.t = Date.now(); W.save(); el.setAttribute('aria-checked', W.state.set.sound); W.sound.good(); }
    else if (d.do === 'copy') copy();
    else if (d.do === 'restore') restore();
    else if (d.do === 'reset') reset(el);
  });
  app.addEventListener('input', e => { if (e.target.id === 'code') draft = e.target.value; });
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, W.sound.unlock, { capture: true, passive: true });
  // Coming back to the app the next morning should show the new day.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && tab === 'today' && W.day() !== day) W.refresh(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!busy) paint(null); });

  W.load();
  const start = saved => { draft = (saved && saved.draft) || ''; show(names[saved && saved.tab] ? saved.tab : 'today'); };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ tab, draft }));
  if (hot && hot.ready) hot.ready(start); else start();

  if (!inClaude && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* still works, just not offline */ }
  }
})();
