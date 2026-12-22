/** Paper people. Heads are 100 units tall with the origin at the ear; everything else is per film. */
import { C, shape, limb, oval, at, fade, darker, lighter, mix } from './lib.js';
export const SKIN = { deep: '#8A4E35', brown: '#A8663F', tan: '#C28257', light: '#D79B70' };

/** Face in profile, looking right, with neck. */
export const profilePath = (o = {}) => shape([
  [10, -54], [28, -46], [37, -31], [39.5, -18], [37.2, -9], [41.5, -1], [49, 7.5], [47.5, 11.5], [40.5, 13.6], [41, 17], [43.6, 20], [42.4, 23], [38.6, 23.9, 1], [42, 26.4], [40.4, 30], [37.4, 32.6], [38.8, 38], [35.5, 44.5], [27, 47],
  [17, 43], [11, 45], [9, 56], [o.nx ?? 13, o.ny ?? 82], [o.bx ?? -34, (o.ny ?? 82) + 4], [-29, 58], [-29, 32], [-39, 12], [-44, -12], [-36, -38], [-15, -54],
]);
/** Closed eye, brow, ear and a warm cheek for the profile. */
export function profileFace(k, c, skin, o = {}) {
  const ink = o.ink ?? darker(skin, 0.72);
  k.soft(c, oval(27, 11, 11, 8), C.coral, o.blush ?? 0.35, 5, 'source-atop');
  k.soft(c, shape([[-20, 26], [6, 42], [30, 50], [16, 90], [-34, 90]]), darker(skin, 0.6), 0.5, 5, 'multiply');
  k.line(c, [[26, -6.5], [30.5, -3.6], [36.2, -5]], ink, 1.9);
  k.line(c, [[35.8, -5], [38.8, -3.4]], ink, 1.3);
  k.line(c, [[24, -17], [31, -20.5], [38, -18.6]], ink, 2.6, 0.85);
  k.line(c, [[42.6, 12.2], [41.2, 9.6], [43, 7.8]], darker(skin, 0.45), 1.2, 0.8);
  k.line(c, [[34.8, 24.6], [38.6, 23.9]], darker(skin, 0.6), 1.2);
  if (o.ear !== false) { k.paper(c, shape([[-9, -10], [-1, -11], [2, -3], [-2, 7], [-6, 11], [-10, 4]]), lighter(skin, 0.06), { shadow: 2, edge: 0.15 }); k.line(c, [[-6, -6], [-2, -5], [-3, 2]], darker(skin, 0.4), 1.2, 0.7); }
}
/** Front face with lowered eyes. */
export const facePath = () => shape([[0, -56], [24, -50], [35, -28], [35.5, -6], [32, 14], [22, 33], [9, 45], [0, 47.5], [-9, 45], [-22, 33], [-32, 14], [-35.5, -6], [-35, -28], [-24, -50]]);
export function frontFace(k, c, skin, o = {}) {
  const ink = o.ink ?? darker(skin, 0.75), g = o.turn ?? 5, near = (s) => 1 - s * g * 0.018;
  k.soft(c, shape([[8 + g, -30], [44, -40], [44, 50], [0, 52], [8 + g, 20], [11 + g * 1.4, 4]]), darker(skin, 0.45), o.side ?? 0.3, 6, 'source-atop');
  for (const s of [-1, 1]) {
    const x = (d) => s * d * near(s) + g;
    k.soft(c, oval(x(20), 13, 9, 6.5), C.coral, o.blush ?? 0.42, 5, 'source-atop');
    k.soft(c, shape([[x(7), -3], [x(15), -8.5], [x(24), -4], [x(15), 2]]), darker(skin, 0.5), 0.35, 1.6, 'source-atop');
    k.line(c, [[x(7.5), -2.6], [x(14.5), 1.2], [x(23.5), -2.4]], ink, o.lash ?? 2);
    k.line(c, [[x(21.5), -1], [x(26), -4]], ink, 1.4);
    k.line(c, [[x(15), 1.2], [x(16), 3.4]], ink, 0.9); k.line(c, [[x(19), 0.4], [x(21), 2.4]], ink, 0.9);
    k.paper(c, shape([[x(7), -13.4], [x(16), -18], [x(26.5), -12.6, 1], [x(16), -15.4], [x(8), -11]]), ink, { shadow: 0, edge: 0, grain: 0 });
  }
  k.line(c, [[4.6 + g, -7], [6 + g * 1.7, 6], [4.6 + g * 1.7, 11.6], [-1 + g * 1.5, 12.4]], darker(skin, 0.42), 1.5, 0.75);
  if (o.mouth !== false) {
    const m = g * 1.15, w = 8;
    k.paper(c, shape([[-w + m, 24.2, 1], [-3 + m, 22], [m, 23], [3 + m, 22], [w + m, 24.2, 1], [4 + m, 28.2], [-4 + m, 28.2]]), o.lips ?? mix(skin, C.brick, 0.6), { shadow: 0, edge: 0 });
    k.line(c, [[-w - 0.6 + m, 23.8], [m, 24.8], [w + 0.6 + m, 23.4]], ink, 1, 0.8);
  }
}
/** Neck for the front face, reaching down to y. */
export const neck = (k, c, skin, y = 84, w = 17) => { k.paper(c, shape([[-w, 20, 1], [w, 20, 1], [w, 52], [w + 12, y, 1], [-w - 12, y, 1], [-w, 52]]), darker(skin, 0.18), { shadow: 0, edge: 0 }); k.soft(c, shape([[-w, 36], [0, 54], [w, 36], [w, 62], [0, 68], [-w, 62]]), darker(skin, 0.7), 0.5, 4, 'source-atop'); };

