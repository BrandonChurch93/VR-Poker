#!/usr/bin/env python3
"""eye_white_why.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1). A READING (lead's B5923 (4)): the cause of the rough eye white's
redness, by files and by the page's own draws I hold. No make, no draw, no placing, NO ROW, no bar; nothing written but its print.
What was MEASURED before (seat_counts.note2.print.txt): the same 12 px of each eye's white at rest from the seat read q 7.4 and 7.6 on
rough against 6.3 and 6.5 on film (q = 100 (R - G) / (R + G + B)); cause UNKNOWN.
THE RECIPE, written before any of its numbers was read (Dec 10, 2026; the clock as I last read it before this line: 10:10:55 AM MT).
Read before the recipe, by rg and sed on the game tree's src/world/lights.ts alone (no px, no number of a still): that file names a
sclera fill for Vince's eye material that is one triple on film and another on rough. The recipe asks whether the stills and the files
agree with that being the cause, and what else differs.
 F1 the page's file: /tmp/vh/game/src/world/lights.ts (its git blob printed): the two triples VINCE_EYE_SCLERA_FILL and
    VINCE_EYE_SCLERA_FILL_ROUGH, the line that picks by tier, and the shader line that lays the fill; rough over film by channel.
    Whether any other number of Vince's eye in that file is picked by tier (the lid shade, the cap) is printed as the file's lines.
 F2 the head files (the placed pair): his_eyes (px, bytes), the eyeballs' points and triangles, the eye material's numbers.
 F3 the raster (shade_sum.py's by line_dark_sum.py, 8 x 8 cells a px, on the page's own rest read /tmp/vh/pw/restb.<tier>.json; balls at
    the page's own places and turns): a ball cell's unlit colour is his_eyes' texel at the cell; a head cell's is his_colour's texel
    times COLOR_0. A WHITE texel: a ball cell whose texel's luma is 150 or more (a level of mine, no bar). A PURE WHITE px: all 64 cells
    show a ball and all are WHITE texels.
 D1 the seat's rest stills (1280 x 720): note 2's 12 px of each eye (x 607..612 and x 668..673, y 317..318): what their cells show
    (ball WHITE, ball other, skin, other), the unlit colour of the ball cells and of all cells, the lit mean RGB, q, and the lit mean in
    linear light (the inverse of sRGB on the still's bytes; the page's tone curve is NOT undone, said).
 D2 the close view's rest stills (the 13.3 degree camera, same page rest): where the balls stand in the frame; the PURE WHITE px of each
    eye by the raster; on them: unlit mean colour and q (the paint), lit mean RGB, q, R - G, linear means; then THE SAME PX ON BOTH
    TIERS (pure white on both): rough over film by channel in linear light. Register check: the share of PURE WHITE px whose lit luma
    is 100 or more.
 D3 controls in the seat's stills where lights.ts's eye fill does not reach: the stick's lit body (the largest group of luma 180 and
    more in x 600..700, y 350..395; one material in both files) and 12 px of skin under each eye (x 607..612 and x 668..673, y 330..331):
    lit mean RGB and q on both tiers, and for the skin the unlit q.
 THE READING: by a fill laid as  diffuse colour x triple x lamp  the lit colour of a white px in linear light is the paint times (the
    other light + triple x k); so rough over film by channel does not hold the paint, and with the fill as the only difference it
    stands OVER 1 on R, AT 1 on G and over 1 by less on B (the triples' own order), before the cap and the tone curve, which are
    not summed here. Printed: the three ratios; whether the paint (unlit q) and the cover (cells of ball in the px) differ by tier.
 It decides nothing."""
