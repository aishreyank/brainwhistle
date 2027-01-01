/* Left Luggage (flexibility): work out the sorting rule from ticks and crosses, then notice when it changes. */
(function () {
  'use strict';
  const W = window.W, A = W.art;

  W.games.luggage = {
    name: 'Left Luggage', skill: 'Flexibility', c: '#cbb9ef', on: '#2b1230', secs: 75, up: 0.2, down: 0.5,
    how: [
      'Send each suitcase to a bay by colour, sticker shape or number of stickers. Nobody tells you which one counts.',
      'Work it out from the ticks and crosses. The rule changes without warning, and misses while you find the new one are free.'
    ],
    art: () => A.svg(360, 240, `
      <rect x="0" y="168" width="360" height="34" fill="#3b2350"/><rect x="0" y="168" width="360" height="7" fill="#5d3f78"/>
      <g fill="#cbb9ef">${W.range(8).map(i => `<circle cx="${22 + i * 45}" cy="188" r="6"/>`).join('')}</g>
      <path d="M62 202v32M298 202v32" stroke="#2b1230" stroke-width="10"/><g fill="#a98fd8"><ellipse cx="62" cy="235" rx="22" ry="4"/><ellipse cx="298" cy="235" rx="22" ry="4"/></g>
      ${A.at(32, 93, 0.86, A.case({ c: 0, s: 2, n: 0 }))}${A.at(124, 56, 1.28, A.case({ c: 1, s: 0, n: 2 }))}${A.at(262, 99, 0.79, A.case({ c: 2, s: 1, n: 1 }))}`),

    spec: L => ({
      traits: L < 4 ? ['c', 's'] : ['c', 's', 'n'],
      bays: L < 7 ? 3 : 4,
      run: L < 4 ? [5, 6] : L < 7 ? [4, 6] : L < 10 ? [3, 5] : [2, 4],
      par: 3000 * Math.pow(0.9, L - 1)
    }),
    // Each trait points to a different bay, so every answer shows which rule you are using.
    deal(s) {
      const v = W.shuffle(W.range(s.bays)), out = { c: 0, s: 0, n: 0 };
      s.traits.forEach((t, i) => { out[t] = v[i]; });
      return out;
    },

    start(p) {
      p.stage.innerHTML = '<div class="belt"><div class="bag"></div></div><div class="bays"></div>';
      const bag = p.stage.querySelector('.bag'), bays = p.stage.querySelector('.bays');
      // Tall phones have room for the station sign above the belt.
      const belt = p.stage.firstChild;
      if (belt.clientHeight > 330) belt.insertAdjacentHTML('afterbegin', `<svg class="sign" viewBox="0 0 250 104" aria-hidden="true"><path d="M52 0v40M198 0v40" stroke="#7d62ab" stroke-width="5"/><rect x="5" y="36" width="240" height="64" rx="11" fill="#2b1230"/><rect x="5" y="33" width="240" height="61" rx="11" fill="#4a2d66"/><path d="M18 39h150" stroke="#8b6bb0" stroke-width="3" stroke-linecap="round"/><text x="125" y="73" text-anchor="middle" fill="#fff">Left Luggage</text></svg>`);
      let rule = null, item = null, s = null, streak = 0, goal = 0, free = 0, born = 0, open = false, shown = '';
      p.answer = () => (open ? bays.children[item[rule]] : null);

      const change = () => {
        rule = W.pick(s.traits.filter(t => t !== rule));
        streak = 0;
        goal = W.int(s.run[0], s.run[1]);
        free = s.traits.length - 1;
        p.rule = rule;
      };
      const deal = () => {
        s = this.spec(p.level());
        const look = s.bays + '-' + s.traits.length;
        if (look !== shown) {
          shown = look;
          bays.innerHTML = W.range(s.bays).map(i => {
            const n = s.traits.includes('n') ? i : 0;
            return `<button class="bay" aria-label="Bay ${i + 1}: ${A.caseNames.c[i]}, ${n + 1} ${A.caseNames.s[i]}">${A.svg(110, 92, A.case({ c: i, s: i, n }))}<i>${W.icon.check.replace('<svg', '<svg class="y"')}${W.icon.cross.replace('<svg', '<svg class="x"')}</i></button>`;
          }).join('');
        }
        if (!rule || !s.traits.includes(rule) || streak >= goal) change();
        item = this.deal(s);
        bag.className = 'bag';
        bag.innerHTML = A.svg(110, 92, A.case(item));
        void bag.offsetWidth;
        bag.classList.add('in');
        born = p.clock.t;
        open = true;
      };

      p.tap('.bay', async el => {
        if (!open) return;
        open = false;
        const i = [...bays.children].indexOf(el), ok = i === item[rule], t = p.clock.t - born;
        el.classList.add(ok ? 'yes' : 'no');
        bag.classList.add('out');
        if (ok) {
          streak++;
          free = 0;
          p.say('');
          p.right(p.pace(t, s.par));
        } else {
          streak = 0;
          p.say('Not that bay');
          if (free > 0) { free--; p.run = 0; W.sound.bad(); } else p.wrong();
        }
        await p.clock.wait(ok ? 240 : 520);
        el.classList.remove('yes', 'no');
        deal();
      });
      p.say('Which bay? Try one and see');
      deal();
    }
  };
})();
