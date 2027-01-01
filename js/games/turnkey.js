/* Turnkey (spatial): find the same key among others that were turned, flipped over or cut differently. */
(function () {
  'use strict';
  const W = window.W, A = W.art;
  // expected seconds to find the match, by level
  const pars = [4, 4, 5, 5, 5, 5.5, 5, 4.5, 5.5, 5, 4.5, 4];
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

  W.games.turnkey = {
    name: 'Turnkey', skill: 'Spatial', c: '#2b50c8', on: '#ffffff', secs: 60, up: 0.45, down: 0.7,
    how: [
      'Find the key that matches the one at the top. It has been turned, so turn it back in your mind.',
      'Some keys are flipped over or cut differently. Those do not fit.'
    ],
    art: () => A.svg(360, 240, `
      <rect x="0" y="34" width="360" height="30" fill="#8a5535"/><rect x="0" y="34" width="360" height="8" fill="#a9714c"/>
      <g fill="#dfe6ff"><circle cx="84" cy="50" r="7"/><circle cx="188" cy="50" r="7"/><circle cx="292" cy="50" r="7"/></g>
      ${A.at(84, 118, 1.1, A.key({ bow: 'ring', cuts: [2, 1, 3, 2] }), 9)}${A.at(188, 130, 1.4, A.key({ bow: 'clover', cuts: [3, 1, 2, 3] }), -5)}${A.at(292, 116, 1.05, A.key({ bow: 'diamond', cuts: [1, 3, 1, 2], flip: true }), 7)}`),

    spec: L => ({
      count: L < 3 ? 2 : L < 6 ? 3 : 4,
      teeth: L < 5 ? 4 : 5,
      turn: [45, 60, 90, 120, 150, 180, 180, 180, 180, 180, 180, 180][L - 1],
      fine: L > 8
    }),
    make(L) {
      const s = this.spec(L), bow = W.pick(A.bows);
      const cut = () => { let c; do { c = W.range(s.teeth).map(() => W.int(0, 3)); } while (c.filter(v => v > 0).length < 3 || new Set(c).size < 2); return c; };
      const target = cut();
      const recut = () => {
        const c = target.slice();
        for (const i of W.shuffle(W.range(s.teeth)).slice(0, s.fine ? 1 : 2)) {
          c[i] = s.fine ? W.pick([c[i] - 1, c[i] + 1].filter(v => v >= 0 && v <= 3)) : (c[i] + 2) % 4;
        }
        return c;
      };
      const keys = [{ cuts: target, flip: false, ok: true }, { cuts: target, flip: true, ok: false }];
      while (keys.length < s.count) {
        const k = { cuts: recut(), flip: keys.length === 3 && Math.random() < 0.5, ok: false };
        if (!keys.some(o => o.flip === k.flip && same(o.cuts, k.cuts))) keys.push(k);
      }
      const angle = () => Math.round(W.rnd(Math.min(30, s.turn * 0.5), s.turn)) * (Math.random() < 0.5 ? -1 : 1);
      const list = W.shuffle(keys).map(k => ({ ...k, bow, angle: angle() }));
      return { target: { bow, cuts: target, flip: false }, keys: list, par: pars[L - 1] * 1000 };
    },

    start(p) {
      p.stage.innerHTML = '<div class="hook"></div><div class="pegs"></div>';
      const hook = p.stage.querySelector('.hook'), pegs = p.stage.querySelector('.pegs');
      const draw = (k, angle = 0) => `<svg viewBox="-72 -72 144 144" aria-hidden="true">${A.at(0, 0, 1, A.key(k), angle)}</svg>`;
      let set = null, born = 0, open = false;
      p.answer = () => (open ? pegs.children[set.keys.findIndex(k => k.ok)] : null);
      const deal = () => {
        set = this.make(p.level());
        hook.innerHTML = draw(set.target);
        pegs.className = 'pegs n' + set.keys.length;
        pegs.innerHTML = set.keys.map((k, i) => `<button class="peg" aria-label="Key ${i + 1}">${draw(k, k.angle)}</button>`).join('');
        born = p.clock.t;
        open = true;
      };
      p.tap('.peg', async el => {
        if (!open) return;
        open = false;
        const i = [...pegs.children].indexOf(el), ok = set.keys[i].ok;
        pegs.children[set.keys.findIndex(k => k.ok)].classList.add('show');
        if (ok) p.right(p.pace(p.clock.t - born, set.par));
        else {
          el.classList.add('no');
          p.say(set.keys[i].flip ? 'That one is flipped over' : 'That one is cut differently');
          p.wrong();
        }
        await p.clock.wait(ok ? 320 : 1100);
        p.say('Which key matches?');
        deal();
      });
      p.say('Which key matches?');
      deal();
    }
  };
})();
