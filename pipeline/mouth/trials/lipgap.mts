// lipgap.ts <label=head.glb> <label=head.glb> ... (run from a laid tree: cd /tmp/wt231 && node_modules/.bin/tsx /tmp/mi/lipgap.ts ...)
// B3824 (3): which points decide Sal's laugh "lip gap" and "mouth opening delta" in tests/faces.sheet-reader.ts's measureMouth, on each head named, at the
// pose tests/faces.laugh-squeeze.test.ts reads (F1.03, tick 160, its PEAK_SOUND). The sets are built here by the reader's own lines (copied, not changed:
// the middle column |x| < 8 mm, skin only where the head carries _PART, the jaw's share by jawOpen's y), the reader's own numbers are printed beside for a
// check that the copy reads the same, and the deciding points are printed with their place at rest and at the pose. For every head after the first, each
// LIPGAP_JSON=<path stem> writes each head's two front sets (x, rest y, pose y, point) for a plot (lipgap_plot.py). For every head after the first, each
// deciding point is also looked up in the first head by its place at rest (nearest point), and that point's y at the pose there is printed: a point that
// is in one head and not the other, or that moves differently, shows in that line. Reads files only; changes nothing.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const T = process.cwd();
const { config } = await import(resolve(T, "src/core/config.ts"));
const { emptyWorld } = await import(resolve(T, "src/core/world.ts"));
const { faceAt } = await import(resolve(T, "src/faces/face.ts"));
const { readPerformance } = await import(resolve(T, "src/faces/performance.ts"));
const { deformMesh, loadHeadPictureReader } = await import(resolve(T, "tests/faces.sheet-reader.ts"));
const man = "Sal", lineId = "F1.03";
const world = emptyWorld(config, 1987); const startTick = 120, endTick = 300;
world.talk.speaking.push({ lineId, speaker: man, what: "cue", startTick, endTick, cutTick: null, momentId: null });
Object.assign(world.men[man], { lineId, lineSince: startTick, lineUntil: endTick, action: "laugh", actionSince: startTick, actionUntil: endTick });
const perf = readPerformance(JSON.parse(readFileSync(resolve(T, `public/faces/${lineId}.json`), "utf8")));
const face = faceAt({ man, world, tick: startTick + 40, config, performance: perf, laughSound: { seconds: 3.0, bursts: [[0.15, 2.4]], level30: Array(90).fill(-10) }, body: { laugh: { since: startTick, until: endTick, open: 1 } } });
console.log("shapes over 0.01 at the pose: " + Object.entries(face.shapes).filter(([, v]) => Math.abs(v as number) > 0.01).map(([k, v]) => `${k} ${(v as number).toFixed(3)}`).join(", "));
const f = (v: number) => (v * 1000).toFixed(2);
let first: any = null;
for (const a of process.argv.slice(2)) {
  const [label, path] = a.split("="); const reader = loadHeadPictureReader(resolve(path)); const head = reader.head; const pos = deformMesh(head, face.shapes); const base = head.base;
  const m = reader.measureMouth(pos); const eyes = reader.measureBothEyes(pos); const ecy = (eyes.L.rest.ecy + eyes.R.rest.ecy) / 2; const iod = reader.iodMm;
  let minZ = Infinity, maxZ = -Infinity; for (let i = 0; i < base.length; i += 3) { const z = base[i + 2]; if (z < minZ) minZ = z; if (z > maxZ) maxZ = z; }
  const zMid = (minZ + maxZ) / 2; const jawD = head.targets.get("jawOpen"); const upSkin: number[] = [], loSkin: number[] = []; let nPiece = 0;
  for (let i = 0; i < base.length; i += 3) {
    const rx = base[i], ry = base[i + 1], rz = base[i + 2];
    if (Math.abs(rx) >= 0.008 || ry >= ecy - 0.045 || ry <= ecy - 0.145 || rz <= zMid + 0.04) continue;
    if (head.part && head.part[i / 3] !== 0) { nPiece++; continue; }
    const jdy = jawD ? jawD[i + 1] : 0; if (jdy > -0.004) upSkin.push(i); if (jdy < -0.008) loSkin.push(i);
  }
  const uSeam = upSkin.filter((i) => base[i + 1] < ecy - 0.060); let lMaxZ = -Infinity; for (const i of loSkin) if (base[i + 2] > lMaxZ) lMaxZ = base[i + 2];
  const lFront = loSkin.filter((i) => base[i + 2] > lMaxZ - 0.006); const lRestY = Math.max(...lFront.map((i) => base[i + 1]));
  const uFront = uSeam.filter((i) => base[i + 2] > lMaxZ - 0.006 && base[i + 1] >= lRestY - 0.002); const uRestY = Math.min(...uFront.map((i) => base[i + 1]));
  const uOuter = uFront.filter((i) => base[i + 1] >= uRestY + 0.005 && base[i + 1] <= uRestY + 0.014);
  const lOuter = loSkin.filter((i) => base[i + 2] > lMaxZ - 0.010 && base[i + 1] <= lRestY - 0.005 && base[i + 1] >= lRestY - 0.016);
  const avg = (arr: Float32Array, idx: number[]) => idx.reduce((s, i) => s + arr[i + 1], 0) / idx.length;
  const uP = uFront.reduce((b, i) => (pos[i + 1] < pos[b + 1] ? i : b), uFront[0]); const lP = lFront.reduce((b, i) => (pos[i + 1] > pos[b + 1] ? i : b), lFront[0]);
  const uR = uFront.reduce((b, i) => (base[i + 1] < base[b + 1] ? i : b), uFront[0]); const lR = lFront.reduce((b, i) => (base[i + 1] > base[b + 1] ? i : b), lFront[0]);
  const gap = (pos[uP + 1] - pos[lP + 1]) * 1000, gapRest = (uRestY - lRestY) * 1000;
  const dOpen = ((avg(pos, uOuter) - avg(pos, lOuter)) - (avg(base, uOuter) - avg(base, lOuter))) * 1000;
  console.log(`\n${label}: ${path}\n  points ${base.length / 3}, _PART ${head.part ? "carried" : "not carried"}, piece's points left out of the column ${nPiece}; IOD ${iod.toFixed(3)} mm; eyes' y ${f(ecy)} mm; lMaxZ ${f(lMaxZ)} mm`);
  console.log(`  sets: upSkin ${upSkin.length}, loSkin ${loSkin.length}, uSeam ${uSeam.length}, uFront ${uFront.length}, lFront ${lFront.length}, uOuter ${uOuter.length}, lOuter ${lOuter.length}`);
  console.log(`  the reader's own: gap ${m.mouthGapIod.toFixed(4)} IOD (${m.mouthGapMm.toFixed(2)} mm), rest gap ${m.mouthGapRestMm.toFixed(2)} mm, opening ${m.dMouthOpenIod.toFixed(4)} IOD (${m.dMouthOpenMm.toFixed(2)} mm)`);
  console.log(`  this copy:        gap ${(gap / iod).toFixed(4)} IOD (${gap.toFixed(2)} mm), rest gap ${gapRest.toFixed(2)} mm, opening ${(dOpen / iod).toFixed(4)} IOD (${dOpen.toFixed(2)} mm)`);
  const P = (n: string, i: number) => `  ${n}: point ${i / 3}, rest x ${f(base[i])} y ${f(base[i + 1])} z ${f(base[i + 2])} mm; pose y ${f(pos[i + 1])} z ${f(pos[i + 2])} mm; jawOpen's y ${f(jawD[i + 1])} mm`;
  const near = (i: number) => { if (!first) return ""; let b = -1, bd = Infinity; const fb = first.base; for (let k = 0; k < fb.length; k += 3) { const d = (fb[k] - base[i]) ** 2 + (fb[k + 1] - base[i + 1]) ** 2 + (fb[k + 2] - base[i + 2]) ** 2; if (d < bd) { bd = d; b = k; } }
    return `\n      in ${first.label}: nearest point ${b / 3} at ${(Math.sqrt(bd) * 1000).toFixed(3)} mm, pose y ${f(first.pos[b + 1])} mm (here less there ${((pos[i + 1] - first.pos[b + 1]) * 1000).toFixed(2)} mm), in its uFront ${first.uFront.includes(b)}, in its lFront ${first.lFront.includes(b)}`; };
  console.log(P("upper lip's lowest at the pose (decides the gap)", uP) + near(uP)); console.log(P("lower lip's highest at the pose (decides the gap)", lP) + near(lP));
  console.log(P("upper lip's lowest at rest", uR) + near(uR)); console.log(P("lower lip's highest at rest", lR) + near(lR));
  console.log(`  outer sets' mean y: upper rest ${f(avg(base, uOuter))} pose ${f(avg(pos, uOuter))}; lower rest ${f(avg(base, lOuter))} pose ${f(avg(pos, lOuter))} mm`);
  if (process.env.LIPGAP_JSON) writeFileSync(`${process.env.LIPGAP_JSON}.${label}.json`, JSON.stringify({ iod, u: uFront.map((i) => [base[i], base[i + 1], pos[i + 1], i / 3]), l: lFront.map((i) => [base[i], base[i + 1], pos[i + 1], i / 3]) }));
  if (first) { // the first head's deciding points, looked up here
    const back = (n: string, i: number, set: number[]) => { let b = -1, bd = Infinity; for (let k = 0; k < base.length; k += 3) { const d = (base[k] - first.base[i]) ** 2 + (base[k + 1] - first.base[i + 1]) ** 2 + (base[k + 2] - first.base[i + 2]) ** 2; if (d < bd) { bd = d; b = k; } }
      console.log(`  ${first.label}'s ${n} (point ${i / 3}, pose y ${f(first.pos[i + 1])}): nearest here point ${b / 3} at ${(Math.sqrt(bd) * 1000).toFixed(3)} mm, _PART ${head.part ? head.part[b / 3] : "none"}, pose y ${f(pos[b + 1])} mm, in this head's set ${set.includes(b)}`); };
    back("upper lip's lowest at the pose", first.uP, uFront); back("lower lip's highest at the pose", first.lP, lFront); back("upper lip's lowest at rest", first.uR, uFront); back("lower lip's highest at rest", first.lR, lFront);
  } else first = { label, base, pos, uFront, lFront, uP, lP, uR, lR };
}
