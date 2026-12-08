// B3530 (iii) red-first row: pale comb strokes under the film brows at F1.03 / D2.10 (640x480, 6x = 13.3 deg).
// Readers' boxes (ka7_m210): left x 176..222, y 199..209; right x 417..448, y 197..206 (inclusive).
// Metric: local luminance peaks in column-mean profile with prominence >= 4.0 (vs +/-2 px neighbor minima).
// Copy F1 reads: L = 0, R = 0. Pass bar: L <= 1 and R <= 1 (target 0, 0).
import { execFileSync } from "node:child_process";

const pngs = process.argv.slice(2);
if (pngs.length === 0) {
  console.error("Usage: node b3530-film-brow-strokes-row.mjs <png> [...]");
  process.exit(2);
}

const py = `
import sys, json
from PIL import Image
import numpy as np

boxes = {"L": (176, 223, 199, 210), "R": (417, 449, 197, 207)}

def count_peaks(prof, prom=4.0):
    peaks = 0
    for i in range(1, len(prof) - 1):
        if prof[i] > prof[i-1] and prof[i] >= prof[i+1]:
            lo = min(prof[max(0,i-2):i].min(), prof[i+1:min(len(prof),i+3)].min())
            if prof[i] - lo >= prom:
                peaks += 1
    return peaks

out = []
for p in sys.argv[1:]:
    arr = np.asarray(Image.open(p).convert("RGB"), dtype=float)
    lum = 0.2126*arr[:,:,0] + 0.7152*arr[:,:,1] + 0.0722*arr[:,:,2]
    res = {}
    for k, (x0, x1, y0, y1) in boxes.items():
        col = lum[y0:y1, x0:x1].mean(axis=0)
        res[k] = count_peaks(col, 4.0)
        res[k + "_d4"] = int((np.abs(np.diff(col)) >= 4.0).sum())
    ok = (res["L"] <= 1 and res["R"] <= 1)
    out.append({"file": p, "L": res["L"], "R": res["R"], "L_d4": res["L_d4"], "R_d4": res["R_d4"], "pass": ok})
print(json.dumps(out))
`;

const rows = JSON.parse(execFileSync("python3", ["-c", py, ...pngs], { encoding: "utf8" }));
let anyFail = false;
for (const r of rows) {
  const status = r.pass ? "PASS" : "RED ";
  console.log(`${status} L=${r.L} (d>=4:${r.L_d4})  R=${r.R} (d>=4:${r.R_d4})  ${r.file}`);
  if (!r.pass) anyFail = true;
}
process.exit(anyFail ? 1 : 0);
