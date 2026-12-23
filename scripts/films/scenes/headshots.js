/** The casting call's headshots: one cut-paper photograph for each of the 24 fictional creators. */
import { Kit, C, shape, rect, oval, darker, lighter, TAU } from '../lib.js';
import { SKIN, frontBust, bust, hair, beardFront } from '../people.js';

const N = 320, INK = '#1F2129', GREY = '#CBC4B8', flat = { shadow: 2, edge: 0.12, edgeWidth: 1 };

/* ---- Hair from the front. The face is about 70 wide and runs from -56 to 47. ---- */
const cap = (k, g, col, part = 0) => {
  // Two halves that meet at the parting and frame the forehead.
  k.paper(g, shape([[part, -44, 1], [part - 12, -34], [-27, -22], [-35, 2], [-39, 10, 1], [-45, -14], [-40, -46], [-22, -66], [part, -70, 1]]), col, flat);
  k.paper(g, shape([[part, -44, 1], [part + 12, -35], [27, -23], [35, 2], [39, 10, 1], [45, -14], [40, -46], [22, -66], [part, -70, 1]]), col, flat);
  for (const s of [-1, 1]) for (const u of [0.35, 0.7]) k.line(g, [[part + s * 3, -64 + u * 14], [part + s * 24, -50 + u * 14], [s * 39, -18 + u * 12]], '#8A6A5C', 0.9, 0.5);
};
const H = {
  long: (col = INK) => ({
    back: (k, g) => k.paper(g, shape([[0, -70], [40, -56], [52, -14], [56, 50], [64, 118], [30, 130], [-30, 130], [-64, 118], [-56, 50], [-52, -14], [-40, -56]]), col, { ...flat, shadow: 6 }),
    front: (k, g) => cap(k, g, col, -4),
  }),
  bun: (col = INK, flowers = false) => ({
    back: (k, g) => {
      if (flowers) for (let i = 0; i < 11; i++) { const a = Math.PI + (i / 10) * Math.PI; k.paper(g, oval(2 + Math.cos(a) * 30, -68 + Math.sin(a) * 26, 7), i % 2 ? '#FFF3DC' : '#FFE3B4', { shadow: 2, edge: 0.3, edgeWidth: 0.8 }); }
      k.paper(g, oval(2, -72, 24, 21), col, flat); k.line(g, [[-16, -76], [2, -86], [20, -76]], '#8A6A5C', 1, 0.5);
      k.paper(g, shape([[-42, -30], [42, -30], [40, 24], [-40, 24]]), col, flat);
    },
    front: (k, g) => cap(k, g, col, 3),
  }),
  low: (col = INK) => ({ back: (k, g) => k.paper(g, shape([[0, -70], [42, -52], [46, 0], [44, 34], [0, 44], [-44, 34], [-46, 0], [-42, -52]]), col, flat), front: (k, g) => cap(k, g, col, 0) }),
  curls: (col = INK) => {
    const ring = [[-40, 26, 17], [40, 26, 17], [-49, 4, 19], [49, 4, 19], [-49, -22, 20], [49, -22, 20], [-38, -46, 21], [38, -46, 21], [-18, -63, 20], [18, -63, 20], [0, -69, 19], [-46, 46, 14], [46, 46, 14]];
    return {
      back: (k, g) => { for (const [x, y, r] of ring) k.paper(g, oval(x, y, r), col, { ...flat, shadow: 4 }); },
      front: (k, g) => { for (const [x, y, r] of [[-29, -42, 13], [-14, -51, 13], [3, -54, 13], [19, -50, 13], [31, -40, 12]]) { k.paper(g, oval(x, y, r), col, flat); k.line(g, [[x - r * 0.5, y], [x, y - r * 0.5], [x + r * 0.5, y]], '#8A6A5C', 0.9, 0.5); } },
    };
  },
  short: (col = INK) => ({
    front: (k, g) => { k.paper(g, shape([[-36, -6, 1], [-42, -30], [-34, -58], [-8, -72], [22, -70], [40, -52], [42, -26], [36, -6, 1], [31, -28], [18, -38], [-6, -36], [-24, -42], [-31, -24]]), col, flat); for (const l of [[[-26, -54], [-4, -62], [22, -58]], [[-28, -44], [-6, -50], [28, -46]]]) k.line(g, l, '#8A6A5C', 0.9, 0.5); },
  }),
};
const plait = (k, g, col = INK, tie = C.coral) => { for (let i = 0; i < 6; i++) k.paper(g, oval(43 + (i % 2) * 5 - 2, 48 + i * 19, 12.5 - i * 0.6, 12.5, i % 2 ? 0.5 : -0.5), col, flat); k.paper(g, oval(43, 160, 7, 6), tie, flat); };
const specs = (k, g, col = '#3A2A22') => { for (const x of [-13, 22]) { g.save(); g.fillStyle = 'rgba(255,246,230,.16)'; g.fill(rect(x - 13, -12, 27, 23, 9)); g.strokeStyle = col; g.lineWidth = 2.6; g.stroke(rect(x - 13, -12, 27, 23, 9)); g.restore(); } k.line(g, [[1, -3], [5, -5], [9, -3]], col, 2.4); };
const bindi = (k, g, col = '#B3262B') => k.paper(g, oval(6, -24, 3.6), col, { shadow: 0, edge: 0 });
const drops = (k, g, col = C.butter, y = 24) => { for (const x of [-36, 38]) k.paper(g, shape([[x, y - 8], [x + 5, y + 4], [x, y + 10], [x - 5, y + 4]]), col, { shadow: 2, edge: 0.4, edgeWidth: 1 }); };
/** A sari or dupatta falling over one shoulder. */
const pallu = (k, g, col, trim = C.butter) => { k.paper(g, shape([[24, 74], [62, 82], [104, 104], [118, 330, 1], [-40, 330, 1], [-22, 220], [2, 130]]), col, { shadow: 6, edge: 0.2, edgeWidth: 1.4, to: darker(col, 0.35), dir: [20, 90, 90, 280] }); k.line(g, [[24, 78], [2, 132], [-20, 220], [-38, 330]], trim, 5, 0.9); };
const collar = (k, g, col) => { for (const s of [-1, 1]) k.paper(g, shape([[s * 4, 102, 1], [s * 20, 66, 1], [s * 40, 78, 1], [s * 24, 122, 1]]), col, { shadow: 3, edge: 0.25, edgeWidth: 1.2 }); };
const wrinkles = (k, g, skin) => { const d = darker(skin, 0.45); k.line(g, [[-14, 14], [-19, 22], [-16, 32]], d, 1.2, 0.6); k.line(g, [[24, 14], [28, 22], [25, 32]], d, 1.2, 0.6); k.line(g, [[-14, -33], [4, -35], [22, -33]], d, 1, 0.5); };

