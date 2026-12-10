#!/usr/bin/env python3
"""edge102.py (b5778/WORDS_t2s.md and BARS_t2s.md at d43e9a65): (T2s)'s 2 px against the other px of the tongue's edge line. A read of the still and
the lay in hand; no draw, no build, no file changed; ONE run. File VT102f 20dd89b6; still v102B_f13 (film, the widest speech, close); the lay is
bar4s.py's own head run in a dict (13.3 degrees, 16 cells a px), with the widest speech's weights as read99.py lays them.
An EDGE px: 16 of 16 cells the tongue, the px straight above 16 of 16 the lining, the px straight below 16 of 16 the tongue; x 600..700, y 480..520.
SHARE = (below less itself) / (below less above), in luminance (0.2126, 0.7152, 0.0722 on the still's bytes).
(E1) both px are edge px and 6 or more others are found. (E2) each of the two shares lies within the others', ends counted in.
These judge the read, not the file; (T2s) stays NOT MET by name at 2 px whatever they say."""
import sys, hashlib, numpy as np
from PIL import Image
VT = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; X0, Y0, X1, Y1, S = 600, 480, 700, 520, 4; TWO = [(650, 502), (651, 502)]
sha = hashlib.sha256(open(VT, "rb").read()).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"
src = open("/dev/shm/mi/bar4/bar4s.py").read(); n = {}; sys.argv = ["bar4s.py", "x", VT, f"{VH}/page_weights.rest.film.placed.json", f"{LIT}/shares_cull/wide.film.fitted.npz"]; exec(src[:src.index('print(f"==== {label}')], n)
K = n["draw"](13.3, S, (X0, Y0, X1, Y1))[0]; H, W = Y1 - Y0 + 1, X1 - X0 + 1; cnt = lambda q: (K == q).reshape(H, S, W, S).sum((1, 3)); tg = cnt(5) == S * S; ln = cnt(6) == S * S
F = np.asarray(Image.open(f"{LIT}/v102B_f13/vince_film_cam_aaWidest.png").convert("RGB")).astype(float); L = F[Y0:Y1 + 1, X0:X1 + 1] @ np.array([0.2126, 0.7152, 0.0722]); C = F[Y0:Y1 + 1, X0:X1 + 1]
print(f"edge102.py: VT102f {sha[:8]}, film, the widest speech, close; the still v102B_f13 {F.shape[1]} x {F.shape[0]}; the box x {X0}..{X1}, y {Y0}..{Y1}: all-tongue px {int(tg.sum())}, all-lining px {int(ln.sum())}")
edge = [(x + X0, y + Y0) for y in range(1, H - 1) for x in range(W) if tg[y, x] and ln[y - 1, x] and tg[y + 1, x]]; rows = {}
for x, y in edge:
    i, j = x - X0, y - Y0; le, la, lb = L[j, i], L[j - 1, i], L[j + 1, i]; rows[(x, y)] = (le, la, lb, (lb - le) / (lb - la) if abs(lb - la) > 1e-9 else float("nan"))
    print(f"   {'THE PX' if (x, y) in TWO else 'edge px'} ({x}, {y}): {C[j, i].astype(int).tolist()} luminance {le:.1f}; above {C[j - 1, i].astype(int).tolist()} {la:.1f}; below {C[j + 1, i].astype(int).tolist()} {lb:.1f}; share {rows[(x, y)][3]:+.3f}")
for q in TWO:
    if q not in rows: i, j = q[0] - X0, q[1] - Y0; print(f"   THE PX {q} is NOT an edge px by the rule: cells tongue {int(cnt(5)[j, i])}, lining {int(cnt(6)[j, i])}; above tongue {int(cnt(5)[j - 1, i])}, lining {int(cnt(6)[j - 1, i])}; below tongue {int(cnt(5)[j + 1, i])}, lining {int(cnt(6)[j + 1, i])}; luminance {L[j, i]:.1f}, above {L[j - 1, i]:.1f}, below {L[j + 1, i]:.1f}")
oth = [v for k, v in rows.items() if k not in TWO and v[3] == v[3]]; e1 = all(q in rows for q in TWO) and len(oth) >= 6
print(f"edge102.py: (E1) both px are edge px ({sum(q in rows for q in TWO)} of 2) and 6 or more others are found ({len(oth)}): {'MET' if e1 else 'NOT MET'}")
if oth:
    so = sorted(v[3] for v in oth); lo = sorted(v[0] for v in oth); print(f"   the {len(oth)} other edge px: share least {so[0]:+.3f}, median {float(np.median(so)):+.3f}, greatest {so[-1]:+.3f}; luminance least {lo[0]:.1f}, median {float(np.median(lo)):.1f}, greatest {lo[-1]:.1f}")
if e1:
    sh2 = [rows[q][3] for q in TWO]; e2 = all(so[0] <= s <= so[-1] for s in sh2); print(f"edge102.py: (E2) each of the two shares ({sh2[0]:+.3f}, {sh2[1]:+.3f}) lies within the others' ({so[0]:+.3f} to {so[-1]:+.3f}): {'MET' if e2 else 'NOT MET'}")
    print(f"   beside, no bar: the two px's luminance {rows[TWO[0]][0]:.1f} and {rows[TWO[1]][0]:.1f} against the other edge px's {lo[0]:.1f} to {lo[-1]:.1f}; edge px under the two px's least: {sum(1 for v in oth if v[0] < min(rows[TWO[0]][0], rows[TWO[1]][0]))} of {len(oth)}")
    print("edge102.py: " + ("both MET: the two px are the edge line's ordinary px: no form, no build" if e2 else "(E2) NOT MET: the two px stand apart from the edge's ordinary px; no build; a second read by files may be worded"))
else: print("edge102.py: (E1) NOT MET: the read cannot judge; no form; no build")
print("edge102.py: (T2s) stays NOT MET by name at 2 px whatever is read here")
