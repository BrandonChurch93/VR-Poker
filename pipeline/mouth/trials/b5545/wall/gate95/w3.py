"""w3.py: B5547 (2), W1's lines on VT95r (27ea6640, scratch trial, not carried, not placed, not named) and on the carried rough file (ad91a0d7), each against the
placed file (cf2fda54), on chainw.sh's six fresh rough stills at 70 degrees (one run). The reads are w2.py's (pipeline/mouth/trials/b5288/w2.py): READ A3g,
one-sided masks, the opening = half or more lining, tongue or gums, luma = Rec. 709 on the 8 bit values. The mask of made is the carried file's mask: by
bar4s.py's control on VT95r the laugh's box differs on 3 of 5,856 px (greatest 8 cells of 64, under the half) and the widest speech's on 0 of 6,666.
The rule (the lead's, B5547 (2)): a line NOT MET on made that is MET on the carried file ends the trial. No bar is written here; the lines are W1's as they stood.
usage: w3.py   (no arguments)"""
import numpy as np
from PIL import Image
LIT = "/dev/shm/mi/lit"; W = np.array([0.2126, 0.7152, 0.0722])
MASK = {"made": LIT + "/shares_cull/{p}.rough.fitted.npz", "placed": LIT + "/shares_cull/{p}.rough.placed.npz", "was": LIT + "/shares_cull/{p}.rough.fitted.npz"}
PRINT251 = {"laugh": (157, 189, 29.5), "wide": (388, 586, 35.9)}
def still(s, p): return np.asarray(Image.open(f"{LIT}/vt95w_{s}/vince_rough_cam_{'laugh' if p == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)
def read(s, p):
    A = still(s, p); z = np.load(MASK[s].format(p=p)); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]; L = (A @ W)[y0:y1 + 1, x0:x1 + 1]
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; v = L[op]
    return {"n": len(v), "u35": int((v < 35).sum()), "u70": int((v < 70).sum()), "mid": float(np.median(v)), "A": A, "box": (x0, y0, x1, y1)}
R = {(s, p): read(s, p) for s in ("made", "placed", "was") for p in ("laugh", "wide")}; end = []; rows = 0
for p, pn in (("laugh", "the laugh's peak"), ("wide", "the widest speech")):
    for s in ("made", "placed", "was"):
        r = R[(s, p)]; print(f"{pn} | {s}: the opening {r['n']} px; under 35: {r['u35']} ({r['u35'] / r['n']:.4f}); under 70: {r['u70']} ({r['u70'] / r['n']:.4f}); middle luma {r['mid']:.4f}")
    m, q, w = R[("made", p)], R[("placed", p)], R[("was", p)]
    same = (w["u35"], w["u70"], round(w["mid"], 1)) == PRINT251[p]; print(f"  (W1c) {pn}: ad91a0d7 drawn again reads {w['u35']}, {w['u70']}, {w['mid']:.1f}; Report 251's print {PRINT251[p]}: {'the same' if same else 'NOT the same'}")
    for nm, f, less in (("share under 35", lambda r: r["u35"] / r["n"], True), ("share under 70", lambda r: r["u70"] / r["n"], True), ("middle luma", lambda r: r["mid"], False)):
        a, c, b = f(m), f(w), f(q); okm = a <= b if less else a >= b; okw = c <= b if less else c >= b; rows += 1
        print(f"  (W1) {pn}, {nm}: placed {b:.4f}; the carried file {c:.4f}: {'MET' if okw else 'NOT MET'}; VT95r {a:.4f}: {'MET' if okm else 'NOT MET'}" + ("   <-- red on VT95r, green on the carried file" if okw and not okm else ""))
        end += [f"{pn} {nm}"] if okw and not okm else []
    D = np.abs(m["A"] - w["A"]).max(2); x0, y0, x1, y1 = m["box"]; inbox = np.zeros(D.shape, bool); inbox[y0:y1 + 1, x0:x1 + 1] = True; ys, xs = np.nonzero(D > 0)
    print(f"  beside, no bar: px of the whole still on which VT95r's draw differs from the carried file's at all: {int((D > 0).sum())} ({int(((D > 0) & inbox).sum())} in the mask's box, {int(((D > 0) & ~inbox).sum())} outside it)"
          + (f"; x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; greatest {D.max():.0f} levels" if len(xs) else ""))
print(f"lines read: {rows}; red on VT95r and green on the carried file: {len(end)}" + (": " + "; ".join(end) if end else ""))
