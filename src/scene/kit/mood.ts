/** The time of day as one set of colours. 0 golden hour, 0.45 deep teal night, 1 soft pink dawn. */
import { Color, Vector3 } from 'three';

export interface Mood {
  skyTop: Color; skyMid: Color; skyLow: Color; cloudLit: Color; cloudDark: Color; far: Color; near: Color;
  /** Direct light, sky light on shadows, light bounced from the street, and the tint shadows lean to. */
  sun: Color; ambient: Color; bounce: Color; shade: Color;
  /** Height on the facade below which the street's own shadow has fallen. */
  shadeLine: number;
  stars: number; lamp: number; glow: number; exposure: number; spill: number;
}
type Numbers = 'shadeLine' | 'stars' | 'lamp' | 'glow' | 'exposure' | 'spill';
type Key = { at: number } & { [K in Exclude<keyof Mood, Numbers>]: [string, number] } & { [K in Numbers]: number };

const KEYS: Key[] = [
  { at: 0, skyTop: ['#4fa3a6', 0.9], skyMid: ['#ffd0a0', 1.3], skyLow: ['#ff9562', 1.45], cloudLit: ['#fff0d2', 1.4], cloudDark: ['#f0a98c', 1.0],
    far: ['#d79a80', 0.72], near: ['#8a7f78', 0.5], sun: ['#ffb87a', 2.55], ambient: ['#a9b3bd', 0.42], bounce: ['#ff9d6b', 0.16], shade: ['#1d6474', 0.24],
    shadeLine: 14, stars: 0, lamp: 0.45, glow: 1.45, exposure: 1.0, spill: 0.8 },
  { at: 0.22, skyTop: ['#1f5868', 0.5], skyMid: ['#b98a86', 0.6], skyLow: ['#ff8a5e', 0.8], cloudLit: ['#f79a78', 0.7], cloudDark: ['#54606c', 0.5],
    far: ['#6d6a72', 0.45], near: ['#33545e', 0.35], sun: ['#ff8f5a', 1.1], ambient: ['#5b95a2', 0.36], bounce: ['#c9776a', 0.12], shade: ['#17505f', 0.2],
    shadeLine: 30, stars: 0.15, lamp: 0.9, glow: 1.5, exposure: 1.0, spill: 1 },
  { at: 0.45, skyTop: ['#0b2c39', 0.55], skyMid: ['#17505d', 0.6], skyLow: ['#3f8585', 0.6], cloudLit: ['#2f6f78', 0.55], cloudDark: ['#123f4c', 0.5],
    far: ['#1f5964', 0.45], near: ['#113c48', 0.4], sun: ['#8fc9d6', 0.6], ambient: ['#4f93a4', 0.22], bounce: ['#2b6a73', 0.1], shade: ['#0f4454', 0.16],
    shadeLine: -20, stars: 1, lamp: 1, glow: 1.35, exposure: 1.05, spill: 1.1 },
  { at: 0.75, skyTop: ['#24505f', 0.6], skyMid: ['#8f8a98', 0.6], skyLow: ['#eaa39a', 0.7], cloudLit: ['#e6a9a0', 0.7], cloudDark: ['#5f7480', 0.55],
    far: ['#6d7d86', 0.5], near: ['#3f6068', 0.4], sun: ['#ffb3a0', 0.5], ambient: ['#7fa9b4', 0.4], bounce: ['#c98f8a', 0.14], shade: ['#235a69', 0.18],
    shadeLine: 24, stars: 0.3, lamp: 0.7, glow: 1.35, exposure: 1.0, spill: 0.9 },
  { at: 1, skyTop: ['#8cc4cb', 1.0], skyMid: ['#ffc9bb', 1.25], skyLow: ['#ffb49c', 1.5], cloudLit: ['#fff0e6', 1.7], cloudDark: ['#f2b3ac', 1.15],
    far: ['#d3a9a4', 0.75], near: ['#93989a', 0.55], sun: ['#ffc6b4', 2.0], ambient: ['#b4bfc6', 0.42], bounce: ['#ffb3a0', 0.2], shade: ['#357584', 0.18],
    shadeLine: 13, stars: 0, lamp: 0.1, glow: 1.45, exposure: 1.0, spill: 0.75 },
];

const NUMBERS: Numbers[] = ['shadeLine', 'stars', 'lamp', 'glow', 'exposure', 'spill'];
const COLOURS = ['skyTop', 'skyMid', 'skyLow', 'cloudLit', 'cloudDark', 'far', 'near', 'sun', 'ambient', 'bounce', 'shade'] as const;
const tint = ([hex, gain]: [string, number]): Color => new Color(hex).multiplyScalar(gain);

export function moodAt(hour: number): Mood {
  const h = Math.min(1, Math.max(0, hour));
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1]!.at < h) i++;
  const a = KEYS[i]!, b = KEYS[i + 1]!, x = (h - a.at) / (b.at - a.at), t = x * x * (3 - 2 * x);
  const out = {} as Mood;
  for (const k of COLOURS) out[k] = tint(a[k]).lerp(tint(b[k]), t);
  for (const k of NUMBERS) out[k] = a[k] + (b[k] - a[k]) * t;
  return out;
}

/** Both suns rake in from the left; the morning one stands a little higher. */
export const sunDirection = (hour: number): Vector3 =>
  (hour > 0.62 ? new Vector3(-0.62, 0.42, 0.46) : new Vector3(-0.74, 0.4, 0.42)).normalize();
