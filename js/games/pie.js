/* Printer's Pie (language): "pie" is what printers call spilled type. Put the letters back into a word. */
(function () {
  'use strict';
  const W = window.W, A = W.art, KEY = 'whetstone.words';
  // expected seconds to set a word, by level
  const pars = [10, 8, 14, 12, 10, 18, 16, 14, 24, 20, 30, 25];
  let recent = [];
  try { recent = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { recent = []; }
  if (!Array.isArray(recent)) recent = [];

  const type = (ch, x, y, r, s = 1) => A.at(x, y, s, `<rect x="-26" y="-30" width="52" height="66" rx="5" fill="#6d757b"/><rect x="-26" y="-32" width="52" height="60" rx="5" fill="#cfd6da"/><path d="M-21-27h42" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text y="13" text-anchor="middle" class="face" fill="#22262a">${ch}</text>`, r);

  W.games.pie = {
    name: 'Printer\u2019s Pie', skill: 'Language', c: '#8a5535', on: '#ffffff', secs: 90, up: 0.6, down: 0.5,
    how: [
      'A word has been spilled across the printer\u2019s tray. Tap the letters in order to set it again.',
      'Tap a letter in the top row to put it back. A clue places the next letter for you, for fewer points.'
    ],
    art: () => A.svg(360, 240, `
      <g stroke="#6e4026" stroke-width="5"><path d="M0 30h360M0 128h360M0 226h360M72 30v196M180 30v196M288 30v196"/></g>
      ${type('W', 62, 92, -14, 1.25)}${type('R', 150, 70, 9, 1.05)}${type('O', 232, 108, -6, 1.45)}${type('D', 312, 74, 16, 1)}${type('S', 118, 176, 20, 1)}${type('E', 300, 182, -12, 1.1)}`),

    size: L => (L < 3 ? 4 : L < 6 ? 5 : L < 9 ? 6 : L < 11 ? 7 : 8),
    choose(n) {
      const fresh = W.words[n].filter(w => !recent.includes(w)), word = W.pick(fresh.length ? fresh : W.words[n]);
      recent = recent.concat(word).slice(-160);
      try { localStorage.setItem(KEY, JSON.stringify(recent)); } catch (e) { /* words may repeat sooner */ }
      return word;
    },
    // Never hand over the letters already spelling a word.
    spill(word) {
      let out;
      do { out = W.shuffle([...word]).join(''); } while (W.isWord(out));
      return out;
    },

    start(p) {
      p.stage.innerHTML = '<div class="bed"><div class="stick"></div></div><div class="acts"><button class="sm" data-a="clue">Clue</button><button class="sm" data-a="clear">Clear</button><button class="sm" data-a="skip">Skip</button></div>';
      const bed = p.stage.querySelector('.bed'), stick = p.stage.querySelector('.stick');
      const w = bed.clientWidth, h = bed.clientHeight;
      let word = '', par = 0, tiles = [], clues = 0, born = 0, open = false, cell = 50, tall = 62, x0 = 0;
      const inSlot = i => tiles.find(t => t.slot === i);
      const firstGap = () => W.range(word.length).find(i => !inSlot(i));
      p.answer = () => {
        if (!open) return null;
        const bad = tiles.find(t => t.slot !== null && t.ch !== word[t.slot]);
        if (bad) return bad.el;
        const gap = firstGap();
        return tiles.find(t => t.slot === null && t.ch === word[gap]).el;
      };

      const place = t => {
        const [x, y, r] = t.slot === null ? t.home : [x0 + t.slot * (cell + 4), 20, 0];
        t.el.style.transform = `translate(${x}px,${y}px) rotate(${r}deg)`;
        t.el.classList.toggle('set', t.slot !== null);
      };
      const deal = () => {
        word = this.choose(this.size(p.level()));
        par = pars[p.level() - 1] * 1000;
        clues = 0;
        const n = word.length, cols = Math.ceil(n / 2);
        cell = Math.min(56, Math.floor((w - 20 - (n - 1) * 4) / n));
        tall = Math.round(Math.max(54, cell * 1.18));
        x0 = (w - n * cell - (n - 1) * 4) / 2;
        stick.style.height = tall + 34 + 'px';
        stick.innerHTML = W.range(n).map(i => `<i style="left:${x0 + i * (cell + 4)}px;width:${cell}px;height:${tall}px"></i>`).join('');
        bed.querySelectorAll('.ty').forEach(el => el.remove());
        const top = tall + 62, room = Math.max(tall + 8, (h - top - 12) / 2);
        tiles = [...this.spill(word)].map((ch, i) => {
          const el = document.createElement('button');
          el.className = 'ty';
          el.textContent = ch;
          el.style.cssText = `width:${cell}px;height:${tall}px;font-size:${Math.round(cell * 0.6)}px`;
          const row = Math.floor(i / cols), count = row ? n - cols : cols, step = w / count;
          const t = { ch, el, slot: null, fixed: false, home: [
            step * (i % cols) + (step - cell) / 2 + W.rnd(-1, 1) * Math.min(14, (step - cell) / 3),
            top + row * room + W.rnd(0, Math.max(0, Math.min(40, room - tall - 14))), W.rnd(-14, 14)] };
          bed.appendChild(el);
          place(t);
          return t;
        });
        p.say('Set the word');
        born = p.clock.t;
        open = true;
      };
      const check = async () => {
        if (firstGap() !== undefined) return;
        const made = W.range(word.length).map(i => inSlot(i).ch).join('');
        if (!W.isWord(made)) {
          p.say('Not a word I know. Keep trying');
          W.sound.bad();
          stick.classList.remove('shake');
          void stick.offsetWidth;
          stick.classList.add('shake');
          return;
        }
        open = false;
        tiles.forEach(t => t.el.classList.add('yes'));
        p.say('Set');
        p.right(p.pace(p.clock.t - born, par) * [1, 0.4, 0.1][Math.min(2, clues)]);
        await p.clock.wait(700);
        deal();
      };

      p.tap('.ty', el => {
        const t = tiles.find(x => x.el === el);
        if (!open || !t || t.fixed) return;
        t.slot = t.slot === null ? firstGap() : null;
        W.sound.tap();
        place(t);
        check();
      });
      p.tap('[data-a]', async el => {
        if (!open) return;
        const what = el.dataset.a, loose = tiles.filter(t => !t.fixed);
        if (what === 'clear') loose.forEach(t => { t.slot = null; place(t); });
        if (what === 'clue') {
          const fixed = tiles.length - loose.length;
          if (fixed >= word.length - 1) return;
          loose.forEach(t => { t.slot = null; });
          const t = loose.find(x => x.ch === word[fixed]);
          t.slot = fixed;
          t.fixed = true;
          t.el.classList.add('clue');
          clues++;
          tiles.forEach(place);
          W.sound.tap();
        }
        if (what === 'skip') {
          open = false;
          p.wrong();
          const left = tiles.slice();
          [...word].forEach((ch, i) => { const k = left.findIndex(t => t.ch === ch); left.splice(k, 1)[0].slot = i; });
          tiles.forEach(place);
          p.say(`It was \u201c${word}\u201d`);
          await p.clock.wait(1500);
          deal();
        }
      });
      deal();
    }
  };
})();
