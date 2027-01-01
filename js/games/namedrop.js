/* Name Drop (names): meet a group of people, then put a name to each face. */
(function () {
  'use strict';
  const W = window.W, A = W.art, P = W.people;
  const count = [3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];

  W.games.namedrop = {
    name: 'Name Drop', skill: 'Names', c: '#9c2258', on: '#ffffff', rounds: 4, takes: 110, up: 0.3, down: 0.9,
    how: [
      'You meet a few people, one at a time. Then they come back in a different order. Tap each person\u2019s name.',
      'It helps to link the name to something in the face. Later on the groups get bigger and the names get longer and more alike.'
    ],
    art: () => A.svg(360, 240, `
      <g transform="rotate(-5 180 120)"><path d="M150-10l24 52M214-10l-24 52" stroke="#f5b921" stroke-width="10"/><rect x="74" y="34" width="216" height="186" rx="18" fill="#5f1236"/><rect x="74" y="28" width="216" height="186" rx="18" fill="#fff"/><path d="M74 72V46q0-18 18-18h180q18 0 18 18v26z" fill="#f5b921"/><rect x="164" y="38" width="36" height="9" rx="4.500" fill="#9c2258"/>
      ${A.at(86, 80, 1, A.person({ style: 'curls', skin: '#bd7c52', tint: '#4a2a1c', cloth: '#1c8f63', glasses: 1, rings: 1 }))}
      <g fill="#3a0d1d"><rect x="204" y="108" width="70" height="13" rx="6"/><rect x="204" y="132" width="48" height="13" rx="6" opacity=".35"/></g><text x="238" y="194" text-anchor="middle" class="face" fill="#9c2258">?</text></g>`),

    spec: L => ({ count: count[L - 1], tier: P.tier(L), alike: L >= 3, full: L >= 10, options: L < 5 ? 4 : 6, beat: 3400 - L * 70 }),

    start(p) {
      let want = null, open = false;
      p.answer = () => (open ? [...p.stage.querySelectorAll('.opt')].find(b => b.textContent === want) : null);
      let reply = null;
      p.tap('.opt', el => { if (open && reply) { open = false; reply(el); } });

      const round = async () => {
        const s = this.spec(p.level()), cast = P.cast(s.count, s);
        for (const [i, q] of cast.entries()) {
          p.say(`Meet ${i + 1} of ${cast.length}`);
          p.stage.innerHTML = `<div class="meet"><div class="badge"><div class="mug">${A.portrait(q.look)}</div><b>${q.label}</b></div></div>`;
          W.sound.tap();
          await p.clock.wait(s.beat);
        }
        p.stage.innerHTML = '<div class="meet"><p class="hush">Now, who was who?</p></div>';
        p.say('');
        await p.clock.wait(1100);
        let all = true;
        for (const [i, q] of W.shuffle(cast).entries()) {
          const names = P.options(q, cast, s.options, s);
          p.say(`Who is this? ${i + 1} of ${cast.length}`);
          p.stage.innerHTML = `<div class="mug ask">${A.portrait(q.look)}</div><div class="opts${names.some(n => /\S{11}/.test(n)) ? ' long' : ''}">${names.map(n => `<button class="opt">${n}</button>`).join('')}</div>`;
          want = q.label;
          const el = await new Promise(r => { reply = r; open = true; }), ok = el.textContent === want;
          if (ok) { el.classList.add('yes'); p.say('Right'); p.right(); }
          else {
            all = false;
            el.classList.add('no');
            [...p.stage.querySelectorAll('.opt')].find(b => b.textContent === want).classList.add('yes');
            p.say(`This is ${want}`);
            p.wrong();
          }
          await p.clock.wait(ok ? 550 : 1900);
        }
        if (p.next(all)) round();
      };
      round();
    }
  };
})();
