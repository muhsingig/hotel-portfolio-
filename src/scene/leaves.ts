/** Leaves close to the lens. They are drawn already out of focus, which costs next to nothing. */
import { BufferGeometry, Float32BufferAttribute, GLSL3, Mesh, ShaderMaterial, Vector2 } from 'three';
import { random } from '../spread/graph.ts';
import type { Light } from './kit/light.ts';

/** Screen position (0 to 1), direction in degrees, length, number of leaves, leaf size and softness. */
type Spray = readonly [x: number, y: number, angle: number, length: number, leaves: number, size: number, soft: number];
const TALL: Spray[] = [[1.12, 0.79, 172, 0.075, 7, 0.036, 0.34], [-0.06, 0.03, 66, 0.11, 8, 0.05, 0.42], [1.05, 0.0, 118, 0.11, 8, 0.046, 0.4]];
const WIDE: Spray[] = [[1.0, 1.05, 218, 0.3, 11, 0.075, 0.3], [0.93, 1.06, 240, 0.2, 8, 0.07, 0.38], [-0.02, -0.06, 58, 0.3, 11, 0.085, 0.42], [0.13, -0.1, 74, 0.2, 8, 0.075, 0.5]];

export class Leaves {
  readonly mesh: Mesh<BufferGeometry, ShaderMaterial>;
  private aspect = 0;
  constructor(light: Light) {
    this.mesh = new Mesh(new BufferGeometry(), new ShaderMaterial({
      glslVersion: GLSL3, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uTime: light.uniforms.uTime!, uAmbient: light.uniforms.uAmbient!, uSun: light.uniforms.uSun!, uDrift: { value: new Vector2() }, uHere: { value: 1 } },
      vertexShader: `in vec3 aLook; uniform vec2 uDrift; uniform float uTime, uHere; out vec2 vUv, vS; out vec3 vLook;
        void main(){ vUv = uv; vLook = aLook; vec2 out_ = sign(position.xy) * (1. - uHere) * .5;
          vec2 p = position.xy + out_ + uDrift * (.6 + aLook.y * .5) + vec2(sin(uTime * .6 + aLook.z), cos(uTime * .5 + aLook.z * 2.)) * .004; vS = p; gl_Position = vec4(p, 0., 1.); }`,
      fragmentShader: `precision highp float; in vec2 vUv, vS; in vec3 vLook; out vec4 color; uniform vec3 uAmbient, uSun;
        void main(){ float x = vUv.x, w = .52 * sqrt(max(x, 0.) * max(1. - x, 0.)) * 2. * (1. - .35 * x), d = max(abs(vUv.y) - w, max(-x, x - 1.) * 2.2);
          float a = 1. - smoothstep(-vLook.x * .75, vLook.x, d);
          vec3 c = mix(vec3(.010, .042, .046), vec3(.035, .085, .05), vLook.y) * (uAmbient * 1.5 + .12);
          c += vec3(.12, .07, .02) * uSun * .07 * clamp(.5 - vS.x * .5, 0., 1.) * smoothstep(-.3, .6, vUv.y) * (.3 + vLook.y);
          color = vec4(pow(c, vec3(1. / 2.2)), a * .95); }`,
    }));
    this.mesh.frustumCulled = false;
  }
  setSize(aspect: number): void {
    if (Math.abs(aspect - this.aspect) < 0.01) return;
    this.aspect = aspect;
    const rnd = random(4), pos: number[] = [], uv: number[] = [], look: number[] = [], index: number[] = [];
    for (const [sx, sy, angle, length, leaves, size, soft] of aspect < 0.9 ? TALL : WIDE) for (let i = 0; i < leaves; i++) {
      const a = (angle * Math.PI) / 180, t = (i + 0.6) / leaves, bend = a + (t - 0.4) * 0.5;
      const cx = (sx * 2 - 1) * aspect + Math.cos(bend) * length * 2 * t, cy = sy * 2 - 1 + Math.sin(bend) * length * 2 * t;
      const g = bend + (i % 2 ? 0.85 : -0.85) + (rnd() - 0.5) * 0.5, l = size * 2 * (0.7 + rnd() * 0.6) * (1.15 - t * 0.5), w = l * 0.42, k = pos.length / 3, shade = rnd(), phase = rnd() * 6;
      for (const [u, v] of [[-0.35, -1], [1.35, -1], [1.35, 1], [-0.35, 1]] as const) {
        pos.push((cx + Math.cos(g) * l * u - Math.sin(g) * w * v) / aspect, cy + Math.sin(g) * l * u + Math.cos(g) * w * v, 0); uv.push(u, v); look.push(soft, shade, phase);
      }
      index.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    const g = this.mesh.geometry; g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('aLook', new Float32BufferAttribute(look, 3)); g.setIndex(index);
  }
  update(dx: number, dy: number, here: number): void {
    const u = this.mesh.material.uniforms; (u.uDrift!.value as Vector2).set(dx, dy); u.uHere!.value = here; this.mesh.visible = here > 0.02;
  }
}
