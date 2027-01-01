/* Make Weight (problem solving): pick the weights that add up to the parcel exactly. */
(function () {
  'use strict';
  const W = window.W, A = W.art;
  // weights in the answer, weights offered, heaviest weight, balloons offered, expected seconds
  const table = [
    [2, 4, 9, 0, 8], [2, 5, 12, 0, 9], [3, 5, 9, 0, 12], [3, 5, 15, 0, 14], [3, 6, 15, 0, 15], [3, 6, 25, 0, 17],
    [3, 6, 15, 1, 18], [4, 7, 20, 0, 20], [4, 7, 20, 1, 21], [4, 8, 30, 1, 23], [5, 8, 30, 1, 24], [5, 8, 45, 2, 25]
  ];
  const sum = a => a.reduce((x, y) => x + y, 0);

  const scale = `
    <path d="M128 186q0-14 16-14h72q16 0 16 14z" fill="#f7d9c6"/><path d="M200 172h16q16 0 16 14h-34z" fill="#dba98f"/>
    <path d="M173 50h14v124h-14z" fill="#fff1e4"/><path d="M181 50h6v124h-6z" fill="#dba98f"/>
    <g class="pan pl"><path d="M0 0-38 66M0 0 38 66" stroke="#451024" stroke-width="2"/><path d="M-48 66h96q-8 20-48 20t-48-20z" fill="#fff1e4"/><path d="M-48 66h96l-3 6h-90z" fill="#f0c4ab"/>
      <g class="parcel"><rect x="-33" y="18" width="66" height="48" rx="4" fill="#c98a4b"/><path d="M19 18h10q4 0 4 4v40q0 4-4 4H19z" fill="#a66c33"/><path d="M-33 26h66" stroke="#f4e0c4" stroke-width="2.5"/><text class="goal" y="57" text-anchor="middle" fill="#2d0815"></text></g></g>
    <g class="pan pr"><path d="M0 0-38 66M0 0 38 66" stroke="#451024" stroke-width="2"/><path d="M-48 66h96q-8 20-48 20t-48-20z" fill="#fff1e4"/><path d="M-48 66h96l-3 6h-90z" fill="#f0c4ab"/><g class="load"></g></g>
    <g class="beam"><path d="M56 46h248q6 0 6 5t-6 5H56q-6 0-6-5t6-5z" fill="#fff1e4"/><path d="M50 51q0 5 6 5h248q6 0 6-5z" fill="#dba98f"/></g>
    <circle cx="180" cy="51" r="10" fill="#ffe04d"/><circle cx="180" cy="51" r="4" fill="#451024"/>`;

  W.games.weight = {
    name: 'Make Weight', skill: 'Problem solving', c: '#e8624a', on: '#2d0815', secs: 90, up: 0.6, down: 0.6,
    how: [
      'The parcel shows its weight. Tap the weights that add up to exactly that, and the scale levels out.',
      'Tap a weight again to take it off, but work it out first: spare taps cost points. Later there are balloons, which lift instead of weigh.'
    ],
    art: () => A.svg(360, 240, `<g class="still">${scale.replace('<text class="goal" y="57" text-anchor="middle" fill="#2d0815"></text>', '<text class="goal" y="57" text-anchor="middle" fill="#2d0815">12</text>')}</g>
      ${A.at(268, 54, 0.9, A.weight(7))}${A.at(232, 168, 0.95, A.weight(9))}${A.at(36, 138, 1.05, A.balloon(-2))}`),

    make(L) {
      const [k, n, top, lifts, secs] = table[L - 1];
      for (;;) {
        const w = W.shuffle(W.range(top)).slice(0, n - lifts).map(v => v + 1);
        W.shuffle(W.range(Math.max(4, Math.round(top / 4)))).slice(0, lifts).forEach(v => w.push(-(v + 1)));
        const order = W.shuffle(W.range(n - lifts)), pick = lifts ? [n - 1, ...order.slice(0, k - 1)] : order.slice(0, k);
        const goal = sum(pick.map(i => w[i]));
        if (goal < 3) continue;
        // No shortcut: nothing smaller than the planned answer may reach the goal.
        let easy = false;
        for (let m = 1; m < 1 << n && !easy; m++) {
          const chosen = w.filter((_, i) => m >> i & 1);
          easy = chosen.length < k && sum(chosen) === goal;
        }
        if (easy) continue;
        const mix = W.shuffle(W.range(n));
        return { goal, weights: mix.map(i => w[i]), pick: pick.map(i => mix.indexOf(i)), par: secs * 1000 };
      }
    },

    start(p) {
      p.stage.innerHTML = `<div class="scale">${A.svg(360, 192, scale)}</div><div class="tray"></div><div class="acts"><button class="sm" data-a="skip">Skip this one</button></div>`;
      const $ = s => p.stage.querySelector(s), tray = $('.tray'), load = $('.load');
      let job = null, on = new Set(), taps = 0, born = 0, open = false;
      p.answer = () => {
        if (!open) return null;
        const wrong = [...on].find(i => !job.pick.includes(i));
        return tray.children[wrong !== undefined ? wrong : job.pick.find(i => !on.has(i))];
      };
      const tilt = () => {
        const picked = [...on].map(i => job.weights[i]), off = sum(picked) - job.goal;
        const deg = off ? Math.sign(off) * W.clamp(Math.abs(off) / job.goal * 14, 2.5, 11) : 0, a = deg * Math.PI / 180;
        $('.beam').style.transform = `rotate(${deg}deg)`;
        $('.pl').style.transform = `translate(${60 + 120 * (1 - Math.cos(a))}px,${51 - 120 * Math.sin(a)}px)`;
        $('.pr').style.transform = `translate(${300 - 120 * (1 - Math.cos(a))}px,${51 + 120 * Math.sin(a)}px)`;
        load.innerHTML = picked.map((v, i) => {
          const row = Math.floor(i / 3), inRow = Math.min(3, picked.length - row * 3);
          return A.at((i % 3 - (inRow - 1) / 2) * 27, 53 - row * 25, 1, `<rect x="-12.5" y="-11" width="25" height="23" rx="5" fill="${v < 0 ? '#ffe04d' : '#451024'}"/><text y="5" text-anchor="middle" class="tiny" fill="${v < 0 ? '#451024' : '#fff'}">${v < 0 ? '\u2212' + -v : v}</text>`);
        }).join('');
        return off;
      };
      const deal = () => {
        job = this.make(p.level());
        on = new Set();
        taps = 0;
        $('.goal').textContent = job.goal;
        tray.innerHTML = job.weights.map(v => `<button class="wt" aria-pressed="false" aria-label="${v < 0 ? 'Balloon, minus ' + -v : 'Weight ' + v}">${A.svg(72, 76, v < 0 ? A.balloon(v) : A.weight(v))}</button>`).join('');
        p.say(`Make ${job.goal}`);
        tilt();
        born = p.clock.t;
        open = true;
      };
      p.tap('.wt', async el => {
        if (!open) return;
        const i = [...tray.children].indexOf(el);
        if (on.has(i)) on.delete(i); else on.add(i);
        el.setAttribute('aria-pressed', on.has(i));
        W.sound.tap();
        taps++;
        if (tilt() !== 0) return;
        open = false;
        p.say('Level');
        // Tapping until it happens to balance should not count as working it out.
        p.right(Math.max(-0.5, p.pace(p.clock.t - born, job.par) - 0.12 * (taps - on.size)));
        await p.clock.wait(750);
        deal();
      });
      p.tap('[data-a=skip]', async () => {
        if (!open) return;
        open = false;
        p.wrong();
        on = new Set(job.pick);
        [...tray.children].forEach((el, i) => el.setAttribute('aria-pressed', on.has(i)));
        tilt();
        p.say('This would have done it');
        await p.clock.wait(1600);
        deal();
      });
      deal();
    }
  };
})();
