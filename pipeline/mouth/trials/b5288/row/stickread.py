#!/usr/bin/env python3
# stickread.py: B5536 (4), the ONE read of the stick's px in the tongue's part, by the rule written first (both/ROW_B5499.md's last section, pushed at
# 27a26d7d before this read). The head's lay by part is bar4s.py's own (its lines up to its first print, run as they stand, the widest speech laid),
# drawn at the close view with 16 cells a px, as rowread.py drew it; the tongue's part is the first read's own mask (tg.*.npy). Nothing is built.
import sys, json, struct, math, numpy as np
from PIL import Image, ImageDraw
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]
V = "/dev/shm/mi/v79"; P = "/dev/shm/mi/vh2"; N = "/dev/shm/mi/lit/shares_cull"; L = "/dev/shm/mi/lit"; S = 4; box = (300, 330, 980, 719); x0, y0 = box[0], box[1]
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = math.radians(9.5); AX = np.array([0.6061, -0.5150, 0.6061]); TIP = 1.05 / 1.80; SLIDE = 0.0085
def stick(glb, acc, mix):
    s = open(glb, "rb").read(); n = struct.unpack("<I", s[12:16])[0]; j = json.loads(s[20:20 + n]); nd = [x for x in j["nodes"] if x.get("name") == "toothpick"][0]; pr = j["meshes"][nd["mesh"]]["primitives"][0]
    assert "rotation" not in nd and "scale" not in nd and "matrix" not in nd
    Q = acc(pr["attributes"]["POSITION"]).astype(np.float32).copy(); I = acc(pr["indices"]).astype(int).reshape(-1, 3)
    pj = (Q @ AX.astype(np.float32)).astype(np.float32); sm = pj - pj.min(); tipm = (sm >= -0.001) & (sm < 0.0005); c = Q[tipm].mean(0)      # the page's taper of the inner tip
    Q2 = Q.copy(); a = sm < 0.0005; Q2[a] = c + (Q[a] - c) * TIP; b = ~a & (sm < 0.005); Q2[b] = Q[b] + AX * SLIDE
    t = np.array(nd.get("translation", [0, 0, 0]), float) + OFF
    for k, w in mix.items(): t = t + w * np.array(nd["extras"]["rideM"].get(k, [0, 0, 0]), float)
    cz, sz = math.cos(TURN), math.sin(TURN); Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1.0]]); return Q2.astype(float) @ Rz.T + t, I, Rz, t, len(Q), int(tipm.sum()), int(b.sum())
def lay(ns, Qh, I, fov):
    Mw = ns["Mw"]; Pw = Qh @ Mw[:3, :3].T + Mw[:3, 3]; v = Pw - ns["eye"]; Z = v @ ns["f"]; t = math.tan(math.radians(fov) / 2); Hb, Wb = (box[3] - box[1] + 1) * S, (box[2] - box[0] + 1) * S
    X = (v @ ns["r"] / Z / (t * 1280 / 720) + 1) / 2 * 1280 * S - x0 * S; Y = (1 - v @ ns["u"] / Z / t) / 2 * 720 * S - y0 * S; zk = np.full((Hb, Wb), 1e9)
    for a, b, c in I:
        xa = max(int(np.floor(min(X[a], X[b], X[c]))), 0); xb = min(int(np.ceil(max(X[a], X[b], X[c]))), Wb - 1); ya = max(int(np.floor(min(Y[a], Y[b], Y[c]))), 0); yb = min(int(np.ceil(max(Y[a], Y[b], Y[c]))), Hb - 1)
        if xa > xb or ya > yb: continue
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12: continue
        px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
        z = 1.0 / (la / Z[a] + lb / Z[b] + lc / Z[c]); sl = (slice(ya, yb + 1), slice(xa, xb + 1)); ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (z < zk[sl]); zk[sl][ok] = z[ok]
    return zk
