import { describe, it, expect } from "vitest";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");

type ShapeRow = {
  name: string;
  filmSkinMm: number;
  roughSkinMm: number;
  skinRatio: number;
  filmAllMm: number;
  roughAllMm: number;
  allRatio: number;
  roughMaxPart: number;
};

let cachedRows: ShapeRow[] | null = null;

function measureAll68Shapes(): ShapeRow[] {
  if (cachedRows) return cachedRows;
  const py = `
import json, struct, sys
import numpy as np

def load(p):
    b = open(p, "rb").read()
    jlen = struct.unpack_from("<I", b, 12)[0]
    g = json.loads(b[20:20+jlen])
    boff = 20 + jlen + 8
    def acc(idx):
        a = g["accessors"][idx]
        dt = {5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}[a["componentType"]]
        nc = {"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}[a["type"]]
        if "bufferView" in a:
            bv = g["bufferViews"][a["bufferView"]]
            off = boff + bv.get("byteOffset",0) + a.get("byteOffset",0)
            arr = np.frombuffer(b, dtype=dt, count=a["count"]*nc, offset=off).copy()
            arr = arr.reshape(-1, nc) if nc > 1 else arr
        else:
            arr = np.zeros((a["count"], nc) if nc > 1 else a["count"], dtype=dt)
        if "sparse" in a:
            sp = a["sparse"]
            ibv = g["bufferViews"][sp["indices"]["bufferView"]]
            ioff = boff + ibv.get("byteOffset",0) + sp["indices"].get("byteOffset",0)
            idt = {5121:np.uint8,5123:np.uint16,5125:np.uint32}[sp["indices"]["componentType"]]
            indices = np.frombuffer(b, dtype=idt, count=sp["count"], offset=ioff)
            vbv = g["bufferViews"][sp["values"]["bufferView"]]
            voff = boff + vbv.get("byteOffset",0) + sp["values"].get("byteOffset",0)
            vals = np.frombuffer(b, dtype=dt, count=sp["count"]*nc, offset=voff)
            if nc > 1: vals = vals.reshape(-1, nc)
            arr[indices] = vals
        return arr
    m = next(m for m in g["meshes"] if "jawOpen" in m.get("extras",{}).get("targetNames",[]))
    prim = m["primitives"][0]
    part = acc(prim["attributes"]["_PART"]).ravel().astype(int)
    tnames = m["extras"]["targetNames"]
    targets = {tnames[i]: acc(prim["targets"][i]["POSITION"]) for i in range(len(tnames))}
    return part, tnames, targets

fpart, fnames, ft = load(sys.argv[1])
rpart, rnames, rt = load(sys.argv[2])
rows = []
for name in fnames:
    fm = np.linalg.norm(ft[name], axis=1) * 1000.0
    rm = np.linalg.norm(rt[name], axis=1) * 1000.0
    f0 = float(fm[fpart == 0].max())
    r0 = float(rm[rpart == 0].max())
    fa = float(fm.max())
    ra = float(rm.max())
    ri = int(np.argmax(rm))
    rows.append({
        "name": name,
        "filmSkinMm": round(f0, 3),
        "roughSkinMm": round(r0, 3),
        "skinRatio": round(r0 / f0, 4) if f0 > 0.05 else 1.0,
        "filmAllMm": round(fa, 3),
        "roughAllMm": round(ra, 3),
        "allRatio": round(ra / fa, 4) if fa > 0.05 else 1.0,
        "roughMaxPart": int(rpart[ri]),
    })
print(json.dumps(rows))
`;
  const film = path.join(ROOT, "public/assets/men/sal-head.film.glb");
  const rough = path.join(ROOT, "public/assets/men/sal-head.rough.glb");
  const out = execFileSync("python3", ["-c", py, film, rough], { encoding: "utf8" });
  cachedRows = JSON.parse(out.trim()) as ShapeRow[];
  return cachedRows;
}

describe("B2474 (5): Sal rough head skin (_PART=0) morph-target travel parity with film", () => {
  it("keeps all 68 shapes on head skin (_PART=0) at or under 1.05x of film (no skin shape over +5%)", () => {
    const rows = measureAll68Shapes();
    const over = rows.filter((r) => r.filmSkinMm > 0.5 && r.skinRatio > 1.05);
    const keyNames = ["eyeSquintRight", "mouthUpperUpLeft", "jawOpen", "browInnerUp"];
    for (const k of keyNames) {
      const r = rows.find((x) => x.name === k)!;
      console.log(
        `MEASURED B2474(5) ${r.name}: skin film=${r.filmSkinMm.toFixed(2)}mm rough=${r.roughSkinMm.toFixed(2)}mm (${r.skinRatio.toFixed(4)}x) | all film=${r.filmAllMm.toFixed(2)}mm rough=${r.roughAllMm.toFixed(2)}mm (${r.allRatio.toFixed(4)}x, maxPart=${r.roughMaxPart})`,
      );
    }
    expect(
      over.map((r) => `${r.name}: ${r.roughSkinMm}mm vs ${r.filmSkinMm}mm (${r.skinRatio}x)`),
      "skin shapes exceeding 1.05x film travel",
    ).toEqual([]);
  });

  it("B2373 / B2474 (5): holds lower neck-stub lateral half-width <= 75 mm below local y -0.195 on both tiers", () => {
    const py = `
import json, struct, sys
import numpy as np
out = {}
for label, p in [("film", sys.argv[1]), ("rough", sys.argv[2])]:
    b = open(p, "rb").read()
    jl = struct.unpack_from("<I", b, 12)[0]
    g = json.loads(b[20:20+jl]); bd = b[28+jl:]
    m = next(m for m in g["meshes"] if "jawOpen" in m.get("extras",{}).get("targetNames",[]))
    pr = m["primitives"][0]
    def acc(idx):
        a = g["accessors"][idx]; bv = g["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset",0) + a.get("byteOffset",0)
        nc = {"SCALAR":1,"VEC3":3}[a["type"]]
        arr = np.frombuffer(bd, dtype="<f4", count=a["count"]*nc, offset=off)
        return arr.reshape(-1, nc) if nc > 1 else arr
    pos = acc(pr["attributes"]["POSITION"])
    part = acc(pr["attributes"]["_PART"]).ravel().astype(int)
    mask = (part == 0) & (pos[:, 1] <= -0.195)
    out[label] = round(float(np.abs(pos[mask, 0]).max() * 1000.0), 2)
print(json.dumps(out))
`;
    const film = path.join(ROOT, "public/assets/men/sal-head.film.glb");
    const rough = path.join(ROOT, "public/assets/men/sal-head.rough.glb");
    const res = JSON.parse(execFileSync("python3", ["-c", py, film, rough], { encoding: "utf8" }).trim()) as {
      film: number;
      rough: number;
    };
    console.log(`MEASURED B2373/B2474(5) neck stub max|x| (y <= -0.195): film=${res.film}mm, rough=${res.rough}mm`);
    expect(res.film, "film neck stub max|x| (mm)").toBeLessThanOrEqual(75);
    expect(res.rough, "rough neck stub max|x| (mm)").toBeLessThanOrEqual(75);
  });
});
