import { readFileSync } from "node:fs";
const a = JSON.parse(readFileSync(process.argv[2], "utf8"));
const ang = (p, q) => { const d = Math.abs(p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]); return (2 * Math.acos(Math.min(1, d)) * 180) / Math.PI; };
console.log("RAW clip steps, hand_R local/world turn from the step before:");
let p = null;
for (const r of a.raw) { if (p && p.name === r.name) console.log(`  ${r.name}@${r.step}: ${ang(r.local, p.local).toFixed(1)} / ${ang(r.world, p.world).toFixed(1)}`); p = r; }
const sip33 = a.raw.find((r) => r.name.endsWith("sip.2") && r.step === 33), lb0 = a.raw.find((r) => r.name.endsWith("lean-back.1") && r.step === 0);
console.log(`  sip.2@33 -> lean-back.1@0: ${ang(sip33.local, lb0.local).toFixed(1)} / ${ang(sip33.world, lb0.world).toFixed(1)}`);
console.log("MARKS by stage, hand_R local/world turn from the same stage 4 ticks before; and local turn from the stage before on the same tick:");
const by = new Map();
for (const m of a.marks) { if (!by.has(m.tick)) by.set(m.tick, []); by.get(m.tick).push(m); }
for (const [tick, ms] of by) {
  if ((tick - 56572) % 4 !== 0 || tick < 56556 || tick > 56588) continue;
  const was = by.get(tick - 4); if (!was) continue;
  // the last draw of the tick only (a tick may be drawn more than once)
  const last = new Map(); for (const m of ms) last.set(m.tag, m); const lastWas = new Map(); for (const m of was) lastWas.set(m.tag, m);
  let prevStage = null; const out = [];
  for (const [tag, m] of last) { const w = lastWas.get(tag); out.push(`${tag} ${w ? ang(m.local, w.local).toFixed(1) + "/" + ang(m.world, w.world).toFixed(1) : "-"}${prevStage ? ` (+${ang(m.local, prevStage.local).toFixed(1)} on the stage before)` : ""}`); prevStage = m; }
  console.log(`  ${tick} [${ms.length} marks]: ${out.join("; ")}`);
}
