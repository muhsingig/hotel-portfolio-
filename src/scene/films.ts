/** Films in the larger windows. A still shows until the building is close; then a few of them play. */
import { DataTexture, DoubleSide, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, ShaderMaterial, Texture, Vector2, VideoTexture } from 'three';
import type { LitMap } from './kit/solid.ts';
import type { Uniforms } from './kit/light.ts';
import type { Pane } from './kit/windows.ts';

const VERTEX = 'out vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const FRAGMENT = /* glsl */ `
precision highp float; in vec2 vUv; out vec4 color;
uniform sampler2D uFilm, uLit; uniform vec2 uCell, uCrop; uniform float uGlow, uReady;
void main() {
  float lit = texelFetch(uLit, ivec2(uCell), 0).r * uReady;
  vec3 c = pow(texture(uFilm, (vUv - .5) * uCrop + .5).rgb, vec3(2.2));
  vec2 e = min(vUv, 1. - vUv);
  float edge = smoothstep(0., .02, e.x) * smoothstep(0., .012, e.y);
  c *= .82 + .18 * smoothstep(0., .12, min(e.x, e.y));
  color = vec4(c * vec3(1.06, 1., .92) * (.8 + .32 * uGlow), lit * edge);
}`;

export class FilmWindow {
  readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private video: HTMLVideoElement | null = null;
  private source: { video?: string; still?: string };
  private aspect: number;

  constructor(pane: Pane, source: { video?: string; still?: string }, shade: Uniforms, lit: LitMap) {
    this.source = source; this.aspect = pane.w / pane.h;
    this.mesh = new Mesh(new PlaneGeometry(pane.w - 0.1, pane.h - 0.1), new ShaderMaterial({
      glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: DoubleSide,
      uniforms: { uFilm: { value: new DataTexture(new Uint8Array(4), 1, 1) }, uLit: { value: lit.texture }, uGlow: shade.uGlow!, uCell: { value: new Vector2(pane.col, pane.row) }, uCrop: { value: new Vector2(1, 1) }, uReady: { value: 0 } },
    }));
    this.mesh.position.set(pane.x, pane.y, pane.z + 0.02); this.mesh.renderOrder = 5;
    if (source.still) void this.showStill(source.still);
  }
  private crop(w: number, h: number): void {
    const k = w / h / this.aspect;
    (this.mesh.material.uniforms.uCrop!.value as Vector2).set(k > 1 ? 1 / k : 1, k > 1 ? 1 : k);
  }
  private use(t: Texture, w: number, h: number): void {
    const u = this.mesh.material.uniforms;
    (u.uFilm!.value as Texture).dispose(); u.uFilm!.value = t; u.uReady!.value = 1; this.crop(w, h);
  }
  private async showStill(src: string): Promise<void> {
    const image = new Image(); image.src = src;
    try { await image.decode(); } catch { return; }
    if (this.video) return;
    const t = new Texture(image); t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    this.use(t, image.naturalWidth, image.naturalHeight);
  }
  get canPlay(): boolean { return !!this.source.video; }
  get playing(): boolean { return !!this.video && !this.video.paused; }
  play(): void {
    if (!this.source.video) return;
    if (!this.video) {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = this.source.video;
      v.addEventListener('playing', () => {
        if (this.video !== v) return;
        const t = new VideoTexture(v); t.minFilter = LinearFilter; t.generateMipmaps = false;
        this.use(t, v.videoWidth, v.videoHeight);
      }, { once: true });
      this.video = v;
    }
    if (this.video.paused) void this.video.play().catch(() => undefined);
  }
  pause(): void { if (this.video && !this.video.paused) this.video.pause(); }
  dispose(): void {
    this.pause(); if (this.video) { this.video.removeAttribute('src'); this.video.load(); this.video = null; }
    (this.mesh.material.uniforms.uFilm!.value as Texture).dispose(); this.mesh.material.dispose(); this.mesh.geometry.dispose();
  }
}
