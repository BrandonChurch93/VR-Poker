"""A second mend of the ears of a head file that moves no point (B1158 (3)(b)): the ear's texels that two places share, or that a squeezed triangle reads,
are repainted in the colour picture from the ear's own sound texels nearby in space, and set flat in the normal picture.

    python3 ear_repaint.py --in <head>.glb --out <head>.glb [--mesh head] [--hair hair] [--mmAUnit 529.262] [--box 50,-34,38,-98,-44] [--skinPartNot 6]
                           [--hairClear 5] [--apart 1] [--facing 90] [--thin 5] [--whole 0.25] [--near 6] [--report x.json] [--dry 1]

The rule, by place and not by row. The ear: triangles of --mesh, none of whose points is of _PART --skinPartNot, with their middle in the box (mm in the
file's frame). Of those, a triangle is "clear of the hair" when its middle stands over --hairClear mm from the hair's surface (the mesh --hair where the file
has one, and the triangles of _PART --skinPartNot where the mesh carries _PART); only those are mended, so the skin under the hair keeps its texels.
A texel is repainted when a triangle clear of the hair reads it and either (1) two triangles read it at places over --apart mm from one another in space,
or facing over --facing degrees apart (the two faces of a thin fold), or it is under 100 and only triangles clear of the hair read it, or
(2) the triangle reading it has under a --thin'th of the ear's middle count of texels a mm in its thinnest direction (squeezed in the picture: its inside
and a one-texel band round it). A triangle clear of the hair with --whole or more of the texels it reads so marked is repainted whole, so that no island of drawn texels is left inside it.
A texel that a triangle from outside the ear's box also reads is left as it is and counted. A texel that no triangle's inside reads and that stands next to
a repainted one (the gutter the page's smoothing reads) is repainted with it.
Its new colour: the mean of the --near nearest sound texels in space (read by one place only, by a triangle clear of the hair and not squeezed, and not
under 100), taken at each clear place that reads it and averaged. Its new normal: flat (128, 128, 255), so the point's own normal lights it.
Nothing else is touched: no point, index, shape or picture place. The two pictures of the mesh's material are written again in the file's own format with
the file's own tables (JPEG: the picture's quantisation tables and sampling, optimised; PNG: optimised), and the tool prints the file's length before and
after, the bytes of each picture before and after, and how far the texels it did not repaint moved by being written again.
"""
import io, json, struct, sys, hashlib
import numpy as np
from PIL import Image, JpegImagePlugin
from scipy.spatial import cKDTree
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); U = float(arg.get("--mmAUnit", 529.262)); BX = [float(v) for v in arg.get("--box", "50,-34,38,-98,-44").split(",")]; NAME = arg.get("--mesh", "head"); HAIRMESH = arg.get("--hair", "hair")
HAIR = float(arg.get("--skinPartNot", 6)); CLEAR = float(arg.get("--hairClear", 5)); APART = float(arg.get("--apart", 1)); THIN = float(arg.get("--thin", 5)); NEAR = int(arg.get("--near", 6)); WHOLE = float(arg.get("--whole", 0.25)); FACING = float(np.cos(np.radians(float(arg.get("--facing", 90)))))
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
raw = open(arg["--in"], "rb").read(); jl = struct.unpack("<I", raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; B = bytearray(raw[b0:b0 + struct.unpack("<I", raw[20 + jl:24 + jl])[0]])
def acc(i):
    A = J["accessors"][i]; assert "sparse" not in A; v = J["bufferViews"][A["bufferView"]]; n = NC[A["type"]]; dt = np.dtype(CT[A["componentType"]]); assert not v.get("byteStride") or v["byteStride"] == dt.itemsize * n
    off = v.get("byteOffset", 0) + A.get("byteOffset", 0); return np.frombuffer(bytes(B[off:off + A["count"] * n * dt.itemsize]), dt).reshape(A["count"], n).copy()
def mesh(name):
    l = [m for m in J["meshes"] if m["name"] == name]; return l[0]["primitives"][0] if l else None
def view_bytes(v): return bytes(B[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]])
pr = mesh(NAME); at = pr["attributes"]; P = acc(at["POSITION"]).astype(np.float64) * U; T = acc(pr["indices"]).reshape(-1, 3).astype(np.int64); UV = acc(at["TEXCOORD_0"]).astype(np.float64)
part = acc(at["_PART"]).ravel() if "_PART" in at else None; skin = np.ones(len(T), bool) if part is None else ~(part[T] == HAIR).any(1)
mat = J["materials"][pr["material"]]; imgs = {k: J["images"][J["textures"][t["index"]]["source"]] for k, t in (("colour", mat["pbrMetallicRoughness"]["baseColorTexture"]), ("normal", mat["normalTexture"]))}
orig = {k: view_bytes(J["bufferViews"][im["bufferView"]]) for k, im in imgs.items()}; pim = {k: Image.open(io.BytesIO(b)) for k, b in orig.items()}; pic = {k: np.asarray(im.convert("RGB")).copy() for k, im in pim.items()}
S = pic["colour"].shape[0]; assert pic["colour"].shape[:2] == (S, S) == pic["normal"].shape[:2]; uv = UV * S
# the hair's surface, sampled
hs = []
hp = mesh(HAIRMESH)
if hp is not None: HP = acc(hp["attributes"]["POSITION"]).astype(np.float64) * U; HT = acc(hp["indices"]).reshape(-1, 3).astype(np.int64); hs.append((HP, HT))
if part is not None and (~skin).any(): hs.append((P, T[~skin]))
assert hs, "no hair found: neither a mesh named %s nor _PART %g" % (HAIRMESH, HAIR)
rng = np.random.default_rng(0); smp = []
for HP, HT in hs:
    p0, p1, p2 = HP[HT[:, 0]], HP[HT[:, 1]], HP[HT[:, 2]]; smp += [p0, p1, p2, (p0 + p1 + p2) / 3]
    for k in range(6):
        r = rng.random((len(HT), 2)); f = r.sum(1) > 1; r[f] = 1 - r[f]; smp.append(p0 + r[:, :1] * (p1 - p0) + r[:, 1:] * (p2 - p0))
