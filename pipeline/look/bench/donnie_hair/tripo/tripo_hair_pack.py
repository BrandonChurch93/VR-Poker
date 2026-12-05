"""The drawn pictures of one tier reduced, and the tier written as a GLB in the file's own frame.

    python3 tripo_hair_pack.py --work <folder> --name donnie --tier film --out <folder outside git> [--pictures 1] [--cq 88 --nq 90]

Reads hair_<tier>.npz and hair_<tier>.colour.raw.png / .normal.raw.png of tripo_hair_bake.py.
Each kept texel is the mean of the over x over rays drawn for it that found his hair (colour meaned in linear light, normals meaned as
arrows and made one long again); a texel none of whose rays found hair takes its nearest neighbour that did. This, not one ray a texel,
is the first thing that keeps single dots out of the normals: his normal picture and his hair's small folds change faster than a kept
texel. The second: a ray that met a side of his hair turned away from the reduced surface (inside a fold, at a hole) is not meaned in,
and no kept normal leans more than TILT degrees from the reduced surface's own. Both are counted in the json.
Writes <out>/<name>_hair.<tier>.glb (one mesh, one primitive, one material <name>_clay_hair; POSITION, NORMAL, TEXCOORD_0; with
--pictures 1 the two pictures inside and TANGENT, the tangents the normals were drawn in), <name>_hair.<tier>.npz (the same as arrays, with the cut's loops as ordered points edge0, edge1, ...), <name>_hair.<tier>.edge.npy (the longest loop),
<name>_hair.<tier>.colour.jpg / .normal.jpg / .normal.png and <name>_hair.<tier>.json (what was measured).
"""
import argparse, json, os, struct, io
import numpy as np, cv2
from PIL import Image
from scipy import ndimage


