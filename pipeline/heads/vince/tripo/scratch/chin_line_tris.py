#!/usr/bin/env python3
"""scratch print (lead's B4060, "the chin band is yours"): what holds the sharp line at which the chin's light begins.
   python3 chin_line_tris.py <pair folder> <work of lip_crest_lit.sh on that pair> <spec json: shapes, world, cam> [x0,x1 of the still, 475,595] [rows y0,y1, 570,640]
Both readers of sheet m279 name, in every cell, a sharp line where the chin's light begins (in the sheet's close cells
from about (27, 285) to (195, 266): the still's (427, 615) to (595, 596)), where the copy's light comes on softly.
For each tier, in every fifth column of the stretch: the row of the steepest climb of Lum between two rows and that
climb; then the skin's front triangle that holds that px (the nearest of those the column crosses at that row), its
points, how tall it stands in that column in px, the eye's depth at its top and bottom, and the greatest angle between
the normals of its three points: as stored (the rest's) and as the laugh's own surface has them. Then the line's
triangles and points counted once, and the depth down the middle column (where the surface is farthest from the eye).
Writes nothing."""
import json, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
import struct
pair, work, specf = sys.argv[1:4]; spec = json.load(open(specf)); x0, x1 = [int(v) for v in (sys.argv[4] if len(sys.argv) > 4 else "475,595").split(",")]; y0, y1 = [int(v) for v in (sys.argv[5] if len(sys.argv) > 5 else "570,640").split(",")]
def normals(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; ac = g["accessors"][g["meshes"][head["mesh"]]["primitives"][0]["attributes"]["NORMAL"]]; bv = g["bufferViews"][ac["bufferView"]]
    return np.frombuffer(raw, "<f4", ac["count"] * 3, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, 3).astype(float)
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12)
def spread(M): return max(float(np.degrees(np.arccos(np.clip(M[i] @ M[j], -1, 1)))) for i, j in ((0, 1), (1, 2), (2, 0)))
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, part, tri = g["P"], g["part"], g["tri"]; grp = A.parts(g)["grp"]; Q = A.lay(g, spec["shapes"]); p = A.proj(Q, spec["world"], spec["cam"]); Ns = unit(normals(f))
    fn = np.cross(Q[tri[:, 1]] - Q[tri[:, 0]], Q[tri[:, 2]] - Q[tri[:, 0]]); acc = np.zeros_like(Q)
    for k in range(3): np.add.at(acc, grp[tri[:, k]], fn)
    Nl = unit(acc)[grp]; a = np.asarray(Image.open("%s/lit/vince_%s_cam_laugh.png" % (work, tier)).convert("RGB")).astype(float); L = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    T = tri[(part[tri] == 0).all(1)]; q = p[T]; ar = (q[:, 1, 0] - q[:, 0, 0]) * (q[:, 2, 1] - q[:, 0, 1]) - (q[:, 2, 0] - q[:, 0, 0]) * (q[:, 1, 1] - q[:, 0, 1]); T = T[ar < 0]; q = p[T]
    print("%s: columns %d to %d of the still, rows %d to %d" % (tier, x0, x1, y0, y1)); seen = {}; hs = []; ss = []; sl = []; cl = []
    for X in range(x0, x1 + 1, 5):
        d = L[y0 + 1:y1 + 1, X] - L[y0:y1, X]; r = y0 + int(d.argmax()); c = float(d.max()); best = None
        m = np.nonzero((q[:, :, 0].min(1) <= X) & (q[:, :, 0].max(1) >= X) & (q[:, :, 1].max(1) >= r - 3) & (q[:, :, 1].min(1) <= r + 4))[0]
        for k in m:
            ys = []; zs = []
            for i, j in ((0, 1), (1, 2), (2, 0)):
                xa, xb = q[k, i, 0], q[k, j, 0]
                if (xa - X) * (xb - X) <= 0 and xa != xb: s = (X - xa) / (xb - xa); ys.append(q[k, i, 1] + s * (q[k, j, 1] - q[k, i, 1])); zs.append(q[k, i, 2] + s * (q[k, j, 2] - q[k, i, 2]))
            if len(ys) < 2: continue
            o = np.argsort(ys); top, bot = ys[o[0]], ys[o[-1]]; dist = 0 if top <= r + 0.5 <= bot else min(abs(top - r - 0.5), abs(bot - r - 0.5))
            if best is None or (dist, zs[o[0]]) < (best[0], best[5]): best = (dist, k, top, bot, zs[o[-1]], zs[o[0]])
        if best is None: print("   x %d: steepest climb %.0f Lum at row %d; no front triangle of the skin there" % (X, c, r)); continue
        _, k, top, bot, zb, zt = best; t = T[k]; s0 = spread(Ns[t]); s1 = spread(Nl[t]); seen[tuple(t.tolist())] = 1; hs.append(bot - top); ss.append(s0); sl.append(s1); cl.append(c)
        print("   x %d: steepest climb %.0f Lum at row %d; triangle of points %s, rows %.1f to %.1f (%.1f px tall here), depth %.1f to %.1f mm; its points' normals differ by up to %.1f degrees stored, %.1f at the laugh's own" % (X, c, r, t.tolist(), top, bot, bot - top, zt * 1000, zb * 1000, s0, s1))
    if hs: print("   %s: %d columns read, %d triangles hold the line; climb in one row median %.0f Lum, greatest %.0f; the triangle's height there median %.1f px, least %.1f; its points' normals differ by median %.1f degrees stored (greatest %.1f), %.1f at the laugh's own (greatest %.1f)" % (tier, len(hs), len(seen), np.median(cl), max(cl), np.median(hs), min(hs), np.median(ss), max(ss), np.median(sl), max(sl)))
