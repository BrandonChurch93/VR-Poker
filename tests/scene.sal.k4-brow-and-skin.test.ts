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
});
