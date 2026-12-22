/**
 * Light shared by every surface: a sun with a shadow map that is drawn once,
 * and a relief map (the facade seen from the front as heights) whose blurred
 * levels give soft contact shade under ledges for one or two texture reads.
 */
import {
  type BufferGeometry, Color, DataTexture, DepthTexture, DoubleSide, HalfFloatType, LessEqualCompare, LinearFilter, LinearMipmapLinearFilter,
  Matrix4, Mesh, NearestFilter, OrthographicCamera, RedFormat, RepeatWrapping, RGBAFormat, RawShaderMaterial, GLSL3, UnsignedByteType, UnsignedIntType,
  Vector3, Vector4, WebGLRenderTarget, type IUniform, type Scene, type Texture, type WebGLRenderer,
} from 'three';
import { UNPACK } from './builder.ts';
import { random } from '../../spread/graph.ts';
import { moodAt, sunDirection, type Mood } from './mood.ts';

/** Tiling noise. R: soft clouds, G: fine grain, B and A: slope of the plaster surface. */
export function noiseTexture(size = 256): DataTexture {
  const layer = (cells: number, seed: number): ((x: number, y: number) => number) => {
    const rnd = random(seed), g = Float32Array.from({ length: cells * cells }, rnd);
    return (x, y) => {
      const u = (x / size) * cells, v = (y / size) * cells, i = Math.floor(u), j = Math.floor(v);
      const s = (t: number): number => t * t * (3 - 2 * t), fu = s(u - i), fv = s(v - j);
      const at = (a: number, b: number): number => g[(b % cells) * cells + (a % cells)]!;
      return (at(i, j) * (1 - fu) + at(i + 1, j) * fu) * (1 - fv) + (at(i, j + 1) * (1 - fu) + at(i + 1, j + 1) * fu) * fv;
    };
  };
  const soft = [4, 8, 16, 32, 64].map((c, i) => layer(c, 20 + i)), grain = [64, 128, 256].map((c, i) => layer(c, 40 + i));
  const h = new Float32Array(size * size), data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x;
    h[i] = soft[2]!(x, y) * 0.5 + soft[3]!(x, y) * 0.3 + soft[4]!(x, y) * 0.2 + grain[1]!(x, y) * 0.12;
    data[i * 4] = 255 * (soft[0]!(x, y) * 0.45 + soft[1]!(x, y) * 0.28 + soft[2]!(x, y) * 0.16 + soft[3]!(x, y) * 0.11);
    data[i * 4 + 1] = 255 * (grain[0]!(x, y) * 0.4 + grain[1]!(x, y) * 0.35 + grain[2]!(x, y) * 0.25);
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, r = y * size + ((x + 1) % size), u = ((y + 1) % size) * size + x;
    data[i * 4 + 2] = 128 + Math.max(-127, Math.min(127, (h[i]! - h[r]!) * 900));
    data[i * 4 + 3] = 128 + Math.max(-127, Math.min(127, (h[i]! - h[u]!) * 900));
  }
  const t = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; 
  t.needsUpdate = true;
  return t;
}

export type Uniforms = Record<string, IUniform>;

