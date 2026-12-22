/** One hand-painted material for every solid thing: plaster, brick, tile, wood, iron, leaves and cloth. */
import { DataTexture, DoubleSide, GLSL3, LinearFilter, LinearMipmapLinearFilter, RedFormat, RawShaderMaterial, UnsignedByteType, Vector2, type Texture } from 'three';
import { UNIT, UNPACK } from './builder.ts';
import { LIGHT_GLSL, type Uniforms } from './light.ts';

/** How lit each window of a building is, as a tiny texture with one texel per window. */
export class LitMap {
  readonly texture: DataTexture;
  readonly size: Vector2;
  private bytes: Uint8Array<ArrayBuffer>;
  constructor(cols: number, rows: number) {
    this.size = new Vector2(cols, rows);
    this.bytes = new Uint8Array(cols * rows);
    this.texture = new DataTexture(this.bytes, cols, rows, RedFormat, UnsignedByteType);
    this.texture.magFilter = LinearFilter; this.texture.minFilter = LinearMipmapLinearFilter;
    this.texture.generateMipmaps = true; this.texture.unpackAlignment = 1; this.texture.needsUpdate = true;
  }
  set(levels: ArrayLike<number>): void {
    let changed = false;
    for (let i = 0; i < this.bytes.length; i++) {
      const v = Math.round(255 * Math.min(1, levels[i] ?? 0));
      if (v !== this.bytes[i]) { this.bytes[i] = v; changed = true; }
    }
    if (changed) this.texture.needsUpdate = true;
  }
}

const VERTEX = /* glsl */ `precision highp float;
in vec4 position, aColor, aEdge; in vec3 normal; in vec2 aFacade;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vP, vN, vC; out vec4 vE; out vec2 vF; out float vTone; flat out int vMat;
uniform float uTime;
void main() {
  ${UNPACK}
  vec4 w = modelMatrix * vec4(spot, 1.);
  float s = swing;
  if (s > 0.) {
    float a = uTime * 1.1 + w.x * .9 + w.y * .4;
    w.xyz += s * vec3(sin(a) * .05, sin(a * 1.7) * .015, (sin(a * .8 + 1.) + .4) * .07);
  }
  vP = w.xyz; vN = mat3(modelMatrix) * normal; vC = pow(aColor.rgb, vec3(2.2)); vTone = aColor.a * 2. - 1.;
  vE = aEdge * ${UNIT}; vF = aFacade; vMat = int(kind + .5);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAGMENT = /* glsl */ `
