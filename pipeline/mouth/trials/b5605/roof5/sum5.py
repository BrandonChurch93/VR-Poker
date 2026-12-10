#!/usr/bin/env python3
"""sum5.py (BARS_s5.md beside this file, pushed before the first run): the roof sum's check once more with ONE thing changed from
../../b5288/roof/sum3.py: the still goes back to linear light and forward again by the page's own grade (b5601/tintsum2.py's functions word for word:
three.js's ACES fit at exposure 1, gain 1.13, 0.93, 0.93, lift 0, saturation 1, sRGB) and not by sRGB's curve alone. No fit, no draw. sum3.py's own
head (the cells, the stored colours, unlit(), reads()) is run as it stands, with the base still's folder named vt95w_was (vt93_was is gone)."""
import numpy as np, re, sys, os
D = os.path.dirname(os.path.abspath(__file__)); ROOF = os.path.join(D, "..", "..", "b5288", "roof")
SRC = open(os.path.join(ROOF, "sum3.py")).read(); assert SRC.count("/vt93_was/") == 1; SRC = SRC.replace("/vt93_was/", "/vt95w_was/")
ns = {}; exec(SRC[:SRC.index("def line(")], ns); POSE, CA, unlit, reads, glbcol, W = (ns[k] for k in ("POSE", "CA", "unlit", "reads", "glbcol", "W"))
MI = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]]); MO = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
GAIN = np.array([1.13, 0.93, 0.93]); a_, c_, d_, e_, g_ = 0.0245786, 0.000090537, 0.983729, 0.4329510, 0.238081
def fit(v): return (v * (v + a_) - c_) / (v * (d_ * v + e_) + g_)
def unfit(y): A = 1 - d_ * y; B = a_ - e_ * y; C = -(c_ + g_ * y); return (-B + np.sqrt(np.maximum(B * B - 4 * A * C, 0))) / (2 * A)
def to_srgb(c): return np.where(c >= 0.0031308, 1.055 * np.power(np.maximum(c, 0), 1 / 2.4) - 0.055, c * 12.92)
def from_srgb(s): return np.where(s >= 0.04045, np.power((s + 0.055) / 1.055, 2.4), s / 12.92)
def back(P): c = from_srgb(P / 255.0) / GAIN; y = c @ np.linalg.inv(MO).T; return (unfit(np.clip(y, 0, 0.999)) @ np.linalg.inv(MI).T) * 0.6
def fwd(X): c = np.clip(fit((X / 0.6) @ MI.T) @ MO.T, 0, 1) * GAIN; return np.round(np.clip(to_srgb(np.clip(c, 0, 1)), 0, 1) * 255)
def opening(p): sh = POSE[p]["sh"]; return sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32
def summed(p, col):
    d = POSE[p]; Ua = unlit(p, CA); Ub = unlit(p, col); ratio = np.where(Ua > 1e-9, Ub / np.maximum(Ua, 1e-9), 1.0)
    return fwd(back(d["A"]) * ratio)
def both(col): return {p: reads(p, summed(p, col)) for p in ("laugh", "wide")}
def show(nm, col, r):
    a, b = r["laugh"], r["wide"]; full = int((col[6165:6208] >= 255).any(1).sum())
    print(f"{nm}: (g1) rows at the full value {full} (limit 2); the laugh: middle luma {a['mid']:.4f} (limit 41.4488), under 35 {a['u35']} ({a['u35'] / a['n']:.4f}; limit 0.2589), under 70 {a['u70']} ({a['u70'] / a['n']:.4f}; limit 0.8274), "
          f"(h3) {a['h3']} (limit 19), lining {a['lin']:.1f} under tongue {a['tongue']:.1f}; the widest speech: middle luma {b['mid']:.4f} (limit 42.6614), under 35 {b['u35']} ({b['u35'] / b['n']:.4f}; limit 0.1297), "
          f"under 70 {b['u70']} ({b['u70'] / b['n']:.4f}; limit 0.7306), (d1) D {b['D']:.4f} ({b['Dparts'][0]:.1f} over {b['Dparts'][1]:.1f}; limit 0.8682), lining {b['lin']:.1f} under tongue {b['tongue']:.1f}")
