import { LAUGH_MIX_BY_MAN } from "/tmp/vh/join/src/faces/live";
import { deformMesh, loadHeadPictureReader } from "/tmp/vh/join/tests/faces.sheet-reader";
const v = LAUGH_MIX_BY_MAN.Vince; const peak: Record<string, number> = { ...v.hold };
for (const [k, val] of Object.entries(v.pulse)) peak[k] = (peak[k] ?? 0) + (val as number);
console.log("peak", JSON.stringify(peak));
for (const dir of process.argv.slice(2)) for (const tier of ["film", "rough"]) {
  try { const r = loadHeadPictureReader(`${dir}/vince-head.${tier}.glb`); const m: any = r.measureMouth(deformMesh(r.head, peak));
    const m28: any = r.measureMouth(deformMesh(r.head, { ...peak, jawOpen: 0.28 }));
    console.log(dir, tier, "mouthGapIod", m.mouthGapIod.toFixed(4), "at jawOpen 0.28", m28.mouthGapIod.toFixed(4), JSON.stringify(Object.fromEntries(Object.entries(m).filter(([k, x]) => typeof x === "number").map(([k, x]) => [k, +(x as number).toFixed(4)]))).slice(0, 400)); } catch (e) { console.log(dir, tier, "ERR", String(e).slice(0, 200)); }
}