const finger = (k, c, pts, skin, sh = 3) => k.paper(c, limb(pts), skin, { shadow: sh, edge: 0.16, edgeWidth: 1.4, shade: 0.5 });
const nail = (k, c, x, y, r, skin, rot = 0) => k.paper(c, oval(x, y, r, r * 0.72, rot), lighter(mix(skin, C.coral, 0.25), 0.3), { shadow: 0, edge: 0.2, grain: 0 });

/**
 * Hands are about 100 units from wrist to fingertip. Origin at the wrist, reaching to the right (+x).
 * pinch: thumb and first finger meet at (96, 6), other fingers curl under. Draw the held thing between back() and front().
 */
export const pinch = {
  back(k, c, skin) {
    k.paper(c, shape([[-14, -19], [18, -25], [44, -26], [60, -14], [62, 8], [48, 26], [18, 24], [-14, 17]]), skin, { shadow: 4, edge: 0.14 });
    finger(k, c, [[46, 16, 9.5], [66, 27, 8.6], [60, 40, 7.6], [44, 38, 6.6]], darker(skin, 0.14));
    finger(k, c, [[50, 7, 10], [75, 19, 9.2], [71, 34, 8.2], [54, 34, 7]], darker(skin, 0.08));
    finger(k, c, [[52, -4, 10.5], [82, 8, 9.6], [84, 25, 8.4], [68, 29, 7.4]], darker(skin, 0.03));
  },
  front(k, c, skin, o = {}) {
    finger(k, c, [[42, -15, 12], [70, -25, 10.4], [90, -14, 9], [98, 1, 7.2]], skin);
    finger(k, c, [[16, 8, 13], [44, 12, 11.4], [70, 14, 9.8], [94, 10, 8]], lighter(skin, 0.05), 4);
    if (o.nail !== false) nail(k, c, 93, 7.6, 5, skin, -0.1);
  },
};
/** Wraps round an upright thing whose centre is at (62, 0). Fingers reach across the front, thumb behind. */
export const wrap = {
  back(k, c, skin) { finger(k, c, [[14, -12, 13], [34, -34, 11], [58, -44, 9]], darker(skin, 0.15)); },
  front(k, c, skin, r = 34, o = {}) {
    k.paper(c, shape([[-14, -19], [12, -24], [30, -26], [40, -10], [40, 22], [30, 36], [8, 30], [-14, 19]]), skin, { shadow: 4, edge: 0.14 });
    const reach = 40 + r * 1.05;
    [[34, 0.86, 7.6], [19, 0.96, 8.8], [3, 1, 9.6], [-13, 0.95, 9.8]].forEach(([y, l, w], i) => {
      finger(k, c, [[26, y * 0.9 - 2, w + 1.6], [30 + (reach - 30) * 0.5 * l, y - 3, w + 0.4], [reach * l, y + 1, w - 1.4]], mix(darker(skin, 0.12), lighter(skin, 0.03), i / 3), 3.5);
      if (o.nail !== false) nail(k, c, reach * l + 1.5, y, w * 0.5, skin);
    });
  },
};
/** Open hand lying flat, seen from above, fingers together. */
export function flat(k, c, skin, o = {}) {
  const s = o.spread ?? 1;
  finger(k, c, [[14, 22, 13], [38, 37, 10.5], [58, 38, 8.4]], darker(skin, 0.06), 4);
  [[-17, 88, 7.6, -5], [-6.5, 101, 8.8, -2.5], [5.5, 105, 9.2, 0.6], [17, 96, 8.8, 4]].forEach(([y, l, w, d]) => { finger(k, c, [[36, y, w + 1.6], [66, y + d * 0.6 * s, w + 0.4], [l, y + d * s, w - 1.4]], skin, 3); if (o.nail !== false) nail(k, c, l + 1.5, y + d * s, w * 0.52, skin); });
  k.paper(c, shape([[-14, -16], [10, -20], [34, -26], [48, -20], [50, 0], [47, 22], [30, 28], [8, 23], [-14, 17]]), skin, { shadow: 0, edge: 0 });
}
/** Sleeve or forearm running from (x,y) back along -x from the wrist. */
export const forearm = (k, c, len, r0, r1, col, o = {}) => k.paper(c, limb([[o.from ?? -4, 0, r0], [-len * 0.5, o.bow ?? 3, (r0 + r1) / 2 + 1], [-len, 0, r1]]), col, { shadow: 5, edge: 0.14, ...o });
export { at, fade, oval };

