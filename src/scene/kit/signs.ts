/** Hand-lettered boards, all on one sheet. Regions are in pixels from the top left. */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three';
import type { P2 } from './builder.ts';

const W = 2048, H = 2048;
/** Boards below the big ones: ground, edge, ink and shadow. The words come from the content file. */
const BOARDS = {
  chemist: ['#FFF1D6', '#3F6B52', '#3F6B52', '#C9DDBB'], mess: ['#1B5560', '#FFD680', '#FFE7B8', '#0E343D'], meals: ['#FFE3A6', '#C8503F', '#B8432F', '#FFF6E6'],
  tailors: ['#8C3B34', '#FFD9A0', '#FFF1D6', '#5B231E'], copies: ['#F6E6C8', '#1F5F68', '#1F5F68', '#D9C8A2'], rooms: ['#FFF6E6', '#2F7387', '#245F73', '#BFD8D8'],
  fish: ['#2F7387', '#FFF6E6', '#FFF6E6', '#17495A'], tonight: ['#FFF6E6', '#C8503F', '#1A1D24', '#E8D2AE'], film: ['#FFF6E6', '#C8503F', '#B8432F', '#E8D2AE'],
  tickets: ['#C8503F', '#FFD680', '#FFF1D6', '#7E2A20'], tea: ['#A3C08D', '#143F49', '#143F49', '#D9E7CB'], books: ['#143F49', '#F2B5A0', '#FFE7D2', '#08242B'],
} as const;
export type BoardName = keyof typeof BOARDS;
export type SignName = 'billboard' | 'plaque' | 'shop' | 'tailor' | 'number' | BoardName;
const slot = (i: number): readonly [number, number, number, number] => [(i % 3) * 682, 1040 + Math.floor(i / 3) * 200, 676, 190];
const AT: Record<SignName, readonly [number, number, number, number]> = {
  ...(Object.fromEntries(Object.keys(BOARDS).map((k, i) => [k, slot(i)])) as Record<BoardName, readonly [number, number, number, number]>),
  billboard: [0, 0, 2048, 720], plaque: [0, 730, 1000, 140], shop: [1010, 730, 1030, 140], tailor: [0, 880, 1000, 140], number: [1010, 880, 140, 140],
};
/** Texture corners for a sign, anticlockwise from the lower left. */
export function signUv(name: SignName): readonly [P2, P2, P2, P2] {
  const [x, y, w, h] = AT[name], a = x / W, b = (x + w) / W, t = 1 - y / H, u = 1 - (y + h) / H;
  return [[a, u], [b, u], [b, t], [a, t]];
}

type Ctx = CanvasRenderingContext2D;
function word(c: Ctx, text: string, x: number, y: number, size: number, fill: string, drop: string, maxW: number, by = 0.07): void {
  c.font = `${size}px Shrikhand, Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = drop; for (let i = 8; i > 0; i--) c.fillText(text, x + (size * by * i) / 8, y + (size * by * i) / 8, maxW);
  c.fillStyle = fill; c.fillText(text, x, y, maxW);
}
function eye(c: Ctx, x: number, y: number, r: number): void {
  c.fillStyle = '#123F4A'; c.beginPath(); c.ellipse(x, y, r * 0.86, r * 1.08, 0, 0, 7); c.fill();
  c.fillStyle = '#FFF6E6'; c.beginPath(); c.ellipse(x, y, r * 0.74, r * 0.95, 0, 0, 7); c.fill();
  c.fillStyle = '#123F4A'; c.beginPath(); c.arc(x + r * 0.06, y + r * 0.16, r * 0.46, 0, 7); c.fill();
  c.fillStyle = '#FFF6E6'; c.beginPath(); c.arc(x + r * 0.22, y - r * 0.02, r * 0.16, 0, 7); c.fill();
  c.strokeStyle = '#123F4A'; c.lineWidth = r * 0.12; c.lineCap = 'round';
  for (const a of [-2.25, -1.57, -0.9]) { c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 1.16); c.lineTo(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.5); c.stroke(); }
}

export async function signSheet(words: Record<string, string>): Promise<CanvasTexture> {
  await document.fonts.load('80px Shrikhand').catch(() => []);
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d')!;
  // The billboard: sunburst, two hopeful eyes and an enormous request.
  c.save(); c.beginPath(); c.rect(0, 0, W, 720); c.clip();
  c.fillStyle = '#F4796B'; c.fillRect(0, 0, W, 720);
  c.fillStyle = '#EE6A5C';
  for (let i = 0; i < 28; i += 2) { const a = (i / 28) * Math.PI * 2, b = ((i + 1) / 28) * Math.PI * 2; c.beginPath(); c.moveTo(1024, 640); c.lineTo(1024 + Math.cos(a) * 2200, 640 + Math.sin(a) * 2200); c.lineTo(1024 + Math.cos(b) * 2200, 640 + Math.sin(b) * 2200); c.fill(); }
  c.strokeStyle = '#FFF6E6'; c.lineWidth = 26; c.strokeRect(30, 30, W - 60, 660);
  eye(c, 880, 185, 92); eye(c, 1110, 185, 92);
  word(c, words.billboard ?? '', 1012, 475, 345, '#FFF6E6', '#123F4A', 1880, 0.06);
  c.restore();
  const board = (n: SignName, ground: string, edge: string, text: string, ink: string, drop: string): void => {
    const [x, y, w, h] = AT[n];
    c.fillStyle = ground; c.fillRect(x, y, w, h); c.strokeStyle = edge; c.lineWidth = 8; c.strokeRect(x + 12, y + 12, w - 24, h - 24);
    word(c, text, x + w / 2 - 3, y + h / 2 + 6, h * 0.62, ink, drop, w - 80);
  };
  board('plaque', '#FFF1D6', '#C9785A', words.plaque ?? '', '#C8503F', '#F0C9A0');
  board('shop', '#1B5560', '#FFD680', words.shop ?? '', '#FFE7B8', '#0E343D');
  board('tailor', '#F2D9A6', '#7E9E70', words.cafe ?? '', '#3F6B52', '#FFF6E6');
  board('number', '#1B5560', '#FFF6E6', '7', '#FFF6E6', '#0E343D');
  for (const [k, [ground, edge, ink, drop]] of Object.entries(BOARDS)) board(k as BoardName, ground, edge, words[k] ?? '', ink, drop);
  const t = new CanvasTexture(canvas);
  t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; t.generateMipmaps = true;
  return t;
}
