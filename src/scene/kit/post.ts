/** The lens: soft bloom, a tilt-shift blur at top and bottom, film colour, grain and vignette. */
import { GLSL3, RGBFormat, UnsignedInt101111Type, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, ShaderMaterial, Vector2, Vector4, WebGLRenderTarget, type Camera, type IUniform, type Object3D, type Scene, type Texture, type WebGLRenderer } from 'three';

const QUAD = 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }';
const HEAD = 'precision highp float; in vec2 vUv; out vec4 color; uniform sampler2D uMap; uniform vec2 uPx;';
/** Half-size copy. `uCut` keeps only light brighter than the plaster can be. */
const DOWN = `${HEAD} uniform float uCut;
vec3 t(float x, float y) { return texture(uMap, vUv + uPx * vec2(x, y)).rgb; }
void main() {
  vec3 c = t(0., 0.) * .5 + (t(-1., -1.) + t(1., -1.) + t(-1., 1.) + t(1., 1.)) * .125;
  if (uCut > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uCut, uCut * 1.9, l); c = min(c, vec3(4.)); }
  color = vec4(c, 1.);
}`;
const UP = `${HEAD} uniform sampler2D uAdd; uniform float uMix;
vec3 t(float x, float y) { return texture(uMap, vUv + uPx * vec2(x, y)).rgb; }
void main() {
  vec3 c = (t(-1., 0.) + t(1., 0.) + t(0., -1.) + t(0., 1.)) * .125 + (t(-.7, -.7) + t(.7, -.7) + t(-.7, .7) + t(.7, .7)) * .125;
  color = vec4(c * uMix + texture(uAdd, vUv).rgb, 1.);
}`;
const FINAL = `${HEAD}
uniform sampler2D uBloom, uSoft; uniform vec4 uFocus; uniform float uExposure, uTime, uStrength, uWarmth;
/** A soft shoulder, so windows roll off to butter rather than clip to white. */
vec3 film(vec3 x) { x = max(x, 0.); vec3 s = 1. - exp(-x * 1.3); return mix(s, s * s * (3. - 2. * s), .2); }
void main() {
  // Focus band: sharp between uFocus.x and uFocus.y, falling off over uFocus.z.
  float f = max(smoothstep(uFocus.x, uFocus.x - uFocus.z, vUv.y), smoothstep(uFocus.y, uFocus.y + uFocus.z, vUv.y));
  vec3 c = texture(uMap, vUv).rgb;
  if (f > .001) {
    vec3 s = vec3(0.);
    for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + .4; s += texture(uSoft, vUv + uPx * vec2(cos(a), sin(a)) * 3.2 * f).rgb; }
    c = mix(c, s / 6., smoothstep(0., .35, f));
  }
  c += texture(uBloom, vUv).rgb * uStrength;
  // Low sun in the lens: a warm veil that comes in from the left.
  vec2 sun = (vUv - vec2(-.08, .5)) * vec2(1.05, .85);
  c += vec3(1., .5, .2) * uWarmth * (.2 * exp(-dot(sun, sun) * 3.4) + .035);
  vec2 v = (vUv - vec2(.5, .52)) * vec2(1., .9);
  c *= mix(vec3(1.), vec3(.62, .76, .8), smoothstep(.32, .86, length(v)) * uFocus.w);
  c = film(c * uExposure);
  float l = dot(c, vec3(.3, .55, .15));
  c = mix(c, c * vec3(1.03, 1., .95), smoothstep(.3, 1., l));
  c += vec3(.004, .013, .018) * (1. - smoothstep(0., .4, l));
  c = pow(c, vec3(1. / 2.2));
  float g = fract(sin(dot(floor(gl_FragCoord.xy) + fract(uTime * 7.13) * 91., vec2(12.9898, 78.233))) * 43758.5453) - .5;
  color = vec4(c + g * .026 * (1.1 - l), 1.);
}`;

