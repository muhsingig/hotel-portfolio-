import { Kit, C, shape, limb, rect, oval, cut, at, mix, darker, lighter, rng, TAU } from '../lib.js';
import { profilePath, profileFace } from '../people.js';

export const films = {};
export function portrait() {
  const PW = 1200, PH = 1500, k = new Kit(1, PW, PH), c = k.canvas();
  const RIM = '#FFC98A';
  // Evening sky and the city.
  c.fillStyle = k.lin(c, 0, 0, 0, 1050, '#123F4A', '#2A6A72', '#7FA39A', '#F2B58A', '#FFB27A'); c.fillRect(0, 0, PW, PH);
  { const p = new Path2D(); p.rect(0, 0, PW, PH); k.grain(c, p, 0.7); }
  k.glow(c, 330, 900, 620, C.butter, 0.75);
  const cloud = (x, y, w, h, col, seed) => { const q = rng(seed), n = 6, top = []; for (let i = 0; i <= n; i++) { const u = i / n; top.push([x + w * u, y - Math.sin(u * Math.PI) ** 0.7 * h * (0.62 + q() * 0.6)]); } k.paper(c, shape([...top, [x + w * 0.86, y + h * 0.16], [x + w * 0.5, y + h * 0.22], [x + w * 0.14, y + h * 0.15]]), col, { shadow: 10, edge: 0.3, to: lighter(col, 0.3), dir: [0, y - h, 0, y + h * 0.3] }); };
  cloud(330, 262, 420, 62, '#3E7C80', 5); cloud(190, 300, 330, 50, '#C98672', 3);
  k.paper(c, oval(300, 190, 46), '#FFF0CF', { shadow: 0, edge: 0 }); k.glow(c, 300, 190, 210, '#FFE9BD', 0.5);
  cloud(150, 262, 240, 44, '#4F8482', 8); cloud(330, 480, 330, 48, '#EBA182', 9); cloud(120, 545, 280, 40, '#F6BE93', 12);
  k.skyline(c, { y: 1000, h: [150, 330], w: [70, 130], color: '#5D8685', seed: 4, lit: 0.22, win: [10, 14], shadow: 6 });
  k.glow(c, 330, 960, 460, C.apricot, 0.4);
  k.skyline(c, { y: 1080, h: [130, 330], w: [90, 170], color: '#2C6169', seed: 9, lit: 0.34, win: [15, 20], shadow: 12 });
  k.skyline(c, { y: 1190, h: [120, 290], w: [120, 210], color: '#163F4A', seed: 21, lit: 0.4, win: [20, 27], shadow: 16 });
  // String of lamps in the street.
  for (let i = 0; i < 17; i++) { const x = 40 + i * 48, y = 905 + Math.sin((i / 16) * Math.PI) * 60; k.glow(c, x, y, 34, C.butter, 0.65); c.fillStyle = '#FFE8B4'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
  // Window frame, open shutter and sill.
  const wood = '#1B4A54';
  k.paper(c, cut([0, 0], [150, 70], [150, 1235], [0, 1330]), '#225862', { shadow: 26, to: '#123A45', dir: [0, 0, 150, 0] });
  for (let i = 0; i < 17; i++) { const y = 120 + i * 66; k.paper(c, cut([22, y - 26], [128, y + 6], [128, y + 34], [22, y + 10]), i % 2 ? '#2A6670' : '#27606A', { shadow: 5, edge: 0.3 }); }
  k.paper(c, rect(142, -20, 34, 1300, 4), wood, { shadow: 18, edge: 0.3 });
  k.paper(c, rect(-20, -20, 1260, 62, 4), wood, { shadow: 20, edge: 0.3 });
  // Curtain on the right, room side.
  for (let i = 0; i < 6; i++) { const x = 905 + i * 58; k.paper(c, shape([[x, -30, 1], [x + 95, -30, 1], [x + 118 - i * 3, 500], [x + 60 + i * 12, 960], [x + 130, 1560, 1], [x - 20, 1560, 1], [x - 4 + i * 6, 940], [x + 6, 480]]), mix('#C8604F', '#6F2F33', i / 5), { shadow: 16, edge: 0.16, sx: -0.6 }); }
  k.paper(c, rect(-40, 1225, 1300, 74, 4), '#2F6C73', { shadow: 24, edge: 0.4, to: '#1C4C56', dir: [0, 1225, 0, 1300] });
  k.paper(c, rect(-40, 1290, 1300, 260, 0), '#0F3540', { shadow: 10, edge: 0.2 });
  // Plant.
  const leaf = (x, y, l, rot, col) => at(c, x, y, 1, rot, () => { k.paper(c, shape([[0, 0, 1], [l * 0.3, -l * 0.2], [l * 0.75, -l * 0.17], [l, 0, 1], [l * 0.72, l * 0.17], [l * 0.3, l * 0.19]]), col, { shadow: 7, edge: 0.3, to: darker(col, 0.35), dir: [l, 0, 0, 0] }); k.line(c, [[4, 0], [l * 0.9, 0]], lighter(col, 0.35), 2, 0.6); });
  const q = rng(5);
  for (let i = 0; i < 15; i++) { const a = -Math.PI * (0.08 + 0.84 * (i / 14)), len = 90 + q() * 95, sx = 196, sy = 1100, mx = sx + Math.cos(a) * len, my = sy + Math.sin(a) * len * 1.12; k.line(c, [[sx, sy], [lerpv(sx, mx, 0.6), my + 30], [mx, my]], '#2E6550', 5); leaf(mx - Math.cos(a) * 40, my - Math.sin(a) * 40, 78 + q() * 28, a + (q() - 0.5) * 0.7, mix('#6FA080', C.pistachio, q())); }
  k.paper(c, shape([[134, 1100, 1], [258, 1100, 1], [243, 1232, 1], [149, 1232, 1]]), C.coral, { shadow: 18, to: C.brick, dir: [255, 0, 135, 0] });
  k.paper(c, rect(125, 1084, 142, 32, 6), '#F98F7C', { shadow: 8, to: '#A94A41', dir: [267, 0, 125, 0] });

  // Cat, seen from behind, looking at the city.
  k.figure(c, (g) => { g.translate(-150, -62); g.translate(490, 1232); g.scale(1.12, 1.05); g.translate(-490, -1232); g.translate(0, 60);
    k.paper(g, limb([[560, 1212, 17], [600, 1262, 16], [588, 1330, 14], [548, 1372, 12], [520, 1352, 9]]), '#22282E', { shadow: 0, edge: 0 });
    k.paper(g, shape([[468, 1020], [500, 1016], [532, 1040], [560, 1110], [574, 1190], [562, 1232, 1], [420, 1232, 1], [410, 1180], [424, 1100], [448, 1042]]), '#22282E', { shadow: 0, edge: 0 });
    k.paper(g, shape([[432, 985], [434, 928, 1], [462, 950], [496, 950], [526, 930, 1], [526, 990], [508, 1028], [480, 1038], [450, 1026]]), '#262D34', { shadow: 0, edge: 0 });
  }, { shadow: 14, rim: [[-7, -5, '#FFB98A', 0.75, 3], [5, -3, RIM, 0.5, 2]] });

  // The person: profile looking left and down, a cup held close.
  const skin = '#BE7F56', knit = '#E9D9BC', S = 4.15;
  c.save(); c.translate(52, 0);
  const head = (g, fn) => at(g, 742, 520, S, -0.17, fn, -1);
  const ribs = (g, n, f, a = 0.2) => { for (let i = 0; i < n; i++) k.line(g, f(i), '#7E554F', 2.6, a); };
  k.figure(c, (g) => {
    k.paper(g, shape([[716, 800], [660, 838], [602, 925], [574, 1060], [572, 1240], [590, 1560, 1], [1240, 1560, 1], [1200, 1220], [1135, 1010], [1030, 880], [900, 812]]), knit, { shadow: 0, edge: 0, to: '#B98F78', dir: [540, 900, 1150, 1100] });
    ribs(g, 24, (i) => [[670 + i * 20, 880 + Math.abs(i - 8) * 6], [628 + i * 24, 1120], [612 + i * 26, 1520]]);
    k.soft(g, shape([[700, 1140], [860, 1150], [930, 1000], [980, 1150], [900, 1420], [700, 1330]]), '#5A4350', 0.55, 26);
  }, { shadow: 26, rim: [[-10, -4, '#FFC79A', 0.85, 5]] });
  k.figure(c, (g) => head(g, () => {
    k.paper(g, profilePath({ ny: 74, nx: 14, bx: -24 }), skin, { shadow: 0, edge: 0, to: darker(skin, 0.42), dir: [40, 0, -34, 10] });
    profileFace(k, g, skin, { blush: 0.42, ear: false });
  }), { rim: [[-9, -2, '#FFD2A2', 0.85, 4]] });
  k.figure(c, (g) => { k.paper(g, shape([[706, 768], [684, 806], [676, 858], [740, 896], [840, 904], [922, 868], [914, 800], [884, 758], [796, 786]]), knit, { shadow: 0, edge: 0, to: '#A07A6C', dir: [660, 0, 910, 0] }); ribs(g, 13, (i) => [[708 + i * 16.5, 792 + Math.sin(i / 3.8) * 5], [696 + i * 18, 880]], 0.3); }, { shadow: 14, rim: [[-8, -4, '#FFD2A2', 0.75, 4]] });
  // Hair: one tousled mass, then loose locks cut on top.
  k.figure(c, (g) => head(g, () => {
    k.paper(g, shape([[36, -44, 1], [34, -58], [18, -70], [-6, -72], [-30, -66], [-49, -48], [-57, -22], [-54, 4], [-56, 24, 1], [-50, 26], [-47, 40, 1], [-41, 36], [-33, 46, 1], [-26, 36], [-19, 38, 1], [-14, 22], [-10, 8], [-5, -8], [8, -16], [22, -26], [30, -34]]), '#1F2129', { shadow: 0, edge: 0 });
    const lock = (pts, col) => k.paper(g, shape(pts), col, { shadow: 1.2, edge: 0.1, edgeWidth: 0.5 });
    lock([[-14, -70], [-38, -54], [-52, -22], [-49, 6], [-52, 20, 1], [-41, 8], [-39, -18], [-28, -44]], '#292C35');
    lock([[-4, -72], [-26, -52], [-37, -20], [-35, 14], [-38, 32, 1], [-25, 16], [-25, -14], [-14, -42]], '#2E3039');
    lock([[6, -72], [-10, -52], [-21, -20], [-20, 10], [-24, 30, 1], [-11, 12], [-11, -12], [2, -40]], '#262932');
    lock([[12, -71], [2, -50], [-8, -26], [-8, -4], [-3, 14, 1], [1, -8], [10, -22], [22, -32], [16, -52]], '#31333D');
    lock([[16, -69], [14, -52], [22, -36], [35, -24], [41, -14, 1], [40, -32], [35, -50], [28, -62]], '#2A2C36');
    lock([[22, -65], [25, -52], [32, -42], [41, -35, 1], [40, -48], [34, -59]], '#383A45');
    for (const l of [[[-18, -66], [-38, -40], [-45, -10], [-46, 6]], [[-8, -67], [-26, -36], [-31, -4], [-33, 18]], [[2, -66], [-12, -38], [-17, -6], [-19, 14]], [[10, -64], [2, -40], [-3, -16]], [[20, -62], [22, -46], [36, -28]]]) k.line(g, l, '#8A6A5C', 0.6, 0.55);
  }), { rim: [[-7, -7, '#FFB27A', 0.7, 4], [6, -5, '#7FB0AB', 0.35, 5]] });

  // Cup, hand and the near arm.
  k.steam(c, 500, 925, 300, 1.9, 0.55, 24);
  const f = (pts, col) => k.paper(c, limb(pts), col, { shadow: 7, edge: 0.3, edgeWidth: 2, to: darker(skin, 0.25), dir: [450, 0, 640, 0] });
  f([[610, 1040, 24], [600, 985, 20], [575, 950, 17]], darker(skin, 0.18));
  k.paper(c, shape([[430, 968, 1], [588, 968, 1], [580, 1050], [552, 1108], [508, 1118], [466, 1108], [438, 1050]]), C.butter, { shadow: 18, to: '#C97B53', dir: [430, 0, 590, 0] });
  k.paper(c, oval(509, 968, 79, 15), '#FFE9BB', { shadow: 0, edge: 0.4 }); k.paper(c, oval(509, 971, 68, 10), '#8C4A2F', { shadow: 0, edge: 0 });
  k.line(c, [[436, 1010], [508, 1020], [584, 1010]], C.coral, 7, 0.8);
  f([[672, 1140, 36], [606, 1118, 24], [552, 1098, 18], [508, 1093, 15]], darker(skin, 0.1));
  f([[672, 1116, 36], [604, 1084, 24], [546, 1066, 19], [490, 1062, 16]], darker(skin, 0.03));
  f([[668, 1096, 34], [602, 1052, 24], [546, 1033, 19], [482, 1031, 16]], skin);
  f([[660, 1080, 30], [600, 1022, 22], [552, 1003, 18], [500, 1001, 15]], lighter(skin, 0.05));
  k.figure(c, (g) => {
    k.paper(g, shape([[1000, 872], [1092, 958], [1152, 1110], [1158, 1270], [1104, 1392], [1000, 1424], [880, 1378], [760, 1280], [664, 1186], [668, 1120], [704, 1066], [790, 1118], [876, 1180], [928, 1186], [940, 1120], [918, 1000], [936, 900]]), '#DCC7AB', { shadow: 0, edge: 0, to: '#8D6A66', dir: [760, 1000, 1120, 1330] });
    ribs(g, 7, (i) => [[960 + i * 22, 912 + i * 14], [962 + i * 28, 1090 + i * 8], [958 + i * 26, 1240 + i * 18]], 0.22);
    ribs(g, 6, (i) => [[736 - i * 7, 1098 + i * 20], [840, 1176 + i * 26], [940 - i * 4, 1222 + i * 32]], 0.22);
    k.soft(g, shape([[944, 1120], [956, 1180], [996, 1216], [950, 1212], [900, 1200]]), '#4A3440', 0.6, 9);
  }, { shadow: 24, rim: [[-7, -8, '#FFD2A2', 0.7, 5]] });
  k.figure(c, (g) => { k.paper(g, shape([[712, 1060], [738, 1086], [716, 1150], [690, 1208], [656, 1186], [662, 1118], [686, 1066]]), '#EBDABD', { shadow: 0, edge: 0, to: '#B8917C', dir: [660, 1080, 730, 1190] }); ribs(g, 5, (i) => [[694 + i * 8, 1074 + i * 5], [672 + i * 9, 1130 + i * 6], [662 + i * 8, 1182 + i * 5]], 0.3); }, { shadow: 8, rim: [[-5, -4, '#FFE0B8', 0.8, 3]] });
  c.restore();
  // warm light and grading
  k.glow(c, 420, 760, 620, C.apricot, 0.3);
  k.finish(c, { vignette: 0.6, bloom: 0.24, grain: 0.2 });
  return c.canvas;
}
const lerpv = (a, b, k) => a + (b - a) * k;
