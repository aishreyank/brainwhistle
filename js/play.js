/* Runs one round of any game: top bar, countdown, clock, pause, score, and how hard it gets.
   A game supplies start(p) and calls p.right() and p.wrong(). Right answers raise the level, wrong ones lower it. */
(function () {
  'use strict';
  const W = window.W;

  W.play = (host, id, level, { done, quit, again }) => {
    const g = W.games[id], clock = new W.Clock(), timed = !!g.secs, total = (g.secs || 0) * 1000;
    host.innerHTML = `<section class="play g-${id}">
      <header class="hud">
        <button class="ic" data-p="pause" aria-label="Pause">${W.icon.pause}</button>
        ${timed ? '<div class="time"><i></i></div>' : `<div class="pips">${'<i></i>'.repeat(g.rounds)}</div>`}
        <b class="score">0</b>
      </header>
      <p class="say" aria-live="polite"></p>
      <div class="stage"></div>
      <div class="veil" hidden><h2>Paused</h2>
        <button class="go" data-p="resume">Keep playing</button>
        <button class="alt" data-p="again">Start this round again</button>
        <button class="alt" data-p="quit">Leave without saving</button></div>
    </section>`;
    const $ = s => host.querySelector(s);
    const box = $('.play'), stage = $('.stage'), score = $('.score'), say = $('.say'), veil = $('.veil');
    const bar = $('.time i'), pips = [...host.querySelectorAll('.pips i')];

    const p = W.current = {
      id, clock, stage, lvl: W.clamp(level, 1, W.MAX), score: 0, c: 0, n: 0, run: 0, round: 0, trace: [],
      live: false, paused: false, over: false, tick: null, answer: () => null
    };
    p.level = () => Math.floor(p.lvl);
    p.say = t => { say.textContent = t; };
    const move = by => { p.lvl = W.clamp(p.lvl + by, 1, W.MAX); p.trace.push(p.lvl); };

    // q is how good the answer was, from 1 (quick) down to below 0 (right, but very slow).
    p.right = (q = 1) => {
      p.score += Math.round((4 + 6 * p.level()) * (0.6 + 0.4 * W.clamp(q, 0, 1))) * 10;
      p.n++;
      p.c++;
      W.sound.good(p.run++);
      move(g.up * q);
      score.textContent = p.score.toLocaleString();
      score.classList.remove('pop');
      void score.offsetWidth;
      score.classList.add('pop');
    };
    p.wrong = (k = 1) => { p.n++; p.run = 0; W.sound.bad(); move(-g.down * k); };
    // Compares an answer with the time expected at this level: 1 is twice as fast, 0 is on time, below 0 is slow.
    // So the level settles where your real speed matches the level's expected time.
    p.pace = (t, par) => W.clamp(2 * (1 - t / par), -0.5, 1);
    // Games with a set number of rounds call this after each one. False means that was the last.
    p.next = ok => {
      pips[p.round].className = ok ? 'yes' : 'no';
      p.round++;
      if (p.round < g.rounds) return true;
      finish();
      return false;
    };
    // Reacts on touch, not on release, and still works from a keyboard.
    p.tap = (sel, fn) => {
      const go = e => {
        const el = e.target.closest(sel);
        if (el && p.live && !p.paused && !p.over) fn(el);
      };
      stage.addEventListener('pointerdown', go);
      stage.addEventListener('click', e => { if (e.detail === 0) go(e); });
    };

    let left = total, last = 0, raf = 0;
    const frame = now => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(100, last ? now - last : 0) * W.speed;
      last = now;
      if (p.paused || p.over) return;
      clock.tick(dt);
      if (!p.live) return;
      if (p.tick) p.tick(dt);
      if (!timed) return;
      left -= dt;
      bar.style.transform = `scaleX(${Math.max(0, left / total)})`;
      bar.classList.toggle('low', left < 10000);
      if (left <= 0) finish();
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      clock.clear();
      document.removeEventListener('visibilitychange', hidden);
      if (W.current === p) W.current = null;
    };
    const finish = () => {
      if (p.over) return;
      p.over = true;
      p.live = false;
      clock.clear();
      box.classList.add('ended');
      p.say(timed ? 'Time' : 'Last one done');
      W.sound.end();
      // The second half of the round is the fairest picture of your level: the first half is warm-up.
      const half = p.trace.slice(Math.floor(p.trace.length / 2));
      const l = half.length ? half.reduce((a, b) => a + b, 0) / half.length : p.lvl;
      setTimeout(() => { stop(); done({ s: p.score, l: Math.round(l * 100) / 100, c: p.c, n: p.n }); }, 1000 / W.speed);
    };
    p.pause = () => {
      if (p.paused || p.over) return;
      p.paused = true;
      box.classList.add('paused');
      veil.hidden = false;
    };
    p.resume = () => { p.paused = false; box.classList.remove('paused'); veil.hidden = true; };
    const hidden = () => { if (document.hidden) p.pause(); };
    document.addEventListener('visibilitychange', hidden);

    box.addEventListener('click', e => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      const what = b.dataset.p;
      if (what === 'pause') p.pause();
      if (what === 'resume') p.resume();
      if (what === 'again') { stop(); again(); }
      if (what === 'quit') { stop(); quit(); }
    });

    (async () => {
      for (const n of [3, 2, 1]) {
        stage.innerHTML = `<div class="count">${n}</div>`;
        W.sound.count();
        await clock.wait(620);
      }
      stage.innerHTML = '';
      stage.style.setProperty('--side', Math.min(stage.clientWidth, stage.clientHeight) + 'px');
      W.sound.go();
      p.live = true;
      g.start(p);
    })();
    raf = requestAnimationFrame(frame);
    return { p, stop };
  };
})();
