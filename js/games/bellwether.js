/* Bellwether (attention): keep track of the sheep that rang while the whole flock wanders. */
(function () {
  'use strict';
  const W = window.W, A = W.art;

  W.games.bellwether = {
    name: 'Bellwether', skill: 'Attention', c: '#79b851', on: '#10300f', rounds: 7, takes: 95, up: 0.7, down: 0.7,
    how: [
      'A few sheep ring their bells. Then the bells go quiet and the flock wanders.',
      'Keep your eye on them. When the flock stops, tap every sheep that rang.'
    ],
    art: () => A.svg(360, 240, `
      <path d="M0 84Q90 28 190 70T360 52V186Q270 236 170 214T0 222z" fill="#94d067"/>
      <g stroke="#7b4a2c" stroke-width="6" stroke-linecap="round"><path d="M22 62v40M70 46v40M118 42v40"/><path d="M12 72 128 50M12 88l116-20"/></g>
      ${A.at(206, 54, 1.05, A.sheep())}<g class="rang">${A.at(40, 88, 1.85, A.sheep())}</g>${A.at(222, 138, 1.3, A.sheep())}`),

    spec: L => ({
      flock: [6, 7, 8, 8, 9, 10, 10, 11, 12, 12, 13, 14][L - 1],
      bells: [2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6][L - 1],
      pace: 0.14 + 0.017 * L,
      time: 3800 + 300 * L
    }),

    start(p) {
      p.stage.innerHTML = '<div class="field"></div>';
      const field = p.stage.firstChild, w = field.clientWidth, h = field.clientHeight;
      const size = Math.min(84, w * 0.21), tall = size * 0.76, near = size * 0.74;
      const maxX = w - size, maxY = h - tall;
      let flock = [], left = 0, open = false, moving = false, pace = 0;
      p.answer = () => { const a = open && flock.find(s => s.bell && !s.found); return a ? a.el : null; };

      const draw = () => flock.forEach(s => {
        s.el.style.transform = `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0)`;
        s.el.style.zIndex = Math.round(s.y);
        const face = Math.cos(s.dir);
        if (Math.abs(face) > 0.25) s.el.firstChild.style.transform = face < 0 ? 'scaleX(-1)' : '';
      });
      const inside = s => { s.x = W.clamp(s.x, 0, maxX); s.y = W.clamp(s.y, 0, maxY); };
      // Push overlapping sheep apart, so each one can always be seen and tapped.
      const spread = () => {
        for (let i = 0; i < flock.length; i++) for (let j = i + 1; j < flock.length; j++) {
          const a = flock[i], b = flock[j], dx = b.x - a.x || 0.1, dy = (b.y - a.y) * 1.2, d = Math.hypot(dx, dy);
          if (d >= near) continue;
          const push = (near - d) / 2;
          a.x -= dx / d * push; b.x += dx / d * push;
          a.y -= dy / d * push; b.y += dy / d * push;
          inside(a); inside(b);
        }
      };
      p.tick = dt => {
        if (!moving) return;
        const s = dt / 1000, v = pace * w;
        for (const a of flock) {
          a.spin = W.clamp(a.spin + W.rnd(-7, 7) * s, -1.7, 1.7);
          a.dir += a.spin * s;
          a.x += Math.cos(a.dir) * v * s;
          a.y += Math.sin(a.dir) * v * s;
          if (a.x < 0 || a.x > maxX) a.dir = Math.PI - a.dir;
          if (a.y < 0 || a.y > maxY) a.dir = -a.dir;
          inside(a);
        }
        spread();
        draw();
      };

      const round = async () => {
        const s = this.spec(p.level());
        pace = s.pace;
        field.innerHTML = W.range(s.flock).map(i => `<button class="sheep" style="width:${size}px;height:${tall}px" aria-label="Sheep ${i + 1}"><span>${A.svg(92, 70, A.sheep())}</span></button>`).join('');
        flock = [...field.children].map((el, i) => ({ el, bell: i < s.bells, found: false, x: W.rnd(0, maxX), y: W.rnd(0, maxY), dir: W.rnd(0, 2 * Math.PI), spin: 0 }));
        for (let k = 0; k < 60; k++) spread();
        draw();
        left = s.bells;
        p.say(`Listen: ${s.bells} of them ring`);
        await p.clock.wait(500);
        flock.forEach(a => a.el.classList.toggle('rang', a.bell));
        for (const f of [1320, 1100, 1480]) { W.sound.bell(f); await p.clock.wait(620); }
        flock.forEach(a => a.el.classList.remove('rang'));
        p.say('Keep your eye on them');
        await p.clock.wait(350);
        moving = true;
        field.classList.add('walk');
        await p.clock.wait(s.time);
        moving = false;
        field.classList.remove('walk');
        p.say(`Which ${s.bells} rang?`);
        open = true;
      };

      p.tap('.sheep', async el => {
        const a = flock.find(s => s.el === el);
        if (!open || !a || a.found) return;
        if (a.bell) {
          a.found = true;
          el.classList.add('rang');
          W.sound.bell(1100 + 110 * left);
          if (--left) { p.say(`${left} more`); return; }
          p.say('All found');
          p.right();
        } else {
          el.classList.add('no');
          flock.forEach(s => { if (s.bell && !s.found) s.el.classList.add('rang', 'show'); });
          p.say(left === 1 ? 'So close: one left' : 'These were the ones');
          p.wrong(left === 1 ? 0.5 : 1);
        }
        open = false;
        await p.clock.wait(a.bell ? 900 : 1500);
        if (p.next(a.bell)) round();
      });
      round();
    }
  };
})();