# the drawn reads, from sum3.linear.out's own print (the drawn stills of VT93r and VT92r are no longer in shared memory)
PR = open(os.path.join(ROOF, "sum3.linear.out")).read().split("\n"); DRAWN = {}
for i, ln in enumerate(PR):
    m = re.search(r"the drawn still reads: the laugh middle ([\d.]+), under 35 (\d+), under 70 (\d+), \(h3\) (\d+); the widest middle ([\d.]+), under 35 (\d+), under 70 (\d+), D ([\d.]+)", ln)
    if m: DRAWN[PR[i - 1].split(":")[0].split(" ")[0]] = [float(x) for x in m.groups()]
assert set(DRAWN) == {"ad91a0d7", "VT93r", "VT92r"}, DRAWN
print("sum5.py: the roof sum's check with the page's grade backward and forward (BARS_s5.md)")
ok0 = True; vals = []
for p in ("laugh", "wide"):
    r = reads(p, POSE[p]["A"]); vals += [round(r["mid"], 4), r["u35"], r["u70"], r["h3"] if p == "laugh" else round(r["D"], 4)]
want = DRAWN["ad91a0d7"]; ok0 = all(abs(a - b) < 5e-5 for a, b in zip(vals, want))
print(f"(S0) the base still vt95w_was reads {vals}; sum3.linear.out's print of ad91a0d7's drawn still {want}: {'MET' if ok0 else 'NOT MET: STOPPED, no sum'}")
if not ok0: sys.exit(3)
ok1 = True
for p in ("laugh", "wide"):
    A = POSE[p]["A"]; op = opening(p); e = np.abs(fwd(back(A)) - A)[op]; n1 = int((e.max(1) > 1).sum()); ok1 &= n1 == 0
    print(f"(S1) {p}: the grade backward then forward on the opening's {int(op.sum())} px: px off by over 1 level in a channel {n1}, off by 1 {int((e.max(1) == 1).sum())}, the greatest {e.max():.0f}; px of the opening with a channel at 0 in the still: {int((A[op].min(1) <= 0).sum())}")
print(f"(S1): {'MET' if ok1 else 'NOT MET'}")
ok2 = True
for nm, path in (("VT93r", "/dev/shm/mi/vt93/VT93r/vince-head.rough.glb"), ("VT92r", "/dev/shm/mi/vt92/VT92r/vince-head.rough.glb")):
    col = glbcol(path)[0]; r = both(col); show(f"{nm}, SUMMED", col, r); d = DRAWN[nm]; a, b = r["laugh"], r["wide"]
    m1, m2, m3 = a["mid"] - d[0], a["h3"] - int(d[3]), b["D"] - d[7]; good = abs(m1) <= 0.5 and m2 == 0 and abs(m3) <= 0.01; ok2 &= good
    print(f"   the drawn still read (sum3.linear.out): the laugh middle {d[0]:.4f}, under 35 {int(d[1])}, under 70 {int(d[2])}, (h3) {int(d[3])}; the widest middle {d[4]:.4f}, under 35 {int(d[5])}, under 70 {int(d[6])}, D {d[7]:.4f}")
    print(f"   (S2) {nm}: the laugh's middle luma {m1:+.4f} (limit 0.5): {'in' if abs(m1) <= 0.5 else 'OUT'}; (h3) {m2:+d} px (limit 0): {'in' if m2 == 0 else 'OUT'}; D {m3:+.4f} (limit 0.01): {'in' if abs(m3) <= 0.01 else 'OUT'}. "
          f"Beside, no bar: under 35 {a['u35'] - int(d[1]):+d} and {b['u35'] - int(d[5]):+d} px; under 70 {a['u70'] - int(d[2]):+d} and {b['u70'] - int(d[6]):+d} px; the widest's middle {b['mid'] - d[4]:+.4f}")
print(f"(S2): {'MET: all six inside' if ok2 else 'NOT MET: the sum gives NO FORECAST; no table, no second model'}")
if not ok2: sys.exit(0)
print("THE TABLE (each number a FORECAST by this sum; ad91a0d7's colours with row 6207 alone times k, 8-bit, held at 255; no key is named, no fit is made):")
show("k 1 (ad91a0d7 itself)", CA, both(CA))
for k in (1.25, 1.5, 2, 3, 4, 6, 8):
    col = CA.copy(); col[6207] = np.clip(np.round(CA[6207] * k), 0, 255); show(f"k {k:g} (row 6207 stores {tuple(int(v) for v in col[6207])}; was {tuple(int(v) for v in CA[6207])})", col, both(col))
