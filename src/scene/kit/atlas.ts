/**
 * The people behind the curtains, drawn in code. Red channel: silhouettes.
 * Green channel: what hangs on the back wall. A cell is 0.75 wide and 1 tall,
 * with the window sill at the bottom, so people are seen from the knees up.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, UnsignedByteType } from 'three';
import { random } from '../../spread/graph.ts';

export const ATLAS = { cols: 8, rows: 2, w: 192, h: 256 } as const;
export const FIGURES = ['dancing', 'cooking', 'filming', 'talking', 'reading', 'cat', 'plants', 'solo dance',
  'leaning', 'guitar', 'headphones', 'on the phone', 'stretching cat', 'brushing teeth', 'watering', 'headstand'] as const;

type Ctx = CanvasRenderingContext2D;
type Pt = readonly [number, number];

const circle = (c: Ctx, x: number, y: number, r: number, ry = r): void => { c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };
/** A tapered limb through its joints. */
function limb(c: Ctx, pts: readonly Pt[], w0: number, w1: number): void {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i]!, [bx, by] = pts[i + 1]!, n = pts.length - 1;
    const ra = (w0 + ((w1 - w0) * i) / n) / 2, rb = (w0 + ((w1 - w0) * (i + 1)) / n) / 2;
    const a = Math.atan2(by - ay, bx - ax), s = Math.sin(a), k = Math.cos(a);
    c.beginPath();
    c.moveTo(ax - s * ra, ay + k * ra); c.lineTo(bx - s * rb, by + k * rb); c.lineTo(bx + s * rb, by - k * rb); c.lineTo(ax + s * ra, ay - k * ra);
    c.fill(); circle(c, ax, ay, ra); circle(c, bx, by, rb);
  }
}
/** Shoulders to hips with a waist; a skirt or trousers run on below the sill. */
function body(c: Ctx, neck: Pt, hip: Pt, o: { sh?: number; waist?: number; hips?: number; skirt?: number } = {}): void {
  const { sh = 0.17, waist = 0.1, hips = 0.14, skirt = 0 } = o;
  const dx = hip[0] - neck[0], dy = hip[1] - neck[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  const p = (t: number, w: number): Pt => [neck[0] + dx * t + (nx * w) / 2, neck[1] + dy * t + (ny * w) / 2];
  c.beginPath();
  c.moveTo(...p(0, 0.05)); c.quadraticCurveTo(...p(0.03, sh * 0.8), ...p(0.12, sh));
  c.bezierCurveTo(...p(0.35, sh * 0.85), ...p(0.5, waist), ...p(0.66, waist)); c.quadraticCurveTo(...p(0.85, hips * 0.9), ...p(1, hips));
  if (skirt) { c.quadraticCurveTo(hip[0] + nx * hips * 0.7, hip[1] - 0.1, hip[0] + skirt * 0.7, -0.02); c.lineTo(hip[0] - skirt * 0.7, -0.02); c.quadraticCurveTo(hip[0] - nx * hips * 0.7, hip[1] - 0.1, ...p(1, -hips)); }
  else c.lineTo(...p(1, -hips));
  c.quadraticCurveTo(...p(0.85, -hips * 0.9), ...p(0.66, -waist)); c.bezierCurveTo(...p(0.5, -waist), ...p(0.35, -sh * 0.85), ...p(0.12, -sh));
  c.quadraticCurveTo(...p(0.03, -sh * 0.8), ...p(0, -0.05)); c.fill();
}
/** `face`: 1 looks right, -1 left, 0 towards us. */
function head(c: Ctx, x: number, y: number, face: number, hair: 'bun' | 'long' | 'short' | 'curls' | 'cap' = 'short', r = 0.062): void {
  limb(c, [[x, y], [x - face * 0.01, y - r * 1.75]], 0.05, 0.055);
  circle(c, x, y, r * 0.86, r * 1.08);
  if (face) { c.beginPath(); c.moveTo(x + face * r * 0.7, y + r * 0.35); c.lineTo(x + face * r * 1.12, y - r * 0.12); c.lineTo(x + face * r * 0.72, y - r * 0.55); c.fill(); }
  const b = -face || 0;
  if (hair === 'bun') { circle(c, x + b * r * 0.25, y + r * 0.3, r * 0.98, r * 0.9); circle(c, x + b * r * 1.05, y + r * 0.95, r * 0.5); }
  if (hair === 'long') { circle(c, x + b * r * 0.22, y + r * 0.25, r, r * 0.98); limb(c, [[x + b * r * 0.45, y], [x + b * r * 0.9, y - r * 1.5], [x + b * r * 0.7, y - r * 2.7]], r * 1.5, r * 0.5); }
  if (hair === 'short') circle(c, x + b * r * 0.18, y + r * 0.32, r * 0.95, r * 0.86);
  if (hair === 'curls') for (let i = 0; i < 9; i++) { const a = 0.2 + i * 0.36; circle(c, x + b * r * 0.2 + Math.cos(a) * r * 0.85, y + r * 0.35 + Math.sin(a) * r * 0.75, r * 0.45); }
  if (hair === 'cap') { circle(c, x, y + r * 0.4, r * 0.95, r * 0.75); limb(c, [[x, y + r * 0.35], [x + face * r * 1.6, y + r * 0.3]], r * 0.3, r * 0.2); }
}
function pot(c: Ctx, x: number, w: number, h: number, leaf: (x: number, y: number) => void): void {
  c.beginPath(); c.moveTo(x - w / 2, h); c.lineTo(x + w / 2, h); c.lineTo(x + w * 0.36, 0); c.lineTo(x - w * 0.36, 0); c.fill();
  leaf(x, h);
}
function frond(c: Ctx, x: number, y: number, a: number, l: number, w: number): void {
  const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l - l * 0.18, mx = x + Math.cos(a) * l * 0.5, my = y + Math.sin(a) * l * 0.62;
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx - w, my + w, ex, ey); c.quadraticCurveTo(mx + w, my - w, x, y); c.fill();
}
function sittingCat(c: Ctx, x: number, s: number): void {
  c.save(); c.translate(x, 0); c.scale(s, s);
  c.beginPath(); c.moveTo(-0.13, 0); c.bezierCurveTo(-0.17, 0.16, -0.07, 0.22, -0.055, 0.3); c.lineTo(0.05, 0.3); c.bezierCurveTo(0.07, 0.2, 0.1, 0.1, 0.09, 0); c.fill();
  circle(c, 0, 0.345, 0.075, 0.065);
  for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 0.07, 0.36); c.lineTo(k * 0.065, 0.455); c.lineTo(k * 0.012, 0.4); c.fill(); }
  c.lineWidth = 0.032; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.1, 0.03); c.bezierCurveTo(-0.26, 0, -0.27, 0.16, -0.21, 0.2); c.stroke();
  c.restore();
}

