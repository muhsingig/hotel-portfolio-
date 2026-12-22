/** Small things that make a street feel lived in. Each draws itself into a Builder. */
import { Builder, MAT, type P2, type P3 } from './kit/builder.ts';

export const INK = {
  coral: '#E9705C', apricot: '#F3A871', cream: '#FBE8C6', pistachio: '#A3C08D', leaf: '#6E9463', deepLeaf: '#3F6F55', teal: '#1F5F68',
  deepTeal: '#143F49', wood: '#8A5A3C', brass: '#D79B45', brick: '#C4694C', stone: '#C9B79A', road: '#7C8883', butter: '#FFD680', rose: '#F2B5A0',
} as const;
const GREENS = ['#5F8D5B', '#7FA96A', '#A3C08D', '#4B7A5C', '#8DB37A'];
type Rnd = () => number;
const pick = <T>(rnd: Rnd, a: readonly T[]): T => a[Math.floor(rnd() * a.length)]!;

export function disc(x: number, y: number, r: number, n = 16): P2[] {
  return Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * r, y + Math.sin((i / n) * Math.PI * 2) * r] as const);
}

export function potPlant(b: Builder, x: number, y: number, z: number, s: number, rnd: Rnd, bloom?: string): void {
  b.paint(pick(rnd, ['#C46A48', '#D9825A', INK.teal, INK.cream]), MAT.tile);
  b.lathe(x, y, z, [[0.09 * s, 0], [0.13 * s, 0.2 * s], [0.15 * s, 0.2 * s], [0.15 * s, 0.24 * s], [0.1 * s, 0.24 * s]], 8);
  b.leaves(x, y + 0.42 * s, z, [0.24 * s, 0.26 * s, 0.2 * s], Math.round(24 * s), 0.095 * Math.sqrt(s), rnd, bloom ? [...GREENS, bloom, bloom] : GREENS);
}

export function tank(b: Builder, x: number, y: number, z: number, r: number, h: number, colour: string, legs = 0.5): void {
  b.paint(INK.stone, MAT.stucco).box(x, y, z - r * 0.8, r * 1.9, 0.12, r * 1.6);
  if (legs > 0) for (const k of [-1, 1]) b.box(x + k * r * 0.72, y + 0.12, z - 0.1, 0.12, legs, 0.2);
  b.paint(INK.stone).box(x, y + legs, z - r * 0.9, r * 2.15, 0.12, r * 1.9);
  const t = y + legs + 0.12;
  b.paint(colour, MAT.metal);
  const p: P2[] = [[r * 0.96, 0]];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * h * 0.86; p.push([r, a + 0.03], [r, a + h * 0.13], [r * 0.95, a + h * 0.15]); }
  p.push([r * 0.98, h * 0.88], [r * 0.7, h * 0.97], [r * 0.28, h], [r * 0.28, h + 0.1], [0, h + 0.12]);
  b.lathe(x, t, z, p, 20);
  b.paint(INK.teal, MAT.metal).tube([[x + r * 0.8, t + 0.1, z + r * 0.7], [x + r * 0.8, y - 0.3, z + r * 0.7]], 0.035);
}

export function airCon(b: Builder, x: number, y: number, z: number): void {
  b.paint('#E9DFC8', MAT.metal).box(x, y, z, 0.62, 0.4, 0.3);
  b.paint('#5C7A7A', MAT.metal).plate(disc(x - 0.1, y + 0.2, 0.15), z + 0.3, 0.012);
  b.paint('#D8CDB4', MAT.metal).plate(disc(x - 0.1, y + 0.2, 0.05, 8), z + 0.31, 0.02);
  b.paint(INK.teal, MAT.metal).box(x - 0.22, y - 0.05, z, 0.04, 0.05, 0.32); b.box(x + 0.22, y - 0.05, z, 0.04, 0.05, 0.32);
}

