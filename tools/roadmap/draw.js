// The README roadmap map. Pure function: progress in, SVG string out.
// The drawing is art, approved 2 Jan 2027: change it only on purpose.
//
// roadmap({ now, foundation: [done, total], shell, assets, runtime,
//           sheets: { crossroads: [done, total], workshop, guildhall, exhibition, drawing, pumping } })
// `now` is the image's alt text; `bench` may still be passed and is not drawn.
// A total of 0 on a sheet means "not started"; the four machinery totals must be above 0.
const T = { w: 252, h: 142, g: 12 }; // 16:9 tiles, like the sheets
const X = (c) => 40 + c * (T.w + T.g),
  Y = (r) => 40 + r * (T.h + T.g);
const W = 40 * 2 + 3 * T.w + 2 * T.g; // 860
const H = Y(4) + 24;
const INK = '#161513',
  PAPER = '#f1efe8';
const GREY = ['#d4d0c6', '#b4afa5', '#948f86'];
const SERIF = "Georgia,'Times New Roman',serif",
  MONO = "ui-monospace,'JetBrains Mono',Menlo,Consolas,monospace";

// [sky, far, mid, near] from each sheet's approved ramp
export const SHEETS = [
  {
    id: 'exhibition',
    name: 'Exhibition',
    c: 1,
    r: 0,
    ramp: ['#f7ebd3', '#c99878', '#a6654b', '#784131', '#d9a84c'],
  },
  {
    id: 'guildhall',
    name: 'Guild Hall',
    c: 0,
    r: 1,
    ramp: ['#b9c4a6', '#74967c', '#62786a', '#43564a', '#c9a85a'],
  },
  {
    id: 'crossroads',
    name: 'Crossroads',
    c: 1,
    r: 1,
    ramp: ['#fbfaf6', '#b4afa5', '#6a6660', '#3b3935'],
  },
  {
    id: 'workshop',
    name: 'Workshop',
    c: 2,
    r: 1,
    ramp: ['#f1dfba', '#b08054', '#86664a', '#563f2f', '#e8954a'],
  },
  {
    id: 'drawing',
    name: 'Drawing Room',
    c: 1,
    r: 2,
    ramp: ['#d6e0e2', '#7d86ab', '#5a6889', '#364262', '#cf9b52'],
  },
  {
    id: 'pumping',
    name: 'Pumping Station',
    c: 1,
    r: 3,
    ramp: ['#eee9da', '#52675a', '#8a3a2c', '#28352e', '#c9a85a'],
  },
];

const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const rc = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const ci = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const arch = (x, y, w, h, f) =>
  p(`M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z`, f);
const point = (x, y, w, h, f) =>
  p(
    `M${x} ${y + h}V${y + w * 0.7}Q${x} ${y + w * 0.2} ${x + w / 2} ${y}Q${x + w} ${y + w * 0.2} ${x + w} ${y + w * 0.7}V${y + h}z`,
    f,
  );

