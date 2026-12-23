/** A painted sky: gradient, a few clouds, stars, and three layers of distant roofs drawn on canvas. */
import { DataTexture, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, RepeatWrapping, RGBAFormat, ShaderMaterial, UnsignedByteType, Vector4, Color } from 'three';
import { random } from '../../spread/graph.ts';
import type { Light } from './light.ts';

const W = 2048, H = 512;
/** One channel per layer (far, middle, near). Alpha holds their tiny windows. */
function skyline(): DataTexture {
  const data = new Uint8Array(W * H * 4);
  for (let layer = 0; layer < 3; layer++) {
    const rnd = random(310 + layer * 7), canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d', { willReadFrequently: true })!, k = [0.62, 0.8, 1.1][layer]!;
    c.translate(0, H); c.scale(1, -1); c.fillStyle = '#f00'; c.strokeStyle = '#f00';
    const box = (x: number, y: number, w: number, h: number): void => c.fillRect(Math.round(x), y, Math.round(w), h);
    const holes: (() => void)[] = [];
    for (let x = -20; x < W; ) {
      const w = (38 + rnd() * 70) * k, tall = layer < 2 && rnd() < 0.22;
      const h = tall ? (190 + rnd() * 170) * k : (70 + rnd() * 100) * k, x0 = x, kind = rnd();
      box(x, 0, w, h);
      if (kind < 0.25) { box(x + w * 0.15, h, w * 0.7, 10 * k); box(x + w * 0.32, h, w * 0.36, 22 * k); box(x + w * 0.48, h, 3, 48 * k); }
      else if (kind < 0.5) { box(x + w * 0.55, h, 3, 16 * k); box(x + w * 0.8, h, 3, 16 * k); c.beginPath(); c.roundRect(x + w * 0.5, h + 14 * k, w * 0.38, 20 * k, 5); c.fill(); }
      else if (kind < 0.62) { c.beginPath(); c.arc(x + w / 2, h, w * 0.32, 0, Math.PI); c.fill(); box(x + w * 0.49, h, 3, w * 0.5); }
      else if (kind < 0.8) { c.beginPath(); c.moveTo(x - 4, h); c.lineTo(x + w + 4, h); c.lineTo(x + w * 0.5, h + 22 * k); c.fill(); }
      else { for (let i = 0; i < 3; i++) { box(x + w * (0.15 + i * 0.3), h, 2, (18 + rnd() * 22) * k); box(x + w * (0.15 + i * 0.3) - 6, h + 16 * k, 14, 2); } }
      if (layer === 2 && rnd() < 0.35) { // a coconut palm
        const px = x + w, ph = h + 30 + rnd() * 60; c.lineWidth = 5; c.beginPath(); c.moveTo(px, 0); c.quadraticCurveTo(px + 8, ph * 0.6, px + 2, ph); c.stroke();
        for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.52, r = 36; c.beginPath(); c.moveTo(px + 2, ph); c.quadraticCurveTo(px + Math.cos(a) * r * 0.7, ph + Math.sin(a) * r * 0.7 + 16, px + Math.cos(a) * r, ph + Math.sin(a) * r - 8); c.quadraticCurveTo(px + Math.cos(a) * r * 0.6, ph + Math.sin(a) * r * 0.5 + 6, px + 2, ph); c.fill(); }
      }
      holes.push(() => { const s = 9 * k; for (let wy = 14; wy < h - 10; wy += s * 1.9) for (let wx = x0 + 6; wx < x0 + w - 7; wx += s * 1.5) if (rnd() < 0.2) c.fillRect(wx, wy, s * 0.55, s * 0.8); });
      x += w * (0.86 + rnd() * 0.3);
    }
    const solid = c.getImageData(0, 0, W, H).data;
    c.clearRect(0, 0, W, H); for (const f of holes) f();
    const lights = c.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const s = (y * W + x) * 4, d = ((H - 1 - y) * W + x) * 4;
      data[d + layer] = solid[s + 3]!;
      if (lights[s + 3]! > 0) data[d + 3] = Math.max(data[d + 3]!, 60 + layer * 70);
    }
  }
  const t = new DataTexture(data, W, H, RGBAFormat, UnsignedByteType);
  t.wrapS = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