/** Washing on a line. Kinds: shirts, a sari, towels, and somebody's very large shorts. */
export function laundry(b: Builder, a: P3, c: P3, rnd: Rnd, scale = 1, sag = 0.12): void {
  b.paint('#D8C7A8', MAT.wood).wire(a, c, sag, 0.013);
  const len = c[0] - a[0], dyes = [INK.cream, INK.coral, INK.pistachio, INK.teal, INK.butter, INK.rose, '#FFF6E6', INK.apricot];
  let x = 0.12 * scale;
  while (x < len - 0.2 * scale) {
    const kind = rnd(), w = (kind < 0.4 ? 0.34 : kind < 0.6 ? 0.5 : kind < 0.75 ? 0.72 : 0.36) * scale;
    if (x + w > len) break;
    const t = (x + w / 2) / len, y = a[1] + (c[1] - a[1]) * t - sag * 4 * t * (1 - t) - 0.005, z = a[2] + (c[2] - a[2]) * t, px = a[0] + x + w / 2;
    b.paint(pick(rnd, dyes), MAT.fabric, rnd() * 0.2 - 0.1);
    if (kind < 0.4) { b.cloth(px, y, z, w * 0.7, 0.44 * scale, 1); for (const k of [-1, 1]) b.at(px + k * w * 0.4, y, z, 0, 1, k * 0.45).cloth(0, 0, 0, w * 0.26, 0.2 * scale, 1, 0.5).pop(); }
    else if (kind < 0.6) b.cloth(px, y, z, w, 0.42 * scale, 2);
    else if (kind < 0.75) { b.cloth(px, y, z, w, 0.8 * scale, 3); b.paint(INK.brass, MAT.fabric).cloth(px, y - 0.74 * scale, z + 0.02, w, 0.07 * scale, 3, 1); }
    else { b.cloth(px, y, z, w, 0.17 * scale, 1, 0.4); for (const k of [-1, 1]) b.cloth(px + k * w * 0.26, y - 0.15 * scale, z, w * 0.46, 0.26 * scale, 1); }
    x += w + (0.08 + rnd() * rnd() * 0.7) * scale;
  }
}

/** A turned railing, or an iron one. */
export function railing(b: Builder, x0: number, x1: number, y: number, z: number, depth: number, style: 'turned' | 'iron', colour: string, h = 0.46): void {
  const w = x1 - x0, f = z + depth - 0.07;
  if (style === 'turned') {
    b.paint(colour, MAT.stucco); b.box((x0 + x1) / 2, y + h - 0.07, f - 0.05, w + 0.04, 0.08, 0.14); b.box((x0 + x1) / 2, y, f - 0.03, w, 0.05, 0.1);
    const n = Math.max(2, Math.round(w / 0.17));
    for (let i = 0; i <= n; i++) {
      const x = x0 + 0.06 + ((w - 0.12) * i) / n;
      if (i === 0 || i === n) b.box(x, y, f - 0.05, 0.13, h + 0.02, 0.13);
      else b.lathe(x, y + 0.05, f + 0.015, [[0.03, 0], [0.058, 0.1], [0.026, 0.2], [0.045, h - 0.12]], 6);
    }
    for (const x of [x0 + 0.04, x1 - 0.04]) b.box(x, y + h - 0.07, z, 0.08, 0.07, depth - 0.08);
    return;
  }
  b.paint(colour, MAT.metal); b.box((x0 + x1) / 2, y + h - 0.045, f, w, 0.045, 0.05); b.box((x0 + x1) / 2, y + 0.05, f, w, 0.03, 0.03); b.box((x0 + x1) / 2, y + h - 0.15, f, w, 0.022, 0.025);
  const n = Math.max(3, Math.round(w / 0.115));
  for (let i = 0; i <= n; i++) b.box(x0 + 0.02 + ((w - 0.04) * i) / n, y, f, i % 5 === 0 ? 0.04 : 0.022, h - 0.03, 0.025);
  for (const x of [x0 + 0.02, x1 - 0.02]) { b.box(x, y + h - 0.045, z, 0.04, 0.045, depth); b.box(x, y + h * 0.4, z, 0.022, 0.022, depth); }
}

export function streetLamp(b: Builder, x: number, y: number, z: number): P3 {
  b.paint(INK.deepTeal, MAT.metal);
  b.lathe(x, y, z, [[0.24, 0], [0.24, 0.1], [0.16, 0.2], [0.13, 0.6], [0.09, 0.7], [0.065, 1], [0.055, 4.1], [0.1, 4.2], [0.04, 4.3]], 10);
  const arc: P3[] = []; for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; arc.push([x - 0.5 + Math.cos(a) * 0.5, y + 4.2 + Math.sin(a) * 0.55, z]); }
  b.tube(arc, 0.04, 6);
  b.lathe(x - 1, y + 3.86, z, [[0.36, 0], [0.33, 0.06], [0.14, 0.24], [0.06, 0.36]], 14);
  b.paint('#FFD9A0', MAT.glow).ball(x - 1, y + 3.8, z, 0.17, 0.15, 0.17);
  return [x - 1, y + 3.6, z + 0.4];
}