// Cut-paper emblems in a 252x142 box: far, mid, near layers over the sky.
const SCENE = {
  crossroads: ([s, a, b, c]) =>
    p('M0 96Q60 74 126 92T252 84V142H0z', a) +
    p('M0 112Q80 100 140 114T252 108V142H0z', b) +
    rc(123, 34, 6, 90, c) +
    p('M129 42h34l9 8-9 8h-34z', c) +
    p('M123 62H89l-9 8 9 8h34z', c) +
    ci(126, 31, 6, c),
  // Signature features of the sealed scene: brick arches, gilt rosette, walnut cases, the No. 1 engine.
  exhibition: ([s, a, b, c, g]) => {
    const vault = (x) =>
      `<path d="M${x - 63} 74a63 63 0 0 1 126 0" fill="none" stroke="${a}" stroke-width="9"/>` +
      ci(x, 22, 7, g) +
      ci(x, 22, 2.5, c);
    const pillar = (x) => rc(x - 5, 74, 10, 50, b) + rc(x - 9, 68, 18, 6, a);
    const glass = (x, y, w, h) =>
      rc(x, y, w, h, s) +
      p(`M${x + w * 0.55} ${y}h${w * 0.2}l${-w * 0.45} ${h}h${-w * 0.2}z`, '#fff').replace(
        '/>',
        ' opacity=".45"/>',
      );
    const cabinet = (x, model) =>
      rc(x - 3, 52, 40, 6, c) +
      rc(x, 58, 34, 66, c) +
      glass(x + 4, 62, 26, 42) +
      model(x + 17) +
      rc(x + 4, 110, 26, 10, b);
    const boat = (x) =>
      p(`M${x - 11} 92h22l-5 8h-12z`, b) +
      rc(x - 0.75, 70, 1.5, 22, c) +
      p(`M${x + 2} 72l9 17h-9z`, g) +
      p(`M${x - 2} 76l-8 13h8z`, a);
    const mill = (x) =>
      p(`M${x - 7} 101l3-20h8l3 20z`, b) +
      [45, 135, 225, 315]
        .map(
          (d) =>
            `<rect x="${x - 1.5}" y="65" width="3" height="15" fill="${c}" transform="rotate(${d} ${x} 80)"/>`,
        )
        .join('') +
      ci(x, 80, 2.5, g);
    return (
      vault(63) +
      vault(189) +
      pillar(126) +
      pillar(8) +
      pillar(244) +
      cabinet(22, boat) +
      cabinet(70, mill) +
      rc(140, 40, 96, 7, c) +
      rc(144, 47, 88, 77, c) +
      rc(174, 50, 28, 6, g) +
      glass(150, 60, 76, 52) +
      rc(156, 88, 28, 13, g) +
      rc(160, 101, 6, 11, b) +
      rc(174, 101, 6, 11, b) +
      rc(167, 78, 4, 10, g) +
      ci(169, 77, 3.5, g) +
      `<path d="M184 95L206 88" stroke="${g}" stroke-width="3"/>` +
      `<circle cx="206" cy="88" r="17" fill="none" stroke="${c}" stroke-width="4"/>` +
      [0, 60, 120]
        .map(
          (d) =>
            `<rect x="205" y="72" width="2" height="32" fill="${c}" transform="rotate(${d} 206 88)"/>`,
        )
        .join('') +
      ci(206, 88, 4, g) +
      rc(150, 115, 76, 9, b)
    );
  },
  // Plank wall, water wheel at the window, tongs on the rack, trip hammer over the glowing bar.
  workshop: ([s, a, b, c, g]) => {
    const planks = [36, 72, 108, 144]
      .map((x) => rc(x, 18, 1.5, 106, c).replace('/>', ' opacity=".14"/>'))
      .join('');
    const tongs = (x) =>
      `<path d="M${x - 3} 82L${x + 2} 50q6-6 1-11M${x + 3} 82L${x - 2} 50q-6-6-1-11" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>` +
      ci(x, 53, 2, b);
    const wheel =
      `<clipPath id="win"><rect x="180" y="34" width="54" height="46"/></clipPath><g clip-path="url(#win)">` +
      `<circle cx="207" cy="80" r="36" fill="none" stroke="${b}" stroke-width="7"/>` +
      [-60, -30, 0, 30, 60]
        .map(
          (d) =>
            `<rect x="205.5" y="44" width="3" height="36" fill="${b}" transform="rotate(${d} 207 80)"/>`,
        )
        .join('') +
      ci(207, 80, 7, b) +
      `</g>`;
    return (
      rc(0, 0, 252, 124, a).replace('/>', ' opacity=".38"/>') +
      planks +
      rc(0, 10, 252, 8, c) +
      rc(174, 28, 66, 58, b) +
      rc(180, 34, 54, 46, s) +
      wheel +
      rc(14, 34, 54, 4, c) +
      tongs(24) +
      tongs(41) +
      tongs(58) +
      rc(150, 66, 10, 54, b) +
      p('M142 124l8-12h10l8 12z', b) +
      rc(94, 58, 76, 8, c) +
      ci(155, 62, 5, s) +
      ci(155, 62, 2, c) +
      rc(88, 52, 20, 32, c) +
      rc(88, 74, 20, 4, b) +
      rc(76, 93, 52, 5, g) +
      p('M82 98h32l-7 8v8h10v10H79v-10h10v-8z', c) +
      `<path d="M80 88l-8-6M116 88l8-6M98 88v-2" stroke="${g}" stroke-width="2" stroke-linecap="round"/>` +
      rc(190, 98, 34, 26, b) +
      rc(190, 103, 34, 3, c) +
      rc(190, 115, 34, 3, c) +
      rc(0, 120, 252, 4, c)
    );
  },
  // Artus Court: fan vaults with gilt stars, great windows, hanging ships, three shields, the crowned door, the indenture.
  guildhall: ([s, a, b, c, g]) => {
    const W = '#f6f3ea';
    const star = (x, y) =>
      p(`M${x} ${y - 4}l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z`, g);
    const fan = (x) =>
      [-64, -46, -30, -15, 0, 15, 30, 46, 64]
        .map(
          (dx) =>
            `<path d="M${x} 52Q${x + dx * 0.15} 20 ${x + dx} ${10 + Math.abs(dx) * 0.14}" fill="none" stroke="${a}" stroke-width="2"/>`,
        )
        .join('') +
      p(`M${x - 5} 50h10l-2 7h-6z`, b) +
      rc(x - 3, 55, 6, 69, c) +
      rc(x - 6, 112, 12, 12, c);
    const window = (x) =>
      `<path d="M${x} 104V54q0-22 25-30q25 8 25 30v50z" fill="${s}" stroke="${c}" stroke-width="3"/>` +
      [12.5, 25, 37.5].map((d) => rc(x + d - 0.5, 28, 1, 76, c)).join('') +
      [48, 60, 72, 84, 96].map((y) => rc(x, y, 50, 1, c)).join('');
    const ship = (x, y, k) =>
      `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-6 -44V-26M24 -44V-26" stroke="${c}" stroke-width=".8"/>` +
      p('M-22 2q22 9 46 -2l-5 13q-17 6 -33 0z', c) +
      rc(-7, -24, 1.5, 28, c) +
      rc(8, -28, 1.5, 32, c) +
      p('M-17 -22h20q3 9 0 20h-20q4 -10 0 -20z', W) +
      p('M3 -26h16q4 11 0 24H3q4 -12 0 -24z', W) +
      p('M21 -8l12 -10-7 17z', W) +
      rc(-14, 8, 32, 1.5, g) +
      '</g>';
    const shield = (x, y) =>
      `<path d="M${x - 10} ${y}h20v11q-1 9 -10 14q-9 -5 -10 -14z" fill="${c}" stroke="${g}" stroke-width="2"/>`;
    return (
      rc(0, 0, 252, 124, s).replace('/>', ' opacity=".55"/>') +
      fan(8) +
      fan(126 - 62) +
      fan(126 + 62) +
      fan(244) +
      [
        [36, 24],
        [92, 24],
        [160, 24],
        [216, 24],
        [36, 40],
        [216, 40],
        [126, 17],
      ]
        .map(([x, y]) => star(x, y))
        .join('') +
      window(11) +
      window(191) +
      ship(36, 66, 0.95) +
      ship(219, 58, 0.6) +
      shield(100, 46) +
      shield(126, 36) +
      shield(152, 46) +
      ci(100, 56, 4, W) +
      rc(124, 40, 4, 14, W) +
      rc(121, 43, 10, 2, W) +
      rc(121, 48, 10, 2, W) +
      ci(152, 56, 4, b) +
      p('M117 72l2-8 4 5 3-7 3 7 4-5 2 8z', g) +
      `<path d="M104 124V92a22 20 0 0 1 44 0v32z" fill="${b}"/><path d="M110 92a16 15 0 0 1 32 0z" fill="${W}"/>` +
      [30, 60, 90, 120, 150]
        .map(
          (d) =>
            `<path d="M126 92h-15" stroke="${b}" stroke-width="1.5" transform="rotate(${d} 126 92)"/>`,
        )
        .join('') +
      rc(113, 95, 12, 29, c) +
      rc(127, 95, 12, 29, c) +
      rc(68, 104, 116, 6, c) +
      rc(68, 109, 116, 4, g) +
      rc(76, 112, 6, 12, c) +
      rc(170, 112, 6, 12, c) +
      rc(87, 88, 26, 30, W) +
      [93, 98, 102, 106].map((y) => rc(91, y, 18, 1.2, a)).join('') +
      rc(93, 116, 2, 6, W) +
      rc(107, 116, 2, 6, W) +
      ci(94, 121, 3.5, b) +
      ci(108, 121, 3.5, b) +
      rc(150, 97, 22, 7, W) +
      rc(152, 99, 22, 1, a) +
      `<path d="M118 104q2-16 12-22q0 10-9 22z" fill="${W}"/>` +
      rc(115, 100, 7, 4, c)
    );
  },
  // The Drawing room: longcase clock, two sashes, ship plates over the fire, the letter table, the curtain.
  drawing: ([s, a, b, c, g]) => {
    const white = '#f6f3ea';
    const panelling = [...Array(13)]
      .map((_, i) => rc(6 + i * 20, 19, 1.5, 105, a).replace('/>', ' opacity=".28"/>'))
      .join('');
    const sash = (x) =>
      rc(x - 3, 30, 40, 70, white) +
      rc(x, 33, 34, 64, s) +
      p(`M${x} 82q17-12 34 0v15H${x}z`, a) +
      rc(x + 16, 33, 2, 64, white) +
      rc(x, 63, 34, 3, white) +
      rc(x - 5, 100, 44, 4, white);
    const plate = (x, y, r) =>
      ci(x, y, r, white) +
      `<circle cx="${x}" cy="${y}" r="${r - 3.5}" fill="none" stroke="${b}" stroke-width="1.5"/>`;
    const clock =
      rc(16, 46, 18, 78, c) +
      p('M13 46V34q12-14 24 0v12z', c) +
      ci(25, 38, 7.5, white) +
      `<path d="M25 38v-5M25 38h4" stroke="${c}" stroke-width="1.5"/>` +
      rc(21, 54, 8, 42, b) +
      rc(13, 110, 24, 14, c);
    const table = (x) =>
      rc(x - 17, 108, 34, 4, c) + rc(x - 13, 112, 3, 12, c) + rc(x + 10, 112, 3, 12, c);
    const envelope = (x) =>
      rc(x - 12, 97, 24, 11, white) +
      `<path d="M${x - 12} 97l12 6.5 12-6.5" fill="none" stroke="${b}" stroke-width="1.2"/>` +
      ci(x, 104, 1.8, g);
    const record = (x) =>
      rc(x - 8, 94, 16, 14, white) + [97, 100.5, 104].map((y) => rc(x - 5, y, 10, 1.3, a)).join('');
    return (
      rc(0, 0, 252, 124, b) +
      panelling +
      rc(0, 10, 252, 9, s) +
      rc(0, 19, 252, 2, white) +
      clock +
      sash(53) +
      sash(165) +
      table(70) +
      table(182) +
      envelope(70) +
      record(182) +
      rc(98, 66, 56, 58, white) +
      rc(94, 61, 64, 6, white) +
      rc(109, 76, 34, 40, c) +
      p('M126 82c9 10 12 16 9 22q-3 7-9 7t-9-7c-3-6 0-12 9-22z', g) +
      p('M126 94c4 5 5 8 4 11q-1 4-4 4t-4-4c-1-3 0-6 4-11z', white) +
      rc(106, 112, 40, 4, a) +
      plate(126, 44, 16) +
      plate(103, 52, 8.5) +
      plate(149, 52, 8.5) +
      p('M115 47h22l-4 6h-14z', c) +
      rc(125.25, 35, 1.5, 12, c) +
      p('M128 36q8 4 9 10h-9z', g) +
      p('M124 38q-6 3-7 8h7z', g) +
      ci(103, 52, 2.5, g) +
      ci(149, 52, 2.5, g) +
      rc(214, 22, 38, 102, c) +
      [222, 235].map((x) => rc(x, 22, 6, 102, b)).join('') +
      rc(208, 19, 44, 3, g) +
      ci(210, 20.5, 3, g)
    );
  },
  // Crossness: engine beam, iron railing, the gilt ovals, three banded arches with the pierced lunette and the gates.
  pumping: ([s, a, b, c, g]) => {
    const oval = (x) =>
      `<ellipse cx="${x}" cy="53" rx="9" ry="10.5" fill="${c}" stroke="${s}" stroke-width="2.5"/>` +
      p(
        `M${x} 45q5 6 0 12q-5-6 0-12zM${x - 1} 60q-7-1-6-9q6 2 6 9zM${x + 1} 60q7-1 6-9q-6 2-6 9z`,
        g,
      );
    const banded = (x, y, w) =>
      `<path d="M${x} 124V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V124" fill="${c}" stroke="${b}" stroke-width="7"/>`;
    const gate = (x) =>
      [0, 1, 2, 3, 4]
        .map((i) => rc(x - 18 + i * 9, 98, 2, 26, a) + ci(x - 17 + i * 9, 97, 2.2, g))
        .join('') +
      rc(x - 20, 103, 40, 2.5, g) +
      ci(x, 113, 8, b) +
      `<circle cx="${x}" cy="113" r="8" fill="none" stroke="${g}" stroke-width="2"/>`;
    const column = (x) =>
      rc(x - 3, 76, 6, 48, b) + p(`M${x - 7} 72h14l-4 8h-6z`, a) + rc(x - 8, 69, 16, 3, g);
    const posts = [...Array(11)]
      .map((_, i) => rc(25 + i * 20, 27, 2, 13, b) + ci(26 + i * 20, 26, 2.4, g))
      .join('');
    return (
      rc(0, 0, 252, 42, c) +
      p('M12 17q114-9 228 0v7q-114-9-228 0z', a) +
      ci(126, 17, 4.5, g) +
      posts +
      rc(0, 39, 252, 3, s) +
      rc(0, 42, 252, 23, b) +
      [36, 66, 96, 126, 156, 186, 216].map(oval).join('') +
      rc(0, 65, 252, 59, s) +
      rc(0, 66, 252, 2, a) +
      banded(40, 80, 44) +
      banded(168, 80, 44) +
      banded(100, 72, 52) +
      p('M106 100a20 20 0 0 1 40 0z', s) +
      [-60, -30, 0, 30, 60]
        .map(
          (d) =>
            `<rect x="125" y="81" width="2" height="19" fill="${a}" transform="rotate(${d} 126 100)"/>`,
        )
        .join('') +
      ci(126, 100, 5, a) +
      rc(106, 100, 40, 3, a) +
      rc(112, 103, 28, 21, a) +
      rc(125, 103, 2, 21, c) +
      gate(62) +
      gate(190) +
      column(32) +
      column(92) +
      column(160) +
      column(220) +
      [5, 229]
        .map(
          (x) =>
            rc(x, 76, 18, 42, a) +
            p(
              `M${x + 9} 84q5 7 0 16q-5-9 0-16zM${x + 8} 104q-7 0-7-9q6 2 7 9zM${x + 10} 104q7 0 7-9q-6 2-7 9z`,
              s,
            ) +
            rc(x + 8, 100, 2, 12, s),
        )
        .join('')
    );
  },
};