const FRAGMENT = /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 color;
uniform sampler2D uNoise, uSkyline; uniform vec4 uFrame;
uniform vec3 uSkyTop, uSkyMid, uSkyLow, uCloudLit, uCloudDark, uFar, uNear, uAmbient, uShade;
uniform float uTime, uStars, uLampOn, uDrift, uHorizon;
float layer(vec2 p, float scale, float lift, float slide, int i, out float lamp) {
  vec2 q = vec2(p.x / scale + slide + uDrift * .002 * float(i + 1), (p.y - lift) / (scale * .25));
  if (q.y > .99) { lamp = 0.; return 0.; }
  vec4 t = texture(uSkyline, vec2(q.x, max(q.y, .004)));
  lamp = smoothstep(.02, .1, 1. - abs(t.a * 255. - 60. - float(i) * 70.) / 12.);
  return i == 0 ? t.r : i == 1 ? t.g : t.b;
}
void main() {
  vec2 p = uFrame.xy + vUv * uFrame.zw;                     // world units on the facade plane
  float y = (p.y - uHorizon) / 34.;
  vec3 veil = mix(uSkyMid, uSkyTop, .42) * vec3(1.1, 1.2, 1.2);  // keeps the middle clear instead of muddy
  vec3 c = mix(uSkyLow, uSkyMid, smoothstep(.0, .42, y)); c = mix(c, veil, smoothstep(.5, .95, y)); c = mix(c, uSkyTop, smoothstep(.85, 1.3, y));
  float brush = texture(uNoise, p * vec2(.006, .03)).r - .5; c *= 1. + brush * .14;
  c += uSkyLow * .22 * exp(-dot(vec2(p.x + 34., p.y - 9.), vec2(p.x + 34., p.y - 9.) * vec2(1., 2.2)) * .0016);
  if (uStars > .01) {
    vec2 g = p * 1.5, i = floor(g), f = fract(g) - .5; float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5);
    vec2 o = vec2(fract(h * 71.), fract(h * 313.)) - .5;
    c += vec3(.8, .95, .9) * step(.86, h) * exp(-dot(f - o * .7, f - o * .7) * 190.) * uStars * smoothstep(.25, .8, y) * (.7 + .5 * sin(uTime * .8 + h * 90.));
  }
  float drift = uTime * .02;
  float shape = 0., lightSide = 0.;
  // Long evening clouds, lit from below where the sun is.
  vec2 w = vec2(p.x * .55 + drift * 3., (p.y - uHorizon) * 1.5 - p.x * .16);
  float warp = texture(uNoise, w * .009).r - .5;
  vec2 v = w * vec2(.0085, .021) + warp * .10;
  float n = texture(uNoise, v).r * .6 + texture(uNoise, v * 2.7 + .31).r * .28 + texture(uNoise, v * 7.3 + .7).r * .12;
  float m = texture(uNoise, v + vec2(-.012, -.03)).r * .6 + texture(uNoise, (v + vec2(-.012, -.03)) * 2.7 + .31).r * .4;
  shape = smoothstep(.505, .66, n) * smoothstep(.16, .5, y);
  lightSide = clamp((n - m) * 4.2 + .46, 0., 1.);
  c = mix(c, mix(uCloudDark, uCloudLit, lightSide), shape * .8);
  float w0, w1, w2;
  float a0 = layer(p, 66., uHorizon - 1.5, .13, 0, w0), a1 = layer(p, 58., uHorizon - 2.5, .41, 1, w1), a2 = layer(p, 50., uHorizon - 5.5, .7, 2, w2);
  vec3 glow = vec3(1., .66, .3) * uLampOn;
  float haze = smoothstep(11., -3., p.y - uHorizon);
  vec3 mid = mix(uFar, uNear, .42);
  c = mix(c, mix(uFar, uSkyLow, .2 + haze * .5) , a0 * .85); c += glow * .3 * w0 * a0 * (1. - a1) * (1. - a2);
  c = mix(c, mix(mid, uSkyLow, haze * .42), a1 * .95); c += glow * .5 * w1 * a1 * (1. - a2);
  c = mix(c, mix(uNear, uSkyLow, haze * .2) * (.9 + brush * .3), a2); c += glow * .75 * w2 * a2;
  c = mix(c, vec3(.202, .246, .227) * 1.6 * uAmbient + uShade * .256, smoothstep(-.6, -1.4, p.y)); // seen only where the road runs out, under the lens
  color = vec4(c, 1.);
}`;

export class Sky {
  readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private light: Light;
  constructor(light: Light, horizon = 6) {
    this.light = light;
    const m = new ShaderMaterial({
      glslVersion: GLSL3, depthWrite: false, fragmentShader: FRAGMENT,
      vertexShader: 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., .99999, 1.); }',
      uniforms: {
        ...light.uniforms, uSkyline: { value: skyline() }, uFrame: { value: new Vector4() }, uDrift: { value: 0 }, uHorizon: { value: horizon },
        uCloudLit: { value: new Color() }, uCloudDark: { value: new Color() }, uFar: { value: new Color() }, uNear: { value: new Color() },
        uStars: { value: 0 }, uLampOn: { value: 0 },
      },
    });
    this.mesh = new Mesh(new PlaneGeometry(1, 1), m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 10;
  }
  /** `frame` is the visible rectangle on the facade plane: x, y, width, height. */
  update(frame: Vector4, drift: number): void {
    const u = this.mesh.material.uniforms, m = this.light.mood;
    (u.uFrame!.value as Vector4).copy(frame); u.uDrift!.value = drift;
    u.uCloudLit!.value = m.cloudLit; u.uCloudDark!.value = m.cloudDark; u.uFar!.value = m.far; u.uNear!.value = m.near;
    u.uStars!.value = m.stars; u.uLampOn!.value = m.lamp;
  }
}