import sys, io, re, json, contextlib, subprocess, numpy as np
from PIL import Image
SRC = open("/tmp/vh/linedark/line_dark_sum.py").read(); ns = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, json"):SRC.index("CN = [")], ns)
lin = ns["lin"]; enc = ns["enc"]; raster = ns["raster"]
def q_of(c): c = np.asarray(c, float); s = c[..., 0] + c[..., 1] + c[..., 2]; return np.where(s > 0, 100 * (c[..., 0] - c[..., 1]) / np.maximum(s, 1), 0)
def luma(c): c = np.asarray(c, float); return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
def f3(v): return "[" + " ".join("%.1f" % a for a in v) + "]"
def f4(v): return "[" + " ".join("%.4f" % a for a in v) + "]"
# F1
LT = "/tmp/vh/game/src/world/lights.ts"; txt = open(LT).read()
print("F1 the page's file %s | git blob %s | the game tree at %s" % (LT, subprocess.run(["git", "hash-object", LT], capture_output=True, text=True).stdout.strip(), subprocess.run(["git", "-C", "/tmp/vh/game", "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()))
tri = {}
for nm in ("VINCE_EYE_SCLERA_FILL", "VINCE_EYE_SCLERA_FILL_ROUGH"):
    m = re.search(r"export const %s: readonly \[number, number, number\] = \[([^\]]+)\];" % nm, txt); tri[nm] = [float(v) for v in m.group(1).split(",")]; print("   %s = %s (line %d)" % (nm, tri[nm], txt[:m.start()].count("\n") + 1))
a, b = np.array(tri["VINCE_EYE_SCLERA_FILL"]), np.array(tri["VINCE_EYE_SCLERA_FILL_ROUGH"]); print("   rough's triple less film's: %s | rough's over film's: %s" % (f4(b - a), f4(b / a)))
L = txt.split("\n")
for i, l in enumerate(L):
    if re.search(r'tier === "rough"', l) or "VINCE_EYE_SCLERA_FILL" in l and "export" not in l or "VINCE_EYE_LID_SHADE" in l and "export" not in l or "VINCE_EYE_SCLERA_CAP" in l and "export" not in l or ("reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(" in l): print("   line %d: %s" % (i + 1, l.strip()[:210]))
# F2, F3
SEAT = "0,1.25,0.898,-0.859,1.23,0,70"; CLOSE = "0,1.25,0.898,-0.827,1.26,0,13.3"
STILL = {("film", "seat"): "/tmp/vh/lower4/drawB/vince_film_seat_rest.png", ("film", "close"): "/tmp/vh/lower4/drawB/vince_film_close_rest.png", ("rough", "seat"): "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", ("rough", "close"): "/tmp/vh/normals/draw1_rough_placed/vince_rough_close_rest.png"}
def setup(t, cam):
    R = raster(t, "restb", cam, "540,200,760,440"); j = R["j"]; g = R["g"]; rawg = open("public/assets/men/vince-head.%s.glb" % t, "rb").read(); n = int.from_bytes(rawg[12:16], "little"); bn = rawg[20 + n + 8:]
    UVb = []; own = []; info = []
    for nd in j["nodes"]:
        if not str(nd.get("name", "")).startswith("eyeball_"): continue
        bp = j["meshes"][nd["mesh"]]["primitives"][0]; uv = g["acc"](bp["attributes"]["TEXCOORD_0"]).astype(float); UVb.append(uv); own += [nd["name"]] * len(uv); mat = j["materials"][bp["material"]]
        info.append("%s %d points, %d triangles" % (nd["name"], len(uv), j["accessors"][bp["indices"]]["count"] // 3))
    iv = j["bufferViews"][j["images"][j["textures"][mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]]["bufferView"]]; eb = bn[iv.get("byteOffset", 0):iv.get("byteOffset", 0) + iv["byteLength"]]
    R["UVb"] = np.vstack(UVb); R["own"] = np.array(own); R["eyes"] = np.asarray(Image.open(io.BytesIO(eb)).convert("RGB")).astype(float); R["info"] = info; R["mat"] = mat; R["eyesB"] = len(eb); return R
def cells(R, x0, y0, x1, y1):
    """every cell of the px box: per cell (px row, px col, what: 0 nothing 1 ball 2 skin 3 other head), its unlit colour in linear light, its texel as bytes"""
    S = R["S"]; T = R["T"]; X = R["X"]; Y = R["Y"]; Z = R["Z"]; nH = R["nHead"]; kind = R["kind"]; r0, c0, tid, shows = ns["cells_of"](R, x0, y0, x1, y1)
    iy, ix = np.nonzero(tid >= 0); ti = tid[iy, ix]; a, b, c = T[ti].T; px = ix + c0 + 0.5; py = iy + r0 + 0.5
    den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c]); den = np.where(abs(den) < 1e-12, 1e-12, den)
    la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den
    wq = np.clip(np.stack([la / Z[a], lb / Z[b], (1 - la - lb) / Z[c]], 1), 0, None); wq /= np.maximum(wq.sum(1), 1e-12)[:, None]
    k = kind[ti]; what = np.where(k == 11, 1, np.where(np.isin(k, [1, 2, 3, 4, 12]), 2, 3)); col = np.zeros((len(ti), 3)); tex8 = np.zeros((len(ti), 3)); isb = what == 1
    if isb.any():
        UVb = R["UVb"]; im = R["eyes"]; Hh, Ww = im.shape[:2]; uv = wq[isb, 0:1] * UVb[a[isb] - nH] + wq[isb, 1:2] * UVb[b[isb] - nH] + wq[isb, 2:3] * UVb[c[isb] - nH]
        tx = im[np.clip((uv[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[:, 0] * Ww).astype(int), 0, Ww - 1)]; tex8[isb] = tx; col[isb] = lin(tx)
    h = ~isb
    if h.any():
        UV = R["UV"]; im = R["img"]; Hh, Ww = im.shape[:2]; Cb = R["Cb"].astype(float); uv = wq[h, 0:1] * UV[a[h]] + wq[h, 1:2] * UV[b[h]] + wq[h, 2:3] * UV[c[h]]
        tx = im[np.clip((uv[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[:, 0] * Ww).astype(int), 0, Ww - 1)]; tex8[h] = tx; col[h] = lin(tx) * ((wq[h, 0:1] * Cb[a[h]] + wq[h, 1:2] * Cb[b[h]] + wq[h, 2:3] * Cb[c[h]]) / 255.0)
    return iy // S, ix // S, what, col, tex8, (y1 - y0 + 1, x1 - x0 + 1)
def lit(A, ys, xs):
    v = A[ys, xs]; m = v.mean(0); return m, float(np.median(q_of(v))), float(m[0] - m[1]), lin(v).mean(0)
def block(R, A, x0, y0, x1, y1, nm):
    gy, gx, what, col, tex8, shp = cells(R, x0, y0, x1, y1); S2 = R["S"] ** 2; n = shp[0] * shp[1] * S2; wh = (what == 1) & (luma(tex8) >= 150)
    ub = np.round(enc(col[what == 1].mean(0))) if (what == 1).any() else np.zeros(3); uw = np.round(enc(col[wh].mean(0))) if wh.any() else np.zeros(3); ua = np.round(enc(col.mean(0))) if len(col) else np.zeros(3)
    ys, xs = np.mgrid[y0:y1 + 1, x0:x1 + 1]; m, qm, rg, lm = lit(A, ys.ravel(), xs.ravel())
    print("      %s x %d..%d y %d..%d: cells %d: ball WHITE %d, ball other %d, skin %d, other head %d, nothing %d | UNLIT ball WHITE %s q %.1f, all ball %s q %.1f, all cells %s q %.1f | LIT mean RGB %s, q middle %.1f, R - G %.1f, linear %s" % (
        nm, x0, x1, y0, y1, n, int(wh.sum()), int(((what == 1) & ~wh).sum()), int((what == 2).sum()), int((what == 3).sum()), n - len(what), f3(uw), float(q_of(uw)), f3(ub), float(q_of(ub)), f3(ua), float(q_of(ua)), f3(m), qm, rg, f4(lm)))
    return lm
def pure(R, name):
    """the PURE WHITE px of one ball in this raster: a dict (y, x) -> unlit linear mean"""
    S = R["S"]; nH = R["nHead"]; ids = np.nonzero(R["own"] == name)[0] + nH; X = (R["X"][ids] + R["x0b"]) / S; Y = (R["Y"][ids] + R["y0b"]) / S
    WP, HP = R["WP"], R["HP"]; bx = (int(np.floor(X.min())), int(np.floor(Y.min())), int(np.ceil(X.max())), int(np.ceil(Y.max()))); x0 = max(bx[0], (R["x0b"] + S - 1) // S); y0 = max(bx[1], (R["y0b"] + S - 1) // S)
    x1 = min(bx[2], WP - 1, (R["x0b"] + R["tid"].shape[1]) // S - 1); y1 = min(bx[3], HP - 1, (R["y0b"] + R["tid"].shape[0]) // S - 1)
    if x1 < x0 or y1 < y0: return bx, {}, 0
    gy, gx, what, col, tex8, shp = cells(R, x0, y0, x1, y1); S2 = S * S; wh = (what == 1) & (luma(tex8) >= 150); cnt = np.zeros(shp); np.add.at(cnt, (gy[wh], gx[wh]), 1); acc = np.zeros(shp + (3,)); np.add.at(acc, (gy[wh], gx[wh]), col[wh])
    ballpx = np.zeros(shp); np.add.at(ballpx, (gy[what == 1], gx[what == 1]), 1); yy, xx = np.nonzero(cnt == S2); return bx, {(int(y) + y0, int(x) + x0): acc[y, x] / S2 for y, x in zip(yy, xx)}, float(ballpx.sum() / S2)
RS = {}; PW = {}; LIN = {}
for t in ("film", "rough"):
    for view, cam in (("seat", SEAT), ("close", CLOSE)):
        R = setup(t, cam); RS[t, view] = None; A = np.asarray(Image.open(STILL[t, view]).convert("RGB")).astype(float)
        if view == "seat":
            m = R["mat"]; print("F2 %s | his_eyes %d x %d px, %d B | %s | eye material %s: %s" % (t, R["eyes"].shape[1], R["eyes"].shape[0], R["eyesB"], "; ".join(R["info"]), m.get("name"), json.dumps({k: v for k, v in m.items() if k != "name"}, sort_keys=True)))
            print("   D1 %s, the seat's rest still %s, note 2's 12 px:" % (t, STILL[t, view]))
            LIN[t, "right"] = block(R, A, 607, 317, 612, 318, "his right eye's white"); LIN[t, "left"] = block(R, A, 668, 317, 673, 318, "his left eye's white")
            print("   D3 %s, controls in the same still:" % t)
            block(R, A, 607, 330, 612, 331, "skin under his right eye"); block(R, A, 668, 330, 673, 331, "skin under his left eye")
            Lm = luma(A)[350:396, 600:701] >= 180; lab = np.zeros(Lm.shape, int); best = []
            for y, x in zip(*np.nonzero(Lm)):
                if lab[y, x]: continue
                st = [(y, x)]; lab[y, x] = 1; px = []
                while st:
                    p, r = st.pop(); px.append((p, r))
                    for dp in (-1, 0, 1):
                        for dr in (-1, 0, 1):
                            c, d = p + dp, r + dr
                            if 0 <= c < Lm.shape[0] and 0 <= d < Lm.shape[1] and Lm[c, d] and not lab[c, d]: lab[c, d] = 1; st.append((c, d))
                if len(px) > len(best): best = px
            ys = np.array([p[0] + 350 for p in best]); xs = np.array([p[1] + 600 for p in best]); m_, qm, rg, lm = lit(A, ys, xs)
            print("      the stick's lit body: %d px x %d..%d y %d..%d | LIT mean RGB %s, q middle %.1f, R - G %.1f, linear %s" % (len(best), xs.min(), xs.max(), ys.min(), ys.max(), f3(m_), qm, rg, f4(lm)))
        print("   %s %s, PURE WHITE px by the raster (still %s):" % (t, view, STILL[t, view]))
        for name, side in (("eyeball_R", "right"), ("eyeball_L", "left")):
            bx, P, area = pure(R, name); PW[t, view, side] = (P, A)
            if not P: print("      his %s eye: the ball's points stand in px x %d..%d y %d..%d of a frame 1280 x 720; ball cells %.1f px in area; PURE WHITE px 0" % (side, bx[0], bx[2], bx[1], bx[3], area)); continue
            ys = np.array([k[0] for k in P]); xs = np.array([k[1] for k in P]); un = np.round(enc(np.mean(list(P.values()), 0))); m_, qm, rg, lm = lit(A, ys, xs); ok = float((luma(A[ys, xs]) >= 100).mean())
            print("      his %s eye: the ball's points in px x %d..%d y %d..%d; ball cells %.1f px in area; PURE WHITE px %d (x %d..%d y %d..%d) | UNLIT %s q %.1f | LIT mean RGB %s, q middle %.1f, R - G %.1f, linear %s | register: %.2f of them lit luma 100 or more" % (
                side, bx[0], bx[2], bx[1], bx[3], area, len(P), xs.min(), xs.max(), ys.min(), ys.max(), f3(un), float(q_of(un)), f3(m_), qm, rg, f4(lm), ok))
        del R
print("THE SAME PX ON BOTH TIERS (pure white on both), rough over film by channel in linear light; the triples' own: R %.3f, G %.3f, B %.3f" % tuple(b / a))
for view in ("seat", "close"):
    for side in ("right", "left"):
        Pf, Af = PW["film", view, side]; Pr, Ar = PW["rough", view, side]; common = sorted(set(Pf) & set(Pr))
        if not common: print("   %s, his %s eye: 0 px pure white on both" % (view, side)); continue
        ys = np.array([k[0] for k in common]); xs = np.array([k[1] for k in common]); mf, qf, rgf, lf = lit(Af, ys, xs); mr, qr, rgr, lr = lit(Ar, ys, xs)
        uf = np.round(enc(np.mean([Pf[k] for k in common], 0))); ur = np.round(enc(np.mean([Pr[k] for k in common], 0)))
        keep = (luma(Af[ys, xs]) >= 100) & (luma(Ar[ys, xs]) >= 100)
        line = "   %s, his %s eye: %d px | UNLIT film %s q %.1f, rough %s q %.1f | LIT film %s q %.1f R-G %.1f, rough %s q %.1f R-G %.1f | linear rough over film: R %.3f, G %.3f, B %.3f | linear rough less film %s" % (
            view, side, len(common), f3(uf), float(q_of(uf)), f3(ur), float(q_of(ur)), f3(mf), qf, rgf, f3(mr), qr, rgr, lr[0] / lf[0], lr[1] / lf[1], lr[2] / lf[2], f4(lr - lf))
        if keep.any() and not keep.all():
            mf, qf, rgf, lf = lit(Af, ys[keep], xs[keep]); mr, qr, rgr, lr = lit(Ar, ys[keep], xs[keep]); line += " | of them lit luma 100 or more on both: %d px: film q %.1f, rough q %.1f, rough over film R %.3f, G %.3f, B %.3f" % (int(keep.sum()), qf, qr, lr[0] / lf[0], lr[1] / lf[1], lr[2] / lf[2])
        print(line)
for side in ("right", "left"): r = LIN["rough", side] / LIN["film", side]; print("   seat, note 2's 12 px, his %s eye: linear rough over film: R %.3f, G %.3f, B %.3f" % (side, r[0], r[1], r[2]))
