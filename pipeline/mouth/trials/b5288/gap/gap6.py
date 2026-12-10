#!/usr/bin/env python3
# gap6.py: item 4 (the dark gap by the last lower tooth at the laugh), B5499 (4): ONE read of its cause, by files alone (no build, no fit, no draw, no bar,
# no file changed). The question the rows left open: is the gap the two fifth lower teeth that stand hidden under the lower lip's edge (the recipe's
# lowerBackSink lowers them), or the colour of what shows there? The carried film file (e681627e) is laid as the page lays the head at the laugh's peak
# (mouth_read.posed with the page's own weights and world) and drawn BY PART from seat 1's eye (70 degrees, 1280 x 720, each px cut in 8 x 8 cells,
# nearest wins, a triangle seen from its back left out: cells.py's own rule), three times:
#   as it is            (the control: its shares must be the shares in hand, shares_cull/laugh.film.fitted.npz)
#   (a) the fifth lower tooth each side raised by what lowerBackSink lowered it
#   (b) every lower tooth raised by what lowerBackSink lowered it (the knob taken off whole; lowerToothSink's own 2 mm on the last tooth stays)
# The step is the recipe's own (the piece's mm) times the fit's scale 1.84: 4.11 -> 7.56 mm, 3.46 -> 6.37 mm, 6.0 -> 11.04 mm, straight up in the head's
# own frame at rest. STATED, not measured: a tooth so raised keeps the face's steps it has (the fit would make them again for the new place), and no gum
# is moved (the fit moves none with this knob). The three part draws are kept as gap6.0.npy, gap6.a.npy, gap6.b.npy for pic_gap6.py.
import sys, json, math, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
glb = "/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"; d = json.load(open("/dev/shm/mi/vh2/page_weights.laugh.film.placed.json")); g = M.load(glb); h = g["head"]
num = h["node"]["extras"]["partNumbers"]; part = h["part"]; T = h["T"]; behind = np.zeros(len(part), bool); behind[h["node"]["extras"]["skinBehindTheLips"]] = True
skinT = (part[T] == num["skin"]).all(1); behT = behind[T].any(1); p0 = part[T[:, 0]]
kind = np.full(len(T), 7); kind[skinT & ~behT] = 0; kind[skinT & behT] = 1   # 0 showing skin, 1 skin behind the lips, 2 upper teeth, 3 lower teeth, 4 gums, 5 tongue, 6 lining, 7 other
for nm, k in (("teeth_upper", 2), ("teeth_lower", 3), ("gums", 4), ("tongue", 5), ("mouth_interior", 6)): kind[~skinT & (p0 == num[nm])] = k
KN = ["showing skin", "skin behind the lips", "upper teeth", "lower teeth", "gums", "tongue", "lining", "other"]
m = np.load("/dev/shm/mi/lit/shares_cull/laugh.film.fitted.npz"); sh = m["share"]; x0, y0, x1, y1 = [int(q) for q in m["box"]]; S = 8; Hb, Wb = (y1 - y0 + 1) * S, (x1 - x0 + 1) * S
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(70) / 2)
Mw = np.array(d["world"], float).reshape(4, 4).T; shapes = dict(d["shapes"]); rest0 = h["P"].copy()
def draw(rest):
    h["P"] = rest; P = M.posed(g, shapes); h["P"] = rest0; Pw = P @ Mw[:3, :3].T + Mw[:3, 3]
    v = Pw - eye; Z = v @ f; X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280 * S - x0 * S; Y = (1 - v @ u / Z / t) / 2 * 720 * S - y0 * S
    depth = np.full((Hb, Wb), 1e9); K = np.full((Hb, Wb), -1, np.int8); tid = np.full((Hb, Wb), -1, np.int32); tx = X[T]; ty = Y[T]
    for ti in np.where((tx.max(1) >= 0) & (tx.min(1) <= Wb) & (ty.max(1) >= 0) & (ty.min(1) <= Hb))[0]:
        a, b, c = T[ti]; xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.ceil(tx[ti].max())), Wb - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.ceil(ty[ti].max())), Hb - 1)
        if xa > xb or ya > yb: continue
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12 or den >= 0: continue
        px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
        z = 1.0 / (la / Z[a] + lb / Z[b] + lc / Z[c]); sub = depth[ya:yb + 1, xa:xb + 1]; ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (z < sub)
        sub[ok] = z[ok]; K[ya:yb + 1, xa:xb + 1][ok] = kind[ti]; tid[ya:yb + 1, xa:xb + 1][ok] = ti
    return K, tid, depth
