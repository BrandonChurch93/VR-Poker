import { describe, expect, it } from "vitest";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");

type K4BrowStats = {
  filmCrumbsDark: number;
  filmCrumbsMinLum: number;
  filmCrumbsSkinMed: number;
  filmFlapDark: number;
  filmFlapMinLum: number;
  roughCrumbsDark: number;
  roughCrumbsMinLum: number;
  roughCrumbsSkinMed: number;
  filmRightDotDark: number;
  filmRightDotMinLum: number;
  filmRightDotSkinMed: number;
  roughRightDotDark: number;
  roughRightDotMinLum: number;
  roughRightDotSkinMed: number;
};

function measureK4Brows(): K4BrowStats {
  const filmPath = path.join(ROOT, "public/assets/men/sal-head.film.glb");
  const roughPath = path.join(ROOT, "public/assets/men/sal-head.rough.glb");
  const py = `
import json, struct, io, sys
import numpy as np
from PIL import Image

def load_albedo(p):
    data = open(p, "rb").read()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20:20+jlen])
    bin_data = data[20+jlen+8:]
    prim = [pr for m in g["meshes"] for pr in m["primitives"] if g["materials"][pr["material"]].get("name","").startswith("clay_head")][0]
    mat = g["materials"][prim["material"]]
    im = g["images"][g["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]
    bv = g["bufferViews"][im["bufferView"]]
    off = bv.get("byteOffset", 0)
    rgb = np.array(Image.open(io.BytesIO(bin_data[off:off+bv["byteLength"]])).convert("RGB"), dtype=np.float32)
    return 0.2126*rgb[:,:,0] + 0.7152*rgb[:,:,1] + 0.0722*rgb[:,:,2]

film = load_albedo(sys.argv[1])
rough = load_albedo(sys.argv[2])

f_skin = float(np.median(film[382:395, 220:300]))
f_sub = film[358:385, 220:300]
f_flap = film[356:368, 295:325]

r_skin = float(np.median(rough[128:135, 56:88]))
r_sub = rough[119:130, 56:88]

fr_skin = float(np.median(film[382:395, 465:520]))
fr_sub = film[358:385, 465:520]

rr_skin = float(np.median(rough[128:135, 102:134]))
rr_sub = rough[119:130, 102:134]

print(json.dumps({
    "filmCrumbsDark": int((f_sub < f_skin - 25.0).sum()),
    "filmCrumbsMinLum": float(f_sub.min()),
    "filmCrumbsSkinMed": f_skin,
    "filmFlapDark": int((f_flap < 110.0).sum()),
    "filmFlapMinLum": float(f_flap.min()),
    "roughCrumbsDark": int((r_sub < r_skin - 25.0).sum()),
    "roughCrumbsMinLum": float(r_sub.min()),
    "roughCrumbsSkinMed": r_skin,
    "filmRightDotDark": int((fr_sub < fr_skin - 25.0).sum()),
    "filmRightDotMinLum": float(fr_sub.min()),
    "filmRightDotSkinMed": fr_skin,
    "roughRightDotDark": int((rr_sub < rr_skin - 25.0).sum()),
    "roughRightDotMinLum": float(rr_sub.min()),
    "roughRightDotSkinMed": rr_skin,
}))
`;
  const out = execFileSync("python3", ["-c", py, filmPath, roughPath], { encoding: "utf8" });
  return JSON.parse(out.trim()) as K4BrowStats;
}