export function tree(b: Builder, x: number, y: number, z: number, h: number, r: number, rnd: Rnd, bloom: readonly string[]): void {
  b.paint('#8C7261', MAT.wood); const top: P3 = [x + 0.25, y + h * 0.62, z];
  b.tube([[x, y, z], [x - 0.08, y + h * 0.2, z], [x + 0.06, y + h * 0.4, z], top], [0.2, 0.12], 7);
  const clumps: P3[] = [[-0.72, 0.62, 0], [0.75, 0.66, 0.1], [0, 0.94, 0], [-0.32, 0.8, 0.45], [0.4, 0.84, 0.4], [0, 0.66, 0.5], [-1.05, 0.72, 0.15], [1.08, 0.76, 0]];
  for (const [cx, cy, cz] of clumps) {
    const p: P3 = [x + cx * r, y + h * cy, z + cz * r];
    b.paint('#8C7261', MAT.wood).tube([top, [(top[0] + p[0]) / 2, (top[1] + p[1]) / 2 - 0.1, (top[2] + p[2]) / 2], p], [0.08, 0.03], 5);
    b.leaves(...p, [r * 0.56, r * 0.4, r * 0.45], 190, 0.165, rnd, [...GREENS, '#A3C08D', '#8DB37A'], 70);
    if (bloom.length) b.leaves(p[0], p[1] + r * 0.12, p[2] + 0.1, [r * 0.55, r * 0.36, r * 0.45], 120, 0.16, rnd, bloom, 70);
  }
}

export function scooter(b: Builder, x: number, y: number, z: number, colour: string, s = 1): void {
  b.at(x, y, z, 0, s);
  for (const wx of [-0.72, 0.72]) { b.paint('#2A3A3C', MAT.metal).plate(disc(wx, 0.27, 0.27), -0.06, 0.13); b.paint(INK.cream, MAT.metal).plate(disc(wx, 0.27, 0.14), 0.07, 0.02); }
  b.paint(colour, MAT.metal);
  b.plate([[-1.02, 0.42], [-0.98, 0.3], [-0.42, 0.24], [-0.2, 0.3], [-0.12, 0.62], [-0.2, 0.74], [-0.72, 0.76], [-0.95, 0.66]], -0.17, 0.36);
  b.plate(disc(-0.62, 0.5, 0.25), 0.15, 0.1);
  b.plate([[-0.3, 0.22], [0.42, 0.22], [0.42, 0.3], [-0.3, 0.32]], -0.16, 0.34);
  b.plate([[0.36, 0.24], [0.5, 0.26], [0.72, 1.02], [0.6, 1.06], [0.42, 0.7]], -0.24, 0.5);
  b.plate([[0.46, 0.32], [0.62, 0.52], [0.98, 0.42], [1.02, 0.34], [0.98, 0.3], [0.72, 0.5]], -0.1, 0.22);
  b.paint(INK.wood, MAT.fabric).plate([[-0.95, 0.76], [-0.14, 0.75], [-0.16, 0.86], [-0.5, 0.9], [-0.92, 0.88]], -0.13, 0.28);
  b.paint(INK.cream, MAT.metal).ball(0.72, 1.06, 0.02, 0.1, 0.09, 0.1); b.paint('#2A3A3C', MAT.metal).tube([[0.56, 1.12, 0.26], [0.66, 1.12, 0], [0.56, 1.12, -0.26]], 0.03);
  b.tube([[0.62, 1.1, 0.2], [0.56, 1.36, 0.26]], 0.014); b.paint(INK.cream, MAT.metal).plate(disc(0.56, 1.4, 0.07, 10), 0.24, 0.02);
  b.pop();
}

