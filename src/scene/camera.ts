/**
 * The camera is a large-format one: it always looks straight at the street and
 * slides its picture instead of turning. A shot is simply the rectangle of the
 * street we want to see, so buildings stay square wherever they sit on screen.
 */
import type { PerspectiveCamera } from 'three';

export interface Box { x0: number; x1: number; y0: number; y1: number }
/** Left, bottom, width and height on the plane of the facades, and how far away we stand. */
export interface Shot { x: number; y: number; w: number; h: number; far: number }
/** Part of the screen that is free for the picture, in pixels from the top left. */
export interface Free { left: number; top: number; right: number; bottom: number }

/** Fit a box into the free part of a W by H screen. `rest` is where the box sits: 0 on the bottom edge, 0.5 in the middle. */
export function fit(box: Box, free: Free, W: number, H: number, far = 110, rest = 0): Shot {
  const fw = Math.max(40, free.right - free.left), fh = Math.max(40, free.bottom - free.top);
  const k = Math.max((box.x1 - box.x0) / fw, (box.y1 - box.y0) / fh);
  const w = W * k, h = H * k, cx = (free.left + free.right) / 2, spare = (fh * k - (box.y1 - box.y0)) * rest;
  return { w, h, far, x: (box.x0 + box.x1) / 2 - cx * k, y: box.y0 - spare - (H - free.bottom) * k };
}

export const ease = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

/** Between two shots. Size changes by ratio, which is how a zoom looks even. */
export function between(a: Shot, b: Shot, t: number): Shot {
  const w = a.w * Math.pow(b.w / a.w, t), h = a.h * Math.pow(b.h / a.h, t);
  const s = Math.abs(b.w - a.w) < 1e-3 ? t : (w - a.w) / (b.w - a.w), mid = (p: number, q: number): number => p + (q - p) * s;
  const cx = mid(a.x + a.w / 2, b.x + b.w / 2), cy = mid(a.y + a.h / 2, b.y + b.h / 2);
  return { w, h, x: cx - w / 2, y: cy - h / 2, far: a.far + (b.far - a.far) * t };
}

/** We never stand lower than a first-floor window, or the road would hide the shops. */
const eyeLevel = (s: Shot): number => Math.max(s.y + s.h * 0.44, Math.min(5.5, s.far * 0.1));

/** Point the camera. (ex, ey) is where our eye drifts to, measured from the middle of the shot. */
export function aim(camera: PerspectiveCamera, s: Shot, ex: number, ey: number): void {
  const x = s.x + s.w / 2 + ex, y = eyeLevel(s) + ey, near = Math.max(2, s.far * 0.3), k = near / s.far;
  camera.position.set(x, y, s.far); camera.updateMatrixWorld();
  camera.projectionMatrix.makePerspective((s.x - x) * k, (s.x + s.w - x) * k, (s.y + s.h - y) * k, (s.y - y) * k, near, s.far + 90);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}

/** Where a point of the street lands on a W by H screen. */
export function project(s: Shot, p: readonly [number, number, number], ex: number, ey: number, W: number, H: number): { x: number; y: number } {
  const x = s.x + s.w / 2 + ex, y = eyeLevel(s) + ey, k = s.far / (s.far - p[2]);
  return { x: ((x + (p[0] - x) * k - s.x) / s.w) * W, y: (1 - (y + (p[1] - y) * k - s.y) / s.h) * H };
}
