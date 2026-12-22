/**
 * Every window of a building in one instanced draw. Behind each pane is a
 * virtual room: the shader follows the view ray through flat glass to the
 * walls, the furniture and whoever is home, so the view shifts as you move.
 */
import { GLSL3, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Sphere, Vector3 } from 'three';
import { ATLAS, peopleAtlas } from './atlas.ts';
import { LIGHT_GLSL, type Uniforms } from './light.ts';
import type { LitMap } from './solid.ts';

export interface Pane {
  /** Middle of the glass. */
  x: number; y: number; z: number; w: number; h: number;
  /** Which texel of the lit map drives it. Use col -1 for a room that stays dark and -2 for a shop, open in the evening. */
  col: number; row: number;
  seed: number;
  /** Index into FIGURES, or -1 for an empty room. */
  figure: number;
  /** 0 side curtains, 1 roller blind, 2 nothing, 3 sheer, 4 one curtain. */
  curtain: number;
  /** 0 cream frame, 1 green frame, 2 teal frame. */
  frame: number;
  /** Large windows are numbered from 0. A creator lives there, and their film plays in it. */
  film?: number;
  /** Other cells of the light map this window also covers, as [col, row]. */
  also?: readonly (readonly [number, number])[];
}

const VERTEX = /* glsl */ `
in vec3 iPos; in vec2 iSize, iCell; in vec4 iLook;
out vec3 vP; out vec2 vQ; flat out vec2 vSize; flat out vec4 vLook; flat out float vLit;
uniform sampler2D uLit; uniform float uShops;
void main() {
  vQ = position.xy * iSize; vSize = iSize; vLook = iLook;
  vLit = iCell.x < -1.5 ? uShops * (.75 + .25 * fract(iLook.x * 7.)) : iCell.x < 0. ? 0. : texelFetch(uLit, ivec2(iCell), 0).r;
  vec4 w = modelMatrix * vec4(iPos + vec3(vQ, 0.), 1.);
  vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAGMENT = /* glsl */ `