/** Fast asleep, back turned to the most expensive advert in the city. */
export function cat(b: Builder, x: number, y: number, z: number, s = 1): void {
  const fur = '#E08A4C', pale = '#FBE3C0', dark = '#B9623A';
  b.at(x, y, z, 0, s);
  b.paint(fur, MAT.fabric).ball(0, 0.26, 0, 0.56, 0.28, 0.3, 16); b.ball(-0.3, 0.27, 0.02, 0.33, 0.27, 0.3, 14);
  b.paint(dark, MAT.fabric); for (const [k, h] of [[-0.42, 0.5], [-0.24, 0.55], [-0.05, 0.545], [0.13, 0.52]] as const) b.tube([[k, h - 0.13, 0.26], [k + 0.02, h - 0.02, 0.13], [k + 0.03, h - 0.005, 0]], [0.035, 0.022], 5);
  b.paint(fur, MAT.fabric).ball(0.52, 0.21, 0.12, 0.22, 0.18, 0.2, 14);
  for (const k of [0.41, 0.63]) b.plate([[k - 0.08, 0.33], [k + 0.08, 0.33], [k + (k > 0.5 ? 0.04 : -0.04), 0.53]], 0.22, 0.05);
  b.paint(pale, MAT.fabric).ball(0.55, 0.15, 0.27, 0.11, 0.075, 0.08, 10); b.ball(0.3, 0.06, 0.28, 0.16, 0.06, 0.08, 8);
  b.paint('#5A3226', MAT.fabric); for (const k of [0.46, 0.63]) b.tube([[k - 0.045, 0.235, 0.305], [k, 0.215, 0.315], [k + 0.045, 0.235, 0.3]], 0.011, 4);
  b.ball(0.55, 0.185, 0.345, 0.022, 0.016, 0.012, 6);
  b.paint(fur, MAT.fabric).tube([[-0.5, 0.16, 0.1], [-0.66, 0.08, 0.3], [-0.6, 0.0, 0.44], [-0.5, -0.2, 0.47], [-0.52, -0.42, 0.46], [-0.42, -0.55, 0.45]], [0.085, 0.06], 8);
  b.paint(dark, MAT.fabric).ball(-0.42, -0.55, 0.45, 0.065, 0.065, 0.065, 8);
  b.pop();
}

/** `face` 1 looks right, -1 left. */
export function bird(b: Builder, x: number, y: number, z: number, face: 1 | -1, colour: string, s = 1): void {
  const f = face; b.at(x, y, z, 0, s);
  b.paint(colour, MAT.fabric).ball(0, 0.17, 0, 0.17, 0.115, 0.1, 10); b.ball(f * 0.14, 0.31, 0, 0.075, 0.075, 0.07, 8);
  b.plate(f > 0 ? [[-0.36, 0.06], [-0.08, 0.1], [-0.08, 0.2], [-0.34, 0.12]] : [[0.36, 0.06], [0.34, 0.12], [0.08, 0.2], [0.08, 0.1]], -0.03, 0.06);
  b.paint(INK.brass, MAT.metal).plate(f > 0 ? [[0.2, 0.28], [0.29, 0.295], [0.2, 0.335]] : [[-0.2, 0.28], [-0.2, 0.335], [-0.29, 0.295]], -0.015, 0.03);
  for (const k of [-0.03, 0.05]) b.box(k, 0, 0, 0.015, 0.08, 0.015);
  b.pop();
}

export function awning(b: Builder, x0: number, x1: number, y: number, z: number, d: number, drop: number, inks: readonly [string, string]): void {
  const n = Math.round((x1 - x0) / 0.42), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w, c = a + w; b.paint(inks[i % 2]!, MAT.fabric);
    b.quad([a, y - drop, z + d], [c, y - drop, z + d], [c, y, z], [a, y, z]);
    const lip: P2[] = [[a, y - drop], [a, y - drop - 0.18]]; for (let k = 1; k < 6; k++) { const t = (k / 6) * Math.PI; lip.push([a + (w / 2) * (1 - Math.cos(t)), y - drop - 0.18 - Math.sin(t) * 0.13]); }
    lip.push([c, y - drop - 0.18], [c, y - drop]); b.plate(lip, z + d - 0.01, 0.02);
  }
  b.paint(inks[0], MAT.fabric); for (const x of [x0, x1]) b.quad([x, y - drop - 0.1, z], [x, y - drop - 0.1, z + d], [x, y - drop, z + d], [x, y, z]);
}

export function antenna(b: Builder, x: number, y: number, z: number, h: number): void {
  b.paint('#5D6F70', MAT.metal).box(x, y, z, 0.05, h, 0.05); b.at(x, y + h - 0.1, z, 0, 1, 0.12).box(0, 0, 0, 1.2, 0.035, 0.035);
  for (let i = 0; i < 6; i++) b.box(-0.55 + i * 0.22, -0.26 + i * 0.02, 0, 0.026, 0.52 - i * 0.04, 0.026); b.pop();
}