const INK = '#1F2129';
const strands = (k, g, list, col = '#8A6A5C', w = 0.9, a = 0.5) => { for (const l of list) k.line(g, l, col, w, a); };
/** Hair and headwear for the profile, looking right. */
export const hair = {
  bun(k, g, o = {}) {
    const col = o.color ?? INK;
    if (o.flowers) for (let i = 0; i < 9; i++) { const a = -1.9 + i * 0.52; k.paper(g, oval(-57 + Math.cos(a) * 22, 17 + Math.sin(a) * 22, 6.4), i % 2 ? '#FFF3DC' : '#FFE3B4', { shadow: 1.5, edge: 0.3, edgeWidth: 0.8 }); }
    k.paper(g, oval(-56, 16, 20, 19), col, { shadow: 3, edge: 0.1, edgeWidth: 1 });
    strands(k, g, [[[-70, 10], [-58, 4], [-44, 10]], [[-70, 22], [-58, 16], [-44, 22]]]);
    k.paper(g, shape([[31, -46, 1], [22, -58], [0, -65], [-26, -61], [-46, -42], [-53, -14], [-48, 10], [-38, 24], [-26, 22], [-14, 10], [-8, -4], [4, -16], [20, -28], [29, -38]]), col, { shadow: 2, edge: 0.1, edgeWidth: 1 });
    strands(k, g, [[[20, -54], [-6, -44], [-28, -20], [-40, 10]], [[8, -60], [-22, -46], [-40, -18], [-46, 6]], [[26, -44], [6, -32], [-14, -12], [-30, 14]]]);
    k.line(g, [[22, -30], [15, -12], [16, 6], [12, 18]], col, 1.8, 0.9);
  },
  tail(k, g, o = {}) {
    const col = o.color ?? INK, w = o.swing ?? 0;
    k.paper(g, shape([[-44, -34], [-66, -34], [-82 + w * 0.4, -10], [-80 + w, 34], [-92 + w, 66, 1], [-68 + w, 50], [-60 + w * 0.6, 16], [-54, -10]]), col, { shadow: 3, edge: 0.1, edgeWidth: 1 });
    strands(k, g, [[[-52, -28], [-72 + w * 0.3, -6], [-74 + w, 44]]]);
    k.paper(g, shape([[33, -44, 1], [24, -58], [2, -67], [-26, -62], [-48, -42], [-52, -18], [-44, 2], [-34, 18], [-22, 16], [-12, 2], [-6, -8], [6, -20], [22, -32]]), col, { shadow: 2, edge: 0.1, edgeWidth: 1 });
    k.paper(g, oval(-49, -30, 6, 10, 0.2), o.tie ?? C.coral, { shadow: 2, edge: 0.4, edgeWidth: 1 });
    strands(k, g, [[[22, -54], [-10, -46], [-42, -32]], [[14, -36], [-14, -30], [-42, -26]], [[-4, -14], [-24, -14], [-44, -24]]]);
  },
  short(k, g, o = {}) {
    const col = o.color ?? INK;
    k.paper(g, shape([[34, -40, 1], [38, -54], [24, -66], [0, -70], [-26, -64], [-45, -46], [-51, -20], [-47, 6], [-38, 26, 1], [-26, 20], [-16, 14], [-12, 0], [-7, -14], [2, -12, 1], [5, -26], [16, -32], [26, -36]]), col, { shadow: 2, edge: 0.1, edgeWidth: 1 });
    strands(k, g, [[[26, -58], [4, -58], [-20, -48]], [[-6, -62], [-32, -46], [-42, -20]], [[16, -50], [-6, -44], [-22, -26]]]);
  },
  bob(k, g, o = {}) {
    const col = o.color ?? INK;
    k.paper(g, shape([[36, -36, 1], [34, -54], [16, -66], [-10, -69], [-36, -58], [-52, -34], [-56, 0], [-54, 34], [-46, 52, 1], [-20, 54], [6, 46, 1], [8, 22], [2, 0], [10, -16], [24, -26]]), col, { shadow: 2, edge: 0.1, edgeWidth: 1 });
    strands(k, g, [[[10, -60], [-14, -40], [-22, 0], [-20, 44]], [[-8, -62], [-34, -36], [-40, 4], [-38, 44]], [[22, -54], [4, -36], [-6, 0], [-4, 40]]]);
  },
  turban(k, g, o = {}) {
    const col = o.color ?? C.coral, d = (n) => darker(col, n);
    k.paper(g, shape([[41, -24], [44, -44], [30, -72], [2, -86], [-30, -80], [-54, -56], [-60, -26], [-52, 0], [-36, 6], [-14, -4], [14, -18]]), col, { shadow: 3, edge: 0.18, edgeWidth: 1, to: d(0.45), dir: [40, -60, -60, 0] });
    for (const [i, l] of [[[40, -30], [8, -34], [-28, -20], [-52, -4]], [[43, -42], [10, -50], [-28, -38], [-57, -18]], [[38, -58], [8, -66], [-28, -56], [-56, -36]], [[24, -76], [0, -78], [-28, -72], [-48, -56]]].entries()) k.line(g, l, i % 2 ? lighter(col, 0.25) : d(0.5), 1.6, 0.6);
    k.paper(g, shape([[41, -26], [38, -40, 1], [22, -34], [4, -24], [6, -16, 1], [24, -24]]), d(0.25), { shadow: 2, edge: 0.2, edgeWidth: 1 });
  },
  beard(k, g, o = {}) {
    k.paper(g, shape([[-10, 2, 1], [-2, 4], [6, 16], [22, 17], [33, 14, 1], [43, 17.5], [41, 21, 1], [37, 23.6], [41, 30, 1], [44, 40], [38, 54], [22, 60], [4, 52], [-8, 34], [-13, 16]]), o.color ?? '#24252C', { shadow: 1.5, edge: 0.1, edgeWidth: 1 });
    strands(k, g, [[[2, 20], [10, 38], [22, 54]], [[14, 22], [22, 38], [34, 50]], [[28, 22], [32, 34], [40, 42]]], '#8A6A5C', 0.9, 0.4);
  },
  cap(k, g, o = {}) {
    const col = o.color ?? '#1D3B45';
    k.paper(g, shape([[-6, -14], [-20, 2], [-26, 22], [-38, 20], [-46, 0], [-46, -20], [-30, -30], [0, -26]]), '#B9BDB6', { shadow: 1.5, edge: 0.1, edgeWidth: 1 });
    k.paper(g, shape([[-50, -28, 1], [-56, -52], [-40, -70], [0, -76], [36, -70], [46, -56], [40, -34, 1], [-4, -26]]), col, { shadow: 3, edge: 0.2, edgeWidth: 1.2 });
    k.paper(g, shape([[-50, -34, 1], [-4, -34], [41, -42, 1], [41, -30, 1], [-4, -20], [-49, -22, 1]]), darker(col, 0.5), { shadow: 2, edge: 0.2, edgeWidth: 1 });
    k.paper(g, shape([[18, -30, 1], [42, -34, 1], [66, -18], [62, -14], [40, -20]]), '#12181D', { shadow: 3, edge: 0.35, edgeWidth: 1.2 });
    k.paper(g, oval(30, -46, 5), C.butter, { shadow: 1, edge: 0.4, edgeWidth: 1 });
  },
};

