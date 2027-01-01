/* Lanterns (memory): repeat the order in which lanterns light up, even after the pond has turned. */
(function () {
  'use strict';
  const W = window.W, A = W.art;
  const count = [5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10], length = [3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9];

  W.games.lanterns = {
    name: 'Lanterns', skill: 'Memory', c: '#12564f', on: '#ffffff', rounds: 8, takes: 90, up: 0.75, down: 0.75,
    how: [
      'Lanterns light up one after another. Tap them in the same order.',
      'As you improve, the pond turns before you answer, or you go back to front. The line at the top tells you which.'
    ],
    art: () => A.svg(360, 240, `
      <g fill="none" stroke="#2b7a70" stroke-width="3" stroke-linecap="round"><path d="M18 66h62M250 42h84M12 196h46M268 216h74M120 222h56M296 128h42"/></g>
      <g fill="#3f9a5c"><path d="M52 176a30 11 0 1 1-26-9l9 9z"/><path d="M330 76a26 10 0 1 1-24-8l8 8z"/></g>
      ${A.at(28, 54, 1.25, A.lantern())}<g class="lit">${A.at(122, 22, 2.05, A.lantern())}</g>${A.at(262, 92, 1.45, A.lantern())}
      <g class="lit">${A.at(74, 156, 0.95, A.lantern())}</g>`),

    spec(L) {
      const twists = L < 4 ? ['none'] : L < 6 ? ['none', 'turn'] : L < 9 ? ['turn', 'back'] : ['turn', 'back', 'both'];
      return { count: count[L - 1], length: length[L - 1], twist: W.pick(twists), beat: 640 - L * 20 };
    },
    // Lanterns stay inside a circle, so the pond can turn without any leaving the water.
    spots(n) {
      const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      for (;;) {
        const pts = [];
        while (pts.length < n) {
          let best = null, far = -1;
          for (let k = 0; k < 30; k++) {
            const a = W.rnd(0, 2 * Math.PI), r = 0.4 * Math.sqrt(Math.random());
            const c = { x: 0.5 + r * Math.cos(a), y: 0.5 + r * Math.sin(a) };
            const d = Math.min(9, ...pts.map(q => gap(q, c)));
            if (d > far) { far = d; best = c; }
          }
          pts.push(best);
        }
        if (pts.every((a, i) => pts.slice(i + 1).every(b => gap(a, b) >= 0.19))) return pts;
      }
    },

    start(p) {
      p.stage.innerHTML = '<div class="pond"></div>';
      const pond = p.stage.firstChild;
      let els = [], want = [], at = 0, open = false;
      p.answer = () => (open ? els[want[at]] : null);

      const round = async () => {
        const s = this.spec(p.level());
        pond.innerHTML = `<div class="turn">${this.spots(s.count).map((q, i) =>
          `<button class="lan" style="left:${q.x * 100}%;top:${q.y * 100}%" aria-label="Lantern ${i + 1}">${A.svg(64, 80, A.lantern())}</button>`).join('')}</div>`;
        els = [...pond.firstChild.children];
        at = 0;
        const seq = W.shuffle(W.range(s.count)).slice(0, s.length);
        p.say('Watch the order');
        await p.clock.wait(800);
        for (const i of seq) {
          els[i].classList.add('lit');
          W.sound.note(i);
          await p.clock.wait(s.beat * 0.72);
          els[i].classList.remove('lit');
          await p.clock.wait(s.beat * 0.28);
        }
        if (s.twist === 'turn' || s.twist === 'both') {
          const right = Math.random() < 0.5;
          p.say(right ? 'The pond turns right' : 'The pond turns left');
          pond.firstChild.style.setProperty('--r', right ? '90deg' : '-90deg');
          await p.clock.wait(1200);
        }
        const back = s.twist === 'back' || s.twist === 'both';
        want = back ? seq.slice().reverse() : seq;
        p.say(back ? 'Your turn, back to front' : 'Your turn, same order');
        open = true;
      };

      p.tap('.lan', async el => {
        if (!open || el.classList.contains('lit')) return;
        const i = els.indexOf(el), ok = i === want[at];
        if (ok) {
          el.classList.add('lit');
          W.sound.note(i);
          if (++at < want.length) return;
          p.say('Right');
          p.right();
        } else {
          el.classList.add('no');
          els[want[at]].classList.add('show');
          p.say('It was the ringed one');
          p.wrong();
        }
        open = false;
        await p.clock.wait(ok ? 750 : 1300);
        if (p.next(ok)) round();
      });
      round();
    }
  };
})();