const DRAW: ((c: Ctx) => void)[] = [
  (c) => { // dancing: she leans back, he follows
    body(c, [-0.09, 0.62], [-0.07, 0.22], { sh: 0.18 }); limb(c, [[-0.1, 0.24], [-0.13, -0.02]], 0.1, 0.09); limb(c, [[-0.03, 0.24], [0.0, -0.02]], 0.1, 0.09); head(c, -0.075, 0.74, 1, 'short');
    body(c, [0.12, 0.57], [0.05, 0.22], { sh: 0.14, waist: 0.085, hips: 0.13, skirt: 0.24 }); head(c, 0.155, 0.68, -1, 'long', 0.056);
    limb(c, [[-0.03, 0.57], [0.03, 0.42], [0.1, 0.4]], 0.055, 0.04); limb(c, [[0.17, 0.53], [0.26, 0.66], [0.2, 0.83]], 0.045, 0.03); limb(c, [[-0.13, 0.56], [-0.01, 0.76], [0.18, 0.84]], 0.052, 0.034);
  },
  (c) => { // cooking: a flying dosa
    body(c, [-0.1, 0.62], [-0.1, 0.18], { sh: 0.18, waist: 0.13, hips: 0.16, skirt: 0.17 }); head(c, -0.075, 0.74, 1, 'bun');
    limb(c, [[-0.05, 0.56], [0.03, 0.4], [0.13, 0.41]], 0.055, 0.036); limb(c, [[0.12, 0.41], [0.21, 0.4]], 0.022, 0.022);
    c.beginPath(); c.moveTo(0.18, 0.42); c.lineTo(0.37, 0.42); c.lineTo(0.34, 0.375); c.lineTo(0.21, 0.375); c.fill();
    c.save(); c.translate(0.27, 0.66); c.rotate(-0.35); circle(c, 0, 0, 0.085, 0.02); c.restore();
    c.fillRect(0.1, 0, 0.3, 0.24); limb(c, [[-0.16, 0.55], [-0.24, 0.4], [-0.17, 0.3]], 0.05, 0.036);
  },
  (c) => { // filming: phone on a tripod, waving at it
    body(c, [0.12, 0.62], [0.13, 0.2], { sh: 0.16, skirt: 0.2 }); head(c, 0.105, 0.735, -1, 'curls');
    limb(c, [[0.05, 0.57], [-0.02, 0.68], [0.0, 0.83]], 0.048, 0.034); limb(c, [[0.19, 0.56], [0.27, 0.42], [0.2, 0.32]], 0.05, 0.034);
    limb(c, [[-0.22, 0.52], [-0.22, 0.28]], 0.018, 0.018); for (const x of [-0.32, -0.21, -0.13]) limb(c, [[-0.22, 0.3], [x, -0.02]], 0.014, 0.014);
    c.fillRect(-0.265, 0.5, 0.035, 0.17); limb(c, [[-0.24, 0.52], [-0.22, 0.5]], 0.03, 0.03);
  },
  (c) => { // talking, both with chai
    body(c, [-0.17, 0.6], [-0.18, 0.18], { sh: 0.17 }); limb(c, [[-0.18, 0.2], [-0.18, -0.02]], 0.15, 0.15); head(c, -0.155, 0.715, 1, 'cap', 0.058);
    body(c, [0.17, 0.57], [0.19, 0.18], { sh: 0.15, skirt: 0.17 }); head(c, 0.15, 0.68, -1, 'bun', 0.056);
    limb(c, [[-0.12, 0.54], [-0.06, 0.42], [0.0, 0.53]], 0.05, 0.034); c.fillRect(-0.012, 0.52, 0.042, 0.052);
    limb(c, [[0.12, 0.52], [0.07, 0.38], [0.02, 0.4]], 0.045, 0.032); c.fillRect(-0.02, 0.385, 0.042, 0.05);
  },
  (c) => { // reading in an armchair
    c.beginPath(); c.roundRect(-0.3, -0.02, 0.2, 0.62, 0.08); c.roundRect(-0.3, -0.02, 0.5, 0.2, 0.05); c.roundRect(0.0, -0.02, 0.2, 0.28, 0.06); c.fill();
    body(c, [-0.1, 0.5], [-0.07, 0.15], { sh: 0.16 }); head(c, -0.06, 0.6, 1, 'short', 0.058); limb(c, [[-0.05, 0.17], [0.16, 0.24], [0.22, -0.02]], 0.11, 0.07);
    limb(c, [[-0.06, 0.45], [0.02, 0.3], [0.1, 0.39]], 0.048, 0.032); c.save(); c.translate(0.12, 0.4); c.rotate(-0.4); c.fillRect(-0.015, -0.02, 0.028, 0.16); c.restore();
  },
  (c) => sittingCat(c, 0.08, 1.05),
  (c) => { // a sill full of plants
    pot(c, -0.2, 0.15, 0.13, (x, y) => { for (let i = 0; i < 7; i++) frond(c, x, y, 0.5 + i * 0.36, 0.2 + (i % 2) * 0.09, 0.03); });
    pot(c, 0.03, 0.11, 0.09, (x, y) => { limb(c, [[x, y], [x + 0.01, y + 0.24]], 0.05, 0.05); limb(c, [[x, y + 0.1], [x + 0.08, y + 0.12], [x + 0.08, y + 0.2]], 0.035, 0.035); });
    pot(c, 0.22, 0.15, 0.12, (x, y) => { for (let i = 0; i < 9; i++) circle(c, x + Math.cos(i * 0.8) * 0.07, y + 0.08 + Math.sin(i * 0.8) * 0.07, 0.045); });
  },
  (c) => { // dancing alone, very well
    body(c, [0.02, 0.58], [-0.04, 0.24], { sh: 0.14, waist: 0.085, skirt: 0.3 }); head(c, 0.045, 0.7, 1, 'long', 0.074);
    limb(c, [[-0.04, 0.54], [-0.2, 0.44], [-0.1, 0.29]], 0.05, 0.034); limb(c, [[0.08, 0.54], [0.22, 0.52], [0.3, 0.66]], 0.05, 0.034);
  },
  (c) => { // leaning on the sill with a cup
    body(c, [0.0, 0.5], [0.0, 0.0], { sh: 0.21, waist: 0.17, hips: 0.17 }); head(c, 0.01, 0.63, 0, 'curls', 0.066);
    limb(c, [[-0.09, 0.43], [-0.18, 0.12], [-0.02, 0.06]], 0.06, 0.045); limb(c, [[0.09, 0.43], [0.19, 0.16], [0.12, 0.3]], 0.06, 0.04); c.fillRect(0.09, 0.29, 0.06, 0.065);
  },
  (c) => { // guitar
    body(c, [-0.02, 0.6], [-0.02, 0.15], { sh: 0.18 }); limb(c, [[-0.02, 0.18], [-0.02, -0.02]], 0.17, 0.2); head(c, 0.0, 0.72, 1, 'long');
    circle(c, -0.06, 0.29, 0.105, 0.09); circle(c, 0.05, 0.35, 0.075, 0.07); limb(c, [[0.06, 0.36], [0.3, 0.52]], 0.032, 0.026); limb(c, [[0.29, 0.51], [0.34, 0.545]], 0.05, 0.04);
    limb(c, [[-0.09, 0.54], [-0.2, 0.36], [-0.05, 0.3]], 0.052, 0.036); limb(c, [[0.06, 0.54], [0.2, 0.36], [0.22, 0.48]], 0.05, 0.034);
  },
  (c) => { // headphones, both arms up
    body(c, [0, 0.55], [0.03, 0.15], { sh: 0.17, skirt: 0.16 }); head(c, 0, 0.68, 0, 'short', 0.076); for (const k of [-1, 1]) circle(c, k * 0.082, 0.68, 0.034, 0.046);
    c.lineWidth = 0.018; c.beginPath(); c.arc(0, 0.685, 0.096, 0.1, 3.04); c.stroke();
    limb(c, [[-0.07, 0.5], [-0.22, 0.42], [-0.11, 0.62]], 0.052, 0.036); limb(c, [[0.07, 0.5], [0.2, 0.36], [0.3, 0.44]], 0.052, 0.036);
  },
  (c) => { // pacing on the phone
    body(c, [0.03, 0.61], [-0.01, 0.18], { sh: 0.17 }); limb(c, [[-0.02, 0.2], [-0.06, -0.02]], 0.12, 0.1); limb(c, [[0.02, 0.2], [0.08, -0.02]], 0.11, 0.1); head(c, 0.055, 0.725, 1, 'bun');
    limb(c, [[-0.02, 0.56], [-0.08, 0.6], [0.0, 0.72]], 0.05, 0.034); limb(c, [[0.09, 0.55], [0.19, 0.42], [0.3, 0.5]], 0.05, 0.032);
  },
  (c) => { // a cat stretching beside a pot
    c.beginPath(); c.moveTo(-0.28, 0); c.bezierCurveTo(-0.24, 0.1, -0.1, 0.09, 0.02, 0.17); c.bezierCurveTo(0.1, 0.23, 0.17, 0.17, 0.16, 0); c.lineTo(0.1, 0); c.lineTo(0.08, 0.08); c.bezierCurveTo(-0.02, 0.02, -0.1, 0.02, -0.28, 0); c.fill();
    circle(c, -0.19, 0.1, 0.05, 0.045); for (const k of [-0.22, -0.165]) { c.beginPath(); c.moveTo(k - 0.022, 0.12); c.lineTo(k, 0.185); c.lineTo(k + 0.022, 0.125); c.fill(); }
    c.lineWidth = 0.028; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.13, 0.15); c.bezierCurveTo(0.16, 0.35, 0.27, 0.27, 0.23, 0.4); c.stroke();
    pot(c, 0.29, 0.12, 0.1, (x, y) => { for (let i = 0; i < 6; i++) frond(c, x, y, 0.7 + i * 0.35, 0.24, 0.028); });
  },
  (c) => { // brushing teeth, towel turban
    body(c, [-0.02, 0.56], [-0.02, 0.1], { sh: 0.17, skirt: 0.2 }); head(c, 0, 0.67, 1, 'short'); circle(c, -0.02, 0.76, 0.085, 0.06); circle(c, -0.06, 0.81, 0.05, 0.04);
    limb(c, [[0.05, 0.5], [0.17, 0.47], [0.13, 0.64]], 0.05, 0.034); limb(c, [[0.17, 0.655], [0.055, 0.645]], 0.016, 0.016); limb(c, [[-0.09, 0.5], [-0.2, 0.34], [-0.1, 0.22]], 0.05, 0.036);
  },
  (c) => { // watering
    body(c, [-0.13, 0.6], [-0.14, 0.15], { sh: 0.16, skirt: 0.2 }); head(c, -0.105, 0.715, 1, 'bun'); limb(c, [[-0.07, 0.55], [0.0, 0.42], [0.08, 0.48]], 0.048, 0.032);
    c.beginPath(); c.moveTo(0.05, 0.5); c.lineTo(0.15, 0.47); c.lineTo(0.13, 0.38); c.lineTo(0.04, 0.4); c.fill(); limb(c, [[0.13, 0.41], [0.22, 0.48]], 0.016, 0.012);
    pot(c, 0.25, 0.14, 0.13, (x, y) => { for (let i = 0; i < 7; i++) frond(c, x, y, 0.45 + i * 0.37, 0.2, 0.03); });
  },
  (c) => { // headstand: only the legs made it to the window
    limb(c, [[0.0, -0.02], [-0.02, 0.2]], 0.16, 0.15); limb(c, [[-0.05, 0.2], [-0.09, 0.5], [-0.06, 0.78]], 0.09, 0.045); limb(c, [[-0.06, 0.78], [-0.13, 0.82]], 0.045, 0.03);
    limb(c, [[0.03, 0.2], [0.1, 0.48], [0.19, 0.7]], 0.09, 0.045); limb(c, [[0.19, 0.7], [0.13, 0.76]], 0.045, 0.03);
  },
];

