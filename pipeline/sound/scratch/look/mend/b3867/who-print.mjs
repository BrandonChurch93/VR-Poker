// B3867 (1): the tool's three prints side by side: no want (113a7c84 less the player's part of a53b15bd), the want as
// it ships (by the row's play), and the trial (a "who" row wants nothing). A print only.
import fs from "node:fs";
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const sets = [["no want", read("/tmp/look/mend/b3830/heldlines-nowant.json")], ["as it ships", read("/tmp/look/mend/b3783/heldlines-byplay.json")], ["who wants nothing", read("/tmp/look/mend/b3867/heldlines-who.json")]];
const moments = new Map(); for (const m of JSON.parse(fs.readFileSync("script/moments.json", "utf8")).moments) for (const e of m.entries) moments.set(e.id, m);
for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
  const x0 = sets[0][1][i];
  console.log(`seed ${x0.seed}, decode x${x0.factor}:`);
  for (const [name, rows] of sets) {
    const x = rows[i];
    const playOf = (id) => moments.get(id.replace(/^voice\//, ""))?.play ?? "?";
    const fn = {}; for (const f of x.forNothing) fn[playOf(f)] = (fn[playOf(f)] || 0) + 1;
    const heldIds = x.held.map((h) => h.id ?? h.lineId ?? h.line ?? "?");
    const hp = {}; for (const id of heldIds) hp[playOf(id)] = (hp[playOf(id)] || 0) + 1;
    console.log(`  ${name.padEnd(18)} decodes ${String(x.nightDecodes).padStart(3)}; for nothing ${String(x.forNothing.length).padStart(2)} (${Object.entries(fn).map((p) => p.join(" ")).join(", ") || "none"}); held ${String(x.held.length).padStart(3)} (${Object.entries(hp).map((p) => p.join(" ")).join(", ")}); most decoded ${x.mostMb.toFixed(2)} MB; let go while speaking ${Array.isArray(x.speakingLetGo) ? x.speakingLetGo.length : x.speakingLetGo}; never started ${Array.isArray(x.never) ? x.never.length : x.never}`);
  }
}
