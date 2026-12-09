#!/usr/bin/env python3
"""scratch print, writes nothing but debug pictures when asked (lead's B4440 (2)): which part of the head's file carries
the orange-red strands along the hairline, film's fringe of spikes there, and the thin red-orange lines at the lids, the
lips and the fold beside the mouth: the colour picture, the points' colour, the normal picture, or neither (then the
page's light, which this print does not read).
   python3 red_parts_print.py <pair folder> [folder for debug pictures, mine alone, no proof]
No still is drawn. Each tier's file is laid at rest with no weight and its skin (less what the file names behind the
lips), hair and brows are read from the front (along z) into cells of 0.25 mm, the nearest surface a cell. A cell holds
what the file's pictures hold there through the file's UVs, unlit and with no tone of the page: the colour picture's
texel (RGB as stored, 0 to 255), the points' colour (COLOR_0), the normal picture's lean from flat, and the roughness
picture's G (roughness) and B (metal) with the material's factors. Lum = 0.2126 R + 0.7152 G + 0.0722 B. G/R is the
texel's G over its R: the skin's median stands near 0.64 and the hair's near 0.68, so a cell under 0.55 is redder than
both. x over 0 is his left, the picture's right.
 HAIRLINE, columns within 75 mm of the middle: going up from 88 mm (over the brows) the PAINT's border is the first cell
 darker than the middle between the skin's and the hair's median Lum; the PARTS' border is the first cell of the hair's
 part (_PART). Each border is set against its own running median over 5 mm; a spike is a run of columns under 2 mm wide
 standing 0.75 mm or more off it. BETWEEN cells are those within 8 mm of the paint's border with a Lum between 1.5 times
 the hair's median and 0.8 of the skin's; the red ones of them are counted at G/R under 0.55, 0.50 and 0.45.
 LINES: in a box round each eye (the eyeball node's place, 34 mm either side, 26 mm up and down), round the lips (8 mm
 round the lips' line) and at each fold with the nose's side (from 15 mm off the middle to 24 mm outside the mouth's corner,
 from 8 mm over the corner's height to 0.9 W over it; W between the two ends of the lips' line): the red cells (G/R under 0.55 with Lum 40 or more), the bodies they make
 (joined cells, 20 or more), each body's length and its mean thickness (cells over length), and beside them the box's
 medians, and in the lips' box the showing skin's DARK cells (Lum under 1.5 times the hair's median) (the eyes' boxes and the folds' boxes overlap by a few mm; a body may be counted in both), the points' colour and the normal picture's lean at the red cells against the box's median."""
import io, json, struct, subprocess, sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import lip_teeth_row as LT, at_still as A
pair = sys.argv[1]; dbg = sys.argv[2] if len(sys.argv) > 2 else None
CELL = 0.25; X0, X1, Y0, Y1 = -140., 140., -200., 190.; lum = lambda c: 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
col = lambda x: int(round((x - X0) / CELL)); row = lambda y: int(round((Y1 - y) / CELL)); mm = lambda v: int(round(v / CELL))
def tex(I, uv):
    hh, ww = I.shape[:2]; x = np.clip(uv[..., 0] * ww - 0.5, 0, ww - 1.001); y = np.clip(uv[..., 1] * hh - 0.5, 0, hh - 1.001); xi = x.astype(int); yi = y.astype(int); fx = (x - xi)[..., None]; fy = (y - yi)[..., None]
    return (I[yi, xi] * (1 - fx) + I[yi, xi + 1] * fx) * (1 - fy) + (I[yi + 1, xi] * (1 - fx) + I[yi + 1, xi + 1] * fx) * fy
