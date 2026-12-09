#!/usr/bin/env python3
# fore.py: B5449 (4), ONE forecast, no build and no draw: can the key tongueTip's ramp (fromMm F, toMm T, gain g; the smoothstep of the tool) be laid
# so that (1) the laugh's tongue px stay as the twin's, (2) the greyer line on the made file's tongue at the widest speech comes inside the pink body's
# own spread of R over G, (3) the widest speech keeps 0 grey px. Files and stills in hand alone.
# WRITTEN BEFORE THE RUN, the three readings:
#  (1) seat 1, stored colour, exact (tip.py's sum): the laugh's tongue px (73) whose stored red moves from the twin's by more than half a level: 0.
#  (3) seat 1, stored colour, exact (tip.py's rule, MEASURED in PROBE_t: stored red 90 or more reads grey, 82 or under reads pink): the block's 127 px
#      still on stored red 90 or more: 0 (printed beside: on 82 or more).
#  (2) close still of the made file at the widest speech: THE BODY is the tongue's px whose rest depth is 16 mm or more (the key's full gain); its own
#      spread is its 10th to 90th hundredth of R over G, read first and printed. THE LINE is the tongue's px in front of rest depth -5 mm whose R over G
#      is under the body's 10th hundredth. The forecast of a ramp: each px's stored red under that ramp (exact), turned into R over G by the run of
#      R over G against stored red read on the two stills in hand (twin and made, pooled, steps of 8 levels, the middle of each step). How well that
#      run forecasts is printed first on the two files that were drawn (the twin: no ramp; the made: 0, 16, 0.5), forecast against MEASURED.
import sys, json, math, importlib.util, numpy as np
from PIL import Image
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
# ---- seat 1, stored colour (tip.py's own sums) ----
def glbcol(p):   # sum4.py's own reader, copied (sum4.py itself opens stills that are gone)
    import struct
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n; bn = b[o + 8:]; m = [x for x in j['meshes'] if x.get('name') == 'head'][0]; pr = m['primitives'][0]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; dt = {5121: 'u1', 5123: '<u2', 5126: '<f4'}[a['componentType']]; nc = {'VEC3': 3, 'VEC4': 4}[a['type']]
        return np.frombuffer(bn, dt, count=a['count'] * nc, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], nc)
    return acc(pr['attributes']['COLOR_0'])[:, :3].astype(float), acc(pr['attributes']['POSITION']).astype(float)
