import { readFileSync } from "node:fs";
const [file, man, T] = [process.argv[2], process.argv[3], Number(process.argv[4])];
const d = JSON.parse(readFileSync(file, "utf8"));
const rows = d.rows.filter((r) => r.target.man === man && r.target.tick === T && r.tick % 4 === 0).sort((a, b) => a.tick - b.tick);
const sub = (a, b) => a.map((v, i) => v - b[i]); const len = (a) => Math.hypot(...a);
const qang = (a, b) => { const dt = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]); return (2 * Math.acos(Math.min(1, dt)) * 180) / Math.PI; };
console.log(`${man} right hand, begin ${T} (seed ${d.seed} ${d.tier}); bone ${rows[0].wristName}`);
console.log("step  tick   action.variant(since)       hold mm  wrist mm  lever mm  hand's turn deg  lever x turn mm (arc)  hold less wrist mm");
for (let i = 1; i < rows.length; i++) {
  const r = rows[i], q = rows[i - 1]; const n = (r.tick - T) / 4; if (n < -4 || n > 6) continue;
  const h = len(sub(r.holdR, q.holdR)) * 1000, w = len(sub(r.wristR, q.wristR)) * 1000, lever = len(sub(r.holdR, r.wristR)) * 1000;
  const a = qang(r.quatR, q.quatR); const chord = 2 * lever * Math.sin((a * Math.PI) / 360);
  console.log(`${String(n).padStart(3)}  ${r.tick}  ${(r.action + "." + r.variant + "(" + r.actionSince + ")").padEnd(26)} ${h.toFixed(2).padStart(7)} ${w.toFixed(2).padStart(8)} ${lever.toFixed(2).padStart(8)} ${a.toFixed(1).padStart(10)} ${chord.toFixed(2).padStart(16)} ${(h - w).toFixed(2).padStart(18)}`);
}