for tier in ("film", "rough"):
    f = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(f); part, tri = g["part"], g["tri"]
    raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]
    def acc(i):
        ac = G["accessors"][i]; bv = G["bufferViews"][ac["bufferView"]]; w = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[ac["type"]]; dt = {5126: "<f4", 5121: "u1", 5123: "<u2", 5120: "i1", 5122: "<i2"}[ac["componentType"]]
        st = bv.get("byteStride") or np.dtype(dt).itemsize * w; o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
        a = np.ndarray((ac["count"], w), dt, raw, o, (st, np.dtype(dt).itemsize)).astype(float)
        return a / {5121: 255.0, 5123: 65535.0, 5120: 127.0, 5122: 32767.0}.get(ac["componentType"], 1.0) if ac.get("normalized") else a
    at = pr["attributes"]; UV = acc(at["TEXCOORD_0"]); COL = acc(at["COLOR_0"])[:, :3]; mat = G["materials"][pr.get("material", 0)]; pb = mat["pbrMetallicRoughness"]
    def picture(ti):
        im = G["images"][G["textures"][ti]["source"]]; bv = G["bufferViews"][im["bufferView"]]; return im["name"], np.asarray(Image.open(io.BytesIO(raw[b0 + bv.get("byteOffset", 0): b0 + bv.get("byteOffset", 0) + bv["byteLength"]])).convert("RGB")).astype(float)
    cn, CP = picture(pb["baseColorTexture"]["index"]); nn, NP = picture(mat["normalTexture"]["index"]); rn, RP = picture(pb["metallicRoughnessTexture"]["index"]); ruv = acc(at["TEXCOORD_1"]) if pb["metallicRoughnessTexture"].get("texCoord") == 1 else UV
    print("\n%s %s: git blob %s, %d B; %s %d px, %s %d px, %s %d px; the material: baseColorFactor %s, metallicFactor %s, roughnessFactor %s" % (tier.upper(), f, subprocess.check_output(["git", "hash-object", f]).decode().strip(), len(raw), cn, CP.shape[0], nn, NP.shape[0], rn, RP.shape[0], pb.get("baseColorFactor", "none (1)"), pb.get("metallicFactor", 1), pb.get("roughnessFactor", 1)))
    pt = A.parts(g); Q = A.lay(g, {}) * 1000; ts = tri[np.isin(part[tri], [0, 6, 7]).all(1) & ~pt["sb"][tri].any(1)]
    w = int((X1 - X0) / CELL); h = int((Y1 - Y0) / CELL); X = (Q[:, 0] - X0) / CELL; Y = (Y1 - Q[:, 1]) / CELL; Z = Q[:, 2]; depth = np.full((h, w), -1e9); tid = np.full((h, w), -1); bw = np.zeros((h, w, 3))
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
    uv = mix(UV); C = tex(CP, uv); L = lum(C); GR = C[..., 1] / np.maximum(C[..., 0], 1); PC = mix(COL); PCL = lum(PC) * 255; PGR = PC[..., 1] / np.maximum(PC[..., 0], 1e-6)
    nt = tex(NP, uv) / 255 * 2 - 1; LEAN = np.degrees(np.arctan2(np.hypot(nt[..., 0], nt[..., 1]), np.maximum(nt[..., 2], 1e-6))); RM = tex(RP, mix(ruv)); P = np.where(ok, part[tt][..., 0], -1)
    sk = P == 0; ha = P == 6; sL, hL = float(np.median(L[sk])), float(np.median(L[ha])); sG, hG = float(np.median(GR[sk])), float(np.median(GR[ha]))
    print("%s, the whole front: skin %d cells, the colour picture's median RGB %s, Lum %.1f, G/R %.3f (its 5th and 1st hundredth %.3f, %.3f); hair %d cells, RGB %s, Lum %.1f, G/R %.3f" % (tier, sk.sum(), np.median(C[sk], 0).round(0).astype(int).tolist(), sL, sG, np.percentile(GR[sk], 5), np.percentile(GR[sk], 1), ha.sum(), np.median(C[ha], 0).round(0).astype(int).tolist(), hL, hG))
    print("%s, the roughness picture as the material reads it: on skin roughness (G) median %.3f, metal (B times metallicFactor %s) median %.3f, 99th hundredth %.3f; on hair roughness %.3f, metal %.3f, 99th %.3f" % (tier, np.median(RM[sk][:, 1]) / 255 * pb.get("roughnessFactor", 1), pb.get("metallicFactor", 1), np.median(RM[sk][:, 2]) / 255 * pb.get("metallicFactor", 1), np.percentile(RM[sk][:, 2], 99) / 255 * pb.get("metallicFactor", 1), np.median(RM[ha][:, 1]) / 255 * pb.get("roughnessFactor", 1), np.median(RM[ha][:, 2]) / 255 * pb.get("metallicFactor", 1), np.percentile(RM[ha][:, 2], 99) / 255 * pb.get("metallicFactor", 1)))
    red = lambda thr: ok & (GR < thr) & (L >= 40)
    print("%s, the whole front: cells with G/R under 0.55 / 0.50 / 0.45 and Lum 40 or more: %d / %d / %d (on the skin's part %d / %d / %d, the hair's %d / %d / %d, the brows' %d / %d / %d); the points' colour there: G/R %.3f to %.3f, Lum %.1f to %.1f" % ((tier,) + tuple(int(red(t).sum()) for t in (0.55, 0.50, 0.45)) + tuple(int((red(t) & (P == k)).sum()) for k in (0, 6, 7) for t in (0.55, 0.50, 0.45)) + (PGR[red(0.55)].min(), PGR[red(0.55)].max(), PCL[red(0.55)].min(), PCL[red(0.55)].max())))
    # HAIRLINE
    Lmid = (sL + hL) / 2; cs = np.arange(col(-75), col(75) + 1); r0 = row(88); bp = np.full(len(cs), np.nan); bq = np.full(len(cs), np.nan)
    for i, c in enumerate(cs):
        colL = L[:r0 + 1, c][::-1]; colP = P[:r0 + 1, c][::-1]; colok = ok[:r0 + 1, c][::-1]
        a = np.nonzero(colok & (colL < Lmid))[0]; b = np.nonzero(colP == 6)[0]
        if len(a): bp[i] = 88 + a[0] * CELL
        if len(b): bq[i] = 88 + b[0] * CELL
    def rough_of(bd):
        k = mm(5) | 1; sm = ndi.median_filter(np.where(np.isnan(bd), np.nanmedian(bd), bd), size=k, mode="nearest"); dv = bd - sm; out = []
        for sgn, name in ((-1, "down (dark reaching down into the skin)"), (1, "up (skin reaching up into the dark)")):
            lab, n = ndi.label(sgn * dv >= 0.75); runs = [np.nonzero(lab == j)[0] for j in range(1, n + 1)]; runs = [r for r in runs if len(r) * CELL < 2.0]
            out.append((name, len(runs), max([float(np.abs(dv[r]).max()) for r in runs], default=0.0)))
        return float(np.nanmedian(np.abs(dv))), float(np.nanpercentile(np.abs(dv), 95)), out, float(np.nanmedian(np.abs(np.diff(bd)))), float(np.nanpercentile(np.abs(np.diff(bd)), 95))
    for name, bd in (("the PAINT's border (the colour picture darker than Lum %.1f)" % Lmid, bp), ("the PARTS' border (the hair's part by _PART)", bq)):
        a, b, sp, s1, s2 = rough_of(bd)
        print("%s, hairline, %s over %d columns (%d read): at %.1f to %.1f mm up; off its running median over 5 mm by a median of %.2f mm and %.2f mm at the 95th hundredth; step from one column to the next (0.25 mm) median %.2f mm, 95th %.2f mm; spikes %s" % (tier, name, len(cs), int((~np.isnan(bd)).sum()), np.nanmin(bd), np.nanmax(bd), a, b, s1, s2, "; ".join("%d %s, the greatest %.2f mm" % (n, nm, g_) for nm, n, g_ in sp)))
    print("%s, hairline, the paint's border against the parts' border, column by column: median %.2f mm, 5th and 95th hundredth %.2f and %.2f mm (over 0: the dark paint begins on the hair's part, over the skin's upper edge)" % (tier, np.nanmedian(bp - bq), np.nanpercentile(bp - bq, 5), np.nanpercentile(bp - bq, 95)))
    band = np.zeros((h, w), bool)
    for i, c in enumerate(cs):
        if not np.isnan(bp[i]): band[max(row(bp[i] + 8), 0):row(bp[i] - 8) + 1, c] = True
    band &= ok; btw = band & (L > 1.5 * hL) & (L < 0.8 * sL)
    line = "%s, hairline, within 8 mm of the paint's border: %d cells, of them BETWEEN (Lum %.1f to %.1f) %d" % (tier, band.sum(), 1.5 * hL, 0.8 * sL, btw.sum())
    for t in (0.55, 0.50, 0.45):
        m = btw & (GR < t); colsWith = int(m[:, cs].any(0).sum()); tall = 0.0
        for c in cs[m[:, cs].any(0)]:
            lab, n = ndi.label(m[:, c]); tall = max(tall, max(np.bincount(lab)[1:]) * CELL)
        line += "; BETWEEN and G/R under %.2f: %d cells (%d on the hair's part, %d on the skin's) in %d of %d columns, the tallest run in a column %.2f mm" % (t, m.sum(), (m & ha).sum(), (m & sk).sum(), colsWith, len(cs), tall)
    m = btw & (GR < 0.55)
    line += "; least G/R %.3f; at the BETWEEN red cells the colour picture's median RGB %s; the points' colour there G/R %.3f to %.3f, Lum %.1f to %.1f; the normal picture's lean there median %.1f deg against the band's %.1f" % (GR[btw].min() if btw.any() else np.nan, np.median(C[m], 0).round(0).astype(int).tolist() if m.any() else [], PGR[m].min() if m.any() else np.nan, PGR[m].max() if m.any() else np.nan, PCL[m].min() if m.any() else np.nan, PCL[m].max() if m.any() else np.nan, np.median(LEAN[m]) if m.any() else np.nan, np.median(LEAN[band]))
    print(line)
    # widths of the red runs along x (strands stand upright: a strand is a run narrow in x)
    if m.any():
        wd = []
        for r in np.nonzero(m.any(1))[0]:
            lab, n = ndi.label(m[r]); wd += list(np.bincount(lab)[1:] * CELL)
        print("%s, hairline, the BETWEEN red cells (G/R under 0.55) as runs along x, row by row: %d runs, width median %.2f mm, 90th hundredth %.2f mm, greatest %.2f mm" % (tier, len(wd), np.median(wd), np.percentile(wd, 90), max(wd)))
        N = CP.shape[0]; dx = np.hypot(*np.moveaxis(uv[:, 1:] - uv[:, :-1], -1, 0)) * N / CELL; dy = np.hypot(*np.moveaxis(uv[1:] - uv[:-1], -1, 0)) * N / CELL; mx_ = m[:, :-1] & ok[:, 1:]; my_ = m[:-1] & ok[1:]; fx_ = sk[:, :-1] & sk[:, 1:] & band[:, :-1]; fy_ = sk[:-1] & sk[1:] & band[:-1]
        print("%s, hairline, the colour picture's texels a mm of the front view at the BETWEEN red cells: %.2f across (x), %.2f up (y), median; on the skin's part of the same band %.2f across, %.2f up (a picture stretched along the strands has few texels a mm up and many across)" % (tier, np.median(dx[mx_]), np.median(dy[my_]), np.median(dx[fx_]), np.median(dy[fy_])))
    # LINES
    lineP = Q[pt["line"]]; cA = lineP[lineP[:, 0].argmin()]; cB = lineP[lineP[:, 0].argmax()]; W = cB[0] - cA[0]; boxes = []
    for nm in ("eyeball_L", "eyeball_R"):
        e = np.array([n for n in G["nodes"] if n.get("name") == nm][0]["translation"]) * 1000; bx = np.zeros((h, w), bool); bx[row(e[1] + 26):row(e[1] - 26) + 1, col(e[0] - 34):col(e[0] + 34) + 1] = True; boxes.append(("the eye at x %.1f mm (%s)" % (e[0], nm), bx))
    bx = np.zeros((h, w), bool); bx[row(lineP[:, 1].max() + 8):row(lineP[:, 1].min() - 8) + 1, col(cA[0] - 8):col(cB[0] + 8) + 1] = True; boxes.append(("the lips (8 mm round the lips' line, W %.1f mm)" % W, bx))
    for nm, cn_, sg in (("the fold and the nose's side at x under 0 (the picture's left)", cA, -1), ("the fold and the nose's side at x over 0 (the picture's right)", cB, 1)):
        bx = np.zeros((h, w), bool); a_, b_ = sorted((col(sg * 15), col(cn_[0] + sg * 24))); bx[row(cn_[1] + 0.9 * W):row(cn_[1] + 8) + 1, a_:b_ + 1] = True; boxes.append((nm, bx))
    marks = np.zeros((h, w), bool)
    for nm, bx in boxes:
        bx &= ok & (P == 0); m = bx & (GR < 0.55) & (L >= 40); marks |= m; lab, n = ndi.label(m, structure=np.ones((3, 3))); bodies = []
        for j in range(1, n + 1):
            rr, cc = np.nonzero(lab == j)
            if len(rr) < 20: continue
            pts = np.stack([cc, rr], 1) * CELL; ev = np.linalg.svd(pts - pts.mean(0), full_matrices=False); ln = float(np.ptp((pts - pts.mean(0)) @ ev[2][0])) + CELL
            bodies.append((len(rr), ln, len(rr) * CELL * CELL / ln, float(GR[lab == j].min()), float(np.median(L[lab == j])), X0 + cc.mean() * CELL, Y1 - rr.mean() * CELL))
        bodies.sort(reverse=True)
        print("%s, %s: %d skin cells, the colour picture's median Lum %.1f, G/R %.3f; red cells (G/R under 0.55 / 0.50 / 0.45, Lum 40 or more) %d / %d / %d, least G/R %.3f; their median Lum %.1f = %.2f of the box's; the points' colour at them G/R %.3f to %.3f, Lum %.1f to %.1f; the normal picture's lean at them median %.1f deg against the box's %.1f; metal at them median %.3f; bodies of 20 cells or more: %d%s" % (
            tier, nm, bx.sum(), np.median(L[bx]), np.median(GR[bx]), m.sum(), (bx & (GR < 0.50) & (L >= 40)).sum(), (bx & (GR < 0.45) & (L >= 40)).sum(), GR[bx].min(), np.median(L[m]) if m.any() else np.nan, (np.median(L[m]) / np.median(L[bx])) if m.any() else np.nan,
            PGR[m].min() if m.any() else np.nan, PGR[m].max() if m.any() else np.nan, PCL[m].min() if m.any() else np.nan, PCL[m].max() if m.any() else np.nan, np.median(LEAN[m]) if m.any() else np.nan, np.median(LEAN[bx]), (np.median(RM[m][:, 2]) / 255 * pb.get("metallicFactor", 1)) if m.any() else np.nan, len(bodies),
            "".join("; [%d cells, %.1f mm long, %.2f mm thick, least G/R %.3f, Lum %.0f, about (%.0f, %.0f) mm]" % b for b in bodies[:6])))
    bx = boxes[2][1]; dk = bx & (L < 1.5 * hL); red42 = bx & (GR < 0.42) & (L >= 40)
    print("%s, the lips' box, showing skin (not named behind the lips) by the first mouth's two kinds: DARK (Lum under %.1f, 1.5 times the hair's median) %d cells%s; RED by his rule (G/R under 0.42, Lum 40 or more; his S is not asked here) %d cells" % (tier, 1.5 * hL, dk.sum(), (", the colour picture's median RGB %s, at x %.1f to %.1f mm, %.1f to %.1f mm up" % (np.median(C[dk], 0).round(0).astype(int).tolist(), X0 + np.nonzero(dk)[1].min() * CELL, X0 + np.nonzero(dk)[1].max() * CELL, Y1 - np.nonzero(dk)[0].max() * CELL, Y1 - np.nonzero(dk)[0].min() * CELL)) if dk.any() else "", red42.sum()))
    if dbg:
        import os; os.makedirs(dbg, exist_ok=True); im = np.where(ok[..., None], C, 128.); im2 = im.copy(); im2[marks | (btw & (GR < 0.55))] = [0, 255, 0]
        for i, c in enumerate(cs):
            if not np.isnan(bp[i]): im2[row(bp[i]), c] = [255, 255, 0]
            if not np.isnan(bq[i]): im2[row(bq[i]), c] = [0, 255, 255]
        Image.fromarray(np.concatenate([im, im2], 1).clip(0, 255).astype("u1")).save("%s/red_parts.%s.png" % (dbg, tier))