// The four machinery epics sit in the gaps as medallions. Palette: [ground, pale, brass, walnut, dark, ember].
const BRASS = ['#f8f0da', '#e4cd97', '#c9a85a', '#86664a', '#3d2c21', '#c0532f'];
const PALE = [PAPER, '#e0dcd2', '#d4d0c6', '#b4afa5', '#948f86', '#b4afa5'];
const ln = (d, c, w = 2) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const EMBLEM = {
  // Foundation and quality gates: a wrought gate between stone piers on solid footings.
  foundation: ([, a, b, c, d]) =>
    [-1, 1]
      .map(
        (k) =>
          [0, 1, 2, 3, 4].map((i) => rc(k * 31 - 9, -26 + i * 11, 18, 10, i % 2 ? b : c)).join('') +
          ci(k * 31, -32, 6, d),
      )
      .join('') +
    ln('M-21 -6Q0 -32 21 -6', d, 3) +
    [-16, -8, 0, 8, 16]
      .map((x) => rc(x - 1.2, -14 + Math.abs(x) * 0.4, 2.4, 43 - Math.abs(x) * 0.4, d))
      .join('') +
    rc(-21, -2, 42, 3, d) +
    rc(-21, 20, 42, 3, d) +
    rc(-44, 29, 88, 7, c) +
    rc(-36, 36, 72, 6, b),
  // Shell and navigation: a compass rose.
  shell: ([, a, b, c, d, e]) =>
    `<circle r="33" fill="none" stroke="${c}" stroke-width="1.5"/><circle r="27" fill="none" stroke="${b}" stroke-width="4" stroke-dasharray="1.5 5.57"/>` +
    [45, 135, 225, 315]
      .map((r) => `<path d="M0 -26L5 -7H-5z" fill="${c}" transform="rotate(${r})"/>`)
      .join('') +
    [0, 90, 180, 270]
      .map(
        (r) =>
          `<g transform="rotate(${r})">${p('M0 -42L0 0-8 -8z', d)}${p('M0 -42L8 -8 0 0z', b)}</g>`,
      )
      .join('') +
    ci(0, 0, 5, e) +
    ci(0, 0, 2, a),
  // Asset pipeline: a rolling press pulling a proof of cut-paper layers.
  assets: ([g, a, b, c, d, e]) =>
    rc(-34, -14, 7, 50, c) +
    rc(27, -14, 7, 50, c) +
    rc(-40, 34, 80, 6, d) +
    rc(-31, -8, 62, 13, d) +
    rc(-31, 11, 62, 13, d) +
    ln('M34 -2l10 -14', d, 3) +
    ci(45, -18, 4, e) +
    [0, 60, 120]
      .map(
        (r) =>
          `<rect x="-1.5" y="-38" width="3" height="28" fill="${c}" transform="rotate(${r} 0 -24)"/>`,
      )
      .join('') +
    `<circle cx="0" cy="-24" r="13" fill="none" stroke="${d}" stroke-width="3"/>` +
    rc(-40, 5, 70, 6, g) +
    p('M-40 5h26v6h-26z', a) +
    p('M-42 8q10 -8 18 -2t16 -1v6h-34z', b) +
    rc(-44, 11, 24, 2, c),
  // Scene runtime and effects: a magic lantern throwing its light.
  runtime: ([g, a, b, c, d, e]) =>
    p('M6 -2L44 -30V28z', a) +
    rc(-34, -12, 34, 34, c) +
    rc(-30, -8, 26, 26, d) +
    ci(-17, 5, 7, e) +
    ci(-17, 5, 3, g) +
    rc(0, -6, 10, 14, b) +
    rc(9, -9, 5, 20, d) +
    rc(-24, -28, 12, 16, d) +
    rc(-27, -32, 18, 5, c) +
    p('M-34 -12h34l-6 -6h-22z', b) +
    rc(-40, 22, 50, 5, d) +
    ln('M-34 27l-5 12M4 27l5 12', c, 3),
};
const CELL = { foundation: [0, 2], shell: [0, 3], assets: [2, 3], runtime: [2, 2] };
const centre = (k) => [X(CELL[k][0]) + T.w / 2, Y(CELL[k][1]) + 59];

