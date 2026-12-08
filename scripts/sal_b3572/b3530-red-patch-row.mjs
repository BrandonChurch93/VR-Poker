// B3530 (i) red-first row: dark-red patch on the film right upper lid's edge
// over the eyeball at F1.03 / D2.10 (640x480, 6x = 13.3 deg).
// Readers' box: x 402..412, y 220..224 (inclusive).
// Red criterion: dark saturated red matching readers' (162, 66, 50):
//   100 <= R <= 190, G <= 82, B <= 64, R - G >= 75, R - B >= 85.
// Pass bar: count === 0.
import { execFileSync } from "node:child_process";

const pngs = process.argv.slice(2);
if (pngs.length === 0) {
  console.error("Usage: node b3530-red-patch-row.mjs <png> [...]");
  process.exit(2);
}

const py = `
import sys, json
from PIL import Image
import numpy as np

out = []
for p in sys.argv[1:]:
    arr = np.asarray(Image.open(p).convert("RGB"), dtype=np.int32)
    box = arr[220:225, 402:413]
    r, g, b = box[:,:,0], box[:,:,1], box[:,:,2]
    m = (r >= 100) & (r <= 190) & (g <= 82) & (b <= 64) & ((r - g) >= 75) & ((r - b) >= 85)
    cnt = int(m.sum())
    mean = [round(float(box[m][:,i].mean()), 1) for i in range(3)] if cnt > 0 else None
    out.append({"file": p, "count": cnt, "mean_rgb": mean, "pass": cnt == 0})
print(json.dumps(out))
`;

const rows = JSON.parse(execFileSync("python3", ["-c", py, ...pngs], { encoding: "utf8" }));
let anyFail = false;
for (const r of rows) {
  const status = r.pass ? "PASS" : "RED ";
  const rgb = r.mean_rgb ? ` meanRGB=(${r.mean_rgb.join(",")})` : "";
  console.log(`${status} count=${r.count}${rgb}  ${r.file}`);
  if (!r.pass) anyFail = true;
}
process.exit(anyFail ? 1 : 0);