/** Turban and beard from the front. */
export function turbanFront(k, g, col = C.coral) {
  const d = (n) => darker(col, n);
  k.paper(g, shape([[-38, -8, 1], [-50, -30], [-48, -62], [-26, -84], [4, -88], [34, -80], [50, -56], [50, -28], [38, -8, 1], [24, -30], [0, -46], [-24, -30]]), col, { shadow: 3, edge: 0.18, edgeWidth: 1, to: d(0.4), dir: [-30, -80, 50, 0] });
  for (const [i, u] of [0, 0.3, 0.6, 0.85].entries()) { k.line(g, [[-40 - u * 9, -16 - u * 26], [-22 - u * 6, -40 - u * 20], [2, -50 - u * 26]], i % 2 ? lighter(col, 0.3) : d(0.5), 1.5, 0.6); k.line(g, [[40 + u * 9, -16 - u * 26], [22 + u * 8, -40 - u * 20], [2, -50 - u * 26]], i % 2 ? lighter(col, 0.3) : d(0.5), 1.5, 0.6); }
}
export function beardFront(k, g, col = '#24252C') {
  k.paper(g, shape([[-35, -2, 1], [-29, 14], [-16, 18], [-9, 15], [5, 13.5], [18, 15], [25, 17], [32, 12], [35, -2, 1], [37, 24], [30, 50], [12, 68], [-6, 68], [-26, 52], [-37, 24]]), col, { shadow: 2, edge: 0.1, edgeWidth: 1 });
  k.paper(g, shape([[-6, 23.6, 1], [5, 22], [16, 23.6, 1], [11, 28], [0, 28]]), '#9A4A3C', { shadow: 0, edge: 0 });
  for (const l of [[[-24, 26], [-18, 46], [-6, 60]], [[-10, 34], [-4, 50], [2, 62]], [[20, 34], [16, 50], [8, 62]], [[31, 24], [26, 44], [16, 58]]]) k.line(g, l, '#8A6A5C', 0.9, 0.4);
}