export const LIGHT_GLSL = /* glsl */ `
uniform sampler2D uNoise, uRelief;
uniform highp sampler2DShadow uShadow;
uniform mat4 uSunMatrix;
uniform vec4 uReliefBox, uLamp;
uniform vec3 uSunDir, uSun, uAmbient, uBounce, uShade, uSkyTop, uSkyMid, uSkyLow;
uniform float uShadeLine, uTime, uSpill, uCentre, uLane;

float sunlight(vec3 p, vec3 n) {
  vec3 c = (uSunMatrix * vec4(p + n * .035 + uSunDir * .02, 1.)).xyz * .5 + .5;
  bool off = c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1.;
  vec2 e = vec2(.6) / vec2(textureSize(uShadow, 0));
  float s = off ? 2. : texture(uShadow, vec3(c.xy + e * vec2(-.7, .5), c.z)) + texture(uShadow, vec3(c.xy + e * vec2(.7, -.5), c.z));
  // Across the road the sun is already behind the rooftops, and their shadow climbs the wall.
  float x = p.x - uSunDir.x / uSunDir.z * p.z, y = p.y - uSunDir.y / uSunDir.z * p.z;
  float k = floor(x / 3.4 + 40.), roof = fract(sin(k * 91.7) * 437.5) * 2.4 + sign(uSunDir.x) * (x - uCentre) * -.16;
  // One last shaft comes up the side lane and finds the front door.
  float lane = smoothstep(2.5, 2.1, abs(x - uCentre - .5 + y * .22)) * smoothstep(3.7, 3.3, y) * step(1., uShadeLine) * step(uShadeLine, 28.) * .8 * uLane;
  return s * .5 * max(smoothstep(-.35, .35, y - uShadeLine - roof), lane);
}
float contact(vec3 p) {
  vec2 uv = (p.xy - uReliefBox.xy) * uReliefBox.zw;
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return 1.;
  float a = textureLod(uRelief, uv, 2.).r - p.z, b = textureLod(uRelief, uv + vec2(0., .004), 4.).r - p.z;
  return 1. - .5 * smoothstep(.0, .3, a) - .34 * smoothstep(.02, .5, b);
}
/** Direct sun plus coloured shade. Shadows lean to teal instead of going grey. */
vec3 lit(vec3 albedo, vec3 n, float sun, float ao) {
  vec3 sky = mix(uBounce, uAmbient, n.y * .5 + .5) + uAmbient * (max(n.z, 0.) * .5 + max(n.y, 0.) * .6);
  float l = dot(albedo, vec3(.3, .55, .15));
  vec3 shade = albedo * sky * ao + uShade * (l * .85 + .06) * ao * ao;
  return shade + albedo * uSun * max(dot(n, uSunDir), 0.) * sun * mix(1., ao, .35);
}
/** Warm air between us and whatever stands further back. */
vec3 haze(vec3 c, vec3 p) { return mix(c, mix(uSkyLow, uSkyMid, .35) * .72, .62 * smoothstep(4., 26., -p.z)); }
vec3 streetLamp(vec3 albedo, vec3 p, vec3 n) {
  vec3 d = uLamp.xyz - p; float q = dot(d, d);
  return albedo * vec3(1., .62, .28) * uLamp.w * 2.6 * max(dot(n, d / sqrt(q)) * .75 + .25, 0.) / (1. + q * .3) * exp(-q * .012);
}
`;

const depthOnly = (fragment: string): RawShaderMaterial => new RawShaderMaterial({
  glslVersion: GLSL3, side: DoubleSide,
  vertexShader: 'precision highp float; in vec4 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out float vZ; void main(){ ' + UNPACK + ' vec4 w = modelMatrix * vec4(spot, 1.); vZ = w.z; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'precision highp float; in float vZ; out vec4 color; ' + fragment,
});

/** Kept for the whole visit: every building draws its shadows with these two. */
const flat = depthOnly('void main(){ color = vec4(1.); }'), height = depthOnly('void main(){ color = vec4(vZ); }');

export interface Area { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }

/** The weather and the hour: everything the whole street shares. */
export class Light {
  readonly uniforms: Uniforms;
  mood: Mood = moodAt(0);
  /** Goes up by one when the sun changes sides, so that shadows can be drawn again. */
  side = 0;
  private morning: boolean | null = null;

  constructor() {
    this.uniforms = {
      uNoise: { value: noiseTexture() },
      uSunDir: { value: sunDirection(0) }, uSun: { value: new Color() }, uAmbient: { value: new Color() }, uBounce: { value: new Color() }, uShade: { value: new Color() },
      uShadeLine: { value: 0 }, uTime: { value: 0 }, uSpill: { value: 1 }, uGlow: { value: 1 },
      uSkyTop: { value: new Color() }, uSkyMid: { value: new Color() }, uSkyLow: { value: new Color() },
    };
    this.setHour(0);
  }

  setHour(hour: number): void {
    const m = (this.mood = moodAt(hour)), u = this.uniforms;
    u.uSun!.value = m.sun; u.uAmbient!.value = m.ambient; u.uBounce!.value = m.bounce; u.uShade!.value = m.shade;
    u.uSkyTop!.value = m.skyTop; u.uSkyMid!.value = m.skyMid; u.uSkyLow!.value = m.skyLow;
    u.uShadeLine!.value = m.shadeLine; u.uSpill!.value = m.spill; u.uGlow!.value = m.glow;
    const morning = hour > 0.62;
    if (morning !== this.morning) { this.morning = morning; this.side++; }
    u.uSunDir!.value = sunDirection(hour);
  }
}

/** Shadow and contact shade for one plot of the street, drawn once and kept until the sun changes sides. */
export class Shade {
  readonly uniforms: Uniforms;
  side = -1;
  private light: Light;
  private shadow: WebGLRenderTarget;
  private relief: WebGLRenderTarget;

