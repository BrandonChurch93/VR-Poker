# B7930 4 (3), ON PAPER, by file: can the cheek's patch be laid by the head's own faces (the same triangles at rest and
# laughing, painted flat to get their px)? Pushed BEFORE it is run; rule and forecasts F385 to F389 in B7930_4_3_0_...md.
# READS (rb, python -B, nothing written in the tree): the tree's public/assets/men/donnie-head.{film,rough}.glb through
# the tree's pipeline/mouth/glbio.py; my fit /dev/shm/s1/b7328/fit.npz (for the box's px at rest on still A). It makes
# NO head, paints nothing, starts nothing, opens no copy and no approved picture. Writes its json beside itself only.
# (a) what a laugh can move: skins, the head node's primitives, the shapes' keys (a shape with a TEXCOORD would move paint).
# (b) the cheek box's texels the make tool's own way (b7809.make.py's texbox: the texel's own place on his skull, rest x, y
#     by the triangle that covers its middle; skin part 0, rest z over -0.06, outside the mouth's keep): count, bounds,
#     the triangles that hold one (any texel; all their texels).
# (c) is any of those texels ALSO under another face: every primitive of every node whose paint is the same picture is
#     laid over the paint's picture; at each box texel every face over its middle gives its own place; ELSEWHERE = a face
#     of another node, or a place over 2 mm from the first face's.
# (d) px: the box at rest on still A by my fit (px whose fitted place is in the box); texels a px.
# usage: python3 -B b7930.faces.py <out.json> TREE=<tree> FIT=<fit.npz>
import io, os, sys, json, time
import numpy as np
from PIL import Image
t0 = time.time(); fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); tree = arg["TREE"]
sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
CHEEKBOX = (0.050, 0.090, -0.056, -0.038); MB = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018])
out = {"what": "B7930 4 (3): by file: the cheek box's texels and faces, whether a laugh can move the paint on them, whether another face shares them; no head made, no start", "tiers": {}}
def cover(q, x0, x1, y0, y1):
    d = (q[1, 1] - q[2, 1]) * (q[0, 0] - q[2, 0]) + (q[2, 0] - q[1, 0]) * (q[0, 1] - q[2, 1])
    if abs(d) < 1e-12: return None
    gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
    a = ((q[1, 1] - q[2, 1]) * (gx - q[2, 0]) + (q[2, 0] - q[1, 0]) * (gy - q[2, 1])) / d; bb = ((q[2, 1] - q[0, 1]) * (gx - q[2, 0]) + (q[0, 0] - q[2, 0]) * (gy - q[2, 1])) / d
    return a, bb, 1 - a - bb
