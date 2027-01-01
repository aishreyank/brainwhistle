/* Odd Sardine (speed): one fish in the tin is different. Find it fast. */
(function () {
  'use strict';
  const W = window.W, A = W.art;
  // expected seconds to find the odd one, by level
  const pars = [2.5, 2.3, 2.2, 2.3, 2.4, 2.5, 2.8, 2.9, 3, 3.1, 3.1, 2.9];
  const tins = [[2, 3], [2, 4], [2, 5], [3, 4], [3, 5], [3, 6], [3, 6], [3, 7], [3, 8], [4, 7], [4, 8], [4, 8]];

  W.games.sardine = {
    name: 'Odd Sardine', skill: 'Speed', c: '#ffcb3d', on: '#3a2305', secs: 60, up: 0.35, down: 0.5,
    how: [
      'One sardine in the tin is not like the others. Tap it as fast as you can.',
      'Look at which way it faces, its stripes, tail, fin and eye. A wrong tap sets you back, so be sure.'
    ],
    art: () => A.svg(360, 240, `
      <rect x="40" y="40" width="280" height="186" rx="34" fill="#8fa3ad"/><rect x="40" y="36" width="280" height="182" rx="34" fill="#dfe8eb"/>
      <rect x="54" y="52" width="252" height="152" rx="24" fill="#b4c5cc"/>
      <rect x="66" y="20" width="228" height="26" rx="13" fill="#d9472f"/><rect x="66" y="20" width="228" height="10" rx="5" fill="#f2745c"/>
      ${[0, 1, 2].map(r => [0, 1].map(c => r === 1 && c === 1
        ? A.at(294, 62 + r * 46, 1, `<g transform="scale(-1.12 .95)">${A.fish()}</g>`)
        : A.at(66 + c * 118, 62 + r * 46, 1, `<g transform="scale(1.12 .95)">${A.fish()}</g>`)).join('')).join('')}`),

    spec(L) {
      const [cols, rows] = tins[L - 1], tier = L < 3 ? 0 : L < 5 ? 1 : L < 7 ? 2 : 3;
      const kinds = [['flip'], ['flip', 'stripes', 'tail'], ['tail', 'eye', 'fin'], ['tail', 'eye', 'fin', 'stripe']][tier];
      return { cols, rows, kind: W.pick(kinds), mixed: tier === 3, par: pars[L - 1] * 1000 };
    },
    make(L) {
      const s = this.spec(L), n = s.cols * s.rows, odd = W.int(0, n - 1), way = Math.random() < 0.5;
      const most = { stripes: s.kind === 'stripes' ? W.pick([2, 4]) : 3, eye: 1, fin: 1, tail: 1 }, other = { ...most };
      if (s.kind === 'stripes') other.stripes = 6 - most.stripes;
      if (s.kind === 'stripe') other.stripes = W.pick([2, 4]);
      if (most[s.kind] === 1) (Math.random() < 0.5 ? most : other)[s.kind] = 0;
      const fish = W.range(n).map(i => ({
        ...(i === odd ? other : most),
        flip: s.mixed ? Math.random() < 0.5 : s.kind === 'flip' && i === odd ? !way : way
      }));
      return { ...s, odd, fish };
    },

    start(p) {
      p.stage.innerHTML = '<div class="tin"><div class="lid"></div><div class="fish"></div></div>';
      const grid = p.stage.querySelector('.fish');
      let tin = null, born = 0, open = false;
      p.answer = () => (open ? grid.children[tin.odd] : null);
      const deal = () => {
        tin = this.make(p.level());
        grid.style.gridTemplateColumns = `repeat(${tin.cols},minmax(0,1fr))`;
        grid.innerHTML = tin.fish.map((f, i) => `<button class="fi${f.flip ? ' flip' : ''}" aria-label="Sardine ${i + 1}">${A.svg(100, 48, A.fish(f))}</button>`).join('');
        born = p.clock.t;
        open = true;
      };
      p.tap('.fi', async el => {
        if (!open) return;
        open = false;
        const t = p.clock.t - born, hit = el === grid.children[tin.odd];
        grid.children[tin.odd].classList.add('show');
        if (hit) p.right(p.pace(t, tin.par));
        else { el.classList.add('no'); p.wrong(); }
        await p.clock.wait(hit ? 260 : 900);
        deal();
      });
      p.say('Tap the odd one out');
      deal();
    }
  };
})();