precision highp float; precision highp sampler2DShadow;
in vec3 vP; in vec2 vQ; flat in vec2 vSize; flat in vec4 vLook; flat in float vLit;
out vec4 color;
uniform sampler2D uPeople; uniform float uGlow;
${LIGHT_GLSL}
float h1(float n) { return fract(sin(n * 91.345 + vLook.x * 47.13) * 47453.5453); }
float people(vec2 p, float cell, int channel) {
  vec2 uv = vec2(p.x / .75 + .5, p.y);
  if (uv.x < .01 || uv.x > .99 || uv.y < .005 || uv.y > .99) return 0.;
  vec2 c = vec2(mod(cell, ${ATLAS.cols}.), ${ATLAS.rows - 1}. - floor(cell / ${ATLAS.cols}.));
  vec2 g = (c + uv) / vec2(${ATLAS.cols}., ${ATLAS.rows}.);
  vec4 t = texture(uPeople, g, -.4);
  return channel == 0 ? t.r : t.g;
}
void main() {
  float s = vLook.x, W = max(vSize.x * 1.45, .95), H = vSize.y * 1.22, D = 1.05 + h1(1.) * .7;
  vec3 ray = normalize(vP - cameraPosition);
  vec3 o = vec3(vQ.x, vQ.y + vSize.y * .5 + .17, 0.);           // measured from the room's floor
  vec3 inv = 1. / ray;
  float tx = (sign(ray.x) * W * .5 - o.x) * inv.x, ty = ((ray.y > 0. ? H + .06 : 0.) - o.y) * inv.y, tz = -D * inv.z;
  float t = min(min(abs(tx), abs(ty)), tz);
  vec3 p = o + ray * t;

  // The room: paint, floor, ceiling and one lamp that everything falls away from.
  float pick = h1(2.);
  vec3 paint = pick < .3 ? vec3(1., .66, .27) : pick < .56 ? vec3(1., .52, .17) : pick < .78 ? vec3(1., .47, .26) : pick < .92 ? vec3(1., .74, .4) : vec3(.8, .74, .44);
  vec3 lamp = vec3((h1(3.) - .5) * W * .5, h1(4.) < .62 ? H * .86 : H * .56, -D * (.35 + .4 * h1(5.)));
  vec3 surf = paint;
  if (t == abs(ty)) surf = ray.y > 0. ? paint * 1.12 : vec3(.62, .3, .12) * (.8 + .3 * step(.5, fract(p.x * 5.)));
  else if (t == tz) {
    vec2 q = vec2(p.x / W * .95, (p.y - .1) / H * 1.02);
    surf = mix(paint, vec3(.5, .2, .08), people(q, floor(h1(6.) * 16.), 1) * .66);
    surf *= 1. - .22 * smoothstep(.36, .34, p.y / H);              // a painted dado
  } else surf *= .82;
  float dl = length((p - lamp) * vec3(1., 1., .8));
  vec3 room = surf * (.68 + 1.05 / (1. + dl * dl * 4.5));
  // The lamp itself, seen in its own plane.
  vec2 lp = (o + ray * (lamp.z * inv.z)).xy - lamp.xy; float lr = .075;
  float bulb = smoothstep(lr, lr * .72, length(lp * vec2(.8, 1.15)));
  room += vec3(1., .72, .36) * exp(-dot(lp, lp) * 26.) * .55;
  room = mix(room, vec3(2.3, 1.75, 1.0), bulb);
  room = mix(room, vec3(.3, .13, .05), smoothstep(.012, .004, abs(lp.x)) * step(lr * .6, lp.y) * step(H * .7, lamp.y) * .7);

  // Whoever is home, a step back from the glass.
  if (vLook.y >= 0.) {
    float k = vLook.y; bool still = k == 5. || k == 6. || k == 12.;
    vec2 m = (o + ray * ((still ? -.05 : -.28) * inv.z)).xy;
    float beat = sin(uTime * (1.1 + h1(8.)) + s * 6.283);
    vec2 q = vec2(m.x, m.y - .17) / (vSize.y * 1.0);
    q.x += (still ? 0. : beat * .035 * q.y + (h1(7.) - .5) * .12); q.y += still ? 0. : abs(beat) * .008;
    if (h1(9.) < .5) q.x = -q.x;
    float a = people(q, k, 0);
    room = mix(room, vec3(.1, .034, .028) + room * .07, a * .95);
  }

  // Curtains hang just inside the glass and breathe a little.
  float side = vQ.x / vSize.x * 2., sway = sin(uTime * .7 + s * 9. + vQ.y * 3.) * .03, cloth = 0., thin = .62;
  float open = .26 + h1(10.) * .3, up = vQ.y / vSize.y + .5;
  float gather = open * (.82 + .45 * pow(abs(up - .38), 1.3)) + sway;
  if (vLook.z == 0.) cloth = smoothstep(1. - gather, 1. - gather + .05, abs(side));
  else if (vLook.z == 1.) { cloth = smoothstep(.0, .015, up - (.5 + .32 * h1(11.))); thin = .78; }
  else if (vLook.z == 3.) { cloth = 1.; thin = .84; }
  else if (vLook.z == 4.) cloth = smoothstep(1. - gather * 1.7, 1. - gather * 1.7 + .05, side * (h1(12.) < .5 ? -1. : 1.));
  float fold = vLook.z == 1. ? .94 + .06 * sin(vQ.y * 90.) : .86 + .14 * sin(vQ.x * 62. + sin(vQ.y * 4. + s * 20.) * 1.2 + s * 40.);
  float dye = h1(13.);
  vec3 fabric = dye < .4 ? vec3(1., .8, .52) : dye < .62 ? vec3(1., .46, .24) : dye < .8 ? vec3(.86, .8, .42) : vec3(1., .62, .42);
  float glowing = .95 + .6 * exp(-dot(vQ - lamp.xy + vec2(0., vSize.y * .5 + .17), vQ - lamp.xy + vec2(0., vSize.y * .5 + .17)) * 2.6);
  vec3 lights = mix(room, mix(fabric * fold * glowing, room * fabric, vLook.z == 3. ? .4 : .12) * mix(1., .9, thin), cloth * (vLook.z == 3. ? .8 : .96));

  // After dark the same room is only a hint behind a reflection of the sky.
  vec2 tilt = vec2(h1(14.) - .5, h1(15.) - .5);
  float ry = clamp(up * .55 + .22 + tilt.y * .3 + side * tilt.x * .14, 0., 1.);
  vec3 sky = mix(mix(uSkyLow, uSkyMid, smoothstep(.0, .45, ry)), uSkyTop, smoothstep(.35, .9, ry));
  sky *= .72 + .5 * smoothstep(.42, .62, texture(uNoise, vec2(vP.x * .045 + tilt.x * .2, vP.y * .07)).r);
  vec3 dim = (surf * .03 + mix(vec3(0.), (fabric * .5 + .5) * fold * .3, cloth)) * (uAmbient * .6 + uSun * .02);
  if (vLook.y >= 0.) dim *= .9;
  vec3 dark = dim + sky * vec3(.42, .72, .8) * .085 + vec3(.002, .011, .015);
  float level = vLit * (1. - .25 * (1. - vLit) * step(.5, fract(uTime * 9. + s * 7.)));
  vec3 warm = lights * vec3(1., .79, .56) * (.9 + .25 * h1(16.));
  vec3 c = mix(dark, warm * uGlow, level);

  // Timber frame, one mullion and a transom, drawn with soft edges so they never shimmer.
  vec2 e = vSize * .5 - abs(vQ), px = vec2(fwidth(vQ.x), fwidth(vQ.y));
  float rim = .038, bar = .013, wood = 1. - smoothstep(rim - px.x, rim + px.x, e.x) * smoothstep(rim - px.y, rim + px.y, e.y);
  float tall = 1. - smoothstep(bar, bar + px.x * 1.4, abs(vQ.x)), across = 1. - smoothstep(bar, bar + px.y * 1.4, abs(vQ.y - vSize.y * .2));
  wood = max(wood, max(tall * step(vQ.y, vSize.y * .2) , across) * .9);
  vec3 tone = vLook.w < .5 ? vec3(.1, .24, .22) : vLook.w < 1.5 ? vec3(.16, .27, .17) : vec3(.05, .2, .22);
  float sun = sunlight(vP + vec3(0., 0., .01), vec3(0., 0., 1.));
  vec3 frame = lit(tone, vec3(0., 0., 1.), sun, contact(vP)) + vec3(.62, .3, .09) * level;
  c = mix(c, frame, wood);
  // Shade under the lintel and the sun catching the glass.
  c *= mix(.72, 1., mix(smoothstep(0., .16, e.y + step(vQ.y, 0.)), 1., level));
  color = vec4(haze(c + streetLamp(vec3(.12), vP, vec3(0., 0., 1.)), vP), 1.);
}`;

let people: ReturnType<typeof peopleAtlas> | undefined;

export function windowsMesh(panes: readonly Pane[], light: { uniforms: Uniforms }, lit: LitMap): Mesh<InstancedBufferGeometry, ShaderMaterial> {
  const g = new InstancedBufferGeometry(), plane = new PlaneGeometry(1, 1), n = panes.length;
  g.setAttribute('position', plane.getAttribute('position')); g.setIndex(plane.getIndex());
  const fill = (size: number, f: (p: Pane) => number[]): InstancedBufferAttribute => new InstancedBufferAttribute(Float32Array.from(panes.flatMap(f)), size);
  g.setAttribute('iPos', fill(3, (p) => [p.x, p.y, p.z]));
  g.setAttribute('iSize', fill(2, (p) => [p.w, p.h]));
  g.setAttribute('iCell', fill(2, (p) => [p.col, p.row]));
  g.setAttribute('iLook', fill(4, (p) => [p.seed, p.figure, p.curtain, p.frame]));
  g.instanceCount = n;
  g.boundingSphere = new Sphere(new Vector3(), 1e4);
  const m = new ShaderMaterial({
    glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT,
    uniforms: { ...light.uniforms, uLit: { value: lit.texture }, uPeople: { value: (people ??= peopleAtlas()) } },
  });
  return new Mesh(g, m);
}