for tier in ("film", "rough"):
    path = os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb"); g, b = glbio.load(path); D = glbio.read_draw(g, b, "head"); At = D["attrs"]
    P = At["POSITION"]; uv = At["TEXCOORD_0"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = D["idx"]
    mat = D["prim"]["material"]; ii = g["textures"][g["materials"][mat]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    im = Image.open(io.BytesIO(glbio.image_bytes(g, b, ii))); Wd, H = im.size; samp = g["textures"][g["materials"][mat]["pbrMetallicRoughness"]["baseColorTexture"]["index"]].get("sampler")
    o = {"(a) skins in the file": len(g.get("skins", [])), "(a) nodes that name a skin": int(sum("skin" in n for n in g["nodes"])), "(a) animations in the file": len(g.get("animations", [])),
         "(a) the head node's mesh: primitives": len(D["mesh"]["primitives"]), "(a) its shapes: count; the keys they hold": [len(D["targets"]), D["targetKeys"]], "(a) the head's own attributes": sorted(At.keys()),
         "(a) points, triangles": [int(len(P)), int(len(idx))], "(a) the paint: format, width, height; its sampler": [im.format, Wd, H, g.get("samplers", [None])[samp] if samp is not None else None],
         "(a) points that the shapes move at all (any shape over 1e-6 m), of the head's": int((np.max([np.abs(t).max(1) for t in D["targets"]], axis=0) > 1e-6).sum()) if D["targets"] else 0}
    selv = (part == 0) & (P[:, 2] > -0.06) & (np.linalg.norm((P - MB[:3]) / MB[3:], axis=1) > 1.15); box = CHEEKBOX; grow = 0.012
    near = selv & (P[:, 0] > box[0] - grow) & (P[:, 0] < box[1] + grow) & (P[:, 1] > box[2] - grow) & (P[:, 1] < box[3] + grow)
    sel = selv[idx].all(1) & near[idx].any(1); tr = idx[sel]; m = np.zeros((H, Wd), bool); first = np.full((H, Wd, 3), np.nan); anyt = 0; allt = 0; inbox_tris = np.zeros(len(tr), bool)
    for k, t in enumerate(tr):
        q = uv[t] * np.array([Wd, H]); x0 = max(int(np.floor(q[:, 0].min())), 0); x1 = min(int(np.ceil(q[:, 0].max())), Wd - 1); y0 = max(int(np.floor(q[:, 1].min())), 0); y1 = min(int(np.ceil(q[:, 1].max())), H - 1)
        c = cover(q, x0, x1, y0, y1)
        if c is None or x1 < x0 or y1 < y0: continue
        a, bb, cc = c; ins = (a >= 0) & (bb >= 0) & (cc >= 0); pp = a[..., None] * P[t[0]] + bb[..., None] * P[t[1]] + cc[..., None] * P[t[2]]
        hit = ins & (pp[..., 0] >= box[0]) & (pp[..., 0] <= box[1]) & (pp[..., 1] >= box[2]) & (pp[..., 1] <= box[3])
        if hit.any():
            anyt += 1; allt += int(hit.sum() == ins.sum()); inbox_tris[k] = True; sub = m[y0:y1 + 1, x0:x1 + 1]; new = hit & ~sub; first[y0:y1 + 1, x0:x1 + 1][new] = pp[new]; sub |= hit
    ys, xs = np.nonzero(m); o["(b) the cheek box's texels (a face's middle-of-texel place in the box)"] = int(m.sum()); o["(b) their bounds in the paint: cols, rows"] = [[int(xs.min()), int(xs.max())], [int(ys.min()), int(ys.max())]]
    o["(b) faces with a texel in the box; of them with every texel in the box"] = [anyt, allt]; T = tr[inbox_tris]; e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]
    o["(b) those faces' area at rest, cm2 (the box flat is 7.2); their points"] = [round(float(0.5 * np.linalg.norm(np.cross(e1, e2), axis=1).sum()) * 1e4, 2), int(len(np.unique(T)))]
    if D["targets"]:
        pts = np.unique(T); mv = np.array([np.linalg.norm(t[pts], axis=1).max() for t in D["targets"]]); od = np.argsort(-mv)[:6]
        o["(b) the shapes that move those points the most: name, greatest move mm"] = [[D["names"][i] if i < len(D["names"]) else str(i), round(float(mv[i]) * 1000, 2)] for i in od]
    X0, X1, Y0, Y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()); cnt = np.zeros((H, Wd), np.int32); far = np.zeros((H, Wd), bool); othernode = np.zeros((H, Wd), bool); prims = 0; tried = 0
    for ni, n in enumerate(g["nodes"]):
        if "mesh" not in n: continue
        for pi, pr in enumerate(g["meshes"][n["mesh"]]["primitives"]):
            pm = pr.get("material"); tx = g["materials"][pm].get("pbrMetallicRoughness", {}).get("baseColorTexture") if pm is not None else None
            if tx is None or g["textures"][tx["index"]]["source"] != ii or "TEXCOORD_0" not in pr["attributes"]: continue
            prims += 1; ishead = (n.get("name") == "head") and pi == 0
            Pn = glbio.as_float(g, pr["attributes"]["POSITION"], glbio.acc(g, b, pr["attributes"]["POSITION"])); un = glbio.as_float(g, pr["attributes"]["TEXCOORD_0"], glbio.acc(g, b, pr["attributes"]["TEXCOORD_0"])); In = glbio.acc(g, b, pr["indices"]).reshape(-1, 3).astype(np.int64)
            Q = un[In] * np.array([Wd, H]); keep = (Q[..., 0].max(1) >= X0) & (Q[..., 0].min(1) <= X1 + 1) & (Q[..., 1].max(1) >= Y0) & (Q[..., 1].min(1) <= Y1 + 1)
            for t, q in zip(In[keep], Q[keep]):
                x0 = max(int(np.floor(q[:, 0].min())), X0); x1 = min(int(np.ceil(q[:, 0].max())), X1); y0 = max(int(np.floor(q[:, 1].min())), Y0); y1 = min(int(np.ceil(q[:, 1].max())), Y1)
                if x1 < x0 or y1 < y0: continue
                c = cover(q, x0, x1, y0, y1)
                if c is None: continue
                tried += 1; a, bb, cc = c; ins = (a >= 0) & (bb >= 0) & (cc >= 0) & m[y0:y1 + 1, x0:x1 + 1]
                if not ins.any(): continue
                pp = a[..., None] * Pn[t[0]] + bb[..., None] * Pn[t[1]] + cc[..., None] * Pn[t[2]]; cnt[y0:y1 + 1, x0:x1 + 1] += ins
                if ishead: far[y0:y1 + 1, x0:x1 + 1] |= ins & (np.linalg.norm(pp - first[y0:y1 + 1, x0:x1 + 1], axis=-1) > 0.002)
                else: othernode[y0:y1 + 1, x0:x1 + 1] |= ins
    o["(c) primitives on the same paint; faces tried over the box's bounds"] = [prims, tried]
    o["(c) of the box's texels: under exactly one face; under two or more; under none (by the strict test)"] = [int((cnt[m] == 1).sum()), int((cnt[m] >= 2).sum()), int((cnt[m] == 0).sum())]
    o["(c) ELSEWHERE: box texels also under a head face whose place there is over 2 mm off; under a face of another node"] = [int(far[m].sum()), int(othernode[m].sum())]
    out["tiers"][tier] = o; print(tier, "|", json.dumps(o))
f = np.load(arg["FIT"], allow_pickle=True); fx, fy = f["x"], f["y"]; inb = np.isfinite(fx) & (fx >= CHEEKBOX[0]) & (fx <= CHEEKBOX[1]) & (fy >= CHEEKBOX[2]) & (fy <= CHEEKBOX[3])
if "samples" in f.files: inb &= f["samples"] > 0
npx = int(inb.sum()); out["(d) the cheek box at rest on still A by my fit: px"] = npx
out["(d) texels a px: film, rough"] = [round(out["tiers"][t]["(b) the cheek box's texels (a face's middle-of-texel place in the box)"] / max(npx, 1), 1) for t in ("film", "rough")]
out["seconds"] = round(time.time() - t0, 1); print("(d) |", npx, out["(d) texels a px: film, rough"], "| seconds", out["seconds"]); json.dump(out, open(fout, "w"), indent=1)