describe("B2004 (2) k4 Sal head brow under-edge crumbs and skin rows", () => {
  it("k4 item 1: viewer-left brow under-edge has 0 dark crumbs on upper lid and 0 torn hanging flap px on film and rough", () => {
    const s = measureK4Brows();
    console.log(
      `MEASURED k4 item 1 (brow under-edge crumbs): filmCrumbs=${s.filmCrumbsDark} (minLum=${s.filmCrumbsMinLum.toFixed(1)}, skinMed=${s.filmCrumbsSkinMed.toFixed(1)}), filmFlap=${s.filmFlapDark} (minLum=${s.filmFlapMinLum.toFixed(1)}), roughCrumbs=${s.roughCrumbsDark} (minLum=${s.roughCrumbsMinLum.toFixed(1)}, skinMed=${s.roughCrumbsSkinMed.toFixed(1)})`,
    );
    expect(s.filmCrumbsDark, "film viewer-left lid under brow dark crumb px").toBe(0);
    expect(s.filmFlapDark, "film viewer-left brow hanging flap dark px").toBe(0);
    expect(s.roughCrumbsDark, "rough viewer-left lid under brow dark crumb/flap px").toBe(0);
  });

  it("k4 item 2: viewer-right brow underside has 0 dark dot px on upper lid on film and rough", () => {
    const s = measureK4Brows();
    console.log(
      `MEASURED k4 item 2 (dark dot under right brow): filmRightDot=${s.filmRightDotDark} (minLum=${s.filmRightDotMinLum.toFixed(1)}, skinMed=${s.filmRightDotSkinMed.toFixed(1)}), roughRightDot=${s.roughRightDotDark} (minLum=${s.roughRightDotMinLum.toFixed(1)}, skinMed=${s.roughRightDotSkinMed.toFixed(1)})`,
    );
    expect(s.filmRightDotDark, "film viewer-right lid under brow dark dot px").toBe(0);
    expect(s.roughRightDotDark, "rough viewer-right lid under brow dark dot px").toBe(0);
  });

  it("k4 item 3: interior eye-opening rim stair-step deviation <= 0.25 mm on L and R eyes (film and rough)", () => {
    const py = `
import json, struct, sys
import numpy as np
from collections import Counter, defaultdict

def max_eye_rim_step(p):
    data = open(p, "rb").read()
    jlen = struct.unpack_from("<I", data, 12)[0]
    g = json.loads(data[20:20+jlen])
    b = data[20+jlen+8:]
    def acc(i):
        a = g["accessors"][i]
        bv = g["bufferViews"][a["bufferView"]]
        off = bv.get("byteOffset",0)+a.get("byteOffset",0)
        ncomp = {"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}[a["type"]]
        dt = {5121:np.uint8, 5123:np.uint16, 5125:np.uint32, 5126:np.float32}[a["componentType"]]
        arr = np.frombuffer(b, dtype=dt, count=a["count"]*ncomp, offset=off).copy()
        return arr.reshape(a["count"], ncomp) if ncomp>1 else arr
    prim = [pr for m in g["meshes"] for pr in m["primitives"] if g["materials"][pr["material"]].get("name","").startswith("clay_head")][0]
    pos = acc(prim["attributes"]["POSITION"])
    idx = acc(prim["indices"]).reshape(-1, 3)
    edges = Counter()
    for a, b_, c in idx:
        for u, v in [(a,b_), (b_,c), (c,a)]:
            edges[(min(u,v), max(u,v))] += 1
    b_adj = defaultdict(list)
    for (u, v), cnt in edges.items():
        if cnt == 1:
            b_adj[u].append(v); b_adj[v].append(u)
    eye_b = set(v for v in b_adj if -0.012 < pos[v,1] < 0.008 and pos[v,2] > 0.018 and 0.020 < abs(pos[v,0]) < 0.062)
    visited = set()
    res = {"L": 0.0, "R": 0.0}
    for v in sorted(eye_b):
        if v in visited: continue
        comp = [v]; visited.add(v); cur = v
        while True:
            nbs = [nb for nb in b_adj[cur] if nb in eye_b and nb not in visited]
            if not nbs: break
            cur = nbs[0]; visited.add(cur); comp.append(cur)
        if len(comp) < 10: continue
        pts = pos[comp] * 1000.0
        side = "L" if pts[:,0].mean() > 0 else "R"
        for i in range(len(pts)):
            if not (27.0 <= abs(pts[i,0]) <= 57.0): continue
            p0, p1, p2 = pts[(i-1)%len(pts)][:2], pts[i][:2], pts[(i+1)%len(pts)][:2]
            d = p2 - p0
            L = float(np.linalg.norm(d))
            if L > 1e-4:
                perp = abs(float((p1[0]-p0[0])*d[1] - (p1[1]-p0[1])*d[0])) / L
                if perp > res[side]: res[side] = perp
    return res

print(json.dumps({
    "film": max_eye_rim_step(sys.argv[1]),
    "rough": max_eye_rim_step(sys.argv[2]),
}))
`;
    const filmPath = path.join(ROOT, "public/assets/men/sal-head.film.glb");
    const roughPath = path.join(ROOT, "public/assets/men/sal-head.rough.glb");
    const r = JSON.parse(execFileSync("python3", ["-c", py, filmPath, roughPath], { encoding: "utf8" }).trim()) as {
      film: { L: number; R: number };
      rough: { L: number; R: number };
    };
    console.log(
      `MEASURED k4 item 3 (eye-opening rim max stair-step): rough L=${r.rough.L.toFixed(3)}mm R=${r.rough.R.toFixed(3)}mm | film L=${r.film.L.toFixed(3)}mm R=${r.film.R.toFixed(3)}mm`,
    );
    expect(r.rough.L, `rough L eye-rim max step ${r.rough.L.toFixed(3)} mm`).toBeLessThanOrEqual(0.25);
    expect(r.rough.R, `rough R eye-rim max step ${r.rough.R.toFixed(3)} mm`).toBeLessThanOrEqual(0.25);
    expect(r.film.L, `film L eye-rim max step ${r.film.L.toFixed(3)} mm`).toBeLessThanOrEqual(0.25);
    expect(r.film.R, `film R eye-rim max step ${r.film.R.toFixed(3)} mm`).toBeLessThanOrEqual(0.25);
  });

  it("k4 item 4: rough cheek normal map has 0 sharp upright bake streaks (|dx_R| > 40) and 0 spikes (dev > 60)", () => {
    const py = `
import json, struct, io, sys
import numpy as np
from PIL import Image

data = open(sys.argv[1], "rb").read()
jlen = struct.unpack_from("<I", data, 12)[0]
g = json.loads(data[20:20+jlen])
b = data[20+jlen+8:]
mat = [m for m in g["materials"] if m.get("name","").startswith("clay_head")][0]
img_idx = g["textures"][mat["normalTexture"]["index"]]["source"]
bv = g["bufferViews"][g["images"][img_idx]["bufferView"]]
nm = np.asarray(Image.open(io.BytesIO(b[bv.get("byteOffset",0):bv.get("byteOffset",0)+bv["byteLength"]])).convert("RGB"), dtype=np.float32)

out = {}
for name, (u0, u1, v0, v1) in [("left", (63, 91, 161, 306)), ("right", (100, 130, 163, 306))]:
    sub = nm[v0:v1, u0:u1]
    dx = np.abs(sub[:, 2:, 0] - sub[:, :-2, 0])
    dev = np.linalg.norm(sub - np.array([128.0, 128.0, 255.0]), axis=2)
    out[name] = {
        "dxOver40": int((dx > 40.0).sum()),
        "maxDx": float(dx.max()),
        "devOver60": int((dev > 60.0).sum()),
        "maxDev": float(dev.max()),
    }
print(json.dumps(out))
`;
    const roughPath = path.join(ROOT, "public/assets/men/sal-head.rough.glb");
    const r = JSON.parse(execFileSync("python3", ["-c", py, roughPath], { encoding: "utf8" }).trim()) as {
      left: { dxOver40: number; maxDx: number; devOver60: number; maxDev: number };
      right: { dxOver40: number; maxDx: number; devOver60: number; maxDev: number };
    };
    console.log(
      `MEASURED k4 item 4 (rough cheek normal upright streaks): left(dx>40=${r.left.dxOver40}, maxDx=${r.left.maxDx.toFixed(1)}, dev>60=${r.left.devOver60}, maxDev=${r.left.maxDev.toFixed(1)}) right(dx>40=${r.right.dxOver40}, maxDx=${r.right.maxDx.toFixed(1)}, dev>60=${r.right.devOver60}, maxDev=${r.right.maxDev.toFixed(1)})`,
    );
    expect(r.left.dxOver40, "rough viewer-left cheek normal |dx_R|>40 px").toBe(0);
    expect(r.right.dxOver40, "rough viewer-right cheek normal |dx_R|>40 px").toBe(0);
    expect(r.left.devOver60, "rough viewer-left cheek normal dev>60 px").toBe(0);
    expect(r.right.devOver60, "rough viewer-right cheek normal dev>60 px").toBe(0);
  });
});
