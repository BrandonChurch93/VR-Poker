#!/usr/bin/env python3
"""chin_texel.py <pair folder> <work> <spec json> <tier> <x,x,...>: print, writes nothing. For what holds the chin's line
(lead's B4261 (3), B4353 (3)): down each named column of the laugh's still from 10 rows over the row of the steepest climb
of Lum under the lower lip to 8 under it, the still's Lum and its step to the next row beside what the file itself holds at
that px: the front triangle of the skin, the Lum of his_colour's texel there (TEXCOORD_0, between the four nearest), the
point colour (COLOR_0) laid between the triangle's three points, and his_normal's texel there as the degrees it leans from
flat with its lean up (+) or down (-) the picture's v. A step of the still inside one triangle that one of these columns
also steps at names what holds the line: the colour picture, the points' colour, or the normal picture."""
import io, json, struct, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
keep = sys.argv; sys.argv = [keep[0], keep[1], keep[2], keep[3], "1,1"]
exec(open(HERE + "/scratch/chin_strip.py").read().split("REC = {}")[0])
pair, work, specf, tier, xs = keep[1], keep[2], keep[3], keep[4], [int(v) for v in keep[5].split(",")]
f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, part, tri = g["P"], g["part"], g["tri"]; Q = A.lay(g, W); p = A.proj(Q, spec["world"], spec["cam"]); T = front(p, tri, part)
raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
def acc(i):
    ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2"}[ac["componentType"]]
    st = bv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    a = np.stack([np.frombuffer(raw, dt, w, o + k * st) for k in range(ac["count"])]).astype(float)
    return a / {5121: 255.0, 5123: 65535.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
UV = acc(pr["attributes"]["TEXCOORD_0"]); COL = acc(pr["attributes"]["COLOR_0"]) if "COLOR_0" in pr["attributes"] else None
mat = G["materials"][pr.get("material", 0)]
def picture(ti):
    im = G["images"][G["textures"][ti]["source"]]; bv = G["bufferViews"][im["bufferView"]]; return im["name"], np.asarray(Image.open(io.BytesIO(raw[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(float)
cn, CP = picture(mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]); nn, NP = picture(mat["normalTexture"]["index"])
def tex(I, uv):
    h, w = I.shape[:2]; x = min(max(uv[0] * w - 0.5, 0), w - 1.001); y = min(max(uv[1] * h - 0.5, 0), h - 1.001); x0, y0 = int(x), int(y); fx, fy = x - x0, y - y0
    return (I[y0, x0] * (1 - fx) + I[y0, x0 + 1] * fx) * (1 - fy) + (I[y0 + 1, x0] * (1 - fx) + I[y0 + 1, x0 + 1] * fx) * fy
lumc = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
S = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float); L = 0.2126 * S[..., 0] + 0.7152 * S[..., 1] + 0.0722 * S[..., 2]
print("%s: %s %s, %s %s; points' colour %s; the material's colour factor %s" % (tier, cn, CP.shape[:2], nn, NP.shape[:2], "none" if COL is None else "min %.3f max %.3f over all points" % (COL[:, :3].min(), COL[:, :3].max()), mat["pbrMetallicRoughness"].get("baseColorFactor", "none")))
for X in xs:
    d = L[Y0 + 1:Y1 + 1, X] - L[Y0:Y1, X]; r = Y0 + int(d.argmax()); q = p[T]
    print("%s x %d: the steepest climb %.1f Lum between rows %d and %d" % (tier, X, d.max(), r, r + 1)); last = None; rows = []
    m = np.nonzero((q[:, :, 0].min(1) <= X + 0.5) & (q[:, :, 0].max(1) >= X + 0.5) & (q[:, :, 1].max(1) >= r - 10) & (q[:, :, 1].min(1) <= r + 9))[0]
    for y in range(r - 10, r + 9):
        best = None
        for t in m:
            a, b, c = q[t]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
            if abs(den) < 1e-12: continue
            w0 = ((b[1] - c[1]) * (X + 0.5 - c[0]) + (c[0] - b[0]) * (y + 0.5 - c[1])) / den; w1 = ((c[1] - a[1]) * (X + 0.5 - c[0]) + (a[0] - c[0]) * (y + 0.5 - c[1])) / den; w2 = 1 - w0 - w1
            if min(w0, w1, w2) < -1e-9: continue
            z = w0 * a[2] + w1 * b[2] + w2 * c[2]
            if best is None or z < best[0]: best = (z, t, np.array([w0, w1, w2]))
        if not best: print("   row %d: no front triangle of the skin" % y); continue
        _, t, w = best; uv = w @ UV[T[t]]; c = tex(CP, uv); n = tex(NP, uv) / 127.5 - 1.0; n = n / max(np.linalg.norm(n), 1e-9); col = (w @ COL[T[t]][:, :3]) if COL is not None else np.ones(3)
        rows.append((y, L[y, X], L[y + 1, X] - L[y, X], T[t].tolist(), lumc(c), lumc(col * 255), float(np.degrees(np.arccos(np.clip(n[2], -1, 1)))), float(n[1]), uv))
    for k, (y, l, st, tr, cl, pc, lean, ny, uv) in enumerate(rows):
        nx = rows[k + 1] if k + 1 < len(rows) else None
        print("   row %d: still Lum %5.1f step %+5.1f | triangle %s%s | his_colour Lum %5.1f step %+5.1f | points' colour Lum %5.1f step %+5.1f | his_normal leans %4.1f deg (v part %+.2f) step %+5.1f | uv (%.4f, %.4f)" % (y, l, st, tr, "" if tr == last else "  <- another", cl, (nx[4] - cl) if nx else 0, pc, (nx[5] - pc) if nx else 0, lean, ny, (nx[6] - lean) if nx else 0, uv[0], uv[1])); last = tr
