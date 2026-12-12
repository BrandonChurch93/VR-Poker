// mostm_table.mjs -- reads /dev/shm/join1/mostm_stills/px.jsonl alone (the read after each still of the ONE start of B7050 (3)) and prints
// the head's matrix, the camera's place in the head mesh's own frame and the forecast lines M2 to M4 of mostm_words.txt, each HELD or FELL.
// It draws nothing and writes no file. use: node /dev/shm/join1/mostm_table.mjs      No line of this print is cut.
import { readFileSync } from "node:fs";
const F = "/dev/shm/join1/mostm_stills/px.jsonl";
const rows = readFileSync(F, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
const say = (s) => console.log(s); const held = (ok) => (ok ? "HELD" : "FELL");
const ROW_EYE = [-0.033391, -0.098559, 1.145566], ROW_UP = [-0.003477, 0.999942, 0.010196];   // the export's src/faces/names.ts, seatEyeInHead
const unit = (v) => { const n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; };
const deg = (a, b) => { const u = unit(a), v = unit(b); return (Math.acos(Math.min(1, Math.max(-1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) * 180) / Math.PI; };
const yawPitch = (v) => { const u = unit(v); return [(Math.atan2(u[0], u[2]) * 180) / Math.PI, (Math.asin(u[1]) * 180) / Math.PI]; };
say(`mostm_table.mjs: ${F}: ${rows.length} lines | in error ${rows.filter((r) => r.error).length} | with a head matrix ${rows.filter((r) => r.headMatrix).length} | the page's head mesh is the file's in ${rows.filter((r) => r.sameMesh).length}`);
for (const r of rows) {
  if (r.error || !r.headMatrix) { say(`   ${r.file}: NOT READ: ${r.error ?? "no matrix"}`); continue; }
  const yp = yawPitch(r.camInHead);
  say(`   ${r.file} | OPEN of 13: ${r.open} | inner end px (${r.innerPx[0].toFixed(2)}, ${r.innerPx[1].toFixed(2)}) | ring ${r.innerRadiusMm.toFixed(3)} mm`);
  say(`      the head mesh's matrixWorld (16, by columns): ${r.headMatrix.map((v) => v.toFixed(6)).join(", ")} | its parent: ${r.headParent}`);
  say(`      the node vince_head's matrixWorld: ${r.topMatrix.map((v) => v.toFixed(6)).join(", ")}`);
  say(`      the toothpick's matrixWorld: ${r.stickMatrix.map((v) => v.toFixed(6)).join(", ")} | its parent: ${r.stickParent}`);
  say(`      the camera in the head mesh's own frame: (${r.camInHead.map((v) => v.toFixed(6)).join(", ")}) m, ${r.camDistM.toFixed(4)} m from its origin; seen from the head it lies ${yp[0].toFixed(3)} degrees to the side of the front (about y) and ${yp[1].toFixed(3)} degrees up | the world's up in that frame: (${r.worldUpInHead.map((v) => v.toFixed(6)).join(", ")})`);
}
const ok = rows.filter((r) => !r.error && r.headMatrix);
let worst = 0; for (const r of ok) for (let k = 0; k < 16; k++) worst = Math.max(worst, Math.abs(r.headMatrix[k] - ok[0].headMatrix[k]));
say(`M2 (one head matrix for all 4 reads, to 1e-6): reads with a matrix ${ok.length}; the most any of the 16 numbers differs from the first read's: ${worst.toExponential(2)} : ${held(ok.length === 4 && worst <= 1e-6)}`);
const dists = ok.map((r) => r.camDistM);
say(`M3 (the camera 1.150 m, within 0.005, from the head mesh's origin): ${dists.map((d) => d.toFixed(4)).join(", ")} m (the row's eye stands ${Math.hypot(...ROW_EYE).toFixed(4)} m from it) : ${held(ok.length === 4 && dists.every((d) => Math.abs(d - 1.15) <= 0.005))}`);
const offs = ok.map((r) => Math.hypot(r.camInHead[0] - ROW_EYE[0], r.camInHead[1] - ROW_EYE[1], r.camInHead[2] - ROW_EYE[2]));
const ryp = yawPitch(ROW_EYE);
say(`M4 (the camera's place in the head's frame within 0.010 m of the row's eye (${ROW_EYE.join(", ")})): off by ${offs.map((d) => d.toFixed(4)).join(", ")} m | the angle at the head's origin between the page's eye and the row's: ${ok.map((r) => deg(r.camInHead, ROW_EYE).toFixed(3)).join(", ")} degrees | the row's eye lies ${ryp[0].toFixed(3)} degrees to the side and ${ryp[1].toFixed(3)} degrees up | the world's up in the head's frame against the row's up (${ROW_UP.join(", ")}): ${ok.map((r) => deg(r.worldUpInHead, ROW_UP).toFixed(3)).join(", ")} degrees apart : ${held(ok.length === 4 && offs.every((d) => d <= 0.010))}`);
