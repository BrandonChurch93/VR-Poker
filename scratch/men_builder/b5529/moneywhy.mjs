import { readFileSync } from "node:fs";
const lo = Number(process.argv[4] ?? 81784), hi = Number(process.argv[5] ?? 81792);
const d = (p, q) => (p && q ? (1000 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])).toFixed(2) : "-");
for (const [tag, f] of [["NEW", process.argv[2]], ["OLD", process.argv[3]]]) {
  const a = JSON.parse(readFileSync(f, "utf8"));
  const by = new Map();
  for (const m of a.mw) { if (!by.has(m.tick)) by.set(m.tick, []); by.get(m.tick).push(m); }
  // the last draw of a tick only
  const last = (t, name) => { const ms = (by.get(t) ?? []).filter((m) => m.tag === name); return ms[ms.length - 1]; };
  console.log(`${tag} (${(by.get(lo) ?? []).filter((m) => m.tag === "beforeMoney").length} draws a tick)`);
  for (let t = lo; t <= hi; t++) {
    const b = last(t, "beforeMoney"), a2 = last(t, "afterMoney"), b0 = last(t - 1, "beforeMoney"), a0 = last(t - 1, "afterMoney"), w = last(t, "way"), mix = last(t, "mix"), g = last(t, "guard");
    if (!b || !a2) continue;
    const f3 = (x) => x.map((v) => (Math.abs(v) < 1e-9 ? "0" : v.toFixed(4))).join(" ");
    console.log(`  ${t}${t % 4 === 0 ? " STEP" : "     "} hand_R step before the money ${d(b.handR, b0?.handR)} mm, after it ${d(a2.handR, a0?.handR)} mm; the money lays ${d(a2.handR, b.handR)} mm | lastStep ${w?.lastStep} on a way: ${w ? w.way.map((m) => `${m.id} share ${m.share.toFixed(3)} end ${m.end}`).join(", ") || "none" : "?"}${w && w.moneyWay.length !== w.way.length ? ` (of ${w.moneyWay.map((m) => m.id + " end " + m.end).join(", ")})` : ""} | mix [${mix ? f3(mix.mix) : "-"}] was [${mix ? f3(mix.was) : "-"}] in a box ${mix ? mix.inBox : "-"}${g ? ` guard ${g.hi.toFixed(4)}` : ""}`);
  }
}