  constructor(light: Light, shadowSize = 2048, lamp: readonly [number, number, number] = [0, 5, 3], centre = 0) {
    this.light = light;
    const depth = new DepthTexture(shadowSize, shadowSize, UnsignedIntType);
    depth.compareFunction = LessEqualCompare;
    depth.magFilter = depth.minFilter = LinearFilter;
    this.shadow = new WebGLRenderTarget(shadowSize, shadowSize, { depthTexture: depth, format: RedFormat, magFilter: NearestFilter, minFilter: NearestFilter });
    this.relief = new WebGLRenderTarget(1024, 1024, { format: RedFormat, type: HalfFloatType, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true });
    this.uniforms = {
      ...light.uniforms, uShadow: { value: depth as Texture }, uRelief: { value: this.relief.texture }, uSunMatrix: { value: new Matrix4() },
      uReliefBox: { value: new Vector4() }, uLamp: { value: new Vector4(...lamp, 0) }, uCentre: { value: centre }, uLane: { value: 0 },
      uShops: { value: 0 }, uSignOn: { value: 0 }, uDoor: { value: 0 }, uRoom: { value: 0 },
    };
  }

  /** The plot's lamp follows the hour unless something else, such as an open door, asks for more. */
  update(extra = 0): void { (this.uniforms.uLamp!.value as Vector4).w = this.light.mood.lamp + extra; }

  /** Draw the maps for whatever `scene` holds now. Hide anything that should not cast first. */
  bake(renderer: WebGLRenderer, scene: Scene, area: Area, facade: Area): void {
    this.side = this.light.side;
    const dir = this.uniforms.uSunDir!.value as Vector3, middle = new Vector3((area.x0 + area.x1) / 2, 0, 0);
    const cam = new OrthographicCamera();
    cam.position.copy(dir).multiplyScalar(80).add(middle); cam.lookAt(middle); cam.updateMatrixWorld();
    const box = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9 }, p = new Vector3();
    for (const x of [area.x0, area.x1]) for (const y of [area.y0, area.y1]) for (const z of [area.z0, area.z1]) {
      p.set(x, y, z).applyMatrix4(cam.matrixWorldInverse);
      box.x0 = Math.min(box.x0, p.x); box.x1 = Math.max(box.x1, p.x); box.y0 = Math.min(box.y0, p.y);
      box.y1 = Math.max(box.y1, p.y); box.z0 = Math.min(box.z0, -p.z); box.z1 = Math.max(box.z1, -p.z);
    }
    Object.assign(cam, { left: box.x0, right: box.x1, bottom: box.y0, top: box.y1, near: box.z0 - 1, far: box.z1 + 1 });
    cam.updateProjectionMatrix();
    (this.uniforms.uSunMatrix!.value as Matrix4).multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const before = renderer.getRenderTarget(), clear = renderer.getClearColor(new Color()), alpha = renderer.getClearAlpha();
    scene.overrideMaterial = flat;
    renderer.setRenderTarget(this.shadow); renderer.clear(); renderer.render(scene, cam);
    const w = facade.x1 - facade.x0, h = facade.y1 - facade.y0;
    const front = new OrthographicCamera(facade.x0, facade.x1, facade.y1, facade.y0, 0, 60);
    front.position.z = facade.z1; front.updateMatrixWorld();
    (this.uniforms.uReliefBox!.value as Vector4).set(facade.x0, facade.y0, 1 / w, 1 / h);
    scene.overrideMaterial = height;
    renderer.setClearColor(new Color(-3, -3, -3), 1);
    renderer.setRenderTarget(this.relief); renderer.clear(); renderer.render(scene, front);
    renderer.setRenderTarget(before); renderer.setClearColor(clear, alpha);
    scene.overrideMaterial = null;
  }

  /** Compile the shadow materials without holding up the page. */
  async prepare(renderer: WebGLRenderer, geometry: BufferGeometry): Promise<void> {
    const cam = new OrthographicCamera(), jobs = ([[flat, this.shadow], [height, this.relief]] as const).map(([m, to]) => { renderer.setRenderTarget(to); return renderer.compileAsync(new Mesh(geometry, m), cam); });
    renderer.setRenderTarget(null);
    await Promise.all(jobs);
  }

  dispose(): void { this.shadow.depthTexture?.dispose(); this.shadow.dispose(); this.relief.dispose(); }
}
