// faces_six.mjs -- the read of the lead's B7125 (3); faces_six_words.txt (pushed before this file was written). By file only:
// for Vince's performance files (public/faces/<row id>.json, format 1) the greatest value of each shape that steps points of
// the upper teeth. It opens files for reading only and writes nothing; it prints. No line is cut.
// use: timeout 20 node /dev/shm/join1/faces_six.mjs <dir of public/faces> [<dir> ...]
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const BOTH = ["mouthRollUpper", "mouthRollLower", "viseme_U", "mouthLeft", "mouthRight", "viseme_FF"];
const ROUGH = ["jawLeft", "mouthFunnel", "mouthPucker", "viseme_CH", "jawOpen", "mouthDimpleRight", "mouthDimpleLeft", "mouthSmileLeft", "mouthSmileRight", "cheekSquintLeft", "cheekSquintRight", "vince_toothpickBite"];
for (const dir of process.argv.slice(2)) {
  const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  const got = new Map([...BOTH, ...ROUGH].map((n) => [n, { has: 0, rises: 0, top: 0, file: "none", frame: -1, held: 0 }]));
  let vince = 0, unread = 0; const men = new Map();
  for (const f of files) {
    let j; try { j = JSON.parse(readFileSync(join(dir, f), "utf8")); } catch { unread++; continue; }
    if (!j || typeof j !== "object" || !j.curves) { unread++; continue; }
    men.set(j.man, (men.get(j.man) ?? 0) + 1);
    if (j.man !== "Vince") continue;
    vince++;
    for (const [name, g] of got) {
      const c = j.curves[name]; if (c === undefined) continue;
      g.has++;
      let top = 0, frame = 0;
      if (typeof c === "number") { top = c; frame = 0; if (c > 0) g.held++; }
      else { const b = Buffer.from(c, "base64"); for (let i = 0; i < b.length; i++) if (b[i] > top) { top = b[i]; frame = i; } }
      if (top > 0) g.rises++;
      if (top > g.top) { g.top = top; g.file = f; g.frame = frame; }
    }
  }
  console.log(`######## ${dir}: ${files.length} files ending .json, ${unread} without curves (index and the like), by man: ${[...men].map(([m, n]) => `${m} ${n}`).join(", ")}; Vince's ${vince}`);
  for (const [kind, names] of [["steps upper teeth on BOTH tiers", BOTH], ["steps upper teeth on the rough alone", ROUGH]])
    for (const n of names) { const g = got.get(n); console.log(`   ${n} (${kind}): a curve in ${g.has} of Vince's ${vince} files, above 0 in ${g.rises} (held above 0 in ${g.held}) | the greatest value ${g.top} of 255 = ${(g.top / 255).toFixed(3)} | in ${g.file}, frame ${g.frame}`); }
}
