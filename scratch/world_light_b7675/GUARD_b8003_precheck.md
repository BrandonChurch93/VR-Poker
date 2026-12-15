# B8003 5(c) Default: Smallest 15-Sum Pre-Start Guard (On Paper)
```js
import { createHash as h } from "node:crypto"; import { readFileSync as r } from "node:fs"; import { resolve as p } from "node:path";
export const guard = (root, commit, lp) => { console.log("TREE", commit, root);
  for (const [f, w] of Object.entries(JSON.parse(r(p(root, "pipeline/look/film-lab-record.json"), "utf8")).sha256)) {
    const g = h("sha256").update(r(p(root, f))).digest("hex"); const ok = f === "src/world/lights.ts" && lp ? g.startsWith(lp) : g === w;
    console.log(ok ? "OK" : "DIFF", f, g.slice(0, 10)); if (!ok) process.exit(1); } };
```