// How far each emblem shrinks to clear the inner ring.
const FIT = { foundation: 0.74, shell: 0.92, assets: 0.74, runtime: 0.76 };

function medallion(k, name, [a, b]) {
  const [x, y] = centre(k),
    f = a / b,
    R = 55,
    gap = 0.07;
  const at = (t) => `${(R * Math.sin(t)).toFixed(2)} ${(-R * Math.cos(t)).toFixed(2)}`;
  const ring = Array.from({ length: b }, (_, i) => {
    const t0 = (i / b) * 2 * Math.PI + gap / 2,
      t1 = ((i + 1) / b) * 2 * Math.PI - gap / 2;
    return `<path d="M${at(t0)}A${R} ${R} 0 0 1 ${at(t1)}" fill="none" stroke="${i < a ? INK : '#d4d0c6'}" stroke-width="5"/>`;
  }).join('');
  const face = (pal) =>
    ci(0, 0, 49, pal[0]) + `<g transform="scale(${FIT[k]})">${EMBLEM[k](pal)}</g>`;
  return `<g transform="translate(${x} ${y})">${ci(2, 4, 58, 'rgba(22,21,19,.1)')}${ci(0, 0, 58, '#fbfaf6')}${face(PALE)}
${f ? `<clipPath id="m-${k}"><rect x="-49" y="${49 - 98 * f}" width="98" height="${98 * f}"/></clipPath><g clip-path="url(#m-${k})">${face(BRASS)}</g>` : ''}
<circle r="49" fill="none" stroke="${INK}" stroke-opacity=".35"/>${ring}
<path d="M-108 58h216l-9 12 9 12h-216l9 -12z" fill="#fbfaf6" stroke="${INK}" stroke-opacity=".45"/>
${text(-91, 74.5, name, { size: 13 })}${text(91, 74, `${a}/${b}`, { size: 10, font: MONO, anchor: 'end', fill: '#4a4843' })}</g>`;
}