/**
 * Head and shoulders in profile. o: x, y (ear), s, flip, nod, skin, coat, coatTo, hair(g), face opts, over(g) garment details,
 * front(g) things on the head, rim, breath (px).
 */
export function bust(k, c, o) {
  const { x, y, s, flip = 1, nod = 0, skin, coat } = o, b = o.bulk ?? 1, br = o.breath ?? 0;
  if (o.behind) at(c, x, y, s, 0, o.behind, flip);
  k.figure(c, (g) => at(g, x, y + br, s, 0, () => {
    k.paper(g, o.body ?? shape([[14, 66], [30, 82], [45 * b, 108], [52 * b, 146], [50 * b, 260, 1], [-100 * b, 260, 1], [-94 * b, 150], [-72 * b, 106], [-42, 84], [-30, 62], [-8, 74]]), coat, { shadow: 0, edge: 0.1, edgeWidth: 1, to: o.coatTo ?? darker(coat, 0.45), dir: [50, 90, -90, 170] });
    o.over?.(g);
  }, flip), { rim: o.rim, tint: o.tint, shadow: 10 });
  k.figure(c, (g) => at(g, x, y + br * 0.7, s, nod, () => {
    k.paper(g, profilePath({ ny: o.ny ?? 76, nx: 13, bx: -30 }), skin, { shadow: 0, edge: 0, to: darker(skin, 0.42), dir: [40, 0, -34, 10] });
    profileFace(k, g, skin, o.face);
    o.hair?.(g);
  }, flip), { rim: o.rim, tint: o.tint });
  if (o.front) k.figure(c, (g) => at(g, x, y + br, s, 0, o.front, flip), { rim: o.rim, tint: o.tint, shadow: 6 });
}

