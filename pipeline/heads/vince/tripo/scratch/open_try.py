#!/usr/bin/env python3
"""scratch print, no draw (lead's B3985 (2): a second dark-line trial keeps the film opening at or over 0.23): what
opening_row.py would read at the middle on a pair's film file, from the file alone.
   python3 open_try.py <spec json: shapes, world, cam> <pair folder> [<pair folder> ...]
The file is laid with the weights the page laid (at_still.py); every triangle of the head's draw is drawn into a depth
picture of the mouth's box at 4 samples a px side (the nearest wins, both facings). A px is the opening's where most of
its samples lie on a triangle that holds a point of the mouth's own parts or a point of the skin behind the lips. The
width is the count of columns with such a px, the height at the middle is from the topmost to the lowest such px in the
middle column of the upper row's columns. It is a stand-in for the paint's reading (the paint blends colours across a
mixed triangle; here the whole mixed triangle counts), so it is read against pairs whose drawn rows are known. Also
prints, for the dark line, the px of the skin before the line in the upper row's columns (from 25 px over the
opening's top in the column to 4 px under it) that lie on triangles whose points' normals as the file holds them (the page shades with these) look down. Writes nothing."""
import sys, json, struct, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
spec = json.load(open(sys.argv[1])); x0, x1, y0, y1 = 380, 720, 410, 560; SS = 4
for pair in sys.argv[2:]:
    for tier in ("film", "rough"):
        g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); part, tri = g["part"], g["tri"]
        px = A.proj(A.lay(g, spec["shapes"]), spec["world"], spec["cam"])
        Wd = (x1 - x0 + 1) * SS; Hd = (y1 - y0 + 1) * SS; zb = np.full((Hd, Wd), np.inf); ib = np.full((Hd, Wd), -1, int)
        a, b, c = px[tri[:, 0]], px[tri[:, 1]], px[tri[:, 2]]; mn = np.minimum(np.minimum(a, b), c); mx = np.maximum(np.maximum(a, b), c)
        near = (mn[:, 0] <= x1 + 1) & (mx[:, 0] >= x0 - 1) & (mn[:, 1] <= y1 + 1) & (mx[:, 1] >= y0 - 1)
        for t in np.nonzero(near)[0]:
            X = (px[tri[t], 0] - x0 + 0.5) * SS - 0.5; Y = (px[tri[t], 1] - y0 + 0.5) * SS - 0.5; Z = px[tri[t], 2]
            den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2])
            if abs(den) < 1e-12: continue
            xa, xb = max(0, int(np.floor(X.min()))), min(Wd - 1, int(np.ceil(X.max()))); ya, yb = max(0, int(np.floor(Y.min()))), min(Hd - 1, int(np.ceil(Y.max())))
            if xa > xb or ya > yb: continue
            gx, gy = np.meshgrid(np.arange(xa, xb + 1), np.arange(ya, yb + 1))
            l0 = ((Y[1] - Y[2]) * (gx - X[2]) + (X[2] - X[1]) * (gy - Y[2])) / den; l1 = ((Y[2] - Y[0]) * (gx - X[2]) + (X[0] - X[2]) * (gy - Y[2])) / den; l2 = 1 - l0 - l1
            ins = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); z = l0 * Z[0] + l1 * Z[1] + l2 * Z[2]; sub = zb[ya:yb + 1, xa:xb + 1]; w = ins & (z < sub); sub[w] = z[w]; ib[ya:yb + 1, xa:xb + 1][w] = t
        mouth_t = (part[tri] != 0).any(1) | pt["sb"][tri].any(1); up_t = (part[tri] == 1).any(1)
        m = np.where(ib >= 0, mouth_t[np.maximum(ib, 0)], False).reshape(y1 - y0 + 1, SS, x1 - x0 + 1, SS).mean((1, 3)) > 0.5
        u = np.where(ib >= 0, up_t[np.maximum(ib, 0)], False).reshape(y1 - y0 + 1, SS, x1 - x0 + 1, SS).mean((1, 3)) > 0.5
        cu = np.nonzero(u.any(0))[0]; mid = (cu.min() + cu.max()) // 2; col = np.nonzero(m[:, mid])[0]; width = int(m.any(0).sum()); h = int(col.max() - col.min() + 1)
        raw = open("%s/vince-head.%s.glb" % (pair, tier), 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
        prm = G['meshes'][[n_ for n_ in G['nodes'] if n_.get('name') == 'head'][0]['mesh']]['primitives'][0]; ac = G['accessors'][prm['attributes']['NORMAL']]; bv = G['bufferViews'][ac['bufferView']]
        off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); st = bv.get('byteStride', 12); N0 = np.array([struct.unpack_from('<3f', raw, off + st * k) for k in range(ac['count'])])
        Mw = np.array(spec["world"], float).reshape(4, 4).T[:3, :3]; up = (N0 @ Mw.T)[:, 1]; skin_t = (part[tri] == 0).all(1) & ~pt["sb"][tri].any(1); upt = up[tri].mean(1)
        smp = ib[:, cu.min() * SS:(cu.max() + 1) * SS]; on = smp >= 0; tt = np.maximum(smp, 0); sk = on & skin_t[tt]
        tops = np.array([np.nonzero(m[:, k])[0].min() if m[:, k].any() else 0 for k in range(cu.min(), cu.max() + 1)]); rr = np.arange(Hd)[:, None] / SS; tp = np.repeat(tops, SS)[None, :]
        sk &= (rr >= tp - 25) & (rr < tp + 4)                                    # from 25 px over the opening's top in the column to 4 px under it
        dn = [float((sk & (upt[tt] < v)).sum()) / (SS * SS) for v in (-0.3, -0.5)]
        hs = [int(np.nonzero(m[:, k])[0].max() - np.nonzero(m[:, k])[0].min() + 1) for k in range(mid - 3, mid + 4)]
        print("%s %s: width %d px, the upper row's columns x %d to %d, middle x %d: height %d px (top y %d, lowest y %d) = %.4f of the width; the seven columns about the middle %s" % (pair.rstrip('/').split('/')[-1], tier, width, x0 + cu.min(), x0 + cu.max(), x0 + mid, h, y0 + col.min(), y0 + col.max(), h / width, hs))
        print("      skin before the line in the upper row's columns, from 25 px over the opening's top to 4 px under it, whose points' rest normals look down (world up part under -0.3 / under -0.5): %.1f / %.1f px" % (dn[0], dn[1]))