// The route runs in build order and up into the sheets. A leg is drawn only once walked.
const ORDER = ['foundation', 'shell', 'assets', 'runtime'];
const walked = (d, k) => d[k][0] === d[k][1];

function route(d) {
  const pts = ORDER.map(centre);
  return pts
    .map(([x0, y0], i) => {
      const [x1, y1] = pts[i + 1] ?? [pts[3][0], Y(1) + T.h];
      return walked(d, ORDER[i]) ? ln(`M${x0} ${y0}L${x1} ${y1}`, INK, 3) : '';
    })
    .join('');
}

// Where the route goes under the pumping station: a brick mouth each side, and an arrowhead
// on each long run. The short links between medallions stay plain lines.
function waymarks(d) {
  if (!walked(d, 'shell')) return '';
  const [left, low] = centre('shell'),
    [right] = centre('assets');
  const arrow = (x) =>
    `<path d="M-6 -5L6 0L-6 5z" fill="${INK}" transform="translate(${x} ${low})"/>`;
  const mouth = (x, side) =>
    `<g transform="translate(${x} ${low}) scale(${side} 1)">` +
    `<path d="M0 -17a17 17 0 0 0 0 34z" fill="#8a3a2c"/><path d="M0 -10a10 10 0 0 0 0 20z" fill="${INK}"/>` +
    [-45, 0, 45]
      .map(
        (r) =>
          `<path d="M-10 0h-7" stroke="${PAPER}" stroke-width="1.5" transform="rotate(${r})"/>`,
      )
      .join('') +
    `</g>`;
  return (
    mouth(X(1), 1) +
    mouth(X(1) + T.w, -1) +
    arrow((left + X(1)) / 2 + 20) +
    arrow((right + X(1) + T.w) / 2 - 20)
  );
}

