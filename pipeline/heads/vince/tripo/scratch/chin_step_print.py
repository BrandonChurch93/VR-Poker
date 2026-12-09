#!/usr/bin/env python3
"""scratch print, writes nothing but a debug picture when asked: what in the head's file carries the dark line and the
hard step under the lower lip (the readers of the laugh's sheet: "the chin's light band begins at a sharp line"; the
chin's line row, chin_line_row.py), on both tiers: the colour picture, the shape, the normals the page shades with, the
normal picture, the roughness picture or the points' colour.
   python3 chin_step_print.py <pair folder> [folder for debug pictures, mine alone, no proof]
No still is drawn and no light of the page is read. Each tier's file is laid at rest with no weight and in the faces' own
laugh (src/faces/live.ts LAUGH_MIX_BY_MAN.Vince of the merge 6ec74b97, hold and pulse summed) and its showing skin (the
skin less what the file names behind the lips) is read from the front into cells of 0.25 mm, the nearest surface a cell.
W is the width between the two ends of the lips' line in that face. As the chin's line row reads its still: in each column
from -0.17 W to +0.17 W beside the middle of the lips' line, from the first showing skin at or under the lower lips' line
0.45 W downward. Down each column five things are read, each smoothed over 0.75 mm:
 PAINT: the colour picture's Lum through the file's UVs, unlit.
 SKY: the share of a sky the place sees (64 lines spread by the cosine round the laid surface's own normal, blocked by the
 laid showing skin within 30 mm): the shape alone.
 TILT, stored: how far the file's stored normal looks down, in degrees under level (over 0 looks down, under 0 up). The
 stored normals are rest's and are what the page shades every face with (the shapes carry places alone).
 TILT, own: the same of the laid surface's own normal (each point's, by area, points of one place joined).
 PICTURE'S LEAN: the normal picture's lean from flat, degrees.
For PAINT, SKY and the two TILTS the column's floor is taken as the row reads it (the least of PAINT and SKY, the most
down-looking of a TILT, within 0.3 W after the first 0.75 mm) and the chin's side as the greatest after it (least
down-looking for a TILT); read: where the floor lies under the lip's line, the climb between the two, the mm the climb
takes from a tenth to nine tenths of its way (and over W), and the steepest change over 0.5 mm on that way as a share of
the climb (not smoothed), with the mm under the lip's line where it stands. The print gives the median over the columns
and the 10th and 90th hundredth. Then: how far the PAINT's steepest place stands from each other part's steepest place
(median of the columns, mm), the picture's greatest lean on the PAINT's climb, the roughness picture and the points'
colour on the floor against the chin's side, and the places in the box where two points of one place carry stored
normals more than 5 degrees apart (a seam in what the light reads) or UVs apart (a seam in the pictures)."""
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
CELL = 0.25; SM = 3; K = {"fromShare": -0.17, "toShare": 0.17, "rowsShareOfW": 0.45, "floorWithinShare": 0.3, "skipMm": 0.75, "stepOverMm": 0.5, "everyMm": 1.0}
print("reads: %s; cells of %.2f mm; smoothed over %d cells" % (json.dumps(K), CELL, SM))
lum = lambda c: 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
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
    UV = acc(pr["attributes"]["TEXCOORD_0"]); COL = acc(pr["attributes"]["COLOR_0"])[:, :3]; NRM = acc(pr["attributes"]["NORMAL"]); mat = G["materials"][pr.get("material", 0)]; pbr = mat["pbrMetallicRoughness"]
    def picture(ti):
        im = G["images"][G["textures"][ti]["source"]]; bv = G["bufferViews"][im["bufferView"]]; return im["name"], np.asarray(Image.open(io.BytesIO(raw[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(float)
    cn, CP = picture(pbr["baseColorTexture"]["index"]); nn, NP = picture(mat["normalTexture"]["index"]); rt = pbr.get("metallicRoughnessTexture"); RP = picture(rt["index"])[1] if rt else None; UVR = acc(pr["attributes"]["TEXCOORD_%d" % rt.get("texCoord", 0)]) if rt else None
    print("\n%s %s: git blob %s, %d B; %s %d px, %s %d px, the normal picture's scale %s; roughnessFactor %s, metallicFactor %s" % (tier.upper(), f, subprocess.check_output(["git", "hash-object", f]).decode().strip(), len(raw), cn, CP.shape[0], nn, NP.shape[0], mat["normalTexture"].get("scale", 1), pbr.get("roughnessFactor", 1), pbr.get("metallicFactor", 1)))
    pt = A.parts(g); skin = (part[tri] == 0).all(1) & ~pt["sb"][tri].any(1); ts = tri[skin]; grp = pt["grp"]
    for face, Wt in (("rest", {}), ("laugh", LAUGH)):
        Q = A.lay(g, Wt) * 1000; line = Q[pt["line"]]; cA = line[line[:, 0].argmin()]; cB = line[line[:, 0].argmax()]; W = cB[0] - cA[0]; midx = (cA[0] + cB[0]) / 2; lo = Q[pt["loLine"]]; lo = lo[np.argsort(lo[:, 0])]
        fn = np.cross(Q[ts[:, 1]] - Q[ts[:, 0]], Q[ts[:, 2]] - Q[ts[:, 0]]); own = np.zeros_like(Q)
        for k in range(3): np.add.at(own, grp[ts[:, k]], fn)
        own = own[grp]; own /= np.maximum(np.linalg.norm(own, axis=1, keepdims=True), 1e-12)
        x0, x1 = midx - 0.17 * W - 34, midx + 0.17 * W + 34; y1 = lo[:, 1].max() + 34; y0 = lo[:, 1].min() - 0.45 * W - 34; w = int((x1 - x0) / CELL); h = int((y1 - y0) / CELL)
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
        uv = mix(UV); PC = tex(CP, uv); PL = lum(PC); CL = lum(mix(COL)) * 255; nt = tex(NP, uv) / 255 * 2 - 1; LEAN = np.degrees(np.arctan2(np.hypot(nt[..., 0], nt[..., 1]), np.maximum(nt[..., 2], 1e-6)))
        RG = tex(RP, mix(UVR))[..., 1] / 255 * pbr.get("roughnessFactor", 1) if RP is not None else np.full((h, w), float(pbr.get("roughnessFactor", 1)))
        SN = mix(NRM); SN /= np.maximum(np.linalg.norm(SN, axis=-1, keepdims=True), 1e-12); ON = mix(own); ON /= np.maximum(np.linalg.norm(ON, axis=-1, keepdims=True), 1e-12)
        TS = np.degrees(np.arcsin(np.clip(-SN[..., 1], -1, 1))); TO = np.degrees(np.arcsin(np.clip(-ON[..., 1], -1, 1))); d = np.where(ok, depth, np.nan)
        col = lambda x: int(round((x - x0) / CELL)); row = lambda y: int(round((y1 - y) / CELL)); mm = lambda v: int(round(v / CELL))
        def sky(r, c):
            n = ON[r, c]; t1 = np.cross(n, [0, 1, 0] if abs(n[1]) < 0.9 else [1, 0, 0]); t1 /= np.linalg.norm(t1); t2 = np.cross(n, t1); D = DIRS[:, :1] * t1 + DIRS[:, 1:2] * t2 + DIRS[:, 2:3] * n
            t = np.arange(0.5, 30.01, 0.5); px = c + D[:, :1] * t / CELL; py = r - D[:, 1:2] * t / CELL; pz = d[r, c] + D[:, 2:3] * t
            xi = np.clip(np.round(px).astype(int), 0, w - 1); yi = np.clip(np.round(py).astype(int), 0, h - 1); hz = np.where(ok[yi, xi], depth[yi, xi], -1e9)
            return float((~(hz > pz + 0.05).any(1)).mean())
        n = mm(K["rowsShareOfW"] * W); sk = mm(K["skipMm"]); fw = mm(K["floorWithinShare"] * W); so = mm(K["stepOverMm"]); rows = {k: [] for k in ("PAINT", "SKY", "TILT, stored", "TILT, own")}; other = []; marks = []; prof = []
        for xm in np.arange(midx + K["fromShare"] * W, midx + K["toShare"] * W + 1e-6, K["everyMm"]):
            c = col(xm); r0 = row(np.interp(xm, lo[:, 0], lo[:, 1])); below = np.nonzero(ok[r0:, c])[0]
            if len(below) == 0: continue
            r0 += int(below[0])
            if r0 + n >= h or not ok[r0:r0 + n, c].all(): continue
            S = np.array([sky(r, c) for r in range(r0, r0 + n)]) * 100; raws = {"PAINT": PL[r0:r0 + n, c], "SKY": S, "TILT, stored": -TS[r0:r0 + n, c], "TILT, own": -TO[r0:r0 + n, c]}; at = {}
            for nm, rw in raws.items():
                m = np.convolve(np.pad(rw, SM // 2, mode="edge"), np.ones(SM) / SM, mode="valid"); dd = sk + int(np.argmin(m[sk:fw])); t = dd + int(np.argmax(m[dd:])); cl = float(m[t] - m[dd])
                if t - dd < 2 or cl <= 0: at[nm] = None; continue
                a = dd + int(np.nonzero(m[dd:t + 1] <= m[dd] + 0.1 * cl)[0].max()); b = a + int(np.argmax(m[a:t + 1] >= m[dd] + 0.9 * cl)); st = rw[dd + so:t + 1] - rw[dd:t + 1 - so]
                if len(st) == 0: at[nm] = None; continue
                j = int(np.argmax(st)); at[nm] = (dd + j + so / 2) * CELL; rows[nm].append((dd * CELL, float(m[dd]), float(m[t]), cl, (b - a) * CELL, (b - a) * CELL / W, float(st[j]) / cl, at[nm], t * CELL))
            if at["PAINT"] is not None:
                p = rows["PAINT"][-1]; dd = mm(p[0]); t = mm(p[8]); j = r0 + mm(at["PAINT"]); marks.append((j, c)); seg = slice(r0 + dd, r0 + t + 1)
                other.append([(at[k] - at["PAINT"]) if at[k] is not None else np.nan for k in ("SKY", "TILT, stored", "TILT, own")] + [LEAN[seg, c].max(), LEAN[j - so:j + so + 1, c].max(), RG[r0 + dd, c], RG[r0 + t, c], CL[seg, c].min(), CL[seg, c].max(), np.abs(np.diff(uv[seg, c], axis=0)).max() * CP.shape[0] / CELL, np.median(np.abs(np.diff(uv[seg, c], axis=0)).max(1)) * CP.shape[0] / CELL] + PC[r0 + dd, c].tolist() + PC[r0 + t, c].tolist())
            prof.append(np.stack([raws["PAINT"], S, TS[r0:r0 + n, c], TO[r0:r0 + n, c], LEAN[r0:r0 + n, c]]))
        print("%s, %s: W %.1f mm, the middle at x %.1f mm; %d columns read from %.1f to %.1f mm, each %.1f mm (0.45 W) down" % (tier, face, W, midx, len(prof), midx + K["fromShare"] * W, midx + K["toShare"] * W, n * CELL))
        q = lambda v: "%.2f (%.2f to %.2f)" % (np.nanmedian(v), np.nanpercentile(v, 10), np.nanpercentile(v, 90))
        for nm, unit in (("PAINT", "Lum"), ("SKY", "hundredths of the sky"), ("TILT, stored", "deg"), ("TILT, own", "deg")):
            o = np.array(rows[nm], float)
            if len(o) == 0: print("  %s: no column with a climb" % nm); continue
            print("  %s (%d columns): floor %s %s at %s mm under the lip's line; the chin's side %s at %s mm; climb %s %s; the climb takes %s mm = %s of W; steepest change over 0.5 mm %s of the climb, at %s mm under the lip's line" % (nm, len(o), q(o[:, 1] * (-1 if "TILT" in nm else 1)), unit, q(o[:, 0]), q(o[:, 2] * (-1 if "TILT" in nm else 1)), q(o[:, 8]), q(o[:, 3]), unit, q(o[:, 4]), q(o[:, 5]), q(o[:, 6]), q(o[:, 7])))
        o = np.array(other, float)
        if len(o):
            print("  from the PAINT's steepest place to the steepest place of: SKY %s mm, TILT stored %s mm, TILT own %s mm (over 0: lower on the chin)" % (q(o[:, 0]), q(o[:, 1]), q(o[:, 2])))
            print("  on the PAINT's climb: the normal picture's greatest lean %s deg, within 0.5 mm of the PAINT's steepest place %s deg; roughness on the floor %s, on the chin's side %s; the points' colour Lum least %s, greatest %s; the colour picture's texels a mm down the column median %s, greatest %s" % (q(o[:, 3]), q(o[:, 4]), q(o[:, 5]), q(o[:, 6]), q(o[:, 7]), q(o[:, 8]), q(o[:, 10]), q(o[:, 9])))
            print("  the colour picture on the PAINT's floor, median RGB %s (G/R %.3f); on the chin's side %s (G/R %.3f)" % (np.median(o[:, 11:14], 0).round(0).astype(int).tolist(), np.median(o[:, 12] / o[:, 11]), np.median(o[:, 14:17], 0).round(0).astype(int).tolist(), np.median(o[:, 15] / o[:, 14])))
        pm = np.median(np.array(prof), 0); print("  the median column, every 2 mm under the lip's line [mm, PAINT Lum, SKY hundredths, TILT stored deg, TILT own deg, the picture's lean deg]: " + "; ".join("[%.0f, %.0f, %.0f, %.0f, %.0f, %.0f]" % ((i * CELL,) + tuple(pm[:, i])) for i in range(0, n, mm(2))))
        # seams in the box: points of one place with stored normals or UVs apart
        inb = np.zeros(len(P), bool); inb[np.unique(tt[ok & (np.arange(h)[:, None] * 0 + np.arange(w)[None] >= col(midx + K["fromShare"] * W)) & (np.arange(w)[None] <= col(midx + K["toShare"] * W)) & (np.arange(h)[:, None] >= row(lo[:, 1].max())) & (np.arange(h)[:, None] <= row(lo[:, 1].min() - 0.45 * W))])] = True
        sn = su = pl = 0
        for gid in np.unique(grp[inb]):
            mem = np.nonzero((grp == gid) & inb)[0]
            if len(mem) < 2: continue
            pl += 1; a = NRM[mem] / np.linalg.norm(NRM[mem], axis=1, keepdims=True); sn += bool(np.degrees(np.arccos(np.clip(a @ a.T, -1, 1))).max() > 5); su += bool(np.abs(UV[mem] - UV[mem[0]]).max() * CP.shape[0] > 1)
        print("  in the box: %d points of the showing skin; places held by two points or more %d, of them with stored normals over 5 deg apart %d, with UVs over a texel apart %d" % (inb.sum(), pl, sn, su))
        if dbg:
            im = np.zeros((h, w * 3, 3), np.uint8); im[:, :w] = np.clip(np.where(ok[..., None], PC, 0), 0, 255); im[:, w:2 * w] = np.clip(128 - np.where(ok, TS, 0) * 2, 0, 255)[..., None]; im[:, 2 * w:] = np.clip(128 - np.where(ok, TO, 0) * 2, 0, 255)[..., None]
            for r, c in marks:
                for k_ in range(3): im[max(r - 1, 0):r + 2, k_ * w + max(c - 1, 0):k_ * w + c + 2] = (0, 255, 0)
            Image.fromarray(im).save("%s/chin.%s.%s.dbg.png" % (dbg, tier, face))
