/* Small Talk (people): remember who said what, then find the right face. */
(function () {
  'use strict';
  const W = window.W, A = W.art, P = W.people;
  const count = [3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9], asks = [3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6];
  const upper = t => t[0].toUpperCase() + t.slice(1);
  const bubble = (x, y, w, c) => `<path d="M${x + 14} ${y}h${w - 28}q14 0 14 14v18q0 14-14 14H${x + 34}l-14 14v-14h-6q-14 0-14-14V${y + 14}q0-14 14-14z" fill="${c}"/>`;

  W.games.smalltalk = {
    name: 'Small Talk', skill: 'People', c: '#8fd3df', on: '#0c2f3a', rounds: 3, takes: 120, up: 0.4, down: 1.1,
    how: [
      'Everyone tells you their name and something about themselves. Then a question comes up. Tap the person it is about.',
      'Later on people tell you two things, change clothes and swap places, so remember the face.'
    ],
    art: () => A.svg(360, 240, `
      <path d="M0 206h360v34H0z" fill="#4f9fae"/>
      ${A.at(30, 92, 0.98, A.person({ style: 'turban', skin: '#bd7c52', tint: '#d63f2e', cloth: '#f4efe4', beard: 1 }))}
      ${A.at(232, 100, 0.92, A.person({ style: 'bob', skin: '#f2bd94', tint: '#1f1619', cloth: '#7d4bb3', mouth: 2, bindi: 1 }))}
      ${A.at(124, 84, 1.06, A.person({ style: 'afro', skin: '#6f402a', tint: '#1f1619', cloth: '#f5b921', glasses: 2 }))}
      ${bubble(60, 18, 96, '#fff')}${bubble(226, 30, 92, '#fff')}
      <g fill="#0c2f3a"><rect x="76" y="32" width="62" height="7" rx="3.500"/><rect x="76" y="46" width="40" height="7" rx="3.500"/><circle cx="254" cy="54" r="5"/><circle cx="272" cy="54" r="5"/><circle cx="290" cy="54" r="5"/></g>`),

    spec: L => ({ count: count[L - 1], asks: asks[L - 1], tier: P.tier(L), alike: L >= 7, facts: L < 6 ? 1 : 2, swap: L >= 4, change: L >= 6, beat: L < 6 ? 4200 : 5000 }),
    // Every question has exactly one right person. Names and facts are both always asked about.
    questions(cast, n) {
      const by = W.shuffle(cast).map(who => ({ who, text: `Find ${who.name}` }));
      const on = W.shuffle(cast.flatMap(who => who.facts.map(f => ({ who, text: `Who ${f}?` }))));
      const a = Math.floor(n / 2);
      return W.shuffle(by.slice(0, a).concat(on.slice(0, n - a)));
    },

    start(p) {
      let want = -1, open = false, reply = null;
      const all = () => [...p.stage.querySelectorAll('.guest')];
      p.answer = () => (open ? all().find(b => +b.dataset.i === want) : null);
      p.tap('.guest', el => { if (open && reply) { open = false; reply(el); } });

      const round = async () => {
        const s = this.spec(p.level()), cast = P.cast(s.count, s);
        for (const [i, q] of cast.entries()) {
          p.say(`Meet ${i + 1} of ${cast.length}`);
          p.stage.innerHTML = `<div class="meet"><div class="badge"><div class="mug">${A.portrait(q.look)}</div><b>${q.name}</b>${q.facts.map(f => `<span>${upper(f)}</span>`).join('')}</div></div>`;
          W.sound.tap();
          await p.clock.wait(s.beat);
        }
        p.stage.innerHTML = '<div class="meet"><p class="hush">Everyone is back. Find the right person.</p></div>';
        p.say('');
        await p.clock.wait(1300);
        if (s.change) cast.forEach(q => { q.look.cloth = W.pick(P.cloths.filter(c => c !== q.look.cloth)); });
        let order = W.shuffle(W.range(cast.length)), clean = true;
        for (const q of this.questions(cast, s.asks)) {
          if (s.swap) order = W.shuffle(order);
          p.say(q.text);
          p.stage.innerHTML = `<div class="guests${cast.length > 4 ? ' wide' : cast.length === 3 ? ' three' : ''}">${order.map((i, k) => `<button class="guest" data-i="${i}" aria-label="Person ${k + 1}">${A.portrait(cast[i].look)}</button>`).join('')}</div>`;
          want = cast.indexOf(q.who);
          const el = await new Promise(r => { reply = r; open = true; }), ok = +el.dataset.i === want;
          if (ok) { el.classList.add('yes'); p.right(); }
          else {
            clean = false;
            el.classList.add('no');
            all().find(b => +b.dataset.i === want).classList.add('yes');
            p.say(`That was ${cast[+el.dataset.i].name}. ${q.who.name} is ringed`);
            p.wrong();
          }
          await p.clock.wait(ok ? 600 : 2100);
        }
        if (p.next(clean)) round();
      };
      round();
    }
  };
})();
