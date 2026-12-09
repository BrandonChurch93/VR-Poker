"""w2.py: the reads of pipeline/mouth/trials/b5288/BARS_n.md's (W1), (W1c), (h1), (h2), (h3) as worded again, (d1) on chain93.sh's six fresh rough stills (one
run). The bars were pushed at 4b550c95 before the fit; this tool is w1.py with (h3)'s level at 100 and (d1) added, written before the fit of VT93r.
READ A3g, one-sided masks (lip_mid_read.cull.py's shares out of 64 a px; the opening = half or more lining, tongue or gums); luma = Rec. 709 on the 8 bit
values; a px goes to the part with the greatest share of it. made = VT93r; placed = cf2fda54; was = ad91a0d7.
usage: w1.py   (no arguments; reads /dev/shm/mi/lit/vt93_{made,placed,was}/ and the masks)"""
import numpy as np
from PIL import Image
LIT = "/dev/shm/mi/lit"; W = np.array([0.2126, 0.7152, 0.0722]); NM = {5: "upper teeth", 6: "lower teeth", 7: "gums", 8: "tongue", 9: "lining"}
MASK = {"made": "/dev/shm/mi/vt93/shares/{p}.rough.made.npz", "placed": LIT + "/shares_cull/{p}.rough.placed.npz", "was": LIT + "/shares_cull/{p}.rough.fitted.npz"}
PRINT251 = {"laugh": (157, 189, 29.5), "wide": (388, 586, 35.9)}
def still(s, p): return np.asarray(Image.open(f"{LIT}/vt93_{s}/vince_rough_cam_{'laugh' if p == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)
def read(s, p):
    A = still(s, p); z = np.load(MASK[s].format(p=p)); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]; L = (A @ W)[y0:y1 + 1, x0:x1 + 1]
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7; v = L[op]
    r = {"n": len(v), "u35": int((v < 35).sum()), "u70": int((v < 70).sum()), "mid": float(np.median(v)), "A": A, "sh": sh, "box": (x0, y0, x1, y1), "op": op, "top": top, "L": L}
    for k in (9, 8, 7):
        m = op & (top == k); r[k] = (int(m.sum()), float(np.median(L[m])) if m.any() else None, int((L[m] < 35).sum()))
    return r
R = {(s, p): read(s, p) for s in ("made", "placed", "was") for p in ("laugh", "wide")}; red = []
for p, pn in (("laugh", "the laugh's peak"), ("wide", "the widest speech")):
    for s in ("made", "placed", "was"):
        r = R[(s, p)]; print(f"{pn} | {s}: the opening {r['n']} px; under 35: {r['u35']} ({r['u35'] / r['n']:.4f}); under 70: {r['u70']} ({r['u70'] / r['n']:.4f}); middle luma {r['mid']:.1f} ({r['mid']:.4f})"
                             + "; by part (px, lit middle luma, px under 35): " + "; ".join(f"{NM[k]} {r[k][0]}" + (f", {r[k][1]:.1f}, {r[k][2]}" if r[k][0] else "") for k in (9, 8, 7)))
    m, q = R[("made", p)], R[("placed", p)]
    for nm, a, b, ok in (("share under 35", m["u35"] / m["n"], q["u35"] / q["n"], m["u35"] / m["n"] <= q["u35"] / q["n"]), ("share under 70", m["u70"] / m["n"], q["u70"] / q["n"], m["u70"] / m["n"] <= q["u70"] / q["n"]),
                          ("middle luma", m["mid"], q["mid"], m["mid"] >= q["mid"])):
        print(f"  (W1) {pn}, {nm}: made {a:.4f} against placed {b:.4f}: {'MET' if ok else 'NOT MET'}"); red += [] if ok else [f"(W1) {pn} {nm}"]
    print(f"  the distance to F2's copy (its read is between its two rows only, by the picture alone, another camera and light; an unlike read): share under 70 {m['u70'] / m['n']:.2f} against 0.38; "
          f"under 35 {m['u35'] / m['n']:.2f} against 0.28; middle luma {m['mid']:.1f} against 107.4")
    w = R[("was", p)]; same = (w["u35"], w["u70"], round(w["mid"], 1)) == PRINT251[p]
    print(f"  (W1c) {pn}: ad91a0d7 drawn again reads under 35 {w['u35']}, under 70 {w['u70']}, middle {w['mid']:.1f}; Report 251's print {PRINT251[p]}: {'the same' if same else 'NOT the same'}"); red += [] if same else [f"(W1c) {pn}"]
    ok = m[9][1] < m[8][1]; print(f"  (h1) {pn}: the lining's lit middle luma {m[9][1]:.1f} against the tongue's {m[8][1]:.1f}: {'MET' if ok else 'NOT MET'}"); red += [] if ok else [f"(h1) {pn}"]
    # (h2): px of the whole still that differ from ad91a0d7's same still by more than 2 levels in a channel
    D = (np.abs(m["A"] - w["A"]) > 2).any(2); x0, y0, x1, y1 = m["box"]; inbox = np.zeros(D.shape, bool); inbox[y0:y1 + 1, x0:x1 + 1] = True
    lin = np.zeros(D.shape, int); lin[y0:y1 + 1, x0:x1 + 1] = m["sh"][:, :, 9]; allk = np.full(D.shape, -1); allk[y0:y1 + 1, x0:x1 + 1] = m["sh"].argmax(2)
    tot = np.zeros(D.shape, int); tot[y0:y1 + 1, x0:x1 + 1] = m["sh"].sum(2)
    under = D & (lin < 32); none = D & (lin == 0); bp = {}
    for k in np.unique(allk[under]): bp[("outside the mask's box" if k < 0 else NM.get(int(k), f"kind {int(k)}"))] = int((under & (allk == k)).sum())
    ys, xs = np.nonzero(none)
    print(f"  (h2) {pn}: px differing by more than 2 levels: {int(D.sum())} in the whole still ({int((D & inbox).sum())} in the mask's box, {int((D & ~inbox).sum())} outside it); of them under half lining: {int(under.sum())}, by part {bp}; "
          f"with no share of the lining at all: {int(none.sum())}" + (f" (x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; greatest difference {np.abs(m['A'] - w['A'])[none].max():.0f} levels)" if none.any() else "") + f": {'MET' if not none.any() else 'NOT MET'}")
    red += [] if not none.any() else [f"(h2) {pn}"]
    if p == "laugh":
        def corner(r):
            x0, y0, x1, y1 = r["box"]; Ab = r["A"][y0:y1 + 1, x0:x1 + 1]; xs = np.arange(x0, x1 + 1)[None, :] * np.ones((y1 - y0 + 1, 1)); lin_ = r["op"] & (r["top"] == 9); lm = lin_ & (Ab[:, :, 0] > 100); e1 = lin_ & (xs >= 604) & (xs <= 612); e2 = lin_ & (xs >= 650) & (xs <= 658)
            return int((lm & e1).sum()), int((lm & e2).sum()), int(lm.sum()), int(e1.sum()), int(e2.sum()), tuple(int(v) for v in np.median(Ab[e1], 0)), tuple(int(v) for v in np.median(Ab[e2], 0))
        a, b = corner(m), corner(w); ok = a[0] + a[1] <= b[0] + b[1]
        print(f"  (h3) the laugh, the lining's px with red over 100: x 604..612: made {a[0]} of {a[3]}, ad91a0d7 {b[0]} of {b[3]}; x 650..658: made {a[1]} of {a[4]}, ad91a0d7 {b[1]} of {b[4]}; the two ends together {a[0] + a[1]} against {b[0] + b[1]}: {'MET' if ok else 'NOT MET'}; beside, no bar: between the ends {a[2] - a[0] - a[1]} against {b[2] - b[0] - b[1]}; the ends' lit middle colour made {a[5]}, {a[6]}; ad91a0d7 {b[5]}, {b[6]}"); red += [] if ok else ["(h3)"]
def dnum(r):
    x0, y0, x1, y1 = r["box"]; xs = np.arange(x0, x1 + 1)[None, :] * np.ones((y1 - y0 + 1, 1)); ys = np.arange(y0, y1 + 1)[:, None] * np.ones((1, x1 - x0 + 1))
    bk = r["op"] & (r["top"] != 8) & (xs >= 626) & (xs <= 658); yy = ys[bk]; ya, yb = yy.min(), yy.max(); h = (yb - ya + 1) / 3
    u = float(np.median(r["L"][bk & (ys < ya + h)])); m = float(np.median(r["L"][bk & (ys >= ya + h) & (ys < ya + 2 * h)])); return u / m, u, m, int(ya), int(yb)
dm, dw, dp = dnum(R[("made", "wide")]), dnum(R[("was", "wide")]), dnum(R[("placed", "wide")]); lim = (1 + dw[0]) / 2; ok = dm[0] <= lim
print(f"  (d1) the widest speech, D (the back of the opening in x 626..658; the upper third's middle luma over the middle third's): made {dm[0]:.4f} ({dm[1]:.1f} over {dm[2]:.1f}; y {dm[3]}..{dm[4]}); ad91a0d7 {dw[0]:.4f} ({dw[1]:.1f} over {dw[2]:.1f}); the limit (1 + ad91a0d7's) / 2 = {lim:.4f}: {'MET' if ok else 'NOT MET'}; beside, as read: the placed file {dp[0]:.4f} ({dp[1]:.1f} over {dp[2]:.1f}; y {dp[3]}..{dp[4]})"); red += [] if ok else ["(d1)"]
print("NOT MET here: " + ("; ".join(red) if red else "none"))
