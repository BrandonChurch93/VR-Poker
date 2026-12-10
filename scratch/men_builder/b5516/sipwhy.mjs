import { readFileSync } from "node:fs";
const [f, lo, hi] = [process.argv[2], Number(process.argv[3] ?? -2), Number(process.argv[4] ?? 2)];
const a = JSON.parse(readFileSync(f, "utf8"));
const d = (p, q) => (p && q ? (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) * 1000).toFixed(1) : "-");
for (const c of a) {
  console.log("== " + c.label);
  let prev = null;
  for (const r of c.rows) {
    const at = r.stage.at;
    const g = r.stage.guard;
    // the move of each hand between drawn steps at each stage of the drawer (L / R)
    const mv = prev ? ["beforeGlass", "afterGlass", "afterMoney", "end"].map((n) => `${n} ${d(at[n]?.[0], prev[n]?.[0])}/${d(at[n]?.[1], prev[n]?.[1])}`).join(", ") : "";
    if (r.step >= lo && r.step <= hi) console.log(r.step, "guard", g ? `toward ${typeof g.towardGrip === "number" ? g.towardGrip.toFixed(3) : g.towardGrip} just ${g.justCut} mixed ${g.sipMixed}` : "none", "| step L/R:", mv, "| drawn hand_L", r.mm.hand_L, "hand_R", r.mm.hand_R);
    prev = at;
  }
}
