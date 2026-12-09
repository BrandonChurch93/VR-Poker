#!/usr/bin/env python3
"""scratch print, writes nothing but a debug picture when asked (lead's B4512 (3b)): what in the head's file carries the
nose-to-mouth fold, on both tiers: the shape, the normals the page shades with, the normal picture, the colour picture or
the points' colour.
   python3 fold_print.py <pair folder> [folder for debug pictures, mine alone, no proof]
No still is drawn. Each tier's file is laid at rest and in the faces' own laugh (src/faces/live.ts LAUGH_MIX_BY_MAN.Vince
of the merge 6ec74b97, hold and pulse summed) and its showing skin (the skin less what the file names behind the lips) is
read from the front into cells of 0.25 mm, the nearest surface a cell. W is the width between the two ends of the lips'
line in that face. On each side, at heights over the mouth's corner of -0.05 to 0.20 W, the fold is taken where the
surface is most hollow along x (its depth under the mean of the two cells 2 mm either side) from 0.2 W off the middle to
24 mm outside the corner; at and under the corner's height, outside the corner alone. There, along x:
 SHAPE: the hollow's depth under the chord between 5 mm either side; the bend, the slope 1 to 5 mm inside against 1 to 5 mm
 outside; and the share of a sky the place sees against the cheek's 10 mm outside (64 lines spread by the cosine round the
 laid surface's own normal, blocked by the laid surface within 30 mm): a reading of the shape alone, no light of the page.
 NORMALS: the turn between 3 mm inside and 3 mm outside of (a) the file's stored normals, which are rest's and are what the
 page shades every face with when the file's shapes carry places alone, and (b) the laid surface's own normals (each
 point's, by area, points of one place joined). Where (b) turns and (a) does not, the fold is in the places and not in what
 the light reads.
 NORMAL PICTURE: its greatest lean from flat within 1.5 mm of the fold, and the cheek's median 6 to 14 mm outside.
 COLOUR: the colour picture's least Lum within 1.5 mm of the fold over the cheek's median 6 to 14 mm outside; the same of
 the points' colour (COLOR_0)."""
import io, json, struct, subprocess, sys, numpy as np
from PIL import Image
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
pair = sys.argv[1]; dbg = sys.argv[2] if len(sys.argv) > 2 else None; MERGE = "6ec74b974c6ceaba3aa2c74bb70cccab3ba83b76"
src = subprocess.check_output(["git", "-C", HERE, "show", MERGE + ":src/faces/live.ts"]).decode(); blk = src[src.index("LAUGH_MIX_BY_MAN"):]; blk = blk[blk.index("  Vince: {"):]; blk = blk[:blk.index("\n  },") + 5]
LAUGH = {}
for ln in blk.split("\n"):
    ln = ln.split("//")[0].strip().rstrip(",")
    if ":" in ln and not ln.endswith("{"):
        k, v = ln.split(":"); LAUGH[k.strip()] = LAUGH.get(k.strip(), 0) + float(v)
