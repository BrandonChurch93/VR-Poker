import { readFileSync } from "node:fs";
const [file, man, T, side] = [process.argv[2], process.argv[3], Number(process.argv[4]), process.argv[5] ?? "R"];
const d = JSON.parse(readFileSync(file, "utf8"));
const rows = d.rows.filter((r) => r.target.man === man && r.target.tick === T && r.tick % 4 === 0).sort((a, b) => a.tick - b.tick);
const sub = (a, b) => a.map((v, i) => v - b[i]); const len = (a) => Math.hypot(...a); const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const ang = (a, b) => (len(a) < 1e-9 || len(b) < 1e-9 ? NaN : (Math.acos(Math.max(-1, Math.min(1, dot(a, b) / len(a) / len(b)))) * 180) / Math.PI);
console.log(`${man} ${side} begin ${T} (seed ${d.seed} ${d.tier}); wrist bone ${rows[0].wristName}`);
console.log("step  tick    action.variant(since)        hold mm  wrist mm  lever mm  hold turn deg  wrist turn deg");
let ph = null, pw = null;
for (let i = 1; i < rows.length; i++) {
  const r = rows[i], q = rows[i - 1];
  const h = sub(r["hold" + side], q["hold" + side]), w = sub(r["wrist" + side], q["wrist" + side]);
  const lever = len(sub(r["hold" + side], r["wrist" + side]));
  const n = (r.tick - T) / 4;
  if (n >= -4 && n <= 7) console.log(`${String(n).padStart(3)}  ${r.tick}  ${(r.action + "." + r.variant + "(" + r.actionSince + ")").padEnd(26)} ${(len(h) * 1000).toFixed(2).padStart(7)} ${(len(w) * 1000).toFixed(2).padStart(8)} ${(lever * 1000).toFixed(2).padStart(8)} ${ph ? ang(ph, h).toFixed(1).padStart(10) : "".padStart(10)} ${pw ? ang(pw, w).toFixed(1).padStart(12) : ""}`);
  ph = h; pw = w;
}