htree = cKDTree(np.concatenate(smp))
c = P[T].mean(1); clear = htree.query(c)[0] > CLEAR
# squeeze: texels a mm in each triangle's best and thinnest direction
e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; l1 = np.linalg.norm(e1, axis=1); x = e1 / np.maximum(l1, 1e-12)[:, None]; n = np.cross(e1, e2); area = np.linalg.norm(n, axis=1) / 2
fnrm = n / np.maximum(2 * area, 1e-12)[:, None]; y = np.cross(fnrm, x); am = np.stack([np.stack([l1, (e2 * x).sum(1)], 1), np.stack([np.zeros(len(T)), (e2 * y).sum(1)], 1)], 1)
bm = np.stack([uv[T[:, 1]] - uv[T[:, 0]], uv[T[:, 2]] - uv[T[:, 0]]], 2); okm = np.abs(np.linalg.det(am)) > 1e-12; Jm = np.zeros((len(T), 2, 2)); Jm[okm] = bm[okm] @ np.linalg.inv(am[okm]); sv = np.linalg.svd(Jm, compute_uv=False); best, least = sv[:, 0], sv[:, 1]
def cover(rows, band=0.0):
    """per triangle row: the texels (y * S + x) whose middle is inside it (or within `band` texels of it), and the place in space at each"""
    for t in rows:
        A, Bq, C = uv[T[t]]; x0, x1 = int(np.floor(min(A[0], Bq[0], C[0]) - band)), int(np.ceil(max(A[0], Bq[0], C[0]) + band)); y0, y1 = int(np.floor(min(A[1], Bq[1], C[1]) - band)), int(np.ceil(max(A[1], Bq[1], C[1]) + band))
        if x1 - x0 > 400 * S / 2048 + 8 or y1 - y0 > 400 * S / 2048 + 8: continue      # a triangle across the seam of the unwrapping
        xs, ys = np.meshgrid(np.arange(max(x0, 0), min(x1, S - 1) + 1) + 0.5, np.arange(max(y0, 0), min(y1, S - 1) + 1) + 0.5); q = np.stack([xs.ravel(), ys.ravel()], 1)
        if not len(q): continue
        den = (Bq[1] - C[1]) * (A[0] - C[0]) + (C[0] - Bq[0]) * (A[1] - C[1])
        if abs(den) < 1e-9:
            if band <= 0: continue
            w = np.full((len(q), 3), 1 / 3.0); ins = np.zeros(len(q), bool)
        else:
            w0 = ((Bq[1] - C[1]) * (q[:, 0] - C[0]) + (C[0] - Bq[0]) * (q[:, 1] - C[1])) / den; w1 = ((C[1] - A[1]) * (q[:, 0] - C[0]) + (A[0] - C[0]) * (q[:, 1] - C[1])) / den; w = np.stack([w0, w1, 1 - w0 - w1], 1); ins = (w >= 0).all(1)
        if band > 0:                                   # also the texels within the band of one of its three edges
            for i0, i1 in ((A, Bq), (Bq, C), (C, A)):
                d = i1 - i0; L2 = max(float(d @ d), 1e-12); s = np.clip(((q - i0) @ d) / L2, 0, 1); ins |= np.linalg.norm(q - (i0 + s[:, None] * d), axis=1) <= band
            w = np.clip(w, 0, None); w = w / np.maximum(w.sum(1), 1e-12)[:, None]
        if not ins.any(): continue
        yield t, (q[ins, 1].astype(np.int64)) * S + q[ins, 0].astype(np.int64), w[ins] @ P[T[t]]