function decor(c: Ctx, i: number): void {
  const rnd = random(90 + i), r = (a: number, b: number): number => a + rnd() * (b - a);
  const ink = (a: number): void => { c.fillStyle = `rgba(255,255,255,${a})`; };
  const picture = (x: number, y: number, w: number, h: number): void => { ink(0.85); c.fillRect(x, y, w, h); c.clearRect(x + 0.014, y + 0.014, w - 0.028, h - 0.028); ink(0.35); circle(c, x + w / 2, y + h * 0.42, w * 0.22, h * 0.26); };
  const kind = i % 8;
  if (kind === 0 || kind === 5) { ink(0.8); c.fillRect(-0.36, 0, 0.32, 0.72); for (let s = 0; s < 4; s++) { c.clearRect(-0.345, 0.03 + s * 0.17, 0.29, 0.14); for (let x = -0.34; x < -0.08; x += 0.03) { ink(r(0.3, 0.95)); if (rnd() > 0.15) c.fillRect(x, 0.03 + s * 0.17, 0.024, r(0.07, 0.125)); } } picture(0.08, 0.42, 0.2, 0.24); }
  if (kind === 1) for (let k = 0; k < 7; k++) picture(-0.33 + (k % 3) * 0.23 + r(-0.02, 0.02), 0.62 - Math.floor(k / 3) * 0.24 + r(-0.02, 0.02), r(0.13, 0.19), r(0.15, 0.2));
  if (kind === 2) { ink(0.6); c.beginPath(); c.roundRect(0.05, 0, 0.27, 0.68, 0.03); c.fill(); ink(0.95); c.fillRect(0.05, 0.42, 0.27, 0.012); c.fillRect(0.08, 0.46, 0.015, 0.12); for (let k = 0; k < 5; k++) c.fillRect(r(0.12, 0.27), r(0.48, 0.62), 0.03, 0.03); picture(-0.3, 0.5, 0.22, 0.2); }
  if (kind === 3) { ink(0.8); circle(c, -0.12, 0.68, 0.085); c.globalCompositeOperation = 'destination-out'; circle(c, -0.12, 0.68, 0.068); c.globalCompositeOperation = 'source-over'; limb(c, [[-0.12, 0.68], [-0.12, 0.73]], 0.012, 0.012); limb(c, [[-0.12, 0.68], [-0.08, 0.67]], 0.012, 0.012); c.fillRect(0.02, 0, 0.32, 0.26); c.fillRect(0.05, 0.3, 0.2, 0.15); }
  if (kind === 4) { ink(0.5); for (let x = -0.36; x < 0.36; x += 0.06) c.fillRect(x, 0, 0.03, 1); picture(-0.14, 0.4, 0.3, 0.32); }
  if (kind === 6) { ink(0.7); c.fillRect(-0.3, 0.5, 0.6, 0.025); for (let k = 0; k < 7; k++) { ink(r(0.5, 0.95)); circle(c, -0.24 + k * 0.08, 0.56, 0.025, r(0.03, 0.06)); } ink(0.7); c.fillRect(-0.36, 0, 0.72, 0.24); c.fillRect(-0.1, 0.24, 0.1, 0.1); }
  if (kind === 7) { ink(0.75); c.fillRect(-0.05, 0, 0.36, 0.8); c.clearRect(-0.02, 0, 0.3, 0.76); ink(0.4); c.fillRect(-0.02, 0, 0.3, 0.76); ink(0.95); circle(c, 0.02, 0.36, 0.015); picture(-0.3, 0.46, 0.17, 0.24); }
}

