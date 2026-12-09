#!/usr/bin/env python3
"""scratch print, writes nothing but a debug picture when asked (lead's B4656 (1)): whether the nose-to-mouth fold lies on
the same skin at rest and in the laugh, on both sides and both tiers; and what a copy of F2 reads at the fold over the
cheek at rest and in the laugh by this tool's own cut.
   python3 fold_same_skin_print.py <pair folder> <copy of F2's rest face png> <its landmarks npy> <copy of F2's laughing face png> <its landmarks npy> [folder for debug pictures, mine alone, no proof]
No still is drawn. THE FILE: each tier's file is laid at rest with no weight and in the faces' own laugh (src/faces/live.ts
LAUGH_MIX_BY_MAN.Vince of the merge 6ec74b97, hold and pulse summed); its showing skin (the skin less what the file names
behind the lips) is read from the front into cells of 0.25 mm, the nearest surface a cell. W is the width between the two
ends of the lips' line in that face. In each face and on each side the fold is traced as fold_print.py finds it: at
0.10 W over the mouth's corner the most hollow cell along x (depth under the mean of the cells 2 mm either side) from 0.2 W
off the middle to 24 mm outside the corner; from there upward and downward a mm at a time, the most hollow cell within
1.5 mm along x of the one before, down to the corner's height and up to 0.60 W over it, ending where the hollow under the
chord between 5 mm either side is under 1.0 mm or the 5 mm either side are not all skin. Each traced cell is a place on the
skin (a triangle and its three shares); the same place is found in the file at rest (its place in mm at rest and in the
colour picture). The laugh's fold is so carried onto the resting skin, and at each mm of the resting fold's length is read:
how far the laugh's fold stands from it on the resting skin (mm, the nearest of the laugh's line; and the same in texels of
the colour picture), and to which side (outward of the face or inward). Also the least Lum of the colour picture within
1.5 mm of the fold over the cheek's median 6 to 14 mm outside, at each traced cell, in each face.
THE COPY: the mouth's corners are the landmarks 61 and 291 of the copy's face (made earlier by the face-landmark model on the
copy; not made here), W the px between them. On each side at heights of 0.10 to 0.40 W over the corner, each 0.05 W, the
darkest px (Lum smoothed over 3 px) along x from the corner to 0.30 W outside it at rest, and from 0.30 W inside the corner
to 0.30 W outside it in the laugh; over the median Lum of the cheek 0.066 to 0.154 W outside that px (6 to 14 mm at the
film's resting W of 91.1 mm). The copy is lit from one side; its two sides are given apart."""
import io, json, struct, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
pair, cRest, lRest, cLaugh, lLaugh = sys.argv[1:6]; dbg = sys.argv[6] if len(sys.argv) > 6 else None; MERGE = "6ec74b974c6ceaba3aa2c74bb70cccab3ba83b76"
src = subprocess.check_output(["git", "-C", HERE, "show", MERGE + ":src/faces/live.ts"]).decode(); blk = src[src.index("LAUGH_MIX_BY_MAN"):]; blk = blk[blk.index("  Vince: {"):]; blk = blk[:blk.index("\n  },") + 5]
LAUGH = {}
for ln in blk.split("\n"):
    ln = ln.split("//")[0].strip().rstrip(",")
    if ":" in ln and not ln.endswith("{"):
        k, v = ln.split(":"); LAUGH[k.strip()] = LAUGH.get(k.strip(), 0) + float(v)