rep = dict(file=arg["--in"].split("/")[-1], bytesBefore=len(raw), sha256Before=hashlib.sha256(raw).hexdigest(), mesh=NAME, points=int(len(P)), triangles=int(len(T)), shapes=len(pr.get("targets", [])), picture=int(S),
           rule=dict(box_mm=BX, hairClear_mm=CLEAR, apart_mm=APART, facingApart_deg=float(arg.get("--facing", 90)), wholeFromShare=WHOLE, thinUnderOneIn=THIN, nearestSoundTexels=NEAR), ears={})
new = {k: v.copy() for k, v in pic.items()}; painted = np.zeros(S * S, bool); col = pic["colour"].reshape(-1, 3).astype(np.float64)
for nm, sg in (("hisLeft", 1.0), ("hisRight", -1.0)):
    e = skin & (sg * c[:, 0] > BX[0]) & (c[:, 1] > BX[1]) & (c[:, 1] < BX[2]) & (c[:, 2] > BX[3]) & (c[:, 2] < BX[4]); rows = np.nonzero(e)[0]
    mid = float(np.median(np.sqrt(best[e] * least[e]))); thin = e & (least < mid / THIN)
    reads = {}                                         # texel -> list of (triangle, place)
    for t, ids, pl in cover(rows):
        for i, p in zip(ids.tolist(), pl): reads.setdefault(i, []).append((t, p))
    band = {}                                          # texel -> places of squeezed clear triangles reading it or its band
    for t, ids, pl in cover(np.nonzero(thin & clear)[0], band=1.0):
        for i, p in zip(ids.tolist(), pl): band.setdefault(i, []).append(p)
    tex = np.array(sorted(set(reads) | set(band))); bx = tex % S; by = tex // S; lo = uv[T].min(1); hi = uv[T].max(1)
    others = np.nonzero(~e & (hi[:, 0] >= bx.min()) & (lo[:, 0] <= bx.max() + 1) & (hi[:, 1] >= by.min()) & (lo[:, 1] <= by.max() + 1))[0]; outside = set()
    for t, ids, pl in cover(others): outside.update(ids.tolist())
    bad = {}; sound = []; shared = 0; turned = 0; darkClear = 0
    for i, l in reads.items():
        pp = np.array([p for _, p in l]); far = len(l) > 1 and float(np.linalg.norm(pp[:, None] - pp[None], axis=2).max()) > APART; cl = [p for t, p in l if clear[t]]
        if not far and len(l) > 1:                     # two faces of a thin fold: the triangles reading it face over --facing degrees apart
            nn = fnrm[[t for t, _ in l]]; turned += int(float((nn @ nn.T).min()) < FACING); far = float((nn @ nn.T).min()) < FACING
        if not far and cl and len(cl) == len(l) and col[i].mean() < 100: far = True; darkClear += 1      # a texel drawn from the hair in a triangle clear of the hair
        if far and cl: bad[i] = cl; shared += 1
        elif not far and cl and len(cl) == len(l) and not any(thin[t] for t, _ in l) and i not in band and col[i].mean() >= 100: sound.append((i, pp.mean(0)))
    squeezed = 0
    for i, l in band.items():
        if i not in bad: squeezed += 1
        bad.setdefault(i, []).extend(l)
    # a triangle clear of the hair with --whole or more of the texels it reads to be repainted is repainted whole: no island of drawn texels is left inside it
    whole = 0; wholeTex = 0; tex_of = {}
    for i, l in reads.items():
        for t, p in l:
            if clear[t]: tex_of.setdefault(t, []).append((i, p))
    for t, l in tex_of.items():
        nb = sum(1 for i, _ in l if i in bad)
        if nb < len(l) and nb >= WHOLE * len(l):
            whole += 1
            for i, p in l:
                if i not in bad: wholeTex += 1; bad[i] = [p]
    left = [i for i in bad if i in outside]; [bad.pop(i) for i in left]
    # the gutter: a texel no triangle's inside reads, next to a repainted one (the page's smoothing between texels reads it), takes the mean place of its repainted neighbours
    gut = {}
    for i, l in bad.items():
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                j = i + dy * S + dx
                if (dy or dx) and 0 <= j < S * S and 0 <= i % S + dx < S and j not in reads and j not in outside and j not in bad: gut.setdefault(j, []).append(np.mean(l, axis=0))
    bad.update(gut)
    o = dict(trianglesInTheBox=int(e.sum()), clearOfTheHair=int((e & clear).sum()), squeezedAndClear=int((thin & clear).sum()), earTexels=int(len(reads)), soundTexels=int(len(sound)),
             texelsSharedByPlacesApartOrFacesTurned=int(shared), ofThemByFacesTurnedOnly=int(turned), ofThemDarkInAClearTriangle=int(darkClear), texelsOfSqueezedTrianglesMore=int(squeezed), trianglesRepaintedWhole=int(whole), texelsThatAdds=int(wholeTex), gutterTexelsBesideThem=int(len(gut)), leftBecauseATriangleOutsideTheBoxReadsThem=int(len(left)), texelsRepainted=int(len(bad)))
    if bad and sound:
        si = np.array([i for i, _ in sound]); stree = cKDTree(np.array([p for _, p in sound])); ids = np.array(list(bad)); own = np.repeat(np.arange(len(ids)), [len(bad[i]) for i in ids]); pl = np.concatenate([np.array(bad[i]) for i in ids])
        d, j = stree.query(pl, k=min(NEAR, len(si))); j = j.reshape(len(pl), -1); cc = col[si[j]].mean(1); acc_c = np.zeros((len(ids), 3)); cnt = np.zeros(len(ids)); np.add.at(acc_c, own, cc); np.add.at(cnt, own, 1)
        newc = np.clip(np.round(acc_c / cnt[:, None]), 0, 255).astype(np.uint8); before = col[ids].copy()
        new["colour"].reshape(-1, 3)[ids] = newc; new["normal"].reshape(-1, 3)[ids] = (128, 128, 255); painted[ids] = True
        o.update(reachToTheSoundTexels_mm_50_95_max=[round(float(v), 2) for v in (np.percentile(d, 50), np.percentile(d, 95), d.max())], colourBefore_mean=[round(float(v), 1) for v in before.mean(0)], colourAfter_mean=[round(float(v), 1) for v in newc.mean(0)],
                 repaintedThatWereUnder100=int((before.mean(1) < 100).sum()))
    rep["ears"][nm] = o