CF, PF = glbcol("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"); z = PF[:, 2] * 1000; D = {}
for p, fn in (("laugh", "laugh"), ("wide", "aaWidest")):
    Cc = np.load(f"/dev/shm/mi/roof/{p}.film.cells.npy"); m = np.load(f"/dev/shm/mi/roof/{p}.film.npz"); sh = m["share"]; x0, y0, x1, y1 = [int(v) for v in m["box"]]
    A = np.asarray(Image.open(f"/dev/shm/mi/lit/fitted/vince_film_cam_{fn}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; tg = op & (sh[:, :, 7:10].argmax(2) + 7 == 8); sat = (A.max(2) - A.min(2)) / np.maximum(A.max(2), 1)
    xx = Cc[:, 0].astype(int) - x0; yy = Cc[:, 1].astype(int) - y0; g_ = (Cc[:, 2] == 8) & tg[yy, xx]; D[p] = (tg, sat, xx[g_], yy[g_], Cc[g_, 3:6].astype(int), Cc[g_, 6:9])
def pxmean(p, val):
    tg, sat, xx, yy, rows, wq = D[p]; a = np.zeros(tg.shape); c = np.zeros(tg.shape); np.add.at(a, (yy, xx), val); np.add.at(c, (yy, xx), 1); return a / np.maximum(c, 1)
tgw, satw = D["wide"][0], D["wide"][1]; blk = tgw & (satw < 0.25); tgl = D["laugh"][0]
red0w = pxmean("wide", (D["wide"][5] * CF[D["wide"][4]][:, :, 0]).sum(1)); red0l = pxmean("laugh", (D["laugh"][5] * CF[D["laugh"][4]][:, :, 0]).sum(1))
def ramp(F, T, g): t = np.clip((z - F) / max(T - F, 1e-9), 0, 1); t = t * t * (3 - 2 * t); return 1 + (g - 1) * t
def seat(k):
    rw = pxmean("wide", (D["wide"][5] * (CF[:, 0] * k)[D["wide"][4]]).sum(1)); rl = pxmean("laugh", (D["laugh"][5] * (CF[:, 0] * k)[D["laugh"][4]]).sum(1)); mv = np.abs(rl - red0l)[tgl]
    return int((mv > 0.5).sum()), float(mv.max()), int((blk & (rw >= 90)).sum()), int((blk & (rw >= 82)).sum())
rl_rows = np.unique(D["laugh"][4]); wl = np.zeros(len(z)); np.add.at(wl, D["laugh"][4].ravel(), D["laugh"][5].ravel())
print(f"seat 1: the laugh's tongue px {int(tgl.sum())}, the widest speech's {int(tgw.sum())}, the block {int(blk.sum())}. The laugh's px are carried by {len(rl_rows)} rows; by rest depth, each row's share of the laugh's tongue: " + "; ".join(f"{z[r]:+.1f} mm {wl[r] / wl.sum():.3f} (stored red {CF[r, 0]:.0f})" for r in rl_rows[np.argsort(z[rl_rows])] if z[r] > -2))
bw = D["wide"]; zbw = pxmean("wide", (bw[5] * z[bw[4]]).sum(1)); print("        the block's px on stored red 90 or more by rest depth (2 mm steps from 0): " + ", ".join(f"{a}..{a + 2}: {int((blk & (red0w >= 90) & (zbw >= a) & (zbw < a + 2)).sum())}" for a in range(0, 34, 2)))
# ---- close, the widest speech: the made and the twin stills, the file drawn by part ----
S = 2; x0, y0, x1, y1 = [int(v) for v in np.load("/dev/shm/mi/lit/shares_cull/wide.film.fitted.npz")["box"]]; Zm = math.tan(math.radians(35)) / math.tan(math.radians(6.65)); bx = int(round(640 + ((x0 + x1) / 2 - 640) * Zm)); by = int(round(360 + ((y0 + y1) / 2 - 360) * Zm)); top = min(max(by - 225, 0), 270); BX0, BY0 = bx - 360, top; W, H = 720 * S, 450 * S
g = M.load("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"); h = g["head"]; T_ = h["T"]; part = h["part"]; zr = h["P"][:, 2] * 1000; J = g["json"]; pr = J["meshes"][h["node"]["mesh"]]["primitives"][0]
def cols(gl):
    c = gl["acc"](gl["json"]["meshes"][gl["head"]["node"]["mesh"]]["primitives"][0]["attributes"]["COLOR_0"])[:, :3].astype(float); return c * (255 if c.max() <= 1.0 else 255 / 65535 if c.max() > 255 else 1)
C0 = cols(g); C1 = cols(M.load("/dev/shm/mi/vt94/made/vince-head.film.glb")); assert np.abs(zr - z).max() < 1e-3 and np.abs(C0[:, 0] - CF[:, 0]).max() < 0.6
d0 = json.load(open("/dev/shm/mi/vh2/page_weights.rest.film.placed.json")); P = M.posed(g, {"viseme_aa": 1.0, "jawOpen": 0.749}); Mw = np.array(d0["world"], float).reshape(4, 4).T; Pw = P @ Mw[:3, :3].T + Mw[:3, 3]
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(13.3) / 2)
v = Pw - eye; Zd = v @ f; X = ((v @ r / Zd / (t * 1280 / 720) + 1) / 2 * 1280 - BX0) * S; Y = ((1 - v @ u / Zd / t) / 2 * 720 - BY0) * S
def raster(tris):
    depth = np.full((H, W), np.inf); tid = np.full((H, W), -1, np.int64)
    for i, (a, b, c) in enumerate(tris):
        xa, xb, xc = X[a], X[b], X[c]; ya, yb, yc = Y[a], Y[b], Y[c]; qx0 = max(0, int(math.floor(min(xa, xb, xc)))); qx1 = min(W - 1, int(math.ceil(max(xa, xb, xc)))); qy0 = max(0, int(math.floor(min(ya, yb, yc)))); qy1 = min(H - 1, int(math.ceil(max(ya, yb, yc))))
        if qx1 < qx0 or qy1 < qy0: continue
        den = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc)
        if abs(den) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(qx0, qx1 + 1) + 0.5, np.arange(qy0, qy1 + 1) + 0.5); l1 = ((yb - yc) * (gx - xc) + (xc - xb) * (gy - yc)) / den; l2 = ((yc - ya) * (gx - xc) + (xa - xc) * (gy - yc)) / den; l3 = 1 - l1 - l2
        mk = (l1 >= 0) & (l2 >= 0) & (l3 >= 0); zz = 1 / (l1 / Zd[a] + l2 / Zd[b] + l3 / Zd[c]); sub = depth[qy0:qy1 + 1, qx0:qx1 + 1]; st = tid[qy0:qy1 + 1, qx0:qx1 + 1]; mk &= zz < sub; sub[mk] = zz[mk]; st[mk] = i
    return depth, tid