def s2l(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def l2s(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - 0.055)


def uv_mask(uv, tri, S):
    m = np.zeros((S, S), np.uint8); p = uv[tri] * S
    for i in range(0, len(p), 4096): cv2.fillPoly(m, list(np.round(p[i:i + 4096] * 16).astype(np.int32)), 255, shift=4)
    return m > 0


TILT = 70.0   # degrees: the most a kept normal may lean from the reduced surface's own


def reduce(raw, found, over, normal, foot=1.0):
    """raw: the rays' picture; found: where a ray found his hair. Returns the kept picture, where it holds hair, and (normals) two shares."""
    S = raw.shape[0] // over; v = raw[..., :3].astype(np.float32) / 255.0; share = {}
    if normal:
        v = v * 2 - 1; away = found & (v[..., 2] <= 0)   # the ray met a side of his hair turned away from the reduced surface: not meaned in
        share["raysThatMetASideTurnedAway"] = round(float(away.sum() / max(found.sum(), 1)), 5); found = found & ~away
    else:
        v = s2l(v)
    a = found[..., None].astype(np.float32); box = lambda x: x.reshape(S, over, S, over, -1).mean((1, 3))
    w = box(a); m = box(v * a) / np.maximum(w, 1e-6); got = w[..., 0] > 0
    if normal and foot > 1:
        # a wider footprint: each kept texel is the mean of the rays of foot x foot texels about its middle. For a tier whose texels are
        # about as wide as the strands' ridges, where one-texel means put neighbouring texels on opposite walls of a ridge (dots)
        k = int(round(over * foot)); c = over // 2
        num = ndimage.uniform_filter(v * a, size=(k, k, 1), mode="nearest")[c::over, c::over]; den = ndimage.uniform_filter(a, size=(k, k, 1), mode="nearest")[c::over, c::over]
        m = np.where(got[..., None], num / np.maximum(den, 1e-6), m)
    # a texel with no ray of its own takes its nearest neighbour that lies two texels inside the hair (so the cut's edge does not smear outward)
    src = ndimage.binary_erosion(got, iterations=2) if not normal else got
    idx = ndimage.distance_transform_edt(~src, return_distances=False, return_indices=True); m = np.where(got[..., None], m, m[idx[0], idx[1]])
    if normal:
        m /= np.maximum(np.linalg.norm(m, axis=2, keepdims=True), 1e-6)
        zmin = np.cos(np.radians(TILT)); over_ = m[..., 2] < zmin; share["keptTexelsHeldToTheMostTilt"] = round(float((over_ & got).sum() / max(got.sum(), 1)), 5)
        xy = np.linalg.norm(m[..., :2], axis=2, keepdims=True); k = np.sqrt(1 - zmin * zmin) / np.maximum(xy, 1e-6)
        m = np.where(over_[..., None], np.concatenate([m[..., :2] * k, np.full_like(xy, zmin)], 2), m); out = (m + 1) / 2
    else:
        out = l2s(m)
    return np.clip(np.round(out * 255), 0, 255).astype(np.uint8), got, share


def lone(nimg, got):
    """share of texels whose normal stands more than 30 degrees off the middle one of its eight neighbours (a dot)"""
    v = nimg.astype(np.float32) / 255 * 2 - 1; v /= np.maximum(np.linalg.norm(v, axis=2, keepdims=True), 1e-6)
    med = np.stack([ndimage.median_filter(v[..., c], footprint=np.array([[1, 1, 1], [1, 0, 1], [1, 1, 1]])) for c in range(3)], 2)
    med /= np.maximum(np.linalg.norm(med, axis=2, keepdims=True), 1e-6)
    ang = np.degrees(np.arccos(np.clip((v * med).sum(2), -1, 1))); inner = ndimage.binary_erosion(got, iterations=2)
    return round(float((ang[inner] > 30).mean()), 5), round(float(np.median(ang[inner])), 2)


def glb(path, P, N, UV, I, mat_name, rough, metal, colour_factor, pics, TA=None):
    chunks = []; views = []; acc = []
    def add(b, target=None):
        off = sum(len(c) for c in chunks); chunks.append(b + b"\0" * (-len(b) % 4)); v = dict(buffer=0, byteOffset=off, byteLength=len(b))
        if target: v["target"] = target
        views.append(v); return len(views) - 1
    it = np.uint16 if len(P) < 65536 else np.uint32
    acc.append(dict(bufferView=add(I.astype(it).tobytes(), 34963), componentType=5123 if it is np.uint16 else 5125, count=int(I.size), type="SCALAR"))
    acc.append(dict(bufferView=add(P.astype("<f4").tobytes(), 34962), componentType=5126, count=len(P), type="VEC3", min=P.min(0).astype(float).tolist(), max=P.max(0).astype(float).tolist()))
    acc.append(dict(bufferView=add(N.astype("<f4").tobytes(), 34962), componentType=5126, count=len(P), type="VEC3"))
    acc.append(dict(bufferView=add(UV.astype("<f4").tobytes(), 34962), componentType=5126, count=len(P), type="VEC2"))
    att = dict(POSITION=1, NORMAL=2, TEXCOORD_0=3)
    if TA is not None:
        acc.append(dict(bufferView=add(TA.astype("<f4").tobytes(), 34962), componentType=5126, count=len(P), type="VEC4")); att["TANGENT"] = 4
    mat = dict(name=mat_name, pbrMetallicRoughness=dict(roughnessFactor=rough, metallicFactor=metal), doubleSided=False)
    g = dict(asset=dict(version="2.0", generator="tripo_hair_pack.py"), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name=mat_name.replace("_clay_hair", "_hair"))],
             meshes=[dict(name=mat_name.replace("_clay_hair", "_hair"), primitives=[dict(attributes=att, indices=0, material=0)])],
             materials=[mat], accessors=acc)
    if pics:
        g["images"] = [dict(bufferView=add(open(p, "rb").read()), mimeType="image/jpeg" if p.endswith(".jpg") else "image/png") for p in pics]
        g["samplers"] = [dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)]; g["textures"] = [dict(source=0, sampler=0), dict(source=1, sampler=0)]
        mat["pbrMetallicRoughness"]["baseColorTexture"] = dict(index=0); mat["normalTexture"] = dict(index=1)
    else:
        mat["pbrMetallicRoughness"]["baseColorFactor"] = colour_factor
    g["bufferViews"] = views; bin_ = b"".join(chunks); g["buffers"] = [dict(byteLength=len(bin_))]
    js = json.dumps(g, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
    with open(path, "wb") as f:
        f.write(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(js) + 8 + len(bin_))); f.write(struct.pack("<I4s", len(js), b"JSON")); f.write(js)
        f.write(struct.pack("<I4s", len(bin_), b"BIN\0")); f.write(bin_)
    return os.path.getsize(path), len(bin_) - sum(os.path.getsize(p) for p in pics)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--work", required=True); ap.add_argument("--name", required=True); ap.add_argument("--tier", required=True)
    ap.add_argument("--out", required=True); ap.add_argument("--pictures", type=int, default=1); ap.add_argument("--cq", type=int, default=88); ap.add_argument("--nq", type=int, default=90); ap.add_argument("--tangents", type=int, default=1); ap.add_argument("--foot", type=float, default=1.0)
    a = ap.parse_args(); D = os.path.join(a.work, a.name) + "/"; os.makedirs(a.out, exist_ok=True); base = os.path.join(a.out, "%s_hair.%s" % (a.name, a.tier))
    z = np.load(D + "hair_%s.npz" % a.tier); said = json.loads(str(z["said"])); hi = json.loads(str(np.load(D + "hair_hi.npz")["said"]))
    P, N, UV, I, nf = z["co"], z["no"], z["uv"], z["tri"], int(z["nfHair"]); over = said["pictureDrawnAt"] // said["pictureKeptAt"]
    rc = np.array(Image.open(D + "hair_%s.colour.raw.png" % a.tier).convert("RGBA")); rn = np.array(Image.open(D + "hair_%s.normal.raw.png" % a.tier).convert("RGBA"))
    found = rc[..., 3] > 0   # the colour's alpha says where a ray found his hair (the normals' picture comes filled everywhere)
    col, got, _ = reduce(rc, found, over, False); nor, gotn, shares = reduce(rn, found, over, True, a.foot)
    Sr = rc.shape[0]; inchart = uv_mask(UV, I[:nf], Sr)   # the file's v runs down the picture, as the picture's rows do
    one = rn[over // 2::over, over // 2::over]; one_got = found[over // 2::over, over // 2::over]   # what one ray a texel would have kept
    m = dict(said, hisFile=dict(sha256=open(D + "sha256.txt").read().split()[0] if os.path.exists(D + "sha256.txt") else None, hair=hi),
             raysInsideTheChartsThatFoundNoHair=round(float((inchart & ~found).sum() / max(inchart.sum(), 1)), 5),
             raysOutsideTheChartsThatFoundHair=round(float((~inchart & found).sum() / max(found.sum(), 1)), 5),
             keptTexelsWithHair=round(float(got.mean()), 4), mostTiltKeptDeg=TILT, normalsFootprintInTexels=a.foot, **shares,
             dotsInTheNormals=dict(what="share of kept texels inside the charts whose normal stands more than 30 degrees off the middle one of its eight neighbours; and the middle such angle",
                                   meanOfTheRays=lone(nor, gotn), oneRayATexel=lone(one[..., :3], one_got)))
    Image.fromarray(col).save(base + ".colour.jpg", quality=a.cq, subsampling=0, optimize=True)
    Image.fromarray(nor).save(base + ".normal.jpg", quality=a.nq, subsampling=0, optimize=True); Image.fromarray(nor).save(base + ".normal.png", optimize=True)
    back = np.array(Image.open(base + ".normal.jpg")).astype(np.float32) / 255 * 2 - 1; v = nor.astype(np.float32) / 255 * 2 - 1
    ang = np.degrees(np.arccos(np.clip((back * v).sum(2) / np.maximum(np.linalg.norm(back, axis=2) * np.linalg.norm(v, axis=2), 1e-6), -1, 1)))
    m["normalJpegAgainstPng_degrees_mean_p99"] = [round(float(ang[gotn].mean()), 2), round(float(np.percentile(ang[gotn], 99)), 2)]
    lin = s2l(np.array(hi["hisMeanColour8bit"]) / 255.0)
    size, geo = glb(base + ".glb", P, N, UV, I, a.name + "_clay_hair", hi["hisMeanRoughness"], 0.0, [round(float(c), 4) for c in lin] + [1.0],
                    [base + ".colour.jpg", base + ".normal.jpg"] if a.pictures else [], z["ta"] if (a.tangents and a.pictures) else None)
    kw = {k: z[k] for k in z.files if k.startswith("edge")}
    np.savez(base + ".npz", co=P, no=N, ta=z["ta"], uv=UV, tri=I, trianglesBeforeTheRim=nf, **kw)
    np.save(base + ".edge.npy", z["edge0"])   # the longest loop of the cut, in order round, before the rim
    m["file"] = dict(glb=os.path.basename(base + ".glb"), bytes=size, bytesOfPointsAndTriangles=geo, picturesInside=bool(a.pictures),
                     colourJpgBytes=os.path.getsize(base + ".colour.jpg"), normalJpgBytes=os.path.getsize(base + ".normal.jpg"), normalPngBytes=os.path.getsize(base + ".normal.png"),
                     material=a.name + "_clay_hair", roughnessFactor=hi["hisMeanRoughness"], metallicFactor=0.0, doubleSided=False,
                     tangents=("TANGENT in the file: the ones the normals were drawn in" if (a.tangents and a.pictures) else "not in the file; `ta` in the npz"))
    lens = [float(np.linalg.norm(np.diff(np.r_[z[k], z[k][:1]], axis=0), axis=1).sum()) for k in sorted(kw, key=lambda s: int(s[4:]))]
    m["loopsOfTheCut_points_and_length"] = [[int(len(z[k])), round(l, 4)] for k, l in zip(sorted(kw, key=lambda s: int(s[4:])), lens)]
    json.dump(m, open(base + ".json", "w"), indent=1); print(json.dumps({k: m[k] for k in m if k not in ("hisFile",)}, indent=1))


if __name__ == "__main__":
    main()
