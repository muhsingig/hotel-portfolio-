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
  const ink = o.ink ?? darker(skin, 0.75), g = o.turn ?? 0;
  for (const s of [-1, 1]) {
    k.soft(c, oval(s * 20 + g, 13, 9, 6.5), C.coral, o.blush ?? 0.4, 5, 'source-atop');
    k.line(c, [[s * 8 + g, -3], [s * 15 + g, 0.6], [s * 23.5 + g * 0.6, -3.4]], ink, o.lash ?? 2.4);
    k.line(c, [[s * 7.5 + g, -15], [s * 16 + g, -18.6], [s * 25.5 + g * 0.6, -14.5]], ink, 2.6, 0.85);
  }
  k.line(c, [[4 + g, -8], [6.4 + g * 1.5, 7], [4.6 + g * 1.4, 12], [-1 + g * 1.4, 12.6]], darker(skin, 0.4), 1.6, 0.75);
  if (o.mouth !== false) {
    k.paper(c, shape([[-9 + g, 24, 1], [-3.4 + g, 21.8], [0 + g, 23], [3.4 + g, 21.8], [9 + g, 24, 1], [4 + g, 28.6], [-4 + g, 28.6]]), o.lips ?? mix(skin, C.brick, 0.6), { shadow: 0, edge: 0 });
    k.line(c, [[-9.6 + g, 23.8], [0 + g, 24.6], [9.6 + g, 23.6]], ink, 1.1, 0.8);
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
