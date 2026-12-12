// The sampler (kit/05-ARCHITECTURE.md, Determinism; kit/04-LOOK.md). A drawn frame averages the samples
// of its tier, jittered across pixel, lens and shutter, accumulated in linear light; the tone curve and
// the grade are applied once, after. One path for every tier: the rough tier is the same path with one sample.
import * as THREE from "three";

export interface SampleInfo {
  index: number;
  count: number;
  /** Where in the open shutter this sample sits, from 0 up to 1. */
  shutter: number;
}

export interface Grade {
  exposure: number;
  /** Multiplies colour after the tone curve, per channel. */
  gain: [number, number, number];
  /** Added after the tone curve, per channel. */
  lift: [number, number, number];
  saturation: number;
  /** "aces" or "none" (none shows linear light, clipped: a diagnostic). */
  toneCurve: string;
}

export interface FrameOptions {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  samples: number;
  grade: Grade;
  /** Thin lens: the radius of the opening in metres (0 is a pinhole) and the distance in focus. */
  lens?: { radiusM: number; focusM: number };
  /** Two numbers from 0 up to 1 that turn this frame's lens and shutter pattern, so a pattern never repeats frame to frame. */
  rotate?: [number, number, number];
  /** Optional hardware MSAA sample count for single-pass rough-tier stills (B609). 0 or 1 disables MSAA. */
  msaaSamples?: number;
  /** Called before each sample is drawn: put what blurs at its place in the shutter. */
  beforeSample?: (s: SampleInfo) => void;
}

/** Hardware MSAA sample count for the sample target (B609): 0 when configured <= 1, clamped to maxSamples otherwise. */
export const roughMsaaSamples = (configured: number, maxSamples: number): number => {
  const n = Math.floor(configured);
  if (n <= 1) return 0;
  return Math.max(0, Math.min(n, Math.max(0, Math.floor(maxSamples))));
};

const radicalInverse = (i: number, base: number) => {
  let f = 1;
  let r = 0;
  while (i > 0) {
    f /= base;
    r += f * (i % base);
    i = Math.floor(i / base);
  }
  return r;
};
const frac = (v: number) => v - Math.floor(v);

const quadVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const sumFragment = /* glsl */ `
uniform sampler2D tSample;
uniform float weight;
varying vec2 vUv;
void main() {
  gl_FragColor = vec4(texture2D(tSample, vUv).rgb * weight, 1.0);
}`;

// The tone curve is three.js's own ACES fit, so a frame drawn straight to a headset by the renderer's
// tone mapping and a frame graded here agree.
const gradeFragment = /* glsl */ `
uniform sampler2D tSum;
uniform float exposure;
uniform vec3 gain;
uniform vec3 lift;
uniform float saturation;
uniform int curve;
varying vec2 vUv;
vec3 RRTAndODTFit(vec3 v) {
  vec3 a = v * (v + 0.0245786) - 0.000090537;
  vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
  return a / b;
}
vec3 aces(vec3 color) {
  const mat3 inputMat = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
  const mat3 outputMat = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
  color *= exposure / 0.6;
  color = inputMat * color;
  color = RRTAndODTFit(color);
  color = outputMat * color;
  return clamp(color, 0.0, 1.0);
}
vec3 toSrgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
void main() {
  vec3 c = max(texture2D(tSum, vUv).rgb, vec3(0.0));
  c = curve == 1 ? aces(c) : clamp(c * exposure, 0.0, 1.0);
  c = c * gain + lift;
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(luma), c, saturation);
  gl_FragColor = vec4(toSrgb(clamp(c, 0.0, 1.0)), 1.0);
}`;

export class Sampler {
  private sample: THREE.WebGLRenderTarget | null = null;
  private msaaSample: THREE.WebGLRenderTarget | null = null;
  private msaaCount = 0;
  private sum: THREE.WebGLRenderTarget | null = null;
  private readonly floatTargets: boolean;
  private quad: THREE.Mesh;
  private quadScene = new THREE.Scene();
  private quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private sumMaterial: THREE.ShaderMaterial;
  private gradeMaterial: THREE.ShaderMaterial;
  width = 0;
  height = 0;