export function peopleAtlas(): DataTexture {
  const W = ATLAS.cols * ATLAS.w, H = ATLAS.rows * ATLAS.h;
  const layer = (draw: (c: Ctx, i: number) => void): Uint8ClampedArray => {
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d', { willReadFrequently: true })!;
    for (let i = 0; i < DRAW.length; i++) {
      const x = (i % ATLAS.cols) * ATLAS.w, y = Math.floor(i / ATLAS.cols) * ATLAS.h;
      c.save(); c.beginPath(); c.rect(x + 2, y + 2, ATLAS.w - 4, ATLAS.h - 4); c.clip();
      c.translate(x + ATLAS.w / 2, y + ATLAS.h); c.scale(ATLAS.h, -ATLAS.h);
      c.fillStyle = c.strokeStyle = '#fff'; draw(c, i); c.restore();
    }
    return c.getImageData(0, 0, W, H).data;
  };
  const people = layer((c, i) => DRAW[i]!(c)), walls = layer(decor), data = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const s = (y * W + x) * 4, d = ((H - 1 - y) * W + x) * 4;
    data[d] = people[s + 3]!; data[d + 1] = walls[s + 3]!; data[d + 3] = 255;
  }
  const t = new DataTexture(data, W, H, RGBAFormat, UnsignedByteType);
  t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