export class Lens {
  /** Focus band in screen height (0 is the bottom), fall-off, and vignette strength. */
  readonly focus = new Vector4(0.14, 0.94, 0.2, 0.8);
  strength = 0.55;
  /** How much of the low sun gets into the lens. */
  warmth = 0;
  /** Drawn over the finished picture. */
  overlay: Mesh | null = null;
  private scene: WebGLRenderTarget;
  private steps: WebGLRenderTarget[] = [];
  private ups: WebGLRenderTarget[] = [];
  private soft: WebGLRenderTarget;
  private quad = new Mesh(new PlaneGeometry(1, 1));
  private camera = new OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0, 1);
  private down = this.pass(DOWN, { uCut: { value: 0 } });
  private up = this.pass(UP, { uAdd: { value: null }, uMix: { value: 1 } });
  private final = this.pass(FINAL, { uBloom: { value: null }, uSoft: { value: null }, uFocus: { value: this.focus }, uExposure: { value: 1 }, uTime: { value: 0 }, uStrength: { value: 1 }, uWarmth: { value: 0 } });

  constructor(samples = 4) {
    const rt = (): WebGLRenderTarget => new WebGLRenderTarget(4, 4, { type: UnsignedInt101111Type, format: RGBFormat, magFilter: LinearFilter, minFilter: LinearFilter, depthBuffer: false });
    this.scene = new WebGLRenderTarget(4, 4, { type: UnsignedInt101111Type, format: RGBFormat, magFilter: LinearFilter, minFilter: LinearFilter, samples });
    this.soft = rt();
    for (let i = 0; i < 5; i++) this.steps.push(rt());
    for (let i = 0; i < 4; i++) this.ups.push(rt());
    this.quad.frustumCulled = false;
  }
  private pass(fragmentShader: string, uniforms: Record<string, IUniform>): ShaderMaterial {
    return new ShaderMaterial({ glslVersion: GLSL3, vertexShader: QUAD, fragmentShader, depthTest: false, depthWrite: false, uniforms: { uMap: { value: null }, uPx: { value: new Vector2() }, ...uniforms } });
  }
  /** Compile everything a first picture needs, without holding up the page. */
  async prepare(r: WebGLRenderer, what: Object3D, camera: Camera, scene: Scene): Promise<void> {
    const jobs: Promise<unknown>[] = [], compile = (o: Object3D, to: WebGLRenderTarget | null, c: Camera, s?: Scene): void => { r.setRenderTarget(to); jobs.push(r.compileAsync(o, c, s)); };
    compile(what, this.scene, camera, scene);
    if (!this.prepared) {
      this.prepared = true;
      compile(scene, this.scene, camera);
      for (const m of [this.down, this.up, this.final]) { this.quad.material = m; compile(this.quad, m === this.final ? null : this.soft, this.camera); }
      if (this.overlay) compile(this.overlay, null, this.camera);
    }
    r.setRenderTarget(null);
    await Promise.all(jobs);
  }
  private prepared = false;
  setSize(w: number, h: number): void {
    this.scene.setSize(w, h); this.soft.setSize(w >> 1, h >> 1);
    this.steps.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))));
    this.ups.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))));
  }
  private draw(r: WebGLRenderer, m: ShaderMaterial, from: Texture, to: WebGLRenderTarget | null, spread = 1): void {
    const i = from.image as { width: number; height: number };
    m.uniforms.uMap!.value = from; (m.uniforms.uPx!.value as Vector2).set(spread / i.width, spread / i.height);
    this.quad.material = m; r.setRenderTarget(to); r.render(this.quad, this.camera);
  }
  render(r: WebGLRenderer, scene: Scene, camera: Camera, exposure: number, time: number): void {
    r.setRenderTarget(this.scene); r.render(scene, camera);
    this.down.uniforms.uCut!.value = 0; this.draw(r, this.down, this.scene.texture, this.soft);
    this.down.uniforms.uCut!.value = 1.05; this.draw(r, this.down, this.soft.texture, this.steps[0]!, 1);
    this.down.uniforms.uCut!.value = 0;
    for (let i = 1; i < 5; i++) this.draw(r, this.down, this.steps[i - 1]!.texture, this.steps[i]!);
    let low = this.steps[4]!;
    for (let i = 3; i >= 0; i--) {
      this.up.uniforms.uAdd!.value = this.steps[i]!.texture; this.up.uniforms.uMix!.value = 0.85;
      this.draw(r, this.up, low.texture, this.ups[i]!); low = this.ups[i]!;
    }
    const u = this.final.uniforms;
    u.uBloom!.value = low.texture; u.uSoft!.value = this.soft.texture; u.uExposure!.value = exposure; u.uTime!.value = time; u.uStrength!.value = this.strength * 0.4; u.uWarmth!.value = this.warmth;
    this.draw(r, this.final, this.scene.texture, null, 1.6);
    if (this.overlay?.visible) { r.autoClear = false; r.render(this.overlay, this.camera); r.autoClear = true; }
  }
}
