// The README roadmap map. Pure function: progress in, SVG string out.
// The drawing is art, approved 2 Jan 2027: change it only on purpose.
//
// roadmap({ now, bench: [line, line], foundation: [done, total], shell, assets, runtime,
//           sheets: { crossroads: [done, total], workshop, guildhall, exhibition, drawing, pumping } })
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
      `<path d="M${x - 66} 78a66 66 0 0 1 132 0" fill="none" stroke="${a}" stroke-width="10"/>` +
      `<path d="M${x - 50} 80a50 50 0 0 1 100 0" fill="none" stroke="${b}" stroke-width="3"/>` +
      ci(x, 22, 7, g) +
      ci(x, 22, 2.5, c);
    const pillar = (x) =>
      rc(x - 6, 72, 12, 52, b) + rc(x - 10, 66, 20, 6, a) + rc(x - 9, 72, 18, 4, b);
    const pane = (x, y, w, h) =>
      rc(x, y, w, h, s) +
      `<path d="M${x + w * 0.65} ${y}l-${w * 0.45} ${h}" stroke="#fff" stroke-opacity=".5" stroke-width="4"/>`;
    const small = (x) =>
      rc(x - 3, 58, 30, 5, c) +
      rc(x, 62, 24, 62, c) +
      pane(x + 3, 66, 18, 40) +
      rc(x + 3, 85, 18, 2, a) +
      rc(x + 7, 77, 10, 8, g) +
      ci(x + 12, 99, 5, b);
    return (
      vault(63) +
      vault(189) +
      pillar(8) +
      pillar(126) +
      pillar(244) +
      small(24) +
      small(58) +
      rc(140, 40, 96, 7, c) +
      rc(144, 47, 88, 77, c) +
      rc(176, 49, 24, 7, g) +
      pane(150, 60, 37, 52) +
      pane(189, 60, 37, 52) +
      rc(154, 88, 26, 14, g) +
      rc(164, 80, 4, 8, g) +
      ci(166, 79, 3.5, g) +
      rc(158, 102, 6, 10, b) +
      rc(172, 102, 6, 10, b) +
      `<path d="M180 95L207 90" stroke="${g}" stroke-width="3"/>` +
      `<circle cx="207" cy="90" r="17" fill="none" stroke="${c}" stroke-width="4"/>` +
      [0, 60, 120]
        .map(
          (d) =>
            `<rect x="206" y="74" width="2" height="32" fill="${c}" transform="rotate(${d} 207 90)"/>`,
        )
        .join('') +
      ci(207, 90, 4, g) +
      rc(150, 116, 37, 8, b) +
      rc(189, 116, 37, 8, b)
    );
  },
  // Plank wall, water wheel at the window, tongs on the rack, trip hammer over the glowing bar.
  workshop: ([s, a, b, c, g]) => {
    const planks = [18, 44, 70, 96, 122, 148]
      .map((x) => rc(x, 0, 1.5, 124, c).replace('/>', ' opacity=".22"/>'))
      .join('');
    const tongs = (x) =>
      `<path d="M${x} 38q-7 7 0 12q7 -5 0 -12M${x - 1} 49l-4 40M${x + 1} 49l4 40" fill="none" stroke="${c}" stroke-width="3"/>`;
    const wheel =
      `<clipPath id="win"><rect x="176" y="22" width="62" height="50"/></clipPath><g clip-path="url(#win)"><circle cx="212" cy="84" r="46" fill="none" stroke="${b}" stroke-width="9"/>` +
      `<circle cx="212" cy="84" r="33" fill="none" stroke="${b}" stroke-width="3"/>` +
      [-75, -50, -25, 0, 25, 50, 75]
        .map(
          (d) =>
            `<rect x="210.5" y="36" width="3" height="48" fill="${b}" transform="rotate(${d} 212 84)"/>`,
        )
        .join('') +
      `</g>`;
    return (
      rc(0, 0, 252, 124, a).replace('/>', ' opacity=".38"/>') +
      planks +
      rc(0, 10, 252, 8, c) +
      rc(171, 18, 72, 60, b) +
      rc(176, 23, 62, 50, s) +
      wheel +
      rc(14, 32, 58, 5, c) +
      tongs(26) +
      tongs(43) +
      tongs(60) +
      rc(86, 18, 8, 106, b) +
      rc(150, 18, 8, 106, b) +
      p('M86 40l24 -22h8l-32 30z', b) +
      `<g transform="rotate(9 154 66)">${rc(98, 62, 78, 9, c)}${ci(154, 66, 5, b)}</g>` +
      rc(96, 55, 22, 30, c) +
      rc(92, 60, 30, 5, b) +
      `<ellipse cx="107" cy="96" rx="30" ry="12" fill="${g}" opacity=".35"/>` +
      rc(82, 93, 62, 5, g) +
      p('M90 98h34l-6 8v6h8v12H88v-12h8v-6z', c) +
      [
        [84, 84],
        [128, 80],
        [136, 90],
        [76, 91],
        [121, 74],
      ]
        .map(([x, y]) => ci(x, y, 1.8, g))
        .join('') +
      rc(182, 98, 40, 26, b) +
      rc(182, 103, 40, 3, c) +
      rc(182, 115, 40, 3, c) +
      rc(0, 119, 252, 5, c)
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
  // The Drawing room: bird wallpaper, longcase clock, two sashes, ship plates over the fire, the letter table, the curtain.
  drawing: ([s, a, b, c, g]) => {
    const W = '#f6f3ea';
    const paper = [...Array(6)]
      .flatMap((_, i) =>
        [...Array(5)].map((_, j) => {
          const x = 8 + i * 22 + (j % 2) * 11,
            y = 26 + j * 20;
          return `<path d="M${x - 5} ${y}q5-6 10 0q-5 2-10 0M${x} ${y + 3}v7" fill="none" stroke="${a}" stroke-width="1.2"/>`;
        }),
      )
      .join('');
    const sash = (x) =>
      rc(x - 3, 26, 46, 80, W) +
      rc(x, 29, 40, 74, s) +
      p(`M${x} 70q8-12 14-4q6-10 14 0q6-6 12 0v14H${x}z`, a) +
      rc(x + 13, 29, 1.5, 74, W) +
      rc(x + 26, 29, 1.5, 74, W) +
      rc(x, 47, 40, 1.5, W) +
      rc(x, 65, 40, 3, W) +
      rc(x, 84, 40, 1.5, W);
    const plate = (x, y, r) =>
      ci(x, y, r, W) +
      `<circle cx="${x}" cy="${y}" r="${r - 3}" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="2 2"/>`;
    const clock =
      rc(19, 34, 18, 90, c) +
      p('M17 34q2-12 11-12q9 0 11 12z', c) +
      ci(28, 20, 2.5, g) +
      ci(28, 43, 8, W) +
      `<path d="M28 43v-5M28 43h4" stroke="${c}" stroke-width="1.2"/>` +
      rc(23, 56, 10, 44, b) +
      rc(16, 102, 24, 22, c) +
      rc(20, 106, 16, 14, b);
    return (
      rc(0, 0, 252, 124, b) +
      paper +
      rc(0, 10, 252, 9, s) +
      rc(0, 19, 252, 2, W) +
      clock +
      sash(54) +
      sash(158) +
      rc(98, 68, 56, 56, W) +
      rc(95, 64, 62, 6, W) +
      rc(108, 80, 36, 44, a) +
      arch(113, 84, 26, 40, c) +
      p('M116 106q-1-11 7-18q0 8 4 9q0-9 5-13q-1 10 5 13q4 4 2 9z', g) +
      rc(114, 104, 24, 3, b) +
      plate(126, 49, 17) +
      plate(102, 56, 9) +
      plate(150, 56, 9) +
      p('M116 51h21l-4 6h-13z', c) +
      rc(125.5, 39, 1.5, 12, c) +
      p('M119 41h6v8h-8zM128 40q7 3 8 9h-8z', g) +
      ci(102, 56, 3, c) +
      ci(150, 56, 3, c) +
      rc(74, 107, 104, 4, s) +
      rc(78, 111, 96, 8, W) +
      [0, 1, 2, 3, 4, 5, 6, 7]
        .map(
          (i) =>
            `<path d="M${78 + i * 12} 118a6 6 0 0 1 12 0" fill="none" stroke="${b}" stroke-width="1.5"/>`,
        )
        .join('') +
      rc(84, 119, 4, 5, c) +
      rc(164, 119, 4, 5, c) +
      rc(79, 97, 24, 10, W) +
      `<path d="M79 97l12 6 12-6" fill="none" stroke="${a}" stroke-width="1"/>` +
      rc(97, 99, 4, 4, g) +
      rc(150, 94, 20, 13, W) +
      [97, 100, 103].map((y) => rc(153, y, 14, 1.2, a)).join('') +
      rc(208, 22, 44, 102, c) +
      [216, 228, 240].map((x) => rc(x, 22, 5, 102, b)).join('') +
      rc(204, 19, 48, 3, g) +
      [211, 220, 229, 238, 247].map((x) => ci(x, 21, 2.5, g)).join('') +
      rc(0, 119, 14, 5, c)
    );
  },
  // Crossness: engine beam, iron railing, the oval panels, banded arches with the pierced lunette and the gates.
  pumping: ([s, a, b, c, g]) => {
    const oval = (x, i) =>
      `<ellipse cx="${x}" cy="50" rx="9" ry="16" fill="${c}" stroke="${s}" stroke-width="2"/>` +
      `<path d="M${x} 62V40M${x} 56q-9 -1 -5 -8M${x} 56q9 -1 5 -8M${x} 48q-7 -1 -4 -7M${x} 48q7 -1 4 -7" fill="none" stroke="${i % 3 === 1 ? a : g}" stroke-width="2"/>`;
    const banded = (x, y, w) =>
      `<path d="M${x} 124V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V124" fill="${c}" stroke="${b}" stroke-width="8"/>` +
      `<path d="M${x - 5} ${y + w / 2}a${w / 2 + 5} ${w / 2 + 5} 0 0 1 ${w + 10} 0" fill="none" stroke="${a}" stroke-width="2"/>`;
    const gate = (x) =>
      rc(x, 100, 48, 24, c) +
      [0, 1, 2, 3]
        .map(
          (i) =>
            `<circle cx="${x + 6 + i * 12}" cy="112" r="6" fill="none" stroke="${g}" stroke-width="1.5"/>` +
            ci(x + 6 + i * 12, 100, 2, g),
        )
        .join('') +
      ci(x + 24, 112, 7, b) +
      `<circle cx="${x + 24}" cy="112" r="7" fill="none" stroke="${g}" stroke-width="2"/>`;
    const stair = (x, dir) =>
      `<path d="M${x} 74l${34 * dir} 28" stroke="${a}" stroke-width="5" stroke-dasharray="4 1.5"/>`;
    const column = (x) =>
      rc(x - 3, 70, 6, 54, b) + p(`M${x - 8} 70h16l-4 10h-8z`, a) + rc(x - 9, 67, 18, 3, g);
    const posts = Array.from(
      { length: 20 },
      (_, i) => rc(9 + i * 12.4, 20, 2, 12, b) + ci(10 + i * 12.4, 19, 2.2, g),
    ).join('');
    return (
      rc(0, 0, 252, 32, c) +
      p('M0 18Q70 6 112 14l-2 10Q60 18 0 30zM252 18Q182 6 140 14l2 10q50 -6 110 6z', a) +
      posts +
      rc(0, 31, 252, 38, b) +
      rc(0, 31, 252, 3, s) +
      [18, 40, 62, 91, 112, 140, 161, 190, 212, 234].map(oval).join('') +
      rc(0, 69, 252, 55, s) +
      [...Array(5)]
        .map(
          (_, i) =>
            ci(10 + i * 9, 80, 1.5, b) +
            ci(206 + i * 9, 80, 1.5, b) +
            ci(10 + i * 9, 92, 1.5, b) +
            ci(206 + i * 9, 92, 1.5, b),
        )
        .join('') +
      banded(47, 76, 48) +
      banded(157, 76, 48) +
      banded(102, 70, 48) +
      stair(52, 1) +
      stair(200, -1) +
      p('M106 94a20 20 0 0 1 40 0z', s) +
      `<path d="M126 94V77M126 90q-12 0 -14 -8M126 90q12 0 14 -8M126 84q-7 0 -9 -7M126 84q7 0 9 -7" fill="none" stroke="${a}" stroke-width="2"/>` +
      rc(104, 94, 44, 3, a) +
      rc(116, 104, 20, 20, a) +
      rc(125.5, 104, 1, 20, c) +
      gate(47) +
      gate(157) +
      column(42) +
      column(100) +
      column(152) +
      column(210)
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
    [
      [30, -12],
      [38, 6],
      [24, 8],
      [40, -20],
      [33, 18],
    ]
      .map(([x, y]) => ci(x, y, 1.6, e))
      .join('') +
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
    ln('M-34 27l-5 12M4 27l5 12', c, 3) +
    ln('M-18 -38q-6 -5 0 -9', c, 2),
};
const CELL = { foundation: [0, 2], shell: [0, 3], assets: [2, 3], runtime: [2, 2] };
const centre = (k) => [X(CELL[k][0]) + T.w / 2, Y(CELL[k][1]) + 59];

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
  const face = (pal) => ci(0, 0, 49, pal[0]) + EMBLEM[k](pal);
  return `<g transform="translate(${x} ${y})">${ci(2, 4, 58, 'rgba(22,21,19,.1)')}${ci(0, 0, 58, '#fbfaf6')}${face(PALE)}
${f ? `<clipPath id="m-${k}"><rect x="-49" y="${49 - 98 * f}" width="98" height="${98 * f}"/></clipPath><g clip-path="url(#m-${k})">${face(BRASS)}</g>` : ''}
<circle r="49" fill="none" stroke="${INK}" stroke-opacity=".35"/>${ring}
<path d="M-108 58h216l-9 12 9 12h-216l9 -12z" fill="#fbfaf6" stroke="${INK}" stroke-opacity=".45"/>
${text(-91, 74.5, name, { size: 13 })}${text(91, 74, `${a}/${b}`, { size: 10, font: MONO, anchor: 'end', fill: '#4a4843' })}</g>`;
}

// The route runs in build order, under the map and up into the sheets: inked once walked.
function route(d) {
  const keys = ['foundation', 'shell', 'assets', 'runtime'],
    pts = keys.map(centre);
  const legs = pts.map((from, i) => [from, pts[i + 1] ?? [pts[3][0], Y(1) + T.h]]);
  return legs
    .map(([[x0, y0], [x1, y1]], i) => {
      const walked = d[keys[i]][0] === d[keys[i]][1];
      return `<path d="M${x0} ${y0}L${x1} ${y1}" fill="none" stroke="${INK}" stroke-width="${walked ? 3 : 2}"${walked ? '' : ' stroke-opacity=".4" stroke-dasharray="3 6"'}/>`;
    })
    .join('');
}

// Anth0x marks where the work is.
function anth0x([x, y]) {
  return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="1" rx="17" ry="3" fill="rgba(22,21,19,.18)"/>
${rc(-14, -9, 28, 9, '#3d2c21')}${[-8, 0, 8].map((w) => ci(w, -4.5, 3, '#86664a')).join('')}
${ln('M-11 -24l-7 5 1 8M11 -24l8 -6 0 -9', '#3d2c21', 2.5)}${ln('M-20 -10l3 -3 3 3M16 -42l3 3 3 -3', '#3d2c21', 1.5)}
<rect x="-12" y="-36" width="24" height="28" rx="9" fill="#c9a85a" stroke="#3d2c21" stroke-width="1.5"/>
${rc(-12, -28, 24, 2.5, '#a0603a')}${rc(-12, -15, 24, 2.5, '#a0603a')}${ci(0, -23, 6, '#3d2c21')}${ci(0, -23, 4, '#475576')}${ci(1, -24, 1.6, '#f7e2a1')}
${rc(-3, -45, 6, 9, '#3d2c21')}${rc(-5, -47, 10, 3, '#86664a')}${ci(2, -52, 2.5, '#d4d0c6')}${ci(7, -57, 3.5, '#d4d0c6')}</g>`;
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
    mark = anth0x(s ? [X(s.c) + T.w - 30, Y(s.r) + T.h - 28] : [X(0) + 190, Y(0) + 134]);
  }
  const creases =
    [X(1) - 6, X(2) - 6]
      .map((x) => `<path d="M${x} 0V${H}" stroke="${INK}" stroke-opacity=".07" stroke-width="2"/>`)
      .join('') +
    [Y(1) - 6, Y(2) - 6, Y(3) - 6]
      .map((y) => `<path d="M0 ${y}H${W}" stroke="${INK}" stroke-opacity=".07" stroke-width="2"/>`)
      .join('');
  const side = (y, a, b) =>
    text(X(0), y, a, { size: 10, font: MONO, track: 2, fill: '#6a6660' }) +
    b.map((l, i) => text(X(0), y + 22 + i * 19, l, { size: 14, style: 'italic' })).join('');
  const label = `Roadmap map of the six sheets. ${d.now}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}">
<rect width="${W}" height="${H}" fill="${PAPER}"/>${creases}
<rect x="14" y="14" width="${W - 28}" height="${H - 28}" fill="none" stroke="${INK}" stroke-opacity=".5"/>
${text(X(0), Y(0) + 30, 'The roadmap', { size: 30 })}${text(X(0), Y(0) + 52, 'SIX SHEETS, ONE MAP', { size: 10, font: MONO, track: 2, fill: '#6a6660' })}
${side(Y(0) + 92, 'NOW ON THE BENCH', d.bench)}
<g transform="translate(${X(2)} ${Y(0) + 24})">
<rect width="16" height="16" fill="${PAPER}" stroke="${INK}" stroke-opacity=".55"/>${text(26, 13, 'pale: still to build', { size: 13 })}
<rect y="26" width="16" height="16" fill="#86664a"/>${text(26, 39, 'coloured: built', { size: 13 })}
</g>
${route(d)}
${SHEETS.map((s) => tile(s, ...d.sheets[s.id])).join('')}
${machines}
${mark}
</svg>`;
}
