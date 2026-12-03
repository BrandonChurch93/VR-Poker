// SCRATCH for the eyes' point try (M85): run by ../../m70/scratch/shoot.mjs in a scratch tree of the scene (never
// pushed), which reads the file `trials.mjs` beside itself. A trial's name is FACE_cCrR: the face, then the key's
// two numbers (`lightGroups.lamp.wide.eyesPoint`: cornea C, roughness R). Each `on` runs in the page with I (the
// page's inner things) and b (the bench); each `off` puts the man back.
import fs from "node:fs";
const presets = JSON.parse(fs.readFileSync(process.env.SAL_JSON, "utf8")).presets;
const after = (body) => `const m = I.man; if (!m.__own) m.__own = m.drawAt; m.drawAt = function (...a) { const r = m.__own.apply(m, a); (${body})(m, I); return r; };`;
const undo = `(I, b) => { const m = I.man; if (m.__own) m.drawAt = m.__own; b.rest(); }`;
// Every shape a preset names is set; a shape the rest face holds and the preset does not name goes to 0.
const whole = (set) => ({ ...Object.fromEntries(Object.keys(presets.neutral).map((k) => [k, 0])), ...set });
const shapes = (set) => `(m) => { const S = ${JSON.stringify(set)}; for (const { mesh, at } of m.head.skins) for (const n in S) if (at[n] !== undefined) mesh.morphTargetInfluences[at[n]] = S[n]; }`;
const laugh = presets["open laugh"];
export const FACES = {
  rest: "",
  smile: after(shapes({ mouthSmileLeft: 1, mouthSmileRight: 1, cheekSquintLeft: 0.9, cheekSquintRight: 0.9 })),
  laugh: after(shapes(whole(laugh))),
  // The three faults the seventh builder STATED:
  vince: `b.lookAt(-0.859, 1.2, 0);`,
  scowl: after(shapes(whole(presets.scowl))),
  laughmix: after(shapes(whole({ ...laugh, eyeWideLeft: 0, eyeWideRight: 0, eyeSquintLeft: 0.2, eyeSquintRight: 0.2, cheekSquintLeft: 1, cheekSquintRight: 1 }))),
};
const t = {};
for (const face in FACES) for (const c of [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6]) for (const r of [0, 0.02, 0.04, 0.06, 0.1]) {
  t[`${face}_c${c}r${r}`] = { on: `(I, b) => { I.point(${c}, ${r}); ${FACES[face]} return [${JSON.stringify(face)}, ${c}, ${r}]; }`, off: undo };
}
export default t;