/* ---- The studio wall behind each of them ---- */
const wall = (k, c, col, side = -1) => {
  k.fill(c, col); const p = rect(-60, -60, N + 120, N + 120); k.grain(c, p, 0.7);
  k.glow(c, N / 2 + side * 90, 60, 260, lighter(col, 0.6), 0.5);
  k.soft(c, oval(N / 2 - side * 60, N + 10, 190, 120), darker(col, 0.7), 0.4, 30);
};
const RIM = [[4, -3, '#FFD9A0', 0.55, 1.6]];
const front = (k, c, o) => {
  const h = o.hair ?? {};
  frontBust(k, c, { x: 158, y: 138, s: 1.32, rim: RIM, ...o, hairBack: (g) => h.back?.(k, g), hairFront: (g) => { h.front?.(k, g); o.on?.(k, g); }, over: (g) => o.wear?.(k, g) });
};
const side = (k, c, o) => bust(k, c, { x: 176, y: 142, s: 1.36, rim: RIM, ...o, hair: (g) => o.hair?.(k, g), over: (g) => o.wear?.(k, g) });

const paint = {
  /* The quiet pressure cooker */
  sunita: (k, c) => { wall(k, c, '#E8A05E'); front(k, c, { skin: SKIN.brown, coat: '#2F6B5B', tilt: -0.04, hair: H.bun(INK, true), on: (k, g) => { bindi(k, g); drops(k, g); }, wear: (k, g) => pallu(k, g, '#8C3B34') }); },
  rohan: (k, c) => {
    wall(k, c, '#7FA7A3');
    front(k, c, { y: 156, s: 1.2, skin: SKIN.tan, coat: '#FFF6E6', bulk: 1.12, hair: H.short(), face: { mouth: false }, on: (k, g) => {
      beardFront(k, g);
      k.paper(g, shape([[-40, -44, 1], [-46, -78], [-58, -104], [-34, -126], [-6, -118], [18, -132], [48, -118], [60, -94], [44, -72], [40, -44, 1]]), '#FFFAF0', { shadow: 4, edge: 0.4, to: '#D9CDB8', dir: [-20, -110, 50, -50] });
      k.paper(g, rect(-41, -58, 82, 22, 3), '#F2E8D6', { shadow: 2, edge: 0.3 });
    }, wear: (k, g) => { k.line(g, [[2, 96], [4, 200], [2, 300]], '#CDBFA8', 2); for (const y of [130, 164]) for (const x of [-16, 22]) k.paper(g, oval(x, y, 4), C.brick, { shadow: 1, edge: 0.3 }); } });
  },
  behnein: (k, c) => {
    wall(k, c, '#F08A6C');
    front(k, c, { x: 226, y: 142, s: 1.02, tilt: 0.1, skin: SKIN.tan, coat: '#F2C15C', hair: H.low(), on: (k, g) => bindi(k, g), wear: (k, g) => pallu(k, g, '#3E7C80', C.cream) });
    front(k, c, { x: 104, y: 158, s: 1.08, tilt: -0.08, skin: SKIN.brown, coat: '#123F4A', hair: H.bun(), face: { turn: 8 }, on: (k, g) => { bindi(k, g); drops(k, g, C.cream); }, wear: (k, g) => pallu(k, g, '#C9503F') });
  },
  gadget: (k, c) => { wall(k, c, '#A9C08F'); front(k, c, { skin: SKIN.brown, coat: '#2A4C58', hair: H.short(), on: (k, g) => specs(k, g), wear: (k, g) => { collar(k, g, '#3D6675'); k.line(g, [[2, 118], [3, 200], [2, 300]], '#1B3540', 2); } }); },
  aarti: (k, c) => { wall(k, c, '#D98C96'); front(k, c, { tilt: 0.05, skin: SKIN.tan, coat: '#6E9A78', hair: H.low(), on: (k, g) => { bindi(k, g); drops(k, g); }, wear: (k, g) => { pallu(k, g, '#F0B048', C.brick); plait(k, g); } }); },
  lunchbox: (k, c) => {
    wall(k, c, '#F2C66B'); front(k, c, { x: 146, skin: SKIN.light, coat: '#FFF6E6', hair: H.curls('#3A2620'), wear: (k, g) => { for (let y = 110; y < 260; y += 17) k.line(g, [[-88, y + 4], [0, y], [90, y + 4]], C.coral, 4, 0.85); } });
    k.paper(c, rect(196, 232, 104, 66, 12), C.pistachio, { shadow: 9, edge: 0.4, to: '#6F9468', dir: [200, 230, 300, 300] }); k.paper(c, rect(192, 226, 112, 18, 8), '#DCEBCB', { shadow: 4, edge: 0.4 }); k.paper(c, rect(232, 214, 32, 14, 6), C.brick, { shadow: 3 });
  },
  nani: (k, c) => { wall(k, c, '#7E9FA6'); front(k, c, { tilt: -0.05, skin: SKIN.brown, coat: '#FFF1DA', hair: H.low(GREY), on: (k, g) => { wrinkles(k, g, SKIN.brown); specs(k, g, '#8A6A2F'); bindi(k, g); }, wear: (k, g) => pallu(k, g, '#F6E4C6', '#B3262B') }); },
  spice: (k, c) => {
    wall(k, c, '#1D5560'); // Bowls from above. Nobody ever appears in this account.
    k.paper(c, oval(160, 166, 126), '#C99A4B', { shadow: 14, edge: 0.5, to: '#8A6226', dir: [60, 60, 260, 270] }); k.paper(c, oval(160, 166, 114), '#A87A33', { shadow: 0, edge: 0.2 });
    ['#C8432F', '#F0A830', '#7A9A4A', '#5A3320', '#EFE0BC', '#B4552F'].forEach((col, i) => { const a = (i / 6) * TAU, x = 160 + Math.cos(a) * 73, y = 166 + Math.sin(a) * 73; k.paper(c, oval(x, y, 34), '#E9D6A6', { shadow: 6, edge: 0.5 }); k.paper(c, oval(x, y, 27), col, { shadow: 0, edge: 0, grain: 1 }); k.soft(c, oval(x + 7, y + 9, 19, 14), darker(col, 0.6), 0.5, 6); });
    k.paper(c, oval(160, 166, 32), '#E9D6A6', { shadow: 6, edge: 0.5 }); k.paper(c, oval(160, 166, 25), '#D9772F', { shadow: 0, edge: 0, grain: 1 });
  },
  /* The kajal */
  pihu: (k, c) => { wall(k, c, '#F4A08A'); side(k, c, { skin: SKIN.brown, coat: '#2C5E68', hair: (k, g) => hair.tail(k, g, { tie: C.butter }), wear: (k, g) => { k.paper(g, shape([[-46, 90, 1], [-26, 84, 1], [-34, 260, 1], [-60, 260, 1]]), '#D9A441', { shadow: 4, edge: 0.3 }); } }); },
  natasha: (k, c) => {
    wall(k, c, '#C76F78'); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; k.glow(c, 160 + Math.cos(a) * 132, 140 + Math.sin(a) * 132, 34, '#FFE9C4', 0.9); k.paper(c, oval(160 + Math.cos(a) * 132, 140 + Math.sin(a) * 132, 9), '#FFF7E6', { shadow: 0 }); }
    front(k, c, { s: 1.24, skin: SKIN.light, coat: '#1F2A3C', hair: H.curls('#4A2A20'), face: { lips: '#B3262B', lash: 3.4, blush: 0.65 }, on: (k, g) => drops(k, g, C.butter, 30) });
  },
  crying: (k, c) => {
    wall(k, c, '#2C5964', 1); k.beam(c, shape([[330, 20, 1], [330, 60, 1], [-20, 330, 1], [-20, 120, 1]]), '#CFE6E8', 0.28, 12);
    front(k, c, { tilt: 0.06, skin: SKIN.tan, coat: '#B85A4A', hair: H.bun('#2A1D1C'), rim: [[5, -3, '#CFE6E8', 0.6, 1.8]], face: { blush: 0.7 }, on: (k, g) => { for (const [x, y] of [[-12, 12], [-14, 25], [26, 14]]) k.paper(g, shape([[x, y - 7, 1], [x + 3.6, y + 1], [x, y + 5], [x - 3.6, y + 1]]), '#DDF1F4', { shadow: 1, edge: 0.6, edgeWidth: 1 }); } });
  },
  soft: (k, c) => {
    wall(k, c, '#E8C9B4'); // A window, a curtain and a vase. Pretty, and nobody home.
    k.paper(c, rect(70, 34, 190, 210, 4), '#FFF6E6', { shadow: 6, edge: 0.4 }); k.paper(c, rect(82, 46, 166, 186, 2), '#F9B98A', { shadow: 0, edge: 0, to: '#FBE3B4', dir: [160, 46, 160, 232] });
    k.paper(c, oval(186, 150, 27), '#FFF0C8', { shadow: 0, edge: 0 }); k.line(c, [[165, 46], [165, 232]], '#FFF6E6', 7); k.line(c, [[82, 132], [248, 132]], '#FFF6E6', 7);
    for (const s of [0, 1]) k.paper(c, shape(s ? [[236, 20, 1], [304, 20, 1], [310, 300, 1], [262, 290], [250, 160]] : [[94, 20, 1], [16, 20, 1], [8, 300, 1], [62, 290], [80, 160]]), '#F6DCCF', { shadow: 8, edge: 0.4, to: '#D9A796', dir: s ? [230, 0, 310, 0] : [94, 0, 10, 0] });
    k.paper(c, rect(30, 252, 260, 90, 4), '#B9786A', { shadow: 8, edge: 0.3 }); k.paper(c, shape([[132, 196], [150, 190], [156, 224], [148, 254, 1], [122, 254, 1], [114, 224]]), C.cream, { shadow: 6, edge: 0.4, to: '#D8C7AE', dir: [114, 0, 160, 0] });
    for (const [x, y] of [[112, 150], [136, 132], [158, 156]]) { k.line(c, [[136, 200], [(136 + x) / 2 + 3, 176], [x, y]], '#6F8A5C', 2.4); for (let i = 0; i < 5; i++) k.paper(c, oval(x + Math.cos(i * 1.257) * 8, y + Math.sin(i * 1.257) * 8, 7), C.coral, { shadow: 2, edge: 0.3, edgeWidth: 1 }); k.paper(c, oval(x, y, 4.5), C.butter, { shadow: 0 }); }
  },
  abhinaya: (k, c) => {
    wall(k, c, '#9C3F38'); front(k, c, { s: 1.24, y: 146, tilt: 0.08, skin: SKIN.brown, coat: '#D9A02E', hair: H.bun(INK, true), face: { turn: 9, lash: 4, lips: '#B3262B' }, on: (k, g) => {
      bindi(k, g); drops(k, g, C.butter, 28); k.line(g, [[-39, -20], [-18, -42], [2, -50], [24, -43], [41, -20]], C.butter, 4); k.paper(g, oval(3, -40, 6, 8), C.butter, { shadow: 2, edge: 0.5, edgeWidth: 1 });
    }, wear: (k, g) => { pallu(k, g, '#2E7A5B'); for (const r of [26, 38]) k.line(g, [[-r, 78], [-r * 0.6, 88 + r * 0.7], [0, 94 + r], [r * 0.6, 88 + r * 0.7], [r, 78]], C.butter, 5); } });
  },
  doctor: (k, c) => {
    wall(k, c, '#86B0AE'); front(k, c, { skin: SKIN.tan, coat: '#FFFAF0', hair: H.low(), on: (k, g) => specs(k, g, '#7D2F27'), wear: (k, g) => { k.paper(g, shape([[-20, 80, 1], [0, 128, 1], [20, 80, 1]]), '#3E7C80', { shadow: 0 }); collar(k, g, '#FFFFFF'); k.line(g, [[-40, 80], [-44, 130], [-20, 172], [2, 176]], '#2B3A42', 5); k.line(g, [[40, 80], [44, 130], [22, 172], [2, 176]], '#2B3A42', 5); k.line(g, [[2, 176], [4, 210]], '#2B3A42', 5); k.paper(g, oval(4, 218, 11), '#C7D0CE', { shadow: 3, edge: 0.6 }); } });
  },
  room14: (k, c) => {
    wall(k, c, '#E6B45C'); // Four faces and one mirror.
    k.paper(c, rect(18, 22, 284, 282, 10), '#7A4A2C', { shadow: 12, edge: 0.4 }); k.paper(c, rect(32, 36, 256, 254, 4), '#A9CCC6', { shadow: 0, edge: 0.5, to: '#6FA3A0', dir: [40, 40, 280, 290] });
    c.save(); c.clip(rect(32, 36, 256, 254, 4));
    front(k, c, { x: 100, y: 122, s: 0.74, tilt: 0.06, skin: SKIN.light, coat: '#8C3B34', hair: H.curls() }); front(k, c, { x: 218, y: 116, s: 0.74, tilt: -0.08, skin: SKIN.deep, coat: '#F2C15C', hair: H.bun() });
    front(k, c, { x: 84, y: 212, s: 0.82, tilt: -0.1, skin: SKIN.brown, coat: '#2C5E68', hair: H.long(), on: (k, g) => specs(k, g) }); front(k, c, { x: 214, y: 208, s: 0.84, tilt: 0.12, skin: SKIN.tan, coat: '#F4796B', hair: H.low() });
    k.beam(c, shape([[60, 30, 1], [110, 30, 1], [40, 300, 1], [-10, 300, 1]]), '#FFFFFF', 0.22, 5); c.restore();
  },
  looks: (k, c) => {
    wall(k, c, '#B9A6A0'); // Pages torn from somebody else's magazine.
    const page = (x, y, r, col, fn) => { c.save(); c.translate(x, y); c.rotate(r); k.paper(c, rect(-66, -50, 132, 100, 1), col, { shadow: 9, edge: 0.6 }); fn(); c.restore(); };
    page(104, 86, -0.14, '#F4C9B8', () => { k.paper(c, shape([[-46, 4, 1], [0, -26], [46, 4, 1], [0, 26]]), C.cream, { shadow: 0 }); k.paper(c, oval(0, 0, 19), '#5A3320', { shadow: 0 }); k.paper(c, oval(0, 0, 9), INK, { shadow: 0 }); k.line(c, [[-48, 4], [0, -27], [50, -2]], INK, 5); });
    page(222, 146, 0.12, '#D8E2D0', () => { k.paper(c, shape([[-42, 0, 1], [-14, -18], [0, -11], [14, -18], [42, 0, 1], [0, 26]]), '#B3262B', { shadow: 0 }); k.line(c, [[-42, 0], [0, 5], [42, 0]], '#6E1518', 3); });
    page(112, 236, 0.07, '#F0D9A0', () => { k.paper(c, shape([[-46, 12, 1], [-10, -18], [46, -8, 1], [-8, -4]]), INK, { shadow: 0 }); });
  },
  /* The night bus */
  lakshmi: (k, c) => {
    wall(k, c, '#1B4250'); k.paper(c, rect(26, 30, 176, 190, 22), '#2E6B78', { shadow: 6, edge: 0.4, to: '#123744', dir: [30, 30, 190, 220] }); for (const [x, y, r] of [[62, 96, 26], [106, 142, 20], [60, 170, 15], [150, 84, 16]]) k.glow(c, x, y, r * 2, r > 18 ? '#FFC06A' : '#FF9A78', 0.7);
    side(k, c, { x: 214, flip: -1, skin: SKIN.brown, coat: '#D8703F', hair: (k, g) => hair.bob(k, g), rim: [[-5, -2, '#FFC98A', 0.8, 1.8]] });
  },
  rhea: (k, c) => {
    wall(k, c, '#8CC4C4'); k.paper(c, rect(-20, 206, 360, 130, 0), '#4E9A9E', { shadow: 0, edge: 0.3 });
    front(k, c, { tilt: -0.07, skin: SKIN.light, coat: '#FFF6E6', hair: H.long('#5A3524'), on: (k, g) => {
      for (const x of [-15, 22]) k.paper(g, oval(x, -1, 16, 14), '#1B2A33', { shadow: 2, edge: 0.4, edgeWidth: 1.4, to: '#7D5140', dir: [0, -14, 0, 14] }); k.line(g, [[0, -4], [6, -4]], '#1B2A33', 3);
      k.paper(g, shape([[-84, -40], [-40, -52], [0, -56], [44, -52], [90, -38], [44, -32], [0, -34], [-42, -32]]), '#E8C27A', { shadow: 7, edge: 0.4 }); k.paper(g, shape([[-38, -48, 1], [-32, -84], [0, -92], [34, -84], [40, -48, 1], [0, -52]]), '#EFCF8E', { shadow: 2, edge: 0.4 }); k.line(g, [[-38, -54], [0, -59], [39, -54]], C.brick, 7);
    } });
  },
  amma: (k, c) => {
    wall(k, c, '#F0A95E'); c.save(); c.beginPath(); c.moveTo(176, -20); c.lineTo(340, -20); c.lineTo(340, 340); c.lineTo(144, 340); c.closePath(); c.fillStyle = '#2E6470'; c.fill(); c.restore(); // One call, two rooms.
    side(k, c, { x: 78, y: 156, s: 1.02, skin: SKIN.brown, coat: '#8C3B34', hair: (k, g) => hair.bun(k, g, { color: '#6B645E' }), front: (g) => k.paper(g, rect(-10, -14, 13, 46, 5), INK, { shadow: 3, edge: 0.4 }) });
    side(k, c, { x: 250, y: 162, s: 1.02, flip: -1, skin: SKIN.brown, coat: '#F2C15C', hair: (k, g) => hair.tail(k, g), front: (g) => k.paper(g, rect(-10, -14, 13, 46, 5), C.cream, { shadow: 3, edge: 0.4 }) });
  },
  arjun: (k, c) => {
    wall(k, c, '#F2B84B'); k.paper(c, rect(-20, 58, 150, 190, 18), '#C9503F', { shadow: 8, edge: 0.4 }); k.paper(c, rect(-20, 78, 128, 74, 8), '#BFE0DE', { shadow: 0, edge: 0.4, to: '#6FA3A0', dir: [0, 80, 110, 150] }); k.paper(c, oval(96, 210, 13), '#FFF0C8', { shadow: 2, edge: 0.6 });
    front(k, c, { x: 188, skin: SKIN.deep, coat: '#3F6B53', hair: H.short(), on: (k, g) => { k.paper(g, shape([[-44, -26, 1], [-46, -56], [-26, -78], [4, -84], [32, -78], [48, -56], [45, -26, 1], [0, -36]]), '#1D4A57', { shadow: 3, edge: 0.3 }); k.paper(g, shape([[-34, -32, 1], [0, -42], [38, -32, 1], [50, -20], [6, -26], [-40, -18]]), '#123440', { shadow: 5, edge: 0.4 }); }, wear: (k, g) => collar(k, g, '#578A6C') });
  },
  chandrika: (k, c) => { wall(k, c, '#B7A57E'); front(k, c, { tilt: 0, skin: SKIN.brown, coat: '#5E6B4E', hair: H.bun(GREY), face: { turn: 2 }, on: (k, g) => { wrinkles(k, g, SKIN.brown); bindi(k, g); }, wear: (k, g) => { collar(k, g, '#74825F'); k.paper(g, rect(36, 138, 44, 11, 2), '#2B2620', { shadow: 2, edge: 0.4 }); } }); },
  sixty: (k, c) => { wall(k, c, '#E58F77'); side(k, c, { skin: SKIN.tan, coat: '#3E7C80', hair: (k, g) => hair.bun(k, g, { color: '#B9B1A6' }), wear: (k, g) => { k.paper(g, shape([[18, 70], [34, 84], [30, 108], [-20, 112], [-46, 92], [-30, 74]]), C.butter, { shadow: 5, edge: 0.4 }); k.line(g, [[-50, 96], [-10, 150], [36, 250]], '#6B3F28', 9); } }); },
  owl: (k, c) => {
    wall(k, c, '#143440', 1); for (const [x, y, r, col] of [[44, 80, 44, '#FFB25E'], [280, 62, 34, '#FF8F6B'], [292, 160, 26, '#FFD680'], [26, 190, 24, '#7FC2B8']]) k.glow(c, x, y, r * 1.6, col, 0.75);
    front(k, c, { skin: SKIN.tan, coat: '#C5522F', bulk: 1.1, hair: H.short(), face: { mouth: false }, on: (k, g) => beardFront(k, g), wear: (k, g) => k.paper(g, shape([[-60, 88], [-36, 70], [0, 100], [36, 70], [60, 88], [34, 128], [0, 142], [-34, 128]]), '#A23F22', { shadow: 5, edge: 0.3 }) });
  },
  streets: (k, c) => {
    wall(k, c, '#22343B'); // An empty lane, from a camera on a wall.
    k.paper(c, shape([[-10, 330, 1], [116, 150, 1], [204, 150, 1], [330, 330, 1]]), '#36474C', { shadow: 0, edge: 0.15 }); k.paper(c, shape([[-20, -20, 1], [116, 60, 1], [116, 152, 1], [-20, 330, 1]]), '#1A282E', { shadow: 6, edge: 0.25 }); k.paper(c, shape([[340, -20, 1], [204, 60, 1], [204, 152, 1], [340, 330, 1]]), '#1A282E', { shadow: 6, edge: 0.25 });
    k.line(c, [[232, 222], [232, 74], [206, 66]], '#0F181C', 5); k.glow(c, 204, 74, 120, '#E9C98A', 0.8); k.beam(c, shape([[198, 74, 1], [212, 74, 1], [262, 260, 1], [130, 260, 1]]), '#E9C98A', 0.35, 9);
    for (const [x, y, a, b] of [[24, 24, 1, 1], [296, 24, -1, 1], [24, 296, 1, -1], [296, 296, -1, -1]]) { k.line(c, [[x + a * 26, y, 1], [x, y, 1], [x, y + b * 26, 1]], C.cream, 3, 0.8); } k.paper(c, oval(48, 48, 7), '#E0453A', { shadow: 0 });
  },
};

export const headshots = Object.keys(paint);
export function headshot(id) {
  const k = new Kit(1.25, N, N), c = k.canvas();
  paint[id](k, c); k.finish(c, { vignette: 0.28, bloom: 0.16, grain: 0.26, saturate: 1.12 });
  return c.canvas;
}
export function headshotSheet() {
  const s = new OffscreenCanvas(8 * 230, 3 * 230), c = s.getContext('2d');
  headshots.forEach((id, i) => c.drawImage(headshot(id), (i % 8) * 230, Math.floor(i / 8) * 230, 226, 226));
  return s;
}