/** One leg from the hip. a: thigh angle (forward positive), b: knee bend. Returns the ankle. */
const legAt = (hx, hy, a, b, L1, L2) => { const kx = hx + Math.sin(a) * L1, ky = hy + Math.cos(a) * L1, q = a - b; return { kx, ky, ax: kx + Math.sin(q) * L2, ay: ky + Math.cos(q) * L2, q }; };
/**
 * A whole person in profile, looking right, in head units (about 750 tall); origin is the ground under the hips.
 * o.phase walks (one cycle = 1); o.pose sets [thigh, knee, thigh, knee] instead. Returns nothing; feet always stay on the ground.
 */
export function walker(k, g, o) {
  const f = (o.phase ?? 0) * Math.PI * 2, L1 = 186, L2 = 178, b = o.bulk ?? 1, amp = o.stride ?? 0.4;
  const step = (p) => [Math.sin(p) * amp, 0.1 + 0.85 * Math.max(0, Math.cos(p + 0.35)) * (amp / 0.4)];
  // Shoulder, elbow and wrist angles come from o.arms: [near arm, near elbow, far arm, far elbow].
  const [a1, b1, a2, b2] = o.pose ?? [...step(f), ...step(f + Math.PI)];
  const near = legAt(0, 0, a1, b1, L1, L2), far = legAt(4, 0, a2, b2, L1, L2);
  const hy = -30 - Math.max(near.ay, far.ay), sh = hy - 222;
  const hem = o.hem ?? 90, pants = o.pants ?? '#1B3C46', skin = o.skin, w = o.leg ?? 27 * (0.75 + b * 0.25);
  const leg = (l, hx, col) => {
    const toe = clampA(l.q * 0.8), foot = shape([[-13, -14], [12, -16], [38, 4], [54, 14], [52, 24, 1], [-17, 24, 1]]);
    at(g, l.ax, hy + l.ay, 1, -toe * 0.9, () => k.paper(g, foot, o.shoe ?? '#15191F', { shadow: 0, edge: 0.25 }));
    const p = limb([[hx, hy, w * 1.35], [l.kx, hy + l.ky, w * 0.9]]); p.addPath(limb([[l.kx, hy + l.ky, w * 0.9], [l.ax, hy + l.ay, w * (o.flare ?? 0.62)]])); k.paper(g, p, col, { shadow: 0, edge: 0, to: darker(col, 0.3), dir: [30, 0, -60, 0] });
  };
  const arm = (a, e, col, sk, hold) => {
    const sx = -6, sy = sh + 26, ex = sx + Math.sin(a) * 112, ey = sy + Math.cos(a) * 112, wx = ex + Math.sin(a + e) * 96, wy = ey + Math.cos(a + e) * 96, r = 21 * (0.7 + b * 0.3);
    k.paper(g, limb([[ex, ey, 14], [wx, wy, 10]]), sk, { shadow: 0, edge: 0 });
    at(g, wx, wy, 0.42, Math.PI / 2 - (a + e), () => { hold?.(g); k.paper(g, shape([[-10, -20], [30, -26], [56, -16], [66, 6], [50, 26], [14, 26], [-10, 18]]), sk, { shadow: 0, edge: 0.1 }); });
    const cx = lerpP(ex, wx, o.sleeve ?? 0.9), cy = lerpP(ey, wy, o.sleeve ?? 0.9);
    k.paper(g, limb([[sx, sy, r * 1.25], [ex, ey, r * 0.92], [cx, cy, r * 0.76]]), col, { shadow: 4, edge: 0.14, to: mix(col, o.coatTo ?? darker(col, 0.3), 0.7), dir: [sx + 30, 0, sx - 34, 0] });
  };
  const s1 = Math.sin(f), sw = o.swing ?? 0.45;
  const A = o.arms ?? [-s1 * sw, 0.25 + Math.max(0, -s1) * 0.35, s1 * sw, 0.25 + Math.max(0, s1) * 0.35];
  o.behind?.(g, { sh, hy });
  arm(A[2], A[3], darker(mix(o.coat, o.coatTo ?? darker(o.coat, 0.4), 0.8), 0.16), darker(skin, 0.3), o.holdFar);
  leg(far, 4, darker(pants, 0.45)); leg(near, 0, pants);
  const kf = Math.max(near.kx, far.kx) * (hem / L1), kb = Math.min(near.kx, far.kx) * (hem / L1);
  k.paper(g, shape([[-8, sh - 12], [22, sh - 4], [44 * b, sh + 46], [(o.belly ?? 40) * b, sh + 140], [42 * b, hy - 10], [Math.min(Math.max(46 * b, kf + 34 * b), o.hemMax ?? 999), hy + hem, 1], [Math.min(-46 * b, kb - 32 * b), hy + hem, 1], [-48 * b, hy - 10], [-38 * b, sh + 130], [-46 * b, sh + 50], [-34, sh]]), o.coat, { shadow: 3, edge: 0.12, to: o.coatTo ?? darker(o.coat, 0.4), dir: [60, 0, -60, 0] });
  o.torso?.(g, { sh, hy, kf, kb });
  at(g, 6, sh - 82, 1, o.nod ?? 0, () => {
    k.paper(g, profilePath({ ny: 80 }), skin, { shadow: 0, edge: 0, to: darker(skin, 0.42), dir: [40, 0, -34, 10] });
    profileFace(k, g, skin, o.face); o.hair?.(g);
  });
  o.scarf?.(g, { sh, hy });
  arm(A[0], A[1], o.coat, skin, o.holdNear);
}
const clampA = (v) => Math.max(-0.9, Math.min(0.9, v)), lerpP = (a, b, u) => a + (b - a) * u;