precision highp float; precision highp sampler2DShadow;
in vec3 vP, vN, vC; in vec4 vE; in vec2 vF; in float vTone; flat in int vMat;
out vec4 color;
uniform sampler2D uLit, uSigns; uniform vec2 uLitSize; uniform float uSignOn, uDoor, uRoom;
${LIGHT_GLSL}
void main() {
  vec3 n = normalize(vN), an = abs(n), c = vC * (1. + vTone * .55);
  vec2 q = an.z > .6 ? vP.xy : an.y > .6 ? vP.xz : vP.zy;
  vec4 big = texture(uNoise, q * .035), mid = texture(uNoise, q * .16 + .3), fine = texture(uNoise, q * .75);
  float ao = contact(vP), gloss = 0., through = 0.;
  if (an.x > .6) ao = mix(ao, 1., .45);
  vec2 bump = (mid.ba - .5) * .7 + (fine.ba - .5) * .8;
  if (vMat == 0) {                       // painted plaster, patched and rained on
    c *= .86 + (big.r - .5) * .5 + (mid.r - .5) * .32 + fine.g * .26;
    float patch_ = smoothstep(.57, .6, texture(uNoise, q * .05 + .61).r);
    c = mix(c, c * vec3(1.07, 1.05, 1.02) + .012, patch_);
    float above = max(textureLod(uRelief, (vP.xy + vec2(0., .5) - uReliefBox.xy) * uReliefBox.zw, 3.).r - vP.z, 0.);
    float drip = texture(uNoise, vec2(q.x * .55, q.y * .035)).r;
    c *= 1. - vec3(.5, .34, .3) * smoothstep(.45, .72, drip) * smoothstep(.02, .3, above) * an.z;
    c = mix(c, c * vec3(.55, .68, .66), smoothstep(1.3, 0., vP.y + (mid.r - .5) * 1.4) * .7);
  } else if (vMat == 1) {                // brick
    vec2 b = q * vec2(3.4, 9.); b.x += mod(floor(b.y), 2.) * .5;
    vec2 f = fract(b), w = fwidth(b); float k = fract(sin(dot(floor(b), vec2(12.7, 78.2))) * 437.6);
    float joint = smoothstep(.0, .06 + w.x, f.x) * smoothstep(.0, .14 + w.y, f.y);
    c = mix(c * 1.35 + .03, c * (.75 + k * .5), mix(joint, .8, smoothstep(.3, .9, w.y))) * (.8 + fine.g * .4);
  } else if (vMat == 2) {                // clay roof tile
    float r = vP.x * 5., w = fwidth(r); bump.x += cos(r * 6.283) * .7 * (1. - smoothstep(.3, .8, w));
    c *= .75 + mid.r * .5 + (fract(sin(floor(r) * 57.3 + floor(q.y * 3.) * 13.1) * 91.7) - .5) * .3; bump *= .7;
  } else if (vMat == 3 || vMat == 10) {  // painted wood, with slats for shutters
    c *= .84 + texture(uNoise, q * vec2(1.6, .12)).g * .34; bump *= .4;
    if (vMat == 10) {
      float r = vP.y * 11., w = fwidth(r), keep = 1. - smoothstep(.35, .75, w), s = fract(r);
      c *= mix(.84, mix(.55, 1.12, smoothstep(0., .45, s)), keep);
    }
  } else if (vMat == 4) { c *= .88 + mid.r * .24; bump *= .15; gloss = .5; }
  else if (vMat == 5) { c *= .8 + fine.g * .4; bump = vec2(0.); through = .5; ao = mix(1., ao, .5); }
  else if (vMat == 6) { c *= .9 + fine.g * .2; bump *= .12; through = .45; ao = mix(1., ao, .4); }
  else if (vMat == 7) {                  // paving and road
    c *= .74 + big.r * .3 + mid.r * .22 + (fine.g - .5) * .34;
    ao *= .6 + .4 * smoothstep(.3, 2.2, vP.z);
  } else if (vMat == 8) { c = pow(texture(uSigns, vF).rgb, vec3(2.2)) * (.86 + mid.r * .28); bump *= .15; }
  // Paint has rubbed off the corners.
  vec2 e2 = min(vE.xy, vE.zw - vE.xy); float e = min(e2.x, e2.y), px = max(fwidth(vE.x), fwidth(vE.y));
  float worn = smoothstep(max(.03, px), 0., e) * smoothstep(.02, .1, min(vE.z, vE.w));
  c = mix(c, c * 1.25 + vec3(.05, .042, .032), worn * (.3 + .5 * smoothstep(.45, .6, mid.r)) * float(vMat != 5));

  vec3 t = an.z > .6 ? vec3(bump, 0.) : an.y > .6 ? vec3(bump.x, 0., bump.y) : vec3(0., bump.y, bump.x);
  n = normalize(n + t * .38);
  float sun = sunlight(vP, normalize(vN));
  vec3 o = lit(c, n, sun, ao);
  o += c * uSun * through * .35 * max(-dot(n, uSunDir) * .6 + .4, 0.) * sun;
  if (gloss > 0.) o += (uSun * sun * .1 + uAmbient * .12) * pow(max(n.y * .6 + n.z * .5, 0.), 3.) * gloss;
  o += streetLamp(c, vP, n);

  // Light from the windows: strongest on ledges below, on undersides above and on the wall close by.
  if (vF.x > -1. && vMat != 8) {
    vec2 g = vF / uLitSize, lean = vec2(n.x, -n.y) * .35 / uLitSize;
    float near = texture(uLit, g + lean).r, wide = textureLod(uLit, g, 2.).r;
    vec2 d = max(abs(fract(vF) - vec2(.5, .47)) - vec2(.33, .385), 0.);
    float face = n.z > .6 ? mix(1., .22, smoothstep(.12, .55, vP.z - .4)) : 1.25;
    float out_ = exp(-max(vP.z - .5, 0.) * 1.1);
    o += c * vec3(1., .6, .25) * uSpill * out_ * (near * near * (.3 + 1.1 * exp(-length(d) * 8.)) * face * 1.08 + wide * .09);
  }
  // A lamp-lit room: soft light from the ceiling lamp that reaches every corner.
  if (uRoom > 0. && vF.x <= -1.) {
    vec3 d = uLamp.xyz - vP; float q = dot(d, d), face = max(dot(n, d / sqrt(q)), 0.);
    o += c * vec3(1., .72, .43) * uRoom * (.34 + .9 * face) * ao / (1. + q * .022);
  }
  if (vMat == 8) o += c * vec3(1., .8, .52) * uLamp.w * uLamp.w * .34;   // lamps above the boards
  if (vMat == 9) o = c * (.35 + 3.2 * uLamp.w);
  if (vMat == 11) o = mix(o, c * vec3(1.9, 1.5, 1.12), uSignOn * uLamp.w);     // letters on the roof, lit once the news is out
  if (vMat == 12) o = mix(o * .25, c * vec3(1.7, 1.25, .8), uDoor);             // the hall behind the front door
  color = vec4(haze(o, vP), 1.);
}`;

export function solidMaterial(light: { uniforms: Uniforms }, lit: LitMap, signs: Texture): RawShaderMaterial {
  return new RawShaderMaterial({
    glslVersion: GLSL3, side: DoubleSide, vertexShader: VERTEX, fragmentShader: FRAGMENT,
    uniforms: { ...light.uniforms, uLit: { value: lit.texture }, uLitSize: { value: lit.size }, uSigns: { value: signs } },
  });
}
