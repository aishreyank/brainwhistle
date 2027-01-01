/* Every picture in the app is drawn here as SVG text. Light always comes from the top left. */
(function () {
  'use strict';
  const W = window.W;
  const svg = (w, h, inner, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`;
  const at = (x, y, s, inner, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;
  const A = W.art = { svg, at };

  // Blend a colour towards another, for the lit top and shaded foot of each stone.
  W.mix = (hex, to, k) => {
    const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), a = n(hex), b = n(to);
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('');
  };

  const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  W.icon = {
    today: icon('<rect x="6" y="4" width="12" height="4.5" rx="1.5"/><rect x="3.5" y="10" width="15" height="4.5" rx="1.5"/><rect x="5" y="16" width="16" height="4.5" rx="1.5"/>'),
    games: icon('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><circle cx="17" cy="7.2" r="3.4"/><path d="M7.2 13.6 10.8 20H3.6z"/><path d="M14 17h6.2M17.1 13.9v6.2"/>'),
    progress: icon('<path d="M4 18.5 9.5 12l4 3.5L20 6"/><path d="M14.8 6H20v5.2"/>'),
    settings: icon('<path d="M4 7h9M18.5 7H20M4 17h1.5M11 17h9"/><circle cx="15.8" cy="7" r="2.6"/><circle cx="8.2" cy="17" r="2.6"/>'),
    back: icon('<path d="M15 5l-7 7 7 7"/>'),
    pause: icon('<path d="M8.5 5.5v13M15.5 5.5v13"/>'),
    check: icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    cross: icon('<path d="M6 6l12 12M18 6 6 18"/>')
  };

  /* ---------- sprites ---------- */
  A.lantern = () => `
    <ellipse cx="32" cy="72" rx="28" ry="6" fill="#0a3b36"/>
    <ellipse class="on" cx="32" cy="72" rx="28" ry="6" fill="#f08a3c" opacity=".6"/>
    <path d="M10 62h44l-5 9H15z" fill="#4a1d14"/><path d="M10 62h44l-1.5 3h-41z" fill="#7a3a24"/>
    <g class="off"><path d="M13 22q0-9 9-9h20q9 0 9 9v40H13z" fill="#c8402f"/><path d="M39 13h3q9 0 9 9v40H39z" fill="#9c2c25"/>
      <path d="M19 25v31" stroke="#e8745b" stroke-width="3" stroke-linecap="round"/></g>
    <g class="on"><path d="M13 22q0-9 9-9h20q9 0 9 9v40H13z" fill="#ff9a3d"/><path d="M39 13h3q9 0 9 9v40H39z" fill="#f47a2a"/>
      <ellipse cx="30" cy="41" rx="14" ry="19" fill="#ffd873"/><ellipse cx="30" cy="46" rx="7" ry="12" fill="#fff7d6"/></g>
    <path d="M13 31h38M13 42h38M13 53h38" stroke="#5e1c17" stroke-opacity=".32" stroke-width="1.6"/>
    <path d="M19 13V9q0-3 3-3h20q3 0 3 3v4z" fill="#4a1d14"/>`;

  A.sheep = () => `
    <ellipse cx="44" cy="65" rx="33" ry="4.5" fill="#10300f" opacity=".28"/>
    <g fill="#2e2730"><rect x="23" y="46" width="7" height="18" rx="3"/><rect x="35" y="48" width="7" height="17" rx="3"/><rect x="50" y="48" width="7" height="17" rx="3"/><rect x="61" y="46" width="7" height="18" rx="3"/></g>
    <path d="M14 41a11 11 0 0 1 3-20 13 13 0 0 1 20-10 14 14 0 0 1 23 2 12 12 0 0 1 13 17 11 11 0 0 1-4 18 13 13 0 0 1-17 5 14 14 0 0 1-21 0 12 12 0 0 1-17-12z" fill="#fffdf7"/>
    <path d="M14 41a11 11 0 0 1-3-5q9 9 24 7 20-2 36-13a11 11 0 0 1-2 18 13 13 0 0 1-17 5 14 14 0 0 1-21 0 12 12 0 0 1-17-12z" fill="#dcdccb"/>
    <path d="M68 19q13-5 17 7 2 9-4 14-7 5-13-1-5-9 0-20z" fill="#2e2730"/>
    <ellipse cx="68" cy="22" rx="7.5" ry="4" transform="rotate(-28 68 22)" fill="#4d4150"/>
    <circle cx="78" cy="27" r="2.3" fill="#fff"/>
    <g class="bell"><path d="M60 41q9 7 18 1" stroke="#c0392b" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M61 56q2-2 2-7 0-6 6-6t6 6q0 5 2 7z" fill="#ffd23f"/><path d="M71 43q4 1 4 6 0 5 2 7h-6z" fill="#dba318"/><circle cx="69" cy="58.5" r="2.7" fill="#8a5a08"/></g>`;

  A.fish = ({ stripes = 3, eye = 1, fin = 1, tail = 1 } = {}) => `
    ${fin ? '<path d="M35 10Q48-3 59 12z" fill="#1d527f"/>' : ''}
    <path d="${tail ? 'M71 24 97 6Q88 24 97 42z' : 'M71 24 90 11Q99 24 90 37z'}" fill="#1d527f"/>
    <path d="M3 24C15 6 55 3 77 21v6C55 45 15 42 3 24z" fill="#2f74ab"/>
    <path d="M3 24c18 7 50 8 74 1v2C55 45 15 42 3 24z" fill="#d9eaef"/>
    <path d="M10 17Q34 5 62 13" stroke="#6aa9d6" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M25 13q7 11 0 23" stroke="#123c5c" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${W.range(stripes).map(i => `<path d="M${37 + i * 9} 11q3 6 0 12" stroke="#0f3350" stroke-width="3.6" fill="none" stroke-linecap="round"/>`).join('')}
    ${eye ? '<circle cx="15" cy="20.5" r="4.6" fill="#fff"/><circle cx="14.4" cy="20.8" r="2.3" fill="#0b2236"/>' : '<path d="M10.5 19.5q4.5 4.5 9 0" stroke="#0b2236" stroke-width="2.6" fill="none" stroke-linecap="round"/>'}`;

  const shapes = [
    '<circle r="10"/>',
    '<path d="M0-11 11 9H-11z"/>',
    '<path d="M0-12 3.4-4 12-3.6 5.4 2 7.6 10.4 0 5.6-7.6 10.4-5.4 2-12-3.6-3.4-4z"/>',
    '<rect x="-9" y="-9" width="18" height="18" rx="1.5"/>'
  ];
  const cloth = ['#d63f2e', '#f5b921', '#2a62c9', '#1c8f63'];
  const spots = [[[55, 55]], [[35, 55], [75, 55]], [[27, 55], [55, 55], [83, 55]], [[36, 42], [74, 42], [36, 69], [74, 69]]];
  A.caseNames = { c: ['red', 'yellow', 'blue', 'green'], s: ['circle', 'triangle', 'star', 'square'] };
  A.case = ({ c, s, n }) => `
    <path d="M40 23v-8q0-6 6-6h18q6 0 6 6v8" fill="none" stroke="#2b1230" stroke-width="5.5"/>
    <rect x="4" y="22" width="102" height="66" rx="10" fill="${cloth[c]}"/>
    <path d="M4 76h102v2q0 10-10 10H14Q4 88 4 78z" fill="#2b1230" opacity=".28"/>
    <path d="M12 30q1-3 5-3h60" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g fill="#2b1230"><path d="M4 36V32q0-10 10-10h4z"/><path d="M106 36V32q0-10-10-10h-4z"/></g>
    <g fill="#fff" stroke="#2b1230" stroke-width="2.6" stroke-linejoin="round">${spots[n].map(([x, y]) => at(x, y, 0.95, shapes[s])).join('')}</g>`;

  A.weight = n => `
    <path d="M27 15a9 9 0 1 1 18 0l-3 8H30z" fill="#6b2138"/>
    <path d="M13 26q1-6 8-6h30q7 0 8 6l6 36q1 7-6 7H13q-7 0-6-7z" fill="#451024"/>
    <path d="M51 20q7 0 8 6l6 36q1 7-6 7H49l3-49z" fill="#2d0815"/>
    <path d="M18 28l-4 29" stroke="#a04a64" stroke-width="3" stroke-linecap="round"/>
    <text x="36" y="55" text-anchor="middle" class="num" fill="#fff">${n}</text>`;
  A.balloon = n => `
    <path d="M36 54q-5 8 1 13 4 4 0 9" stroke="#451024" stroke-width="2" fill="none"/>
    <path d="M36 2c16 0 25 11 25 25S48 54 36 54 11 41 11 27 20 2 36 2z" fill="#ffe04d"/>
    <path d="M44 3.500C55 7 61 16 61 27 61 41 48 54 36 54 50 44 54 22 44 3.500z" fill="#eebb1d"/>
    <path d="M32 54h8l2 5H30z" fill="#eebb1d"/><path d="M21 17q3-7 10-8" stroke="#fffbe0" stroke-width="3.500" fill="none" stroke-linecap="round"/>
    <text x="36" y="36" text-anchor="middle" class="num" fill="#451024">\u2212${-n}</text>`;

  // Keys are centred on 0,0 and point down. A flipped key has its teeth on the other side.
  const bows = {
    ring: '<path fill-rule="evenodd" d="M0-60a23 23 0 1 1 0 46 23 23 0 1 1 0-46zm0 12a11 11 0 1 0 0 22 11 11 0 1 0 0-22z"/>',
    diamond: '<path fill-rule="evenodd" d="M0-64 25-38 0-12-25-38zM0-50-12-38 0-26 12-38z"/>',
    clover: '<path fill-rule="evenodd" d="M0-64a13 13 0 0 1 12 17 13 13 0 1 1-6 25l-1 8H-5l-1-8a13 13 0 1 1-6-25A13 13 0 0 1 0-64zm0 20a6 6 0 1 0 0 12 6 6 0 1 0 0-12z"/>',
    shield: '<path fill-rule="evenodd" d="M-21-60h42v24Q21-18 0-12-21-18-21-36zm12 11v12q0 8 9 12 9-4 9-12v-12z"/>'
  };
  A.bows = Object.keys(bows);
  A.key = ({ bow, cuts, flip }, c = '#f6c64f') => {
    const h = 44 / cuts.length;
    const teeth = cuts.map((d, i) => `H${6 + d * 7}V${(12 + (i + 1) * h).toFixed(1)}`).join('');
    return `<g ${flip ? 'transform="scale(-1 1)"' : ''} fill="${c}"><path d="M-6-16H6V12${teeth}H6V58L0 64-6 58z"/>${bows[bow]}<rect x="-10" y="-13" width="20" height="6" rx="2" fill="#c98f1f"/>
      <path d="M0-4V52" stroke="#a87212" stroke-width="2.4" stroke-linecap="round"/></g>`;
  };
})();