# the two pictures written again in the file's own format
def encode(k):
    im = Image.fromarray(new[k]); o = io.BytesIO()
    if pim[k].format == "JPEG": im.save(o, "JPEG", qtables=pim[k].quantization, subsampling=JpegImagePlugin.get_sampling(pim[k]), optimize=True)
    else: assert pim[k].format == "PNG"; im.save(o, "PNG", optimize=True)
    return o.getvalue()
enc = {k: encode(k) for k in new}; rep["pictures"] = {}
for k in new:
    back = np.asarray(Image.open(io.BytesIO(enc[k])).convert("RGB")).astype(int).reshape(-1, 3); was = pic[k].astype(int).reshape(-1, 3); d = np.abs(back - was)[~painted]
    rep["pictures"][k] = dict(name=imgs[k].get("name"), format=pim[k].format, bytesBefore=len(orig[k]), bytesAfter=len(enc[k]), texelsRepainted=int(painted.sum()),
                              texelsNotRepaintedMovedByWritingAgain=dict(largest=int(d.max()), mean=round(float(d.mean()), 4), texelsMoved=int((d.max(1) > 0).sum()), movedOver4=int((d.max(1) > 4).sum())))
# the file: each picture's bytes put where they stood; the views behind it move by the difference (kept a multiple of 4)
shift = 0
for k in sorted(new, key=lambda k: J["bufferViews"][imgs[k]["bufferView"]].get("byteOffset", 0), reverse=True):
    vi = imgs[k]["bufferView"]; v = J["bufferViews"][vi]; off = v.get("byteOffset", 0); end = off + v["byteLength"]; nxt = min([w.get("byteOffset", 0) for w in J["bufferViews"] if w.get("byteOffset", 0) >= end] + [len(B)])
    assert not any(w is not v and w.get("byteOffset", 0) < end and w.get("byteOffset", 0) + w["byteLength"] > off for w in J["bufferViews"]), "another view lies over the picture"
    body = enc[k] + b"\x00" * ((-len(enc[k])) % 4); delta = len(body) - (nxt - off); B[off:nxt] = body; v["byteLength"] = len(enc[k])
    for w in J["bufferViews"]:
        if w is not v and w.get("byteOffset", 0) >= end: w["byteOffset"] = w["byteOffset"] + delta
