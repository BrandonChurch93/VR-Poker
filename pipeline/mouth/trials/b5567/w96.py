"""w96.py: B5567 (2), second read: W1's lines on film, on VT96f (fa3640d3, scratch trial, not carried, not placed, not named) and on its base, the carried
film file (30fd4eeb), each against the placed film file (e46e8164), on stills at 70 degrees: made = run96.sh's (7:09 to 7:12 PM), base = chain94.sh's,
placed = chainw96.sh's two fresh draws (7:23 to 7:27 PM), and beside them the older placed stills of /dev/shm/mi/lit/placed as a repeat check of the draw.
The reads are w3.py's (pipeline/mouth/trials/b5545/wall/gate95/w3.py; w2.py's READ A3g): one-sided masks, the opening = half or more lining, tongue or gums,
luma = Rec. 709 on the 8 bit values. The mask of made is the base's mask: by bar4s.py's control on VT96f the laugh's box differs on 0 of 5,856 px and the
widest speech's on 2 of 6,666 (greatest 3 cells of 64, under the half).
The rule is the lead's (B5567 (2)): a red row ends the reads. Printed for each line: placed, base, made, and whether a line is red on made and green on base.
No bar is written here; the lines are W1's as they stood (made <= placed for the two shares, made >= placed for the middle luma).
usage: w96.py   (no arguments)"""
import numpy as np, hashlib
from PIL import Image
LIT = "/dev/shm/mi/lit"; W = np.array([0.2126, 0.7152, 0.0722])
DIR = {"made": "vt96_made", "base": "vt94_made", "placed": "vt96w_placed", "placedOld": "placed"}
MASK = {"made": "fitted", "base": "fitted", "placed": "placed", "placedOld": "placed"}
def path(s, p): return f"{LIT}/{DIR[s]}/vince_film_cam_{'laugh' if p == 'laugh' else 'aaWidest'}.png"
def read(s, p):
    A = np.asarray(Image.open(path(s, p)).convert("RGB")).astype(float); z = np.load(f"{LIT}/shares_cull/{p}.film.{MASK[s]}.npz"); sh = z["share"]
    x0, y0, x1, y1 = [int(v) for v in z["box"]]; L = (A @ W)[y0:y1 + 1, x0:x1 + 1]; op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; v = L[op]
    return {"n": len(v), "u35": int((v < 35).sum()), "u70": int((v < 70).sum()), "mid": float(np.median(v)), "A": A, "box": (x0, y0, x1, y1)}
R = {(s, p): read(s, p) for s in DIR for p in ("laugh", "wide")}; end = []; red = []; rows = 0
for p, pn in (("laugh", "the laugh's peak"), ("wide", "the widest speech")):
    for s in DIR:
        r = R[(s, p)]; print(f"{pn} | {s} ({DIR[s]}, sha256 {hashlib.sha256(open(path(s, p), 'rb').read()).hexdigest()[:12]}): the opening {r['n']} px; under 35: {r['u35']} ({r['u35'] / r['n']:.4f}); under 70: {r['u70']} ({r['u70'] / r['n']:.4f}); middle luma {r['mid']:.4f}")
    m, q, w, o = R[("made", p)], R[("placed", p)], R[("base", p)], R[("placedOld", p)]
    Dp = np.abs(q["A"] - o["A"]).max(2); print(f"  the placed file drawn again against its older still: {int((Dp > 0).sum())} px differ at all, greatest {Dp.max():.0f} levels")
    for nm, f, less in (("share under 35", lambda r: r["u35"] / r["n"], True), ("share under 70", lambda r: r["u70"] / r["n"], True), ("middle luma", lambda r: r["mid"], False)):
        a, c, b = f(m), f(w), f(q); okm = a <= b if less else a >= b; okw = c <= b if less else c >= b; rows += 1
        print(f"  (W1) {pn}, {nm}: placed {b:.4f}; the base 30fd4eeb {c:.4f}: {'MET' if okw else 'NOT MET'}; VT96f {a:.4f}: {'MET' if okm else 'NOT MET'}" + ("   <-- red on VT96f, green on the base" if okw and not okm else ""))
        end += [f"{pn} {nm}"] if okw and not okm else []; red += [f"{pn} {nm}"] if not okm else []
    D = np.abs(m["A"] - w["A"]).max(2); x0, y0, x1, y1 = m["box"]; inbox = np.zeros(D.shape, bool); inbox[y0:y1 + 1, x0:x1 + 1] = True; ys, xs = np.nonzero(D > 0)
    print(f"  beside, no bar: px of the whole still on which VT96f's draw differs from the base's at all: {int((D > 0).sum())} ({int(((D > 0) & inbox).sum())} in the mask's box, {int(((D > 0) & ~inbox).sum())} outside it)"
          + (f"; x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; greatest {D.max():.0f} levels" if len(xs) else ""))
print(f"lines read: {rows}; red on VT96f: {len(red)}" + (": " + "; ".join(red) if red else "") + f"; red on VT96f and green on the base: {len(end)}" + (": " + "; ".join(end) if end else ""))