  constructor(readonly renderer: THREE.WebGLRenderer) {
    const gl = renderer.getContext();
    this.floatTargets = !!gl.getExtension("EXT_color_buffer_float");
    this.sumMaterial = new THREE.ShaderMaterial({
      uniforms: { tSample: { value: null }, weight: { value: 1 } },
      vertexShader: quadVertex,
      fragmentShader: sumFragment,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneFactor,
    });
    this.gradeMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tSum: { value: null },
        exposure: { value: 1 },
        gain: { value: new THREE.Vector3(1, 1, 1) },
        lift: { value: new THREE.Vector3(0, 0, 0) },
        saturation: { value: 1 },
        curve: { value: 1 },
      },
      vertexShader: quadVertex,
      fragmentShader: gradeFragment,
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.sumMaterial);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
  }

  setSize(width: number, height: number) {
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.sample?.setSize(width, height);
    this.msaaSample?.setSize(width, height);
    this.sum?.setSize(width, height);
  }

  /** Which internal render targets are currently allocated (for memory budget & headset-release tests, B779). */
  targetState() {
    return { sample: this.sample !== null, msaaSample: this.msaaSample !== null, sum: this.sum !== null };
  }

  /** Releases all render targets (e.g. at WebXR headset session start, where drawHeadset renders straight to the XR layer). */
  releaseTargets() {
    this.sample?.dispose();
    this.sample = null;
    this.msaaSample?.dispose();
    this.msaaSample = null;
    this.msaaCount = 0;
    this.sum?.dispose();
    this.sum = null;
    this.sumMaterial.uniforms.tSample.value = null;
    this.gradeMaterial.uniforms.tSum.value = null;
  }

  private sampleTarget(requestedMsaa: number): THREE.WebGLRenderTarget {
    const msaa = roughMsaaSamples(requestedMsaa, this.renderer.capabilities.maxSamples);
    const w = Math.max(1, this.width);
    const h = Math.max(1, this.height);
    const baseOpts: THREE.RenderTargetOptions = {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      generateMipmaps: false,
      colorSpace: THREE.LinearSRGBColorSpace,
      type: THREE.HalfFloatType,
      depthBuffer: true,
    };
    if (msaa <= 0) {
      if (this.msaaSample) {
        this.msaaSample.dispose();
        this.msaaSample = null;
        this.msaaCount = 0;
      }
      if (!this.sample) {
        this.sample = new THREE.WebGLRenderTarget(w, h, baseOpts);
      } else if (this.sample.width !== w || this.sample.height !== h) {
        this.sample.setSize(w, h);
      }
      return this.sample;
    }
    if (this.sample) {
      this.sample.dispose();
      this.sample = null;
    }
    if (!this.msaaSample || this.msaaCount !== msaa) {
      this.msaaSample?.dispose();
      this.msaaSample = new THREE.WebGLRenderTarget(w, h, { ...baseOpts, samples: msaa });
      this.msaaCount = msaa;
    } else if (this.msaaSample.width !== w || this.msaaSample.height !== h) {
      this.msaaSample.setSize(w, h);
    }
    return this.msaaSample;
  }

  private sumTarget(): THREE.WebGLRenderTarget {
    const w = Math.max(1, this.width);
    const h = Math.max(1, this.height);
    if (!this.sum) {
      this.sum = new THREE.WebGLRenderTarget(w, h, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        generateMipmaps: false,
        colorSpace: THREE.LinearSRGBColorSpace,
        type: this.floatTargets ? THREE.FloatType : THREE.HalfFloatType,
        depthBuffer: false,
      });
    } else if (this.sum.width !== w || this.sum.height !== h) {
      this.sum.setSize(w, h);
    }
    return this.sum;
  }

  /** Pre-compiles scene shaders into the linear sample target and grading quad ahead of the first frame (B2523 (2)). */
  async compileAsync(scene: THREE.Scene, camera: THREE.PerspectiveCamera, msaaSamples = 0): Promise<void> {
    const { renderer } = this;
    // Only pre-compile via compileAsync when KHR_parallel_shader_compile is supported (real GPUs / Quest 3);
    // without the extension, Three.js logs a warning and falls back to synchronous compile, which on SwiftShader
    // queues 63 unawaited program links right before vrPoker.ready resolves and stalls immediate teardown.
    if (!renderer.extensions.has("KHR_parallel_shader_compile")) return;
    const sampleTarget = this.sampleTarget(msaaSamples);
    const keepTarget = renderer.getRenderTarget();
    const keepTone = renderer.toneMapping;
    renderer.toneMapping = THREE.NoToneMapping;
    camera.aspect = this.width / Math.max(1, this.height);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    try {
      renderer.setRenderTarget(sampleTarget);
      await renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      this.quad.material = this.gradeMaterial;
      await renderer.compileAsync(this.quadScene, this.quadCamera);
    } finally {
      renderer.setRenderTarget(keepTarget);
      renderer.toneMapping = keepTone;
    }
  }

  /**
   * B4561 (2), a trial: on a drawer without KHR_parallel_shader_compile, where compileAsync above does nothing, links
   * the programs of what the scene holds and has not yet been drawn with (hidden meshes), in the state compileAsync
   * sets. Meant to be called once a frame of the scene has been drawn, so the programs of what is seen are already
   * there and only the rest is linked. No program's result is asked for here.
   */
  compileRest(scene: THREE.Scene, camera: THREE.PerspectiveCamera, msaaSamples = 0): void {
    const { renderer } = this;
    if (renderer.extensions.has("KHR_parallel_shader_compile")) return;
    const sampleTarget = this.sampleTarget(msaaSamples);
    const keepTarget = renderer.getRenderTarget();
    const keepTone = renderer.toneMapping;
    renderer.toneMapping = THREE.NoToneMapping;
    try {
      renderer.setRenderTarget(sampleTarget);
      renderer.compile(scene, camera);
    } finally {
      renderer.setRenderTarget(keepTarget);
      renderer.toneMapping = keepTone;
    }
  }

  /** Draws one frame to the canvas. Leaves the camera as it found it. */
  render(o: FrameOptions) {
    const { renderer } = this;
    const { camera, scene } = o;
    const n = Math.max(1, Math.floor(o.samples));
    const singlePass = n === 1;
    const sampleTarget = this.sampleTarget(o.msaaSamples ?? 0);
    const [turnLensA, turnLensB, turnShutter] = o.rotate ?? [0, 0, 0];
    const keepAutoClear = renderer.autoClear;
    const keepTone = renderer.toneMapping;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.autoClear = true;

    camera.aspect = this.width / this.height;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    const baseProjection = camera.projectionMatrix.clone();
    const basePosition = camera.position.clone();
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const lensRadius = o.lens?.radiusM ?? 0;
    const focus = Math.max(0.05, o.lens?.focusM ?? 1);

    let gradeInput: THREE.Texture;
    if (singlePass) {
      // B767 (2): when n === 1, skip allocating and copying into `this.sum`; grade directly from `sampleTarget.texture`.
      if (this.sum) {
        this.sum.dispose();
        this.sum = null;
      }
      o.beforeSample?.({ index: 0, count: 1, shutter: 0 });
      renderer.setRenderTarget(sampleTarget);
      renderer.autoClear = true;
      renderer.render(scene, camera);
      gradeInput = sampleTarget.texture;
    } else {
      const sum = this.sumTarget();
      renderer.setRenderTarget(sum);
      renderer.setClearColor(0x000000, 0);
      renderer.clear(true, false, false);

      for (let i = 0; i < n; i++) {
        // Pixel: the same pattern every frame, so edges do not shimmer from frame to frame.
        const px = radicalInverse(i + 1, 2) - 0.5;
        const py = radicalInverse(i + 1, 3) - 0.5;
        // Lens: a point on the disc of the opening, turned per frame.
        let lx = 0;
        let ly = 0;
        if (lensRadius > 0) {
          const r = Math.sqrt(frac(radicalInverse(i + 1, 5) + turnLensA));
          const a = 2 * Math.PI * frac(radicalInverse(i + 1, 7) + turnLensB);
          lx = lensRadius * r * Math.cos(a);
          ly = lensRadius * r * Math.sin(a);
        }
        // Shutter: one sample in each equal slice of the open time.
        const shutter = (i + frac(radicalInverse(i + 1, 11) + turnShutter)) / n;

        const e = camera.projectionMatrix.copy(baseProjection).elements;
        e[8] += -(2 * px) / this.width - (e[0] * lx) / focus;
        e[9] += -(2 * py) / this.height - (e[5] * ly) / focus;
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        camera.position.copy(basePosition).addScaledVector(right, lx).addScaledVector(up, ly);
        camera.updateMatrixWorld(true);

        o.beforeSample?.({ index: i, count: n, shutter });

        renderer.setRenderTarget(sampleTarget);
        renderer.autoClear = true;
        renderer.render(scene, camera);

        this.quad.material = this.sumMaterial;
        this.sumMaterial.uniforms.tSample.value = sampleTarget.texture;
        this.sumMaterial.uniforms.weight.value = 1 / n;
        renderer.setRenderTarget(sum);
        renderer.autoClear = false;
        renderer.render(this.quadScene, this.quadCamera);
      }
      gradeInput = sum.texture;
    }

    camera.position.copy(basePosition);
    camera.projectionMatrix.copy(baseProjection);
    camera.projectionMatrixInverse.copy(baseProjection).invert();
    camera.updateMatrixWorld(true);

    const u = this.gradeMaterial.uniforms;
    u.tSum.value = gradeInput;
    u.exposure.value = o.grade.exposure;
    u.gain.value.set(...o.grade.gain);
    u.lift.value.set(...o.grade.lift);
    u.saturation.value = o.grade.saturation;
    u.curve.value = o.grade.toneCurve === "none" ? 0 : 1;
    this.quad.material = this.gradeMaterial;
    renderer.setRenderTarget(null);
    renderer.autoClear = true;
    renderer.render(this.quadScene, this.quadCamera);
    renderer.autoClear = keepAutoClear;
    renderer.toneMapping = keepTone;
  }

  /** B7001 (4) scratch trial: queue multi-sample passes one step at a time for live desktop frames. */
  beginMultiPass(o: FrameOptions): { step: () => boolean; abort: () => void } {
    const { renderer } = this;
    const { camera, scene } = o;
    const n = Math.max(1, Math.floor(o.samples));
    const sampleTarget = this.sampleTarget(o.msaaSamples ?? 0);
    const sum = this.sumTarget();
    const [turnLensA, turnLensB, turnShutter] = o.rotate ?? [0, 0, 0];
    const keepAutoClear = renderer.autoClear;
    const keepTone = renderer.toneMapping;

    camera.aspect = this.width / this.height;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    const baseProjection = camera.projectionMatrix.clone();
    const basePosition = camera.position.clone();
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const lensRadius = o.lens?.radiusM ?? 0;
    const focus = Math.max(0.05, o.lens?.focusM ?? 1);

    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(sum);
    renderer.setClearColor(0x000000, 0);
    renderer.autoClear = true;
    renderer.clear(true, false, false);
    renderer.autoClear = keepAutoClear;
    renderer.toneMapping = keepTone;

    let i = 0;
    let done = false;
    const restoreCamera = () => {
      camera.position.copy(basePosition);
      camera.projectionMatrix.copy(baseProjection);
      camera.projectionMatrixInverse.copy(baseProjection).invert();
      camera.updateMatrixWorld(true);
    };

    return {
      step: () => {
        if (done) return true;
        const curAutoClear = renderer.autoClear;
        const curTone = renderer.toneMapping;
        renderer.toneMapping = THREE.NoToneMapping;

        const px = radicalInverse(i + 1, 2) - 0.5;
        const py = radicalInverse(i + 1, 3) - 0.5;
        let lx = 0;
        let ly = 0;
        if (lensRadius > 0) {
          const r = Math.sqrt(frac(radicalInverse(i + 1, 5) + turnLensA));
          const a = 2 * Math.PI * frac(radicalInverse(i + 1, 7) + turnLensB);
          lx = lensRadius * r * Math.cos(a);
          ly = lensRadius * r * Math.sin(a);
        }
        const shutter = (i + frac(radicalInverse(i + 1, 11) + turnShutter)) / n;

        const e = camera.projectionMatrix.copy(baseProjection).elements;
        e[8] += -(2 * px) / this.width - (e[0] * lx) / focus;
        e[9] += -(2 * py) / this.height - (e[5] * ly) / focus;
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        camera.position.copy(basePosition).addScaledVector(right, lx).addScaledVector(up, ly);
        camera.updateMatrixWorld(true);

        o.beforeSample?.({ index: i, count: n, shutter });

        renderer.setRenderTarget(sampleTarget);
        renderer.autoClear = true;
        renderer.render(scene, camera);

        this.quad.material = this.sumMaterial;
        this.sumMaterial.uniforms.tSample.value = sampleTarget.texture;
        this.sumMaterial.uniforms.weight.value = 1 / n;
        renderer.setRenderTarget(sum);
        renderer.autoClear = false;
        renderer.render(this.quadScene, this.quadCamera);

        restoreCamera();
        i++;
        if (i >= n) {
          done = true;
          const u = this.gradeMaterial.uniforms;
          u.tSum.value = sum.texture;
          u.exposure.value = o.grade.exposure;
          u.gain.value.set(...o.grade.gain);
          u.lift.value.set(...o.grade.lift);
          u.saturation.value = o.grade.saturation;
          u.curve.value = o.grade.toneCurve === "none" ? 0 : 1;
          this.quad.material = this.gradeMaterial;
          renderer.setRenderTarget(null);
          renderer.autoClear = true;
          renderer.render(this.quadScene, this.quadCamera);
        }
        renderer.autoClear = curAutoClear;
        renderer.toneMapping = curTone;
        return done;
      },
      abort: () => {
        if (done) return;
        done = true;
        restoreCamera();
      },
    };
  }

  dispose() {
    this.releaseTargets();
    this.sumMaterial.dispose();
    this.gradeMaterial.dispose();
    this.quad.geometry.dispose();
  }
}