// Anth0x marks where the work is.
function anth0x([x, y]) {
  return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="1" rx="17" ry="3" fill="rgba(22,21,19,.18)"/>
${rc(-14, -9, 28, 9, '#3d2c21')}${[-8, 0, 8].map((w) => ci(w, -4.5, 3, '#86664a')).join('')}
${ln('M-11 -24l-7 5 1 8M11 -24l8 -6 0 -9', '#3d2c21', 2.5)}${ln('M-20 -10l3 -3 3 3M16 -42l3 3 3 -3', '#3d2c21', 1.5)}
<rect x="-12" y="-36" width="24" height="28" rx="9" fill="#c9a85a" stroke="#3d2c21" stroke-width="1.5"/>
${rc(-12, -28, 24, 2.5, '#a0603a')}${rc(-12, -15, 24, 2.5, '#a0603a')}${ci(0, -23, 6, '#3d2c21')}${ci(0, -23, 4, '#475576')}${ci(1, -24, 1.6, '#f7e2a1')}
${rc(-3, -45, 6, 9, '#3d2c21')}${rc(-5, -47, 10, 3, '#86664a')}</g>`;
}

const text = (
  x,
  y,
  s,
  {
    size = 13,
    fill = INK,
    font = SERIF,
    anchor = 'start',
    track = 0,
    weight = 400,
    style = '',
  } = {},
) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${track}" font-weight="${weight}"${style ? ` font-style="${style}"` : ''}>${s}</text>`;

function tile(s, done, total) {
  const x = X(s.c),
    y = Y(s.r),
    f = total ? done / total : 0,
    mono = [PAPER, ...GREY, GREY[['pumping', 'guildhall', 'drawing'].includes(s.id) ? 0 : 2]];
  const full = f === 1,
    status = full ? 'built' : total ? `${done} of ${total}` : 'not started';
  const ART = T.h - 28,
    lift = (g) => `<g transform="translate(0 -10)">${g}</g>`;
  const grey = rc(0, 0, T.w, T.h, mono[0]) + lift(SCENE[s.id](mono));
  const col = rc(0, 0, T.w, T.h, s.ramp[0]) + lift(SCENE[s.id](s.ramp));
  const top = ART * (1 - f);
  const wob = `M0 ${top}q31 -5 63 0t63 0t63 0t63 0V${T.h}H0z`;
  return `<g transform="translate(${x} ${y})">
<clipPath id="t-${s.id}"><rect width="${T.w}" height="${T.h}"/></clipPath>
<rect x="3" y="5" width="${T.w}" height="${T.h}" fill="${INK}" opacity=".14"/>
<g clip-path="url(#t-${s.id})">${grey}${f ? `<clipPath id="f-${s.id}"><path d="${full ? `M0 0H${T.w}V${T.h}H0z` : wob}"/></clipPath><g clip-path="url(#f-${s.id})">${col}</g>` : ''}</g>
<rect x=".5" y=".5" width="${T.w - 1}" height="${T.h - 1}" fill="none" stroke="${INK}" stroke-opacity=".55"/>
<rect y="${ART}" width="${T.w}" height="28" fill="#fbfaf6"/>
<path d="M0 ${ART}H${T.w}" stroke="${INK}" stroke-opacity=".35"/>
${text(12, T.h - 9.5, s.name, { size: 13.5 })}${text(T.w - 12, T.h - 10, status, { size: 10, font: MONO, anchor: 'end', fill: '#4a4843' })}
</g>`;
}

export function roadmap(d) {
  const names = {
    foundation: 'Foundation',
    shell: 'Shell and navigation',
    assets: 'Asset pipeline',
    runtime: 'Scene runtime',
  };
  const machines = Object.entries(names)
    .map(([k, n]) => medallion(k, n, d[k]))
    .join('');
  const now = Object.keys(names).find((k) => d[k][0] < d[k][1]);
  let mark = '';
  if (now) {
    const [x, y] = centre(now);
    mark = anth0x([x + (CELL[now][0] ? 84 : -84), y + 46]);
  } else {
    const s = SHEETS.find((s) => d.sheets[s.id][0] < d.sheets[s.id][1] && d.sheets[s.id][0] > 0);
    mark = anth0x(s ? [X(s.c) + T.w - 30, Y(s.r) + T.h - 28] : [X(0) + T.w / 2, Y(0) + 141]);
  }
  const creases =
    [X(1) - 6, X(2) - 6]
      .map((x) => `<path d="M${x} 0V${H}" stroke="${INK}" stroke-opacity=".07" stroke-width="2"/>`)
      .join('') +
    [Y(1) - 6, Y(2) - 6, Y(3) - 6]
      .map((y) => `<path d="M0 ${y}H${W}" stroke="${INK}" stroke-opacity=".07" stroke-width="2"/>`)
      .join('');
  const label = `Roadmap map of the six sheets. ${d.now}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}">
<rect width="${W}" height="${H}" fill="${PAPER}"/>${creases}
<rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="${INK}" stroke-opacity=".5"/>
${text(X(0) + T.w / 2, Y(0) + 81, 'The roadmap', { size: 30, anchor: 'middle' })}
<g transform="translate(${X(2) + 52} ${Y(0) + 50})">
<rect width="16" height="16" fill="${PAPER}" stroke="${INK}" stroke-opacity=".55"/>${text(26, 13, 'pale: still to build', { size: 13 })}
<rect y="26" width="16" height="16" fill="#86664a"/>${text(26, 39, 'coloured: built', { size: 13 })}
</g>
${route(d)}
${SHEETS.map((s) => tile(s, ...d.sheets[s.id])).join('')}
${machines}
${waymarks(d)}
${mark}
</svg>`;
}