LAUGH = {k: v for k, v in LAUGH.items() if v}
print("the faces' own laugh (LAUGH_MIX_BY_MAN.Vince of %s, hold and pulse summed): %s" % (MERGE[:8], json.dumps(LAUGH)))
CELL = 0.25; lum = lambda c: 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
rng = np.random.default_rng(1); u1, u2 = rng.random(64), rng.random(64); DIRS = np.stack([np.sqrt(u1) * np.cos(2 * np.pi * u2), np.sqrt(u1) * np.sin(2 * np.pi * u2), np.sqrt(1 - u1)], 1)
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); P, part, tri, T = g["P"], g["part"], g["tri"], g["T"]
    raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
    def acc(i):
        ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2", 5120: "i1", 5122: "<i2"}[ac["componentType"]]
        st = bv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
        a = np.ndarray((ac["count"], w), dt, raw, o, (st, np.dtype(dt).itemsize)).astype(float)
        return a / {5121: 255.0, 5123: 65535.0, 5120: 127.0, 5122: 32767.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
    UV = acc(pr["attributes"]["TEXCOORD_0"]); COL = acc(pr["attributes"]["COLOR_0"])[:, :3]; NRM = acc(pr["attributes"]["NORMAL"]); mat = G["materials"][pr.get("material", 0)]
    def picture(ti):
        im = G["images"][G["textures"][ti]["source"]]; bv = G["bufferViews"][im["bufferView"]]; return im["name"], np.asarray(Image.open(io.BytesIO(raw[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(float)
    cn, CP = picture(mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]); nn, NP = picture(mat["normalTexture"]["index"])
    keys = sorted({tuple(sorted(t.keys())) for t in pr["targets"]})
    print("\n%s %s: git blob %s, %d B; %d shapes, each carrying %s; %s %d px, %s %d px, the normal picture's scale %s" % (tier.upper(), f, subprocess.check_output(["git", "hash-object", f]).decode().strip(), len(raw), len(pr["targets"]), " / ".join("+".join(k) for k in keys), cn, CP.shape[0], nn, NP.shape[0], mat["normalTexture"].get("scale", 1)))
    pt = A.parts(g); skin = (part[tri] == 0).all(1) & ~pt["sb"][tri].any(1); ts = tri[skin]; grp = pt["grp"]
    for face, Wt in (("rest", {}), ("laugh", LAUGH)):
        Q = A.lay(g, Wt) * 1000; line = Q[pt["line"]]; cA = line[line[:, 0].argmin()]; cB = line[line[:, 0].argmax()]; W = cB[0] - cA[0]
        # the laid surface's own normals, points of one place joined
        fn = np.cross(Q[ts[:, 1]] - Q[ts[:, 0]], Q[ts[:, 2]] - Q[ts[:, 0]]); own = np.zeros_like(Q)
        for k in range(3): np.add.at(own, grp[ts[:, k]], fn)
        own = own[grp]; own /= np.maximum(np.linalg.norm(own, axis=1, keepdims=True), 1e-12)
        x0, x1, y0, y1 = -110., 110., min(cA[1], cB[1]) - 0.15 * W - 10, max(cA[1], cB[1]) + 0.3 * W + 10; w = int((x1 - x0) / CELL); h = int((y1 - y0) / CELL)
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
        uv = mix(UV); PL = lum(tex(CP, uv)); CL = lum(mix(COL)) * 255; nt = tex(NP, uv) / 255 * 2 - 1; LEAN = np.degrees(np.arctan2(np.hypot(nt[..., 0], nt[..., 1]), np.maximum(nt[..., 2], 1e-6)))
        SN = mix(NRM); SN /= np.maximum(np.linalg.norm(SN, axis=-1, keepdims=True), 1e-12); ON = mix(own); ON /= np.maximum(np.linalg.norm(ON, axis=-1, keepdims=True), 1e-12)
        d = np.where(ok, depth, np.nan); k = int(2 / CELL); hol = np.full_like(d, np.nan); hol[:, k:-k] = (d[:, 2 * k:] + d[:, :-2 * k]) / 2 - d[:, k:-k]
        col = lambda x: int(round((x - x0) / CELL)); row = lambda y: int(round((y1 - y) / CELL)); mm = lambda v: int(round(v / CELL))
        def sky(r, c):
            n = ON[r, c]; t1 = np.cross(n, [0, 1, 0] if abs(n[1]) < 0.9 else [1, 0, 0]); t1 /= np.linalg.norm(t1); t2 = np.cross(n, t1); D = DIRS[:, :1] * t1 + DIRS[:, 1:2] * t2 + DIRS[:, 2:3] * n
            t = np.arange(0.5, 30.01, 0.5); px = c + D[:, :1] * t / CELL; py = r - D[:, 1:2] * t / CELL; pz = d[r, c] + D[:, 2:3] * t
            xi = np.clip(np.round(px).astype(int), 0, w - 1); yi = np.clip(np.round(py).astype(int), 0, h - 1); hz = np.where(ok[yi, xi], depth[yi, xi], -1e9)
            return float((~(hz > pz + 0.05).any(1)).mean())
        ang = lambda a, b: float(np.degrees(np.arccos(np.clip(a @ b, -1, 1))))
        print("%s, %s: the lips' line's ends at x %.1f and %.1f mm, W %.1f mm" % (tier, face, cA[0], cB[0], W)); marks = []
        for side, cn_, sg in (("x under 0", cA, -1), ("x over 0", cB, 1)):
            for fr in (-0.05, 0.0, 0.05, 0.10, 0.15, 0.20):
                r = row(cn_[1] + fr * W); lo, hi = 0.2 * W, abs(cn_[0]) + 24.0; cs = np.arange(col(sg * lo), col(sg * hi), sg); v = hol[r, cs]
                if fr <= 0.0: v = np.where(np.abs(cs * CELL + x0) > abs(cn_[0]) + 2, v, np.nan)   # at and under the corner's height: outside the corner alone
                if np.all(np.isnan(v)): print("  %s, %+.2f W over the corner: no skin read" % (side, fr)); continue
                c = int(cs[np.nanargmax(v)]); marks.append((r, c)); o = lambda a: c + sg * mm(a)   # a mm outward of the fold (inward when under 0)
                def at(Fd, a): return Fd[r, o(a)]
                need = [o(a) for a in (-5, 5, 14)]
                if min(need) < 0 or max(need) >= w or not ok[r, min(o(-5), o(5)):max(o(-5), o(5)) + 1].all():
                    print("  %s, %+.2f W over the corner: most hollow at x %.1f mm (%.2f mm), the 5 mm either side not all skin, not read" % (side, fr, c * CELL + x0, hol[r, c])); continue
                depthC = (d[r, o(-5)] + d[r, o(5)]) / 2 - d[r, c]; sl = lambda a, b: np.degrees(np.arctan((d[r, o(b)] - d[r, o(a)]) / (b - a))); bend = sl(-5, -1) - sl(1, 5)
                near = sorted([o(-1.5), o(1.5)]); cheek = sorted([o(6), o(14)]); seg = lambda Fd, s: Fd[r, s[0]:s[1] + 1][ok[r, s[0]:s[1] + 1]]
                s_f, s_c = sky(r, c), sky(r, o(10))
                print("  %s, %+.2f W over the corner: fold at x %.1f mm, %.1f mm from the corner; SHAPE depth %.2f mm, bend %.1f deg, sky %.2f against the cheek's %.2f = %.2f; NORMALS stored turn %.1f deg, the laid surface's own %.1f deg; NORMAL PICTURE lean %.1f deg (cheek %.1f); COLOUR picture %.1f over %.1f = %.3f, points' %.1f over %.1f = %.3f"
                      % (side, fr, c * CELL + x0, abs(c * CELL + x0) - abs(cn_[0]), depthC, bend, s_f, s_c, s_f / max(s_c, 1e-9), ang(at(SN, -3), at(SN, 3)), ang(at(ON, -3), at(ON, 3)), seg(LEAN, near).max(), np.median(seg(LEAN, cheek)),
                         seg(PL, near).min(), np.median(seg(PL, cheek)), seg(PL, near).min() / np.median(seg(PL, cheek)), seg(CL, near).min(), np.median(seg(CL, cheek)), seg(CL, near).min() / np.median(seg(CL, cheek))))
        if dbg:
            im = np.zeros((h, w * 3, 3), np.uint8); im[:, :w] = np.clip(np.where(ok, PL, 0), 0, 255)[..., None]; im[:, w:2 * w] = np.clip(128 + np.nan_to_num(hol) * 120, 0, 255)[..., None]
            im[:, 2 * w:] = np.clip(255 * np.where(ok, SN @ np.array([0.3, 0.5, 0.81]), 0), 0, 255)[..., None]
            for r, c in marks:
                for k_ in range(3): im[max(r - 2, 0):r + 3, k_ * w + max(c - 2, 0):k_ * w + c + 3] = (255, 0, 0)
            Image.fromarray(im).save("%s/fold.%s.%s.dbg.png" % (dbg, tier, face))
