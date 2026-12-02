// The grade in a headset session (kit/04-LOOK.md, section 5: "a single grade across the project";
// kit/REQUESTS.md, row 5: "the headset path applies the grade's gain, lift and saturation").
//
// On the page a frame is drawn into the Sampler, which runs the tone curve and then gain, lift and
// saturation over the whole picture (src/core/sampler.ts). A session draws straight to the headset's two
// eyes, so there is no pass after the frame: the same sums are run at the end of every material instead,
// through three.js's own hook for a tone curve of one's own (THREE.CustomToneMapping). The order and the
// numbers are the Sampler's: the curve at the exposure, times gain, plus lift, then saturation about the
// same luma, then cut to 0..1. No lens and no extra samples in a headset (kit/04, section 4: "Depth of
// field: none in a headset").
//
// A neutral grade (gain 1, lift 0, saturation 1) changes no pixel, so then the renderer's own curve is
// used and three.js's shader text is left as it is.
// Known limit: what no material draws (the cleared background, black) gets no lift in a session.
// Proven on the page and in the headset emulator only; the emulator is not a headset.
import * as THREE from "three";

export interface HeadsetGrade {
  exposure: number;
  /** "aces" or "none". */
  toneCurve: string;
  gain: [number, number, number];
  lift: [number, number, number];
  saturation: number;
}

/** The line of three.js's shader text this file replaces. A three.js that words it otherwise stops the session loudly. */
export const CUSTOM_TONE_LINE = "vec3 CustomToneMapping( vec3 color ) { return color; }";

export const isNeutralGrade = (g: HeadsetGrade): boolean => g.gain.every((v) => v === 1) && g.lift.every((v) => v === 0) && g.saturation === 1;

const glslNumber = (v: number): string => {
  if (!Number.isFinite(v)) throw new Error(`The grade holds a number that is not finite: ${v}.`);
  const text = String(v);
  return /[.e]/.test(text) ? text : `${text}.0`;
};
const glslVec3 = (v: readonly number[]): string => `vec3( ${v.map(glslNumber).join(", ")} )`;

/** The grade as the body of three.js's CustomToneMapping, in the Sampler's order. The exposure is the renderer's toneMappingExposure. */
export const headsetGradeGlsl = (g: HeadsetGrade): string =>
  [
    "vec3 CustomToneMapping( vec3 color ) {",
    g.toneCurve === "none" ? "\tcolor = saturate( toneMappingExposure * color );" : "\tcolor = ACESFilmicToneMapping( color );",
    `\tcolor = color * ${glslVec3(g.gain)} + ${glslVec3(g.lift)};`,
    "\tfloat gradeLuma = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );",
    `\tcolor = mix( vec3( gradeLuma ), color, ${glslNumber(g.saturation)} );`,
    "\treturn saturate( color );",
    "}",
  ].join("\n");

/** What the grade does to one colour after the tone curve, in plain arithmetic: the Sampler's sums and this file's. For tests. */
export const gradeAfterCurve = (c: readonly [number, number, number], g: HeadsetGrade): [number, number, number] => {
  const lit = c.map((v, i) => v * g.gain[i] + g.lift[i]);
  const luma = 0.2126 * lit[0] + 0.7152 * lit[1] + 0.0722 * lit[2];
  return lit.map((v) => Math.min(1, Math.max(0, luma + (v - luma) * g.saturation))) as [number, number, number];
};

let installed: string | null = null;

/**
 * Sets the renderer up for a session's frames and says which tone mapping it now has. Sets the exposure too.
 * The shader text is changed once a page load; a second grade with other numbers is refused, since programs
 * already built would keep the first.
 */
export const useHeadsetGrade = (renderer: { toneMapping: THREE.ToneMapping; toneMappingExposure: number }, g: HeadsetGrade, chunks: Record<string, string> = THREE.ShaderChunk as unknown as Record<string, string>): THREE.ToneMapping => {
  renderer.toneMappingExposure = g.exposure;
  if (isNeutralGrade(g)) {
    if (g.toneCurve === "aces") renderer.toneMapping = THREE.ACESFilmicToneMapping;
    return renderer.toneMapping;
  }
  const glsl = headsetGradeGlsl(g);
  if (installed !== null && installed !== glsl) throw new Error("The headset's grade was already set with other numbers on this page load.");
  if (installed === null) {
    const text = chunks.tonemapping_pars_fragment;
    if (typeof text !== "string" || !text.includes(CUSTOM_TONE_LINE)) throw new Error("three.js's tone mapping text has no CustomToneMapping line to replace: the headset's grade cannot be set.");
    chunks.tonemapping_pars_fragment = text.replace(CUSTOM_TONE_LINE, glsl);
    installed = glsl;
  }
  renderer.toneMapping = THREE.CustomToneMapping;
  return renderer.toneMapping;
};

/** For tests only: forgets that a grade was set (the shader text is the caller's to put back). */
export const forgetHeadsetGrade = (): void => {
  installed = null;
};
