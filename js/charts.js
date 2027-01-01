/* Two charts, one series and one hue each: level over time, and the last few scores of a game. */
(function () {
  'use strict';
  const W = window.W;
  const when = d => W.parseDay(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const fmt = n => n.toLocaleString();
  W.when = when;

  W.charts = {
    // rows: [{ d, l, s }] oldest first. Levels are evenly spaced; the axis shows them as grit.
    trend(host, rows) {
      host.innerHTML = '<svg aria-hidden="true"></svg><div class="tipbox" hidden><b></b><span></span></div>';
      const svg = host.firstChild, tip = host.lastChild;
      host.tabIndex = 0;
      host.setAttribute('role', 'img');
      host.setAttribute('aria-label', `Grit over ${rows.length} rounds, from ${fmt(W.grit(rows[0].l))} to ${fmt(W.grit(rows[rows.length - 1].l))}. Use the arrow keys to read each round.`);
      const H = 210, L = 46, R = 50, T = 14, B = 28;
      let w = 0, x, y, at = -1;
      const draw = () => {
        w = host.clientWidth;
        if (!w) return;
        const ls = rows.map(r => r.l);
        let lo = Math.max(1, Math.floor(Math.min(...ls))), hi = Math.min(W.MAX, Math.ceil(Math.max(...ls)));
        while (hi - lo < 4) { if (hi < W.MAX) hi++; if (hi - lo < 4 && lo > 1) lo--; }
        x = i => (rows.length === 1 ? (L + w - R) / 2 : L + (w - L - R) * i / (rows.length - 1));
        y = l => T + (H - T - B) * (1 - (l - lo) / (hi - lo));
        const step = Math.ceil((hi - lo) / 4), ticks = [];
        for (let l = lo; l <= hi; l += step) ticks.push(l);
        const line = rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(r.l).toFixed(1)}`).join('');
        const n = rows.length - 1, first = when(rows[0].d), end = when(rows[n].d);
        svg.setAttribute('viewBox', `0 0 ${w} ${H}`);
        svg.style.height = H + 'px';
        svg.innerHTML = ticks.map(l => `<path class="grid" d="M${L} ${y(l)}H${w - R}"/><text class="ax num" x="${L - 8}" y="${y(l) + 4}" text-anchor="end">${fmt(W.GRIT[l - 1])}</text>`).join('')
          + `<path class="wash" d="${line}L${x(n)} ${H - B}L${x(0)} ${H - B}z"/><path class="line" d="${line}"/>`
          + `<path class="cross" d="M0 ${T}V${H - B}" visibility="hidden"/><circle class="dot" cx="${x(n)}" cy="${y(rows[n].l)}" r="5"/>`
          + `<text class="end" x="${x(n) + 11}" y="${y(rows[n].l) + 5}">${fmt(W.grit(rows[n].l))}</text>`
          + `<text class="ax" x="${x(0)}" y="${H - 8}" text-anchor="${n ? 'start' : 'middle'}">${first}</text>`
          + (n && end !== first ? `<text class="ax" x="${x(n)}" y="${H - 8}" text-anchor="end">${end}</text>` : '');
      };
      const show = i => {
        at = W.clamp(i, 0, rows.length - 1);
        const r = rows[at], cross = svg.querySelector('.cross');
        cross.setAttribute('transform', `translate(${x(at)} 0)`);
        cross.setAttribute('visibility', 'visible');
        tip.hidden = false;
        tip.firstChild.textContent = `${fmt(W.grit(r.l))} grit`;
        tip.lastChild.textContent = `${when(r.d)}, scored ${fmt(r.s)}`;
        tip.style.left = W.clamp(x(at) - tip.offsetWidth / 2, 0, w - tip.offsetWidth) + 'px';
      };
      const hide = () => { tip.hidden = true; const c = svg.querySelector('.cross'); if (c) c.setAttribute('visibility', 'hidden'); };
      const near = e => {
        const px = e.clientX - host.getBoundingClientRect().left;
        show(rows.length === 1 ? 0 : Math.round((px - L) / (w - L - R) * (rows.length - 1)));
      };
      host.addEventListener('pointerdown', near);
      host.addEventListener('pointermove', near);
      host.addEventListener('pointerleave', hide);
      host.addEventListener('blur', hide);
      host.addEventListener('focus', () => { if (host.matches(':focus-visible')) show(rows.length - 1); });
      host.addEventListener('keydown', e => {
        const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (by) { e.preventDefault(); show((at < 0 ? rows.length - 1 : at) + by); }
      });
      new ResizeObserver(() => { hide(); draw(); }).observe(host);
      draw();
    },

    // The newest score stands out, the ones before it are context. Tap a bar to read it.
    scores(host, rows) {
      const top = Math.max(...rows.map(r => r.s), 1), n = rows.length - 1;
      host.innerHTML = `<div class="bars">${rows.map((r, i) =>
        `<button class="bar${i === n ? ' now' : ''}" data-i="${i}" aria-label="${when(r.d)}: ${fmt(r.s)}"><i style="height:${Math.max(3, r.s / top * 100)}%"></i></button>`).join('')}</div><p class="cap"></p>`;
      const cap = host.lastChild;
      const rest = () => { cap.textContent = n ? `Your last ${rows.length} scores` : 'Your first score in this game'; };
      const read = e => {
        const b = e.target.closest('.bar');
        if (b) cap.textContent = `${when(rows[b.dataset.i].d)}: ${fmt(rows[b.dataset.i].s)}`;
      };
      host.addEventListener('pointerover', read);
      host.addEventListener('pointerdown', read);
      host.addEventListener('focusin', read);
      host.addEventListener('pointerleave', rest);
      host.addEventListener('focusout', rest);
      rest();
    }
  };
})();