# CONTROL 1: the placed film file's stick at the rest still against the page's own world place of the toothpick
ns = {}; sys.argv = ["bar4s.py", "control", f"{V}/in/vince-head.film.glb", f"{P}/page_weights.rest.film.placed.json", f"{N}/wide.film.placed.npz"]; exec(HEAD, ns)
d = ns["d"]; Qh, I, Rz, t, nq, ntip, nring = stick(f"{V}/in/vince-head.film.glb", ns["g"]["acc"], dict(d["shapes"])); loc = np.eye(4); loc[:3, :3] = Rz; loc[:3, 3] = t; mine = ns["Mw"] @ loc
page = np.array(d["toothpick"]["world"], float).reshape(4, 4).T; print(f"CONTROL 1 (not a bar): the placed film file's stick at the rest still, this lay's world place against the page's own (16 numbers): greatest difference {np.abs(mine - page).max():.6f} (metres on the place, pure numbers on the turn); the stick {nq} points, {len(I)} triangles; the taper moves {ntip} tip points and slides {nring} of ring 1")
pic = []
for label, tier, glb, still, role in (("film, the made file 30fd4eeb", "film", "/dev/shm/mi/vt94/made/vince-head.film.glb", f"{L}/vt94c_made/vince_film_cam_aaWidest.png", "row"),
                                      ("film, the twin e681627e (beside)", "film", f"{V}/VT90Rp/vince-head.film.glb", f"{L}/vt94c_twin/vince_film_cam_aaWidest.png", "beside"),
                                      ("rough, the carried file ad91a0d7", "rough", f"{V}/VT90Rp/vince-head.rough.glb", f"{L}/vt94c_rough/vince_rough_cam_aaWidest.png", "row")):
    ns = {}; sys.argv = ["bar4s.py", label, glb, f"{P}/page_weights.rest.{tier}.placed.json", f"{N}/wide.{tier}.fitted.npz"]; exec(HEAD, ns)
    K, tid, zf, zs, zb = ns["draw"](13.3, S, box); Qh, I, Rz, t, nq, ntip, nring = stick(glb, ns["g"]["acc"], {"viseme_aa": 1.0, "jawOpen": 0.749}); zk = lay(ns, Qh, I, 13.3)
    cell = zk < zf; cnt = cell.reshape(cell.shape[0] // S, S, cell.shape[1] // S, S).sum((1, 3)); allc = (zk < 1e8).reshape(cell.shape[0] // S, S, cell.shape[1] // S, S).sum((1, 3))
    st = cnt >= 8; anyc = cnt >= 1; tg = np.load(f"/dev/shm/mi/row/tg.{tier}.{role}.npy")
    F = np.asarray(Image.open(still).convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]; rg = F[..., 0] / np.maximum(F[..., 1], 1); num = (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1); p1 = (rg >= 1.55) & (rg <= 2.60)
    print(f"==== {label}: the stick's place in the head {tuple(round(float(x) * 1000, 2) for x in t)} mm; the stick's px (8 or more of 16 cells nearer than the head) {int(st.sum())}, touched (any cell) {int(anyc.sum())}; px the stick covers with the head left out {int((allc >= 8).sum())} (so {int(((allc >= 8) & ~st).sum())} of its px stand behind a surface of the head)")
    mc = lambda m: "(" + ", ".join(str(int(x)) for x in np.median(F[m], 0)) + ")" if m.any() else "none"
    print(f"   CONTROL 2 (not a bar): the still's middle colour under the stick's px outside the tongue's part {mc(st & ~tg)} on {int((st & ~tg).sum())} px, R over G middle {np.median(rg[st & ~tg]) if (st & ~tg).any() else float('nan'):.3f}; the tongue's part outside the stick {mc(tg & ~st)}; under the stick's px inside the tongue's part {mc(st & tg)}")
    print(f"   THE COUNT: the stick's px inside the tongue's part ({int(tg.sum())} px): {int((st & tg).sum())}, of which {int((st & tg & p1).sum())} passed line 1's rule; touched by any cell: {int((anyc & tg).sum())}, of which {int((anyc & tg & p1).sum())} passed")
    def line(nm, m):
        print(f"   {nm}: {int(m.sum())} px; R over G middle {np.median(rg[m]):.3f} (four places {np.median(rg[m]):.4f}); the number's middle {np.median(num[m]):.3f} ({np.median(num[m]):.4f})")
    line("LINE 1, the first read (as rowread.out)", tg & p1); line("LINE 1 ONCE MORE, the stick's px (8 or more cells) left out", tg & p1 & ~st); line("beside: every px the stick touches left out", tg & p1 & ~anyc)
    print(f"   by part beside (no bar here): all the tongue's px {np.median(num[tg]):.4f}; the stick's px left out {np.median(num[tg & ~st]):.4f}")
    pic.append((label, still, st, tg))
cx0, cy0, cx1, cy1 = 520, 470, 780, 610; w, h = cx1 - cx0, cy1 - cy0; out = Image.new("RGB", (3 * w + 40, 2 * h + 90), (24, 24, 24)); dr = ImageDraw.Draw(out)
for i, (label, still, st, tg) in enumerate(pic):
    F = np.asarray(Image.open(still).convert("RGB")); C = F[cy0:cy1, cx0:cx1].copy(); sl = (slice(cy0 - y0, cy1 - y0), slice(cx0 - x0, cx1 - x0)); s_, t_ = st[sl], tg[sl]; Kp = C.copy()
    edge = s_ & ~(np.roll(s_, 1, 0) & np.roll(s_, -1, 0) & np.roll(s_, 1, 1) & np.roll(s_, -1, 1)); Kp[edge] = (0, 255, 0); Kp[s_ & t_] = (255, 0, 255)
    x = 10 + i * (w + 10); out.paste(Image.fromarray(C), (x, 30)); out.paste(Image.fromarray(Kp), (x, 40 + h)); dr.text((x, 8), f"{label.split(',')[0]} {label.split()[-1].strip('()') if 'beside' not in label else 'twin e681627e'}: in tongue {int((st & tg).sum())} px", fill=(235, 235, 235))
dr.text((10, 2 * h + 48), "top: close still (13.3 deg), widest speech, natural size, nothing scaled, no filter.", fill=(235, 235, 235))
dr.text((10, 2 * h + 66), "bottom: green = the laid stick's outline; magenta = the stick's px inside the tongue's part.", fill=(235, 235, 235))
out.save("/dev/shm/mi/row/b5536_stick.png")