/** Head and shoulders from the front. o: x, y, s, tilt, skin, coat, hairBack(g), hairFront(g), over(g), rim, face. */
export function frontBust(k, c, o) {
  const { x, y, s, tilt = 0, skin, coat } = o, br = o.breath ?? 0, b = o.bulk ?? 1;
  k.figure(c, (g) => { at(g, x, y + br * 0.7, s, tilt, () => o.hairBack?.(g)); }, { rim: o.rim, shadow: 10 });
  k.figure(c, (g) => at(g, x, y + br, s, 0, () => {
    neck(k, g, skin, 106);
    k.paper(g, o.body ?? shape([[-19, 70, 1], [0, 98], [19, 70, 1], [44, 80], [82 * b, 96], [100 * b, 130], [112 * b, 330, 1], [-112 * b, 330, 1], [-100 * b, 130], [-82 * b, 96], [-44, 80]]), coat, { shadow: 3, edge: 0.14, edgeWidth: 1.2, to: o.coatTo ?? darker(coat, 0.4), dir: o.dir ?? [-90, 90, 90, 180] });
    o.over?.(g);
  }), { rim: o.rim, shadow: 10 });
  k.figure(c, (g) => at(g, x, y + br * 0.7, s, tilt, () => {
    k.paper(g, facePath(), skin, { shadow: 3, edge: 0, to: darker(skin, 0.3), dir: o.dir ?? [-30, 0, 36, 10] });
    frontFace(k, g, skin, o.face); o.hairFront?.(g);
  }), { rim: o.rim });
}