def shares(K): return np.stack([(K == k).reshape(Hb // S, S, Wb // S, S).sum((1, 3)) for k in range(8)], 2)
def gap(s):
    low = s[:, :, 3] >= 32; skin = (s[:, :, 0] + s[:, :, 1]) >= 32; ys = np.where(low.any(1))[0]; xl, xr = np.where(low.any(0))[0].min(), np.where(low.any(0))[0].max(); G = {"left": [], "right": []}
    for y in range(ys.min() - 1, ys.max() + 1):
        for side in ("left", "right"):
            if side == "left": start = (np.where(low[y])[0].min() - 1) if low[y].any() else xl + 2
            else: start = (np.where(low[y])[0].max() + 1) if low[y].any() else xr - 2
            x = start
            while 0 <= x < s.shape[1] and not skin[y, x] and abs(x - start) < 30: G[side].append((y, x)); x += -1 if side == "left" else 1
    return G, low
K0, t0, z0 = draw(rest0); np.save("/dev/shm/mi/gap/gap6.0.npy", K0); s0 = shares(K0)
old = np.stack([sh[:, :, 1] + sh[:, :, 2], sh[:, :, 3] + sh[:, :, 4] + sh[:, :, 12], sh[:, :, 5], sh[:, :, 6], sh[:, :, 7], sh[:, :, 8], sh[:, :, 9]], 2)
print(f"the control: this read's draw of the file as it is against the shares in hand, box x {x0}..{x1}, y {y0}..{y1}: px whose share of any of the seven kinds differs by a cell or more: {int((np.abs(s0[:, :, :7] - old) >= 1).any(2).sum())} of {s0.shape[0] * s0.shape[1]}; greatest difference {np.abs(s0[:, :, :7] - old).max():.0f} cells of 64")
G0, low0 = gap(s0); g0 = set(G0["left"]) | set(G0["right"]); up0 = s0[:, :, 2] >= 32; uw = np.where(up0.any(0))[0]
def lumps():
    rows = np.where(part == num["teeth_lower"])[0]; lab = {int(i): int(i) for i in rows}
    def find(i):
        while lab[i] != i: lab[i] = lab[lab[i]]; i = lab[i]
        return i
    for tri in T:
        if rows.min() <= tri.min() and tri.max() <= rows.max(): a, b, c = (find(int(q)) for q in tri); lab[b] = a; lab[c] = a
    L = {}
    for i in rows: L.setdefault(find(int(i)), []).append(int(i))
    return [np.array(v) for v in L.values()]
LU = lumps(); R = rest0 * 1000
def step(rr):  # the recipe's lowerBackSink {"fromZ": -8, "toZ": -12, "mm": 6}, the piece's mm; the head's z = 50.6 + 1.84 * the piece's z
    zp = (R[rr, 2].mean() - 50.6) / 1.84; q = float(np.clip((zp - (-8)) / ((-12) - (-8)), 0, 1)); return 6.0 * q * q * (3 - 2 * q) * 1.84
st = [(rr, step(rr)) for rr in LU]; st.sort(key=lambda p: R[p[0], 0].mean())
print("the lower teeth, by rest x (mm; + his left, the stick's side), and the step this read gives each back (the head's mm): " + "; ".join(f"x {R[rr, 0].mean():+.1f} z {R[rr, 2].mean():+.1f}: {s_:.2f}" for rr, s_ in st))
fifth = [p for p in st if 0.1 < p[1] < 11.0]
print(f"the fifth teeth by that step (over 0, under the whole 11.04): {len(fifth)}: " + ", ".join(f"rows {rr.min()}..{rr.max()} ({s_:.2f} mm; the recipe's print says 4.11 and 3.46 of the piece's mm = 7.56 and 6.37)" for rr, s_ in fifth))
def say(name, moved):
    rest = rest0.copy(); mv = np.zeros(len(rest), bool)
    for rr, s_ in moved: rest[rr, 1] += s_ / 1000; mv[rr] = True
    K, tt, z = draw(rest); np.save(f"/dev/shm/mi/gap/gap6.{name[1]}.npy", K); s = shares(K); G, low = gap(s); gs = set(G["left"]) | set(G["right"]); lw0 = np.where(low0.any(0))[0]; lw = np.where(low.any(0))[0]
    gm = np.zeros(s.shape[:2], bool)
    for y, x in g0: gm[y, x] = True
    gc = np.repeat(np.repeat(gm, S, 0), S, 1); mvT = mv[T].all(1); mc = (tt >= 0) & mvT[np.clip(tt, 0, None)]
    print(f"== {name}: {len(moved)} teeth raised")
    print(f"   the gap by the same rule: {len(g0)} px ({len(G0['left'])} left, {len(G0['right'])} at the stick's side) -> {len(gs)} px ({len(G['left'])} left, {len(G['right'])} at the stick's side); of the {len(g0)} px of the gap as it is, {len(g0 - gs)} are no longer gap, and {int((s[:, :, 3] >= 32)[gm].sum())} are then half or more lower teeth")
    print(f"   in the {len(g0)} px of the gap as it is, by kind (px in area), before -> after: " + "; ".join(f"{KN[k]} {s0[:, :, k][gm].sum() / 64:.1f} -> {s[:, :, k][gm].sum() / 64:.1f}" for k in range(8) if s0[:, :, k][gm].sum() or s[:, :, k][gm].sum()))
    print(f"   the raised teeth, nearest the eye in the box: {mc.sum() / 64:.1f} px in area (before {((t0 >= 0) & mvT[np.clip(t0, 0, None)]).sum() / 64:.1f}); where they are nearest, what was nearest before: " + "; ".join(f"{KN[k]} {(mc & (K0 == k)).sum() / 64:.1f}" for k in range(8) if (mc & (K0 == k)).any()))
    thr = mc & (K0 == 0); 
    if thr.any(): print(f"   BEFORE THE SHOWING SKIN: {thr.sum() / 64:.1f} px in area on {int((thr.reshape(Hb // S, S, Wb // S, S).sum((1, 3)) > 0).sum())} px of the still ({int((thr.reshape(Hb // S, S, Wb // S, S).sum((1, 3)) >= 32).sum())} px half or more); the tooth stands nearer the eye than the skin there by {((z0[thr] - z[thr]) * 1000).min():.1f} to {((z0[thr] - z[thr]) * 1000).max():.1f} mm, middle {np.median((z0[thr] - z[thr]) * 1000):.1f}")
    else: print("   before the showing skin: 0 cells")
    print(f"   the lower row (px half or more lower teeth): {int(low0.sum())} px, x {x0 + lw0.min()}..{x0 + lw0.max()} -> {int(low.sum())} px, x {x0 + lw.min()}..{x0 + lw.max()}; its width over the upper row's ({len(uw)} px wide by the same rule, x {x0 + uw.min()}..{x0 + uw.max()}): {(lw0.max() - lw0.min() + 1) / (uw.max() - uw.min() + 1):.3f} -> {(lw.max() - lw.min() + 1) / (uw.max() - uw.min() + 1):.3f}")
say("(a) the fifth lower tooth each side raised by its lowerBackSink step", fifth)
say("(b) every lower tooth raised by its lowerBackSink step", [p for p in st if p[1] > 0.1])
print("one px of the still is 2.18 mm at the row's distance (gap2.out). The copy's lower row over its upper row's width: 0.527 (gap4.out, the close view, another rule: not to be set beside the widths above).")