LAUGH = {k: v for k, v in LAUGH.items() if v}
print("the faces' own laugh (LAUGH_MIX_BY_MAN.Vince of %s, hold and pulse summed): %s" % (MERGE[:8], json.dumps(LAUGH)))
CELL = 0.25; lum = lambda c: 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]; q = lambda v: "%.2f (%.2f to %.2f)" % (np.median(v), np.min(v), np.max(v))
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, part, tri, T = g["P"], g["part"], g["tri"], g["T"]
    raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
    def acc(i):
        ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2", 5120: "i1", 5122: "<i2"}[ac["componentType"]]
        st = bv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
        a = np.ndarray((ac["count"], w), dt, raw, o, (st, np.dtype(dt).itemsize)).astype(float)
        return a / {5121: 255.0, 5123: 65535.0, 5120: 127.0, 5122: 32767.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
    UV = acc(pr["attributes"]["TEXCOORD_0"]); mat = G["materials"][pr.get("material", 0)]
    im = G["images"][G["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]; bv = G["bufferViews"][im["bufferView"]]; CP = np.asarray(Image.open(io.BytesIO(raw[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(float); N = CP.shape[0]
    print("\n%s %s: git blob %s, %d B; %s %d px" % (tier.upper(), f, subprocess.check_output(["git", "hash-object", f]).decode().strip(), len(raw), im["name"], N))
    pt = A.parts(g); skin = (part[tri] == 0).all(1) & ~pt["sb"][tri].any(1); ts = tri[skin]; QR = P * 1000; folds = {}
    for face, Wt in (("rest", {}), ("laugh", LAUGH)):
        Q = A.lay(g, Wt) * 1000; line = Q[pt["line"]]; cA = line[line[:, 0].argmin()]; cB = line[line[:, 0].argmax()]; W = cB[0] - cA[0]
        x0, x1, y0, y1 = -115., 115., min(cA[1], cB[1]) - 12, max(cA[1], cB[1]) + 0.6 * W + 12; w = int((x1 - x0) / CELL); h = int((y1 - y0) / CELL)
        X = (Q[:, 0] - x0) / CELL; Y = (y1 - Q[:, 1]) / CELL; Z = Q[:, 2]; depth = np.full((h, w), -1e9); tid = np.full((h, w), -1); bw = np.zeros((h, w, 3))
        for k, (a, b, c) in enumerate(ts):
            cx0 = max(int(np.floor(min(X[a], X[b], X[c]))), 0); cx1 = min(int(np.ceil(max(X[a], X[b], X[c]))), w - 1); cy0 = max(int(np.floor(min(Y[a], Y[b], Y[c]))), 0); cy1 = min(int(np.ceil(max(Y[a], Y[b], Y[c]))), h - 1)
            if cx0 > cx1 or cy0 > cy1: continue
            den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
            if abs(den) < 1e-12: continue
            gx, gy = np.meshgrid(np.arange(cx0, cx1 + 1) + 0.5, np.arange(cy0, cy1 + 1) + 0.5)
            la = ((Y[b] - Y[c]) * (gx - X[c]) + (X[c] - X[b]) * (gy - Y[c])) / den; lb = ((Y[c] - Y[a]) * (gx - X[c]) + (X[a] - X[c]) * (gy - Y[c])) / den; lc = 1 - la - lb
            z = la * Z[a] + lb * Z[b] + lc * Z[c]; sub = depth[cy0:cy1 + 1, cx0:cx1 + 1]; m = (la >= 0) & (lb >= 0) & (lc >= 0) & (z > sub)
            sub[m] = z[m]; tid[cy0:cy1 + 1, cx0:cx1 + 1][m] = k; bw[cy0:cy1 + 1, cx0:cx1 + 1][m] = np.stack([la, lb, lc], -1)[m]
        ok = tid >= 0; tt = ts[tid.clip(0)]; mix = lambda V: (V[tt] * bw[..., None]).sum(2)
        def tex(I, uv):
            hh, ww = I.shape[:2]; x = np.clip(uv[..., 0] * ww - 0.5, 0, ww - 1.001); y = np.clip(uv[..., 1] * hh - 0.5, 0, hh - 1.001); xi = x.astype(int); yi = y.astype(int); fx = (x - xi)[..., None]; fy = (y - yi)[..., None]
            return (I[yi, xi] * (1 - fx) + I[yi, xi + 1] * fx) * (1 - fy) + (I[yi + 1, xi] * (1 - fx) + I[yi + 1, xi + 1] * fx) * fy
        uvc = mix(UV); PL = lum(tex(CP, uvc)); RP = mix(QR); d = np.where(ok, depth, np.nan); k2 = int(2 / CELL); hol = np.full_like(d, np.nan); hol[:, k2:-k2] = (d[:, 2 * k2:] + d[:, :-2 * k2]) / 2 - d[:, k2:-k2]
        col = lambda x: int(round((x - x0) / CELL)); row = lambda y: int(round((y1 - y) / CELL)); mm = lambda v: int(round(v / CELL))
        print("%s, %s: the lips' line's ends at x %.1f and %.1f mm, W %.1f mm" % (tier, face, cA[0], cB[0], W))
        for side, cn_, sg in (("x under 0 (the picture's left)", cA, -1), ("x over 0 (the picture's right)", cB, 1)):
            def good(r, c):
                if c - mm(5) < 0 or c + mm(5) >= w or r < 0 or r >= h or not ok[r, c - mm(5):c + mm(5) + 1].all(): return None
                dp = (d[r, c - mm(5)] + d[r, c + mm(5)]) / 2 - d[r, c]; return dp if dp >= 1.0 else None
            r = row(cn_[1] + 0.10 * W); cs = np.arange(col(sg * 0.2 * W), col(cn_[0] + sg * 24), sg); c = int(cs[np.nanargmax(hol[r, cs])]); tr = []
            if good(r, c) is None: print("  %s: no fold read at 0.10 W over the corner" % side); folds[(face, side)] = None; continue
            for step in (-1, 1):   # -1: rows upward on the face, +1: downward
                rr, cc = r, c
                while True:
                    if step == -1 or rr != r: tr.append((rr, cc))
                    rn = rr + step * mm(1)
                    if rn < row(cn_[1] + 0.60 * W) or rn > row(cn_[1]): break
                    cs2 = np.arange(cc - mm(1.5), cc + mm(1.5) + 1); v = hol[rn, cs2]
                    if np.all(np.isnan(v)): break
                    cn2 = int(cs2[np.nanargmax(v)])
                    if good(rn, cn2) is None: break
                    rr, cc = rn, cn2
            tr = sorted(set(tr)); rc = np.array(tr); o = lambda c_, a: c_ + sg * mm(a); sh = []
            for r_, c_ in tr:
                near = sorted([o(c_, -1.5), o(c_, 1.5)]); cheek = sorted([o(c_, 6), min(max(o(c_, 14), 0), w - 1)]); a_ = PL[r_, near[0]:near[1] + 1][ok[r_, near[0]:near[1] + 1]]; b_ = PL[r_, cheek[0]:cheek[1] + 1][ok[r_, cheek[0]:cheek[1] + 1]]; sh.append(a_.min() / np.median(b_) if len(b_) > 8 else np.nan)
            sh = np.array(sh); hts = (y1 - rc[:, 0] * CELL - cn_[1]) / W
            folds[(face, side)] = {"rest": RP[rc[:, 0], rc[:, 1]], "uv": uvc[rc[:, 0], rc[:, 1]] * N, "sg": sg, "h": hts, "x": x0 + rc[:, 1] * CELL, "sh": sh, "rc": rc, "w": w}
            print("  %s: the fold traced over %d rows a mm apart, from %.2f to %.2f W over the corner; at x %.1f (lowest row) to %.1f mm (highest row), %.1f to %.1f mm outside the corner; the colour picture's least Lum within 1.5 mm over the cheek's median 6 to 14 mm outside: median %.3f, least %.3f, greatest %.3f (%d rows read)"
                  % (side, len(tr), hts.min(), hts.max(), x0 + rc[-1, 1] * CELL, x0 + rc[0, 1] * CELL, (sg * (x0 + rc[:, 1] * CELL - cn_[0])).min(), (sg * (x0 + rc[:, 1] * CELL - cn_[0])).max(), np.nanmedian(sh), np.nanmin(sh), np.nanmax(sh), np.isfinite(sh).sum()))
        if dbg:
            imo = np.clip(np.where(ok, PL, 0), 0, 255).astype(np.uint8)[..., None].repeat(3, 2)
            for (fc, sd), F in folds.items():
                if fc == face and F is not None:
                    for r_, c_ in F["rc"]: imo[r_, max(c_ - 1, 0):c_ + 2] = (255, 0, 0)
            Image.fromarray(imo).save("%s/samefold.%s.%s.dbg.png" % (dbg, tier, face))
    for side in ("x under 0 (the picture's left)", "x over 0 (the picture's right)"):
        R, L = folds.get(("rest", side)), folds.get(("laugh", side))
        if R is None or L is None: print("%s, %s: one face has no fold read; not compared" % (tier, side)); continue
        def nearest(pts, lineP):   # nearest distance from each point to a polyline; and the nearest point
            out = []; near = []
            for p in pts:
                a = lineP[:-1]; b = lineP[1:]; ab = b - a; t = np.clip(((p - a) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-12), 0, 1); cp = a + ab * t[:, None]; dd = np.linalg.norm(cp - p, axis=1); j = int(dd.argmin()); out.append(dd[j]); near.append((cp[j], j, t[j]))
            return np.array(out), near
        o = np.argsort(-R["h"]); Rp = R["rest"][o]; Ruv = R["uv"][o]; o2 = np.argsort(-L["h"]); Lp = L["rest"][o2]; Luv = L["uv"][o2]
        dmm, near = nearest(Rp, Lp); ends = np.array([(j == 0 and t == 0) or (j == len(Lp) - 2 and t == 1) for _, j, t in near]); out_ = np.array([R["sg"] * (cp[0] - p[0]) for (cp, _, _), p in zip(near, Rp)])
        dtx = np.array([np.linalg.norm(Luv[j] + (Luv[j + 1] - Luv[j]) * t - u) for (_, j, t), u in zip(near, Ruv)]); span = ~ends
        lenR = np.linalg.norm(np.diff(Rp, axis=0), axis=1).sum(); lenL = np.linalg.norm(np.diff(Lp, axis=0), axis=1).sum()
        print("%s, %s: the resting fold is %.1f mm long on the resting skin (%d rows), the laugh's fold carried onto the resting skin %.1f mm long (%d rows), there from y %.1f to %.1f mm against the resting fold's %.1f to %.1f mm" % (tier, side, lenR, len(Rp), lenL, len(Lp), Lp[:, 1].min(), Lp[:, 1].max(), Rp[:, 1].min(), Rp[:, 1].max()))
        if span.sum() == 0: print("  no row of the resting fold stands beside the laugh's fold's length (every nearest place is one of its two ends); the nearest end is %.2f mm off" % dmm.min()); continue
        v = dmm[span]; sgn = out_[span]
        print("  %d of the resting fold's %d rows stand beside the laugh's fold's length (%s): apart on the resting skin median %.2f mm, least %.2f, greatest %.2f; within 1.5 mm %d of %d rows; the laugh's fold stands outward of the resting fold at %d rows (median %.2f mm) and inward at %d (median %.2f mm); in the colour picture median %.1f texels apart, greatest %.1f"
              % (span.sum(), len(Rp), ("the others are past its ends, the nearest of them %.2f mm from an end" % dmm[ends].min()) if ends.any() else "none is past its ends", np.median(v), v.min(), v.max(), (v <= 1.5).sum(), len(v), (sgn > 0).sum(), np.median(v[sgn > 0]) if (sgn > 0).any() else 0, (sgn <= 0).sum(), np.median(v[sgn <= 0]) if (sgn <= 0).any() else 0, np.median(dtx[span]), dtx[span].max()))
        hr = R["h"][o]; print("  row by row, every 3 mm of the resting fold [W over the resting corner, mm apart, + outward / - inward]: " + "; ".join("[%.2f, %.2f%s]" % (hr[i], dmm[i], " past an end" if ends[i] else (", +" if out_[i] > 0 else ", -")) for i in range(0, len(Rp), 3)))
print("\nTHE COPY OF F2 by this tool's cut")
for face, png, lmf, ins in (("rest", cRest, lRest, 0.0), ("laugh", cLaugh, lLaugh, 0.30)):
    Ac = np.asarray(Image.open(png).convert("RGB")).astype(float); L = lum(Ac); Ls = (np.roll(L, 1, 1) + L + np.roll(L, -1, 1)) / 3; lm = np.load(lmf); a, b = (lm[61, :2], lm[291, :2]) if lm[61, 0] < lm[291, 0] else (lm[291, :2], lm[61, :2]); W = b[0] - a[0]
    print("the copy, %s (%s, %d x %d px): the mouth's corners at (%.1f, %.1f) and (%.1f, %.1f) px, W %.1f px" % (face, png.split("/")[-1], Ac.shape[1], Ac.shape[0], a[0], a[1], b[0], b[1], W))
    for nm, cn_, sg in (("the picture's left", a, -1), ("the picture's right", b, 1)):
        rws = []
        for fr in (0.10, 0.15, 0.20, 0.25, 0.30, 0.35, 0.40):
            r = int(round(cn_[1] - fr * W)); e = sorted([int(round(cn_[0] - sg * ins * W)), int(round(cn_[0] + sg * 0.30 * W))]); xs = np.arange(e[0], e[1] + 1); c = int(xs[Ls[r, xs].argmin()]); ch = sorted([int(round(c + sg * 0.066 * W)), int(round(c + sg * 0.154 * W))]); chk = float(np.median(L[r, ch[0]:ch[1] + 1])); rws.append((fr, sg * (c - cn_[0]) / W, Ls[r, c], chk, Ls[r, c] / chk))
        rws = np.array(rws); print("  %s: the fold's least Lum over the cheek's median, at 0.10 to 0.40 W over the corner: median %.3f, least %.3f, greatest %.3f; rows [W over the corner, W outside the corner, fold Lum, cheek Lum, share]: %s" % (nm, np.median(rws[:, 4]), rws[:, 4].min(), rws[:, 4].max(), "; ".join("[%.2f, %+.2f, %.0f, %.0f, %.3f]" % tuple(x) for x in rws)))
