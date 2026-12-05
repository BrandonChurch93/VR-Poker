"""outline_step.py: how coarse a rough head's outline is from the seat, and what halving its step costs (lead's B918).

    python3 outline_step.py HEAD.glb [--turn-left-deg 43.7] [--under-deg 5.4] [--px-per-mm 2.34] [--below-mm -55] [--picture out.png]

Reads the file's first mesh that carries `_PART` (the rough head: skin 0, the rest hair and strands), in the file's own
axes (x his left, y up, z forward; metres or mm, told from the size). The view is the seat's direction, drawn without
perspective. An edge is on the outline when one of its two skin triangles faces the eye and the other does not (or it has
one triangle only, and that one faces the eye) and its middle lies on the rim of the shape the mesh's eye-facing
triangles draw. The step at a corner is the turn
between the two outline edges that meet there; halving the step is one more point on every outline edge.
"""
import json, struct, sys
import numpy as np
from PIL import Image, ImageDraw


def glb_open(path):
    f = open(path, "rb").read()
    jl = struct.unpack("<I", f[12:16])[0]
    return json.loads(f[20:20 + jl]), f[20 + jl + 8:]


def accessor(J, B, i):
    a = J["accessors"][i]
    n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    dt = np.dtype({5120: "<i1", 5121: "<u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]])
    bv = J["bufferViews"][a["bufferView"]]
    o = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    st = bv.get("byteStride", dt.itemsize * n)
    if st == dt.itemsize * n:
        return np.frombuffer(B, dt, a["count"] * n, o).reshape(a["count"], n)
    return np.stack([np.frombuffer(B, dt, n, o + k * st) for k in range(a["count"])])


def main():
    a = sys.argv[1:]
    path = a[0]
    opt = {a[i][2:]: a[i + 1] for i in range(1, len(a), 2)}
    left, under, ppm = float(opt.get("turn-left-deg", 43.7)), float(opt.get("under-deg", 5.4)), float(opt.get("px-per-mm", 2.34))
    below = float(opt.get("below-mm", -55.0))
    J, B = glb_open(path)
    prim = next(p for m in J["meshes"] for p in m["primitives"] if "_PART" in p["attributes"] and "TEXCOORD_0" in p["attributes"] and len(p.get("targets", [])) > 30)
    P = accessor(J, B, prim["attributes"]["POSITION"]).astype(float)
    part = accessor(J, B, prim["attributes"]["_PART"])[:, 0].astype(int)
    T = accessor(J, B, prim["indices"]).reshape(-1, 3).astype(np.int64)
    if np.ptp(P[:, 1]) < 5:
        P = P * 1000.0
    eyes = [n for n in J["nodes"] if n.get("name", "").startswith("eyeball")]
    eye_y = float(np.mean([n["translation"][1] for n in eyes])) * (1000.0 if abs(eyes[0]["translation"][1]) < 5 else 1.0) if eyes and "translation" in eyes[0] else None
    # the eye's place: to his left and front, a little under the eye line; the picture's right is his right seen from there
    lr, ur = np.radians(left), np.radians(under)
    toeye = np.array([np.sin(lr) * np.cos(ur), -np.sin(ur), np.cos(lr) * np.cos(ur)])
    right = np.cross([0, 1, 0], toeye); right /= np.linalg.norm(right)
    up = np.cross(toeye, right)
    X = np.stack([P @ right, P @ up], 1) * ppm
    lo = X.min(0) - 8
    X = X - lo
    W, H = (np.ceil(X.max(0)) + 8).astype(int)
    px = np.stack([X[:, 0], H - X[:, 1]], 1)
    # points welded by place, so the unwrapping's seams do not read as borders
    key = np.round(P, 3)
    _, weld = np.unique(key, axis=0, return_inverse=True)
    weld = weld.ravel()
    Tw = weld[T]
    skin = (part[T] == 0).all(1)
    nrm = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    front = nrm @ toeye > 0
    im = Image.new("L", (int(W), int(H)), 0)
    d = ImageDraw.Draw(im)
    for t in T[front]:
        d.polygon([tuple(px[i]) for i in t], fill=255)
    M = np.asarray(im) > 0
    pad = np.pad(M, 1)
    inner = pad[1:-1, 1:-1] & pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:]
    rim = M & ~inner
    ry, rx = np.nonzero(rim)
    edges = {}
    for ti in np.nonzero(skin)[0]:
        for k in range(3):
            i, j = T[ti][k], T[ti][(k + 1) % 3]
            e = tuple(sorted((int(weld[i]), int(weld[j]))))
            edges.setdefault(e, []).append((ti, i, j))
    out = []
    for e, L in edges.items():
        f = [front[t] for t, _, _ in L]
        if not ((len(L) == 1 and f[0]) or (len(L) == 2 and f[0] != f[1])):
            continue
        _, i, j = L[0]
        mid = (px[i] + px[j]) / 2
        dd = np.hypot(rx - mid[0], ry - mid[1]).min()
        if dd <= 1.5:
            out.append((e, i, j, float(np.hypot(*(px[i] - px[j]))), float((P[i][1] + P[j][1]) / 2), len(L) == 1))
    # the turn at each corner where two outline edges meet
    at = {}
    for e, i, j, ln, y, bd in out:
        for v, o in ((e[0], e[1]), (e[1], e[0])):
            at.setdefault(v, []).append(o)
    first = {int(w): i for i, w in reversed(list(enumerate(weld)))}
    def turns(sel):
        vs = set()
        for e, i, j, ln, y, bd in sel:
            vs.update(e)
        t = []
        for v in vs:
            if len(set(at.get(v, []))) == 2:
                p0, p1, p2 = px[first[at[v][0]]], px[first[v]], px[first[at[v][1]]]
                u, w = p1 - p0, p2 - p1
                c = (u @ w) / max(np.linalg.norm(u) * np.linalg.norm(w), 1e-9)
                t.append(float(np.degrees(np.arccos(np.clip(c, -1, 1)))))
        return t
    def row(sel):
        ln = np.array([o[3] for o in sel]) if sel else np.zeros(1)
        t = np.array(turns(sel)) if sel else np.zeros(1)
        if not len(t):
            t = np.zeros(1)
        return dict(outlineEdges=len(sel), ofThemTheSkinsOwnOpenBorder=int(sum(o[5] for o in sel)), lengthPx=round(float(ln.sum()), 1), lengthMm=round(float(ln.sum() / ppm), 1),
                    edgePx=dict(middle=round(float(np.median(ln)), 1), longest=round(float(ln.max()), 1)),
                    turnAtACornerDeg=dict(corners=len(t), middle=round(float(np.median(t)), 1), nineInTen=round(float(np.percentile(t, 90)), 1), most=round(float(t.max()), 1), over10=int((t > 10).sum()), over20=int((t > 20).sum())),
                    halvingTheStep=dict(pointsMore=len(sel), trianglesMore=int(sum(1 if o[5] else 2 for o in sel)), note="one point more on every outline edge of this one view; an edge with two triangles splits both, a border edge one"))
    yref = eye_y if eye_y is not None else 0.0
    low = [o for o in out if o[4] - yref < below]
    info = dict(file=path.split("/")[-1], view=dict(turnToHisLeftDeg=left, underTheEyeLineDeg=under, pxPerMm=ppm, perspective=False), skinTriangles=int(skin.sum()), allTrianglesOfTheMesh=int(len(T)),
                eyeLineYMm=None if eye_y is None else round(eye_y, 1), wholeSkinOutline=row(out), jawAndCollar=dict(rule="outline edges of skin whose middle is more than %g mm under the eye line" % -below, **row(low)))
    # the band a subdivision would have to cover for every place round the table, not one view: skin triangles under the line
    cen = P[T].mean(1)[:, 1] - yref
    band = skin & (cen < below)
    info["bandUnderTheLine"] = dict(skinTriangles=int(band.sum()), halvingEveryEdgeOfIt=dict(trianglesMore=int(band.sum() * 3), note="each triangle becomes four"))
    if "picture" in opt:
        rgb = np.zeros((int(H), int(W), 3), np.uint8); rgb[M] = (70, 70, 70)
        pim = Image.fromarray(rgb); dr = ImageDraw.Draw(pim)
        for o in out:
            dr.line([tuple(px[o[1]]), tuple(px[o[2]])], fill=(255, 200, 0) if o in low else (0, 200, 255), width=1)
        for o in low:
            for i in (o[1], o[2]):
                dr.ellipse([px[i][0] - 2, px[i][1] - 2, px[i][0] + 2, px[i][1] + 2], fill=(255, 60, 60))
        pim.save(opt["picture"])
    print(json.dumps(info, indent=1))


main()
