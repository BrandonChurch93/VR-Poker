#!/usr/bin/env python3
"""Does a built body's colour still lie where the delivered file put it? Measured on make_uv_test.py's test file.

  python3 pipeline/generated/check_colour_carry.py <built.glb> <from.npz> <fit.json> <test file>.json <out.json> [man]

The test file's base colour is a code of place (see make_uv_test.py). For every point of the built body's generated
mesh the script takes the place the point had before the bind moved it (from.npz, written by bind_body.py when
GEN_FROM is set; the fit's frame), turns it back into the test file's own frame, works out the colour the code gives
there, and compares it with the colour found in the BUILT file's image under the BUILT file's UV. The same is done at
the middle of every triangle. A colour step is turned into a distance along the surface with the code's slope
(255 levels over h x scale metres a channel; the largest of the three channels is taken).

What the number holds: the weld of the file's split points, the cuts, the thinning, the seam split, the resize to the
page and the JPEG. What it also holds, and cannot be told apart here: the thinned mesh no longer lies on the delivered
surface (a triangle's middle most of all), and the code's wave is rounded at its peaks by the resize.
"""
import sys, os, io, json, subprocess
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import Glb

built, from_npz, fit_path, test_json, out_path = sys.argv[1:6]; man = sys.argv[6] if len(sys.argv) > 6 else "sal"
fit = json.load(open(fit_path)); T = json.load(open(test_json)); d = np.load(from_npz); came = d["came_from"]; v = d["v"]
g = Glb(built); node = next(i for i, n in g.mesh_nodes() if n["name"] in (f"{man}_gen_suit", f"{man}_gen_cloth"))        # _gen_cloth: the rough tier's joined mesh; the generated surface's points come first in it
P, _, F, _, _, UV = g.mesh_arrays(node); n = len(came); assert n <= len(UV)
prim = g.j["meshes"][g.j["nodes"][node]["mesh"]]["primitives"][0]; mat = g.j["materials"][prim["material"]]
def image(ti):
    im = g.j["images"][g.j["textures"][ti]["source"]]; bv = g.j["bufferViews"][im["bufferView"]]
    return Image.open(io.BytesIO(bytes(g.bin[bv.get("byteOffset", 0):bv.get("byteOffset", 0) + bv["byteLength"]]))), bv["byteLength"], im.get("mimeType")
img, nbytes, mime = image(mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]); A = np.asarray(img.convert("RGB")).astype(float); H_, W_ = A.shape[:2]

def sample(uv):        # bilinear, pixel centres at (i + 0.5) / size
    x = np.clip(uv[:, 0] * W_ - 0.5, 0, W_ - 1.001); y = np.clip(uv[:, 1] * H_ - 0.5, 0, H_ - 1.001); x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (A[y0, x0] * (1 - fx) + A[y0, x0 + 1] * fx) * (1 - fy) + (A[y0 + 1, x0] * (1 - fx) + A[y0 + 1, x0 + 1] * fx) * fy

scale = fit["scale"]; h = np.array(T["h"]); lo = np.array(T["boxMinGlb"])
def code(p):        # p in the fit's frame -> the test file's frame -> the colour its code gives
    raw = np.stack([(p[:, 0] - fit["shift_x"]) / fit["widen"] / scale, p[:, 1] / scale + lo[1], (p[:, 2] - fit["shift_z"]) / scale], 1)
    t = np.mod(raw - lo, 2 * h); return 255.0 * (h - np.abs(t - h)) / h
slope = 255.0 / (h * scale)        # levels a metre, a channel
def stats(err_levels):
    mm = (np.abs(err_levels) / slope).max(1) * 1000.0
    return dict(count=int(len(mm)), medianMm=round(float(np.median(mm)), 2), p95Mm=round(float(np.percentile(mm, 95)), 2), p99Mm=round(float(np.percentile(mm, 99)), 2), worstMm=round(float(mm.max()), 1),
                shareOver10Mm=round(float((mm > 10).mean()), 4), shareOver30Mm=round(float((mm > 30).mean()), 4)), mm

pts, pts_mm = stats(sample(UV[:n]) - code(v[came]))
main = (F < n).all(1); Fm = F[main]; mid, mid_mm = stats(sample(UV[Fm].mean(1)) - code(v[came[Fm]].mean(1)))
seam = np.bincount(came, minlength=len(v))[came] > 1; on, _ = stats((sample(UV[:n]) - code(v[came]))[seam]); off, _ = stats((sample(UV[:n]) - code(v[came]))[~seam])
# the same measure with every point's UV swapped for another point's: what a carry that had lost the layout would read
rng = np.random.default_rng(7); lost, _ = stats(sample(UV[:n][rng.permutation(n)]) - code(v[came]))
git = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
maps = {k: None for k in ("baseColor", "normal", "metallicRoughness", "occlusion")}
for k, ref in (("baseColor", mat["pbrMetallicRoughness"].get("baseColorTexture")), ("normal", mat.get("normalTexture")), ("metallicRoughness", mat["pbrMetallicRoughness"].get("metallicRoughnessTexture")), ("occlusion", mat.get("occlusionTexture"))):
    if ref: im2, nb, mm_ = image(ref["index"]); maps[k] = dict(px=list(im2.size), bytes=int(nb), mime=mm_, image=int(g.j["textures"][ref["index"]]["source"]))
rec = dict(built=os.path.basename(built), bytes=os.path.getsize(built), testFile=T["file"], standing=T["standing"], material=mat["name"], imagesInTheBuiltFile=len(g.j.get("images", [])), maps=maps,
           generatedMesh=dict(points=int(n), triangles=int(main.sum()), meshName=g.j["nodes"][node]["name"], otherPoints=int(len(UV) - n), otherPointsAre="shoulder and collar caps; in a joined mesh also the hand-built shirt, tie and ring, which sit on flat patches and are not measured here"),
           rule="distance along the surface that the colour under a point's UV is off by, from the code of place (largest of 3 channels)",
           points=pts, trianglesMiddle=mid, pointsOnSeams=on, pointsOffSeams=off, ifTheLayoutWereLost=lost,
           seams="a point is on a seam where the built file holds it more than once (the seams of the layout the built file uses: the made layout for a baked build, the file's own for a carried one)",
           aim=dict(rule="lead, B372: under 1 % of all points over 10 mm, worst under 20 mm, on both tiers", shareOver10Mm=pts["shareOver10Mm"], worstMm=pts["worstMm"], met=bool(pts["shareOver10Mm"] < 0.01 and pts["worstMm"] < 20.0)),
           madeAt=dict(codeCommit=git("rev-parse", "HEAD"), uncommittedChanges=git("status", "--short") or "none"))
json.dump(rec, open(out_path, "w"), indent=1)
print(f"COLOUR CARRY {rec['built']}  material {mat['name']}  images in the file {rec['imagesInTheBuiltFile']}  bytes {rec['bytes']:,}")
for k, m in maps.items(): print(f"  {k:18s} {m}")
for k in ("points", "trianglesMiddle", "pointsOnSeams", "pointsOffSeams", "ifTheLayoutWereLost"): print(f"  {k:20s} {rec[k]}")