tr = T_[(part[T_] <= 5).all(1)]; tr = tr[((X[tr] > -20) & (X[tr] < W + 20) & (Y[tr] > -20) & (Y[tr] < H + 20)).any(1) & (Zd[tr] > 0).all(1)]
a, b, c = tr[:, 0], tr[:, 1], tr[:, 2]; sg = np.sign((X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a])); sk = tr[part[tr[:, 0]] == 0]; _, t0 = raster(sk); skin_sign = np.sign(np.median(sg[part[tr[:, 0]] == 0][t0[t0 >= 0]])); front = tr[sg == skin_sign]; _, tid = raster(front)
tidp = tid[0::S, 0::S]; pp = np.where(tidp >= 0, part[front[np.maximum(tidp, 0), 0]], -1); ys, xs = np.nonzero(pp == 3); tri = front[tidp[ys, xs]]; sx, sy = xs * S + 0.5, ys * S + 0.5
xa, xb, xc = X[tri[:, 0]], X[tri[:, 1]], X[tri[:, 2]]; ya, yb, yc = Y[tri[:, 0]], Y[tri[:, 1]], Y[tri[:, 2]]; den = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); l1 = ((yb - yc) * (sx - xc) + (xc - xb) * (sy - yc)) / den; l2 = ((yc - ya) * (sx - xc) + (xa - xc) * (sy - yc)) / den; wq = np.stack([l1, l2, 1 - l1 - l2], 1)
def lit(lab):
    A = np.asarray(Image.open(f"/dev/shm/mi/lit/{lab}/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[BY0:BY0 + 450, BX0:BX0 + 720]; return A[ys, xs]
At, Am = lit("vt94c_twin"), lit("vt94c_made"); Lm = 0.2126 * Am[:, 0] + 0.7152 * Am[:, 1] + 0.0722 * Am[:, 2]
ok = ~((Lm > 172) & (Am[:, 0] - Am[:, 2] < 65)) & (np.abs(At - Am).max(1) < 60) & (Am[:, 0] / np.maximum(Am[:, 1], 1) < 2.2)   # left out: tooth-coloured px (the drawing's edge) and the stick
zpx = (wq * zr[tri]).sum(1); s0 = (wq * C0[tri][:, :, 0]).sum(1); s1 = (wq * C1[tri][:, :, 0]).sum(1); rgt = At[:, 0] / np.maximum(At[:, 1], 1); rgm = Am[:, 0] / np.maximum(Am[:, 1], 1)
print(f"close, the widest speech (cell 720 x 450 at still px ({BX0}, {BY0})): px drawn as tongue {len(ys)}, kept {int(ok.sum())} (tooth-coloured, stick-coloured and px that differ between the stills by 60 or more left out)")
zpx, s0, s1, rgt, rgm, wq_, tri_ = zpx[ok], s0[ok], s1[ok], rgt[ok], rgm[ok], wq[ok], tri[ok]
print("   by rest depth (4 mm steps): px | stored red twin -> made (middles) | R over G twin -> made (middles)")
for a_ in range(-36, 36, 4):
    mk = (zpx >= a_) & (zpx < a_ + 4)
    if mk.sum() >= 20: print(f"   {a_:+d}..{a_ + 4:+d} mm: {int(mk.sum())} px | {np.median(s0[mk]):.0f} -> {np.median(s1[mk]):.0f} | {np.median(rgt[mk]):.3f} -> {np.median(rgm[mk]):.3f}")
body = zpx >= 16; b10, b50, b90 = np.percentile(rgm[body], [10, 50, 90]); fr = zpx >= -5; line = fr & (rgm < b10)
print(f"   THE BODY (rest depth 16 mm or more) on the made still: {int(body.sum())} px, R over G 10th hundredth {b10:.3f}, middle {b50:.3f}, 90th {b90:.3f}. THE LINE (in front of -5 mm, R over G under {b10:.3f}): {int(line.sum())} px, of them outside the body {int((line & ~body).sum())}; their rest depth middle {np.median(zpx[line & ~body]) if (line & ~body).any() else float('nan'):.1f} mm (10th {np.percentile(zpx[line & ~body], 10) if (line & ~body).any() else float('nan'):.1f}, 90th {np.percentile(zpx[line & ~body], 90) if (line & ~body).any() else float('nan'):.1f}), stored red middle {np.median(s1[line & ~body]) if (line & ~body).any() else float('nan'):.0f}, R over G middle {np.median(rgm[line & ~body]) if (line & ~body).any() else float('nan'):.3f}. On the twin's still the same rule gives {int((fr & (rgt < b10)).sum())} px.")
edges = np.arange(0, 144, 8); cen, val = [], []; print("   the run of R over G against stored red, px in front of -5 mm (steps of 8 levels; twin px | made px | pooled middle):")
for e in edges:
    mt = fr & (s0 >= e) & (s0 < e + 8); mm_ = fr & (s1 >= e) & (s1 < e + 8); pool = np.concatenate([rgt[mt], rgm[mm_]])
    if len(pool) >= 20: cen.append(e + 4); val.append(float(np.median(pool))); print(f"      stored red {e}..{e + 8}: twin {int(mt.sum())} px {np.median(rgt[mt]) if mt.any() else float('nan'):.3f} | made {int(mm_.sum())} px {np.median(rgm[mm_]) if mm_.any() else float('nan'):.3f} | {val[-1]:.3f}")
cen, val = np.array(cen), np.array(val)
def close(k):
    sn = (wq_ * (C0[:, 0] * k)[tri_]).sum(1); rg = np.interp(sn, cen, val); return int((fr & (rg < b10)).sum()), int((fr & ~body & (rg < b10)).sum())
k_made = np.where(C0[:, 0] > 0, C1[:, 0] / np.maximum(C0[:, 0], 1e-9), 1)
print(f"   how well the run forecasts, px under the body's 10th hundredth in front of -5 mm (all, outside the body): the twin forecast {close(np.ones(len(z)))} against MEASURED ({int((fr & (rgt < b10)).sum())}, {int((fr & ~body & (rgt < b10)).sum())}); the made forecast {close(k_made)} against MEASURED ({int(line.sum())}, {int((line & ~body).sum())})")
# ---- the grid ----
rowsout = []
for g_ in (0.3, 0.4, 0.5, 0.6, 0.7):
    for F in range(-6, 15):
        for T in range(F + 1, 27):
            k = ramp(F, T, g_); a1, a2, a3, a4 = seat(k); c1, c2 = close(k); rowsout.append((F, T, g_, a1, a2, a3, a4, c1, c2))
R_ = np.array(rowsout); print(f"THE GRID: F -6..14 mm, T F+1..26 mm, g 0.3, 0.4, 0.5, 0.6, 0.7: {len(R_)} ramps. Columns: laugh px moved by more than half a level (of 73) and the greatest move in levels; block px still on stored red 90 or more, 82 or more; close: px forecast under the body's 10th hundredth (all, outside the body).")
def show(nm, sel, key, n=4):
    q = R_[sel]; print(f"   {nm}: {len(q)} ramps" + ("" if len(q) else ": NONE"))
    for row in q[np.lexsort(tuple(q[:, j] for j in reversed(key)))][:n]: print(f"      F {row[0]:+.0f}, T {row[1]:.0f}, g {row[2]:.1f}: laugh {row[3]:.0f} px (greatest {row[4]:.2f} levels); block on 90 or more {row[5]:.0f}, on 82 or more {row[6]:.0f}; close under the 10th hundredth {row[7]:.0f} (outside the body {row[8]:.0f})")
show("(1) and (3) both: 0 laugh px moved and 0 block px on 90 or more", (R_[:, 3] == 0) & (R_[:, 5] == 0), (8, 6))
show("(1) alone: 0 laugh px moved; the least block px on 90 or more", R_[:, 3] == 0, (5, 6, 8))
show("(3) alone: 0 block px on 90 or more; the fewest laugh px moved", R_[:, 5] == 0, (3, 4, 8))
show("(3) with 0 block px on 82 or more; the fewest laugh px moved", R_[:, 6] == 0, (3, 4, 8))
show("(3) and (2): 0 block px on 90 or more and 0 px outside the body forecast under the 10th hundredth; the fewest laugh px moved", (R_[:, 5] == 0) & (R_[:, 8] == 0), (3, 4))
show("the laugh's greatest move at most 1 level and 0 block px on 90 or more; the fewest close px outside the body", (R_[:, 4] <= 1.0) & (R_[:, 5] == 0), (8, 3))
show("the trial as made (F 0, T 16, g 0.5)", (R_[:, 0] == 0) & (R_[:, 1] == 16) & (R_[:, 2] == 0.5), (3,))
show("all three: 0 laugh px moved, 0 block px on 90 or more, 0 px outside the body forecast under the 10th hundredth", (R_[:, 3] == 0) & (R_[:, 5] == 0) & (R_[:, 8] == 0), (3,))
if len(sys.argv) > 1:   # the picture: the two close cells, the line's px outside the body marked
    from PIL import ImageDraw
    out = Image.new("RGB", (720 * 3 + 24, 450 + 34), (30, 30, 30))
    for i, lab in enumerate(("vt94c_twin", "vt94c_made", "vt94c_made")):
        A = np.asarray(Image.open(f"/dev/shm/mi/lit/{lab}/vince_film_cam_aaWidest.png").convert("RGB"))[BY0:BY0 + 450, BX0:BX0 + 720].copy()
        if i == 2: yk, xk = ys[ok], xs[ok]; A[yk[line & ~body], xk[line & ~body]] = (0, 255, 255); A[yk[body], xk[body]] = (A[yk[body], xk[body]] * 0.5 + np.array([0, 90, 0])).astype(np.uint8)
        out.paste(Image.fromarray(A), (i * 732, 0))
    d = ImageDraw.Draw(out); d.text((4, 454), "the widest speech, close (13.3 degrees), the stills' own px, 1 to 1, no filter. left: the twin (e681627e). middle: the made file (30fd4eeb). right: the made file with THE BODY (rest depth 16 mm or more) tinted green", fill=(255, 255, 255)); d.text((4, 468), f"and THE LINE's px outside it (R over G under the body's 10th hundredth {b10:.3f}, in front of -5 mm) in cyan: {int((line & ~body).sum())} px.", fill=(255, 255, 255)); out.save(sys.argv[1])
