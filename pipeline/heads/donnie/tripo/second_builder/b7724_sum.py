"""B7724 3: a HAND SUM, not a run of the test and not a run of paint_tone.py.
From the mouth-tone test's own prints under X1 (B7718's start, /dev/shm/s1/b7718/vitest.log, typed below) it finds
ONE chin paint (r, g, b) per tier that gives the three printed numbers (paint lum, drawn lum, picture lum) under
X1's grade with grade share 1, by paint_tone.py's own sums (lum weights 0.2126, 0.7152, 0.0722; sRGB; each channel
cut at 1), then draws that paint with another grade. The prints are MEDIANS over the chin's points, so one paint
standing for them is an ASSUMPTION; the band in the paper is set wider than the sum for it.
  python3 -B b7724_sum.py            the page's grade
  python3 -B b7724_sum.py least      also: the least change of X1's grade that by this sum holds 0.96 on rough upper
  python3 -B b7724_sum.py norm       also: the least change by the root of the summed squares, green and blue lowered
                                     together in steps of 0.001 (red is cut at 1 and moves nothing down to 1.397)
"""
import sys
import numpy as np
W = np.array([0.2126, 0.7152, 0.0722])
X1 = np.array([1.728, 2.678, 2.462]); PAGE = np.array([1.92, 2.48, 2.28])
PRINTS = {"rough": dict(paint=0.3966, drawn=0.9131, pic=238.7, upper=225.6, lower=237.0),
          "film": dict(paint=0.396, drawn=0.9117, pic=238.7, upper=232.2, lower=244.3)}


def picture(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def piclum(p, grade):
    return float(picture(p * grade) @ W) * 255


def solve(pr):
    best = None
    for r in np.arange(0.30, 0.95, 0.0001):
        # two lines in g, b: the paint's lum and the drawn lum under X1
        a = np.array([[W[1], W[2]], [W[1] * X1[1], W[2] * X1[2]]])
        y = np.array([pr["paint"] - W[0] * r, pr["drawn"] - W[0] * X1[0] * r])
        g, b = np.linalg.solve(a, y)
        if g <= 0 or b <= 0:
            continue
        p = np.array([r, g, b]); miss = abs(piclum(p, X1) - pr["pic"])
        if best is None or miss < best[0]:
            best = (miss, p)
    return best


out = {}
for tier, pr in PRINTS.items():
    miss, p = solve(pr); out[tier] = p
    chin_page = piclum(p, PAGE); chin_x1 = piclum(p, X1)
    print(f"{tier}: one chin paint {p.round(4).tolist()}, miss of the picture lum {miss:.2f}; r - b {p[0]-p[2]:.3f}")
    print(f"  drawn under X1 {(p*X1).round(3).tolist()}; as the page stands {(p*PAGE).round(3).tolist()}")
    print(f"  chin picture lum: X1 {chin_x1:.1f} (printed {pr['pic']}); the page's grade {chin_page:.1f}")
    for row in ("upper", "lower"):
        print(f"  {row}: under X1 {pr[row]/chin_x1:.3f} (printed lum {pr[row]}); as the page stands {pr[row]/chin_page:.3f}")
if len(sys.argv) > 1 and sys.argv[1] == "least":
    p = out["rough"]; need = PRINTS["rough"]["upper"] / 0.96
    print(f"rough upper holds 0.96 where the chin's picture lum is {need:.1f} or less")
    for t in np.arange(0, 1.0001, 0.001):
        g = X1 + t * (PAGE - X1)
        if piclum(p, g) <= need:
            print(f"along the line from X1 to the page's grade: the first step that holds is {t:.3f} of the way: {g.round(3).tolist()}, chin {piclum(p, g):.1f}, ratio {PRINTS['rough']['upper']/piclum(p, g):.4f}")
            break
    for k, name in enumerate(("red", "green", "blue")):
        hit = None
        for v in np.arange(X1[k], 0.5, -0.001):
            g = X1.copy(); g[k] = v
            if piclum(p, g) <= need:
                hit = (v, g); break
        print(f"{name} alone lowered from {X1[k]}: " + (f"holds at {hit[0]:.3f}: {hit[1].round(3).tolist()}" if hit else "does not hold down to 0.5"))
if len(sys.argv) > 1 and sys.argv[1] == "norm":
    p = out["rough"]; need = PRINTS["rough"]["upper"] / 0.96; best = None
    for dg in np.arange(0, 0.2, 0.001):
        for db in np.arange(0, 0.4, 0.001):
            g = X1 - np.array([0, dg, db])
            if piclum(p, g) <= need:
                n = (dg * dg + db * db) ** 0.5
                if best is None or n < best[0]:
                    best = (n, g)
                break
    n, g = best
    print(f"least by the root of summed squares: {g.round(3).tolist()}, change {n:.3f}; chin {piclum(p, g):.2f}; rough upper {PRINTS['rough']['upper']/piclum(p, g):.4f}")
    for tier in ("rough", "film"):
        for row in ("upper", "lower"):
            print(f"  {tier} {row} under it {PRINTS[tier][row]/piclum(out[tier], g):.3f}")
    g = X1.copy(); g[1] = 2.546
    for tier in ("rough", "film"):
        for row in ("upper", "lower"):
            print(f"  green alone 2.546: {tier} {row} {PRINTS[tier][row]/piclum(out[tier], g):.4f}")
    print(f"red is cut at 1 on rough down to a grade of {1/p[0]:.3f}")
