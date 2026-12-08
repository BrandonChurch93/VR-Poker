// node /tmp/look/tags33.mjs [--write]  (run in the clone). Changes only `tag` and `v4` of the 33 rows; prints one line each.
import fs from "node:fs";
const T = JSON.parse(fs.readFileSync("/tmp/look/tags33.json", "utf8"));
const VERB = /\b(is|was|are|were|be|been|has|have|had|do|does|did|will|would|can|could|should|won't|can't|don't|doesn't|didn't|isn't|wasn't|knows|means|wants|thinks|says|holds|gets|got|goes|went|makes|made|takes|took|gives|gave|sees|saw|loves|hates|needs|feels|likes|cares|wins|won|lost|loses)\b|\b\w+'(s|re|m|ll|d|ve)\b|n't\b/i;
const words = (t) => t.replace(/[\[\]]/g, "").split(/[^A-Za-z'’-]+/).filter(Boolean);
let text = fs.readFileSync("script/lines.json", "utf8");
const L = JSON.parse(text); const a = Array.isArray(L) ? L : L.lines;
const out = []; const back = [];
for (const [id, tag] of Object.entries(T)) {
  const r = a.find((x) => x.id === id);
  if (!r) throw new Error(id);
  if (words(tag).length > 4 || VERB.test(tag)) throw new Error(`${id} ${tag} still a clause`);
  if (!r.v4.startsWith(r.tag + " ")) throw new Error(`${id} v4 does not open with its tag`);
  const v4 = tag + r.v4.slice(r.tag.length);
  const q = (s) => JSON.stringify(s);
  const reps = [[`"tag": ${q(r.tag)},`, `"tag": ${q(tag)},`], [`"v4": ${q(r.v4)}`, `"v4": ${q(v4)}`]];
  for (const [was, is] of reps) {
    const n = text.split(was).length - 1;
    if (n !== 1) throw new Error(`${id}: ${was} stands ${n} times`);
    text = text.replace(was, () => is);
    back.push([is, was]);
  }
  out.push(`- ${id}: tag before ${q(r.tag)}, after ${q(tag)}; saves ${r.tag.length - tag.length} characters`);
}
for (const [is] of back) if (text.split(is).length - 1 !== 1) console.log("NOT UNIQUE AFTER:", is);
console.log(out.join("\n"));
fs.writeFileSync("/tmp/look/tags33.back.json", JSON.stringify(back, null, 1));
if (process.argv.includes("--write")) { fs.writeFileSync("script/lines.json", text); console.log("written"); }