Bn = bytes(B) + b"\x00" * ((-len(B)) % 4); J["buffers"][0]["byteLength"] = len(Bn); js = json.dumps(J, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
out = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(Bn)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(Bn), 0x004E4942) + Bn
# what must be the same: every block of the file but the two pictures, byte for byte (points, indices, shapes, the other pictures)
J2 = json.loads(out[20:20 + struct.unpack("<I", out[12:16])[0]]); b2 = 20 + struct.unpack("<I", out[12:16])[0] + 8; same = 0; V1 = json.loads(raw[20:20 + jl])["bufferViews"]; skip = {im["bufferView"] for im in imgs.values()}
assert len(V1) == len(J2["bufferViews"]) and {k: v for k, v in J2.items() if k not in ("bufferViews", "buffers")} == {k: v for k, v in json.loads(raw[20:20 + jl]).items() if k not in ("bufferViews", "buffers")}
for i, (v1, v2) in enumerate(zip(V1, J2["bufferViews"])):
    if i in skip: continue
    assert v1["byteLength"] == v2["byteLength"] and raw[b0 + v1.get("byteOffset", 0):b0 + v1.get("byteOffset", 0) + v1["byteLength"]] == out[b2 + v2.get("byteOffset", 0):b2 + v2.get("byteOffset", 0) + v2["byteLength"]], "block %d changed" % i; same += 1
rep.update(bytesAfter=len(out), growsBy=len(out) - len(raw), sha256After=hashlib.sha256(out).hexdigest(), blocksByteForByteTheSame=same, blocks=len(V1), blocksWrittenAgain=len(skip), pointRowsChanged=0)
if arg.get("--dry", "0") != "1": open(arg["--out"], "wb").write(out)
if "--report" in arg: json.dump(rep, open(arg["--report"], "w"), indent=1)
print(json.dumps(rep, indent=1))
