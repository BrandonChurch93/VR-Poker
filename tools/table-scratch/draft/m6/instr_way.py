p='/tmp/wt/src/scenes/table/letgo.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("const slideWay = (st: readonly Standing[], from: Flat, to: Flat, r: number): Flat[] | null => {",
"""let WAY_KIND = "";
let WAY_CELLS = 0;
const slideWay = (st: readonly Standing[], from: Flat, to: Flat, r: number): Flat[] | null => {
  WAY_KIND = "";
  WAY_CELLS = 0;
  const t0 = performance.now();
  const w = slideWay0(st, from, to, r);
  const ms = performance.now() - t0;
  const log = (globalThis as unknown as { __WAY?: { kind: string; ms: number; cells: number; who: string }[] }).__WAY;
  if (log) log.push({ kind: WAY_KIND, ms, cells: WAY_CELLS, who: WAY_KIND === "straight" ? "" : (new Error().stack ?? "").split("\\n").slice(2, 4).map((l) => l.trim().split(" ")[1]).join("<") });
  return w;
};
const slideWay0 = (st: readonly Standing[], from: Flat, to: Flat, r: number): Flat[] | null => {""")
rep("  if (legClear(from, to)) return [to];\n  const g = LET_GO.gridM;","  if (legClear(from, to)) { WAY_KIND = \"straight\"; return [to]; }\n  const g = LET_GO.gridM;")
rep("    if (known !== 0) return known === 1;\n    const x = ix * g;","    if (known !== 0) return known === 1;\n    WAY_CELLS++;\n    const x = ix * g;")
rep("  if (!a || !b) return null;\n  // SHUT IN","  if (!a || !b) { WAY_KIND = \"no cell near an end\"; return null; }\n  // SHUT IN")
rep("    if (!joined && at >= line.length) return null;","    if (!joined && at >= line.length) { WAY_KIND = \"shut in\"; return null; }")
rep("  if (!found) return null;\n  const cells: Flat[] = [];","  if (!found) { WAY_KIND = \"searched, no way\"; return null; }\n  WAY_KIND = \"searched, a way\";\n  const cells: Flat[] = [];")
open(p,'w').write(s)
