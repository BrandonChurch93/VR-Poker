p='/tmp/wt/src/scenes/table/letgo.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a)
    s=s.replace(a,b)
rep("const slideWay = (st: readonly Standing[], from: Flat, to: Flat, r: number): Flat[] | null => {",
"""let WAY_KIND = "";
let WAY_CELLS = 0;
let WAY_T: number[] = [];
let WAY_LEGS = 0;
let WAY_SAMPLES = 0;
let WAY_N = 0;
const slideWay = (st: readonly Standing[], from: Flat, to: Flat, r: number): Flat[] | null => {
  WAY_KIND = "";
  WAY_CELLS = 0;
  WAY_LEGS = 0;
  WAY_SAMPLES = 0;
  WAY_T = [performance.now()];
  const w = slideWay0(st, from, to, r);
  const t1 = performance.now();
  const ms = t1 - WAY_T[0];
  const ph: number[] = [];
  for (let i = 1; i < WAY_T.length; i++) ph.push(WAY_T[i] - WAY_T[i - 1]);
  ph.push(t1 - WAY_T[WAY_T.length - 1]);
  WAY_N++;
  console.log(["WAYROW", WAY_N, WAY_KIND, ms.toFixed(3), WAY_CELLS, st.length, WAY_LEGS, WAY_SAMPLES, w ? w.length : -1, ph.map((v) => v.toFixed(3)).join("/"), WAY_KIND === "straight" ? "" : (new Error().stack ?? "").split("\\n").slice(2, 4).map((l) => l.trim().split(" ")[1]).join("<"), `${from[0].toFixed(4)},${from[1].toFixed(4)}>${to[0].toFixed(4)},${to[1].toFixed(4)} r ${r.toFixed(4)} way ${JSON.stringify(w)} from ${JSON.stringify(from)} to ${JSON.stringify(to)} r ${r}`].join("\\t"));
  return w;
};
const slideWay0 = (st: readonly Standing[], from: Flat, to: Flat, r: number): Flat[] | null => {""")
rep("  if (legClear(from, to)) return [to];\n  const g = LET_GO.gridM;","  if (legClear(from, to)) { WAY_KIND = \"straight\"; return [to]; }\n  WAY_T.push(performance.now());\n  const g = LET_GO.gridM;")
rep("    for (let i = 0; i <= steps; i++) {\n      const x = a[0] + ((b[0] - a[0]) * i) / steps;\n      const z = a[1] + ((b[1] - a[1]) * i) / steps;\n      if (Math.hypot(x, z) + r > TABLE.feltRadius + 1e-9) return false;","    WAY_LEGS++;\n    for (let i = 0; i <= steps; i++) {\n      WAY_SAMPLES++;\n      const x = a[0] + ((b[0] - a[0]) * i) / steps;\n      const z = a[1] + ((b[1] - a[1]) * i) / steps;\n      if (Math.hypot(x, z) + r > TABLE.feltRadius + 1e-9) return false;")
rep("    if (known !== 0) return known === 1;\n    const x = ix * g;","    if (known !== 0) return known === 1;\n    WAY_CELLS++;\n    const x = ix * g;")
rep("  if (!a || !b) return null;\n  // SHUT IN","  WAY_T.push(performance.now());\n  if (!a || !b) { WAY_KIND = \"no cell near an end\"; return null; }\n  // SHUT IN")
rep("    if (!joined && at >= line.length) return null;\n  }","    if (!joined && at >= line.length) { WAY_KIND = \"shut in\"; return null; }\n  }\n  WAY_T.push(performance.now());")
rep("  if (!found) return null;\n  const cells: Flat[] = [];","  WAY_T.push(performance.now());\n  if (!found) { WAY_KIND = \"searched, no way\"; return null; }\n  WAY_KIND = \"searched, a way\";\n  const cells: Flat[] = [];")
open(p,'w').write(s)
