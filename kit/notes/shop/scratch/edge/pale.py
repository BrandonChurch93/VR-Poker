# B5099 (3): the broken pale line 1 px wide on the rim's outline: counted with the flare's draws on (all) and off (bare).
import numpy as np
from PIL import Image
def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
ld = lambda tag, tier, tick, n: np.asarray(Image.open(f"/dev/shm/edge/rim.{tag}.{tier}.{tick}.{n}.png").convert("RGB"), dtype=np.float64)
def pale(L):
    # ka7's rule: 30 Lum or more over the px 2 to its left and 20 or more over both px 2 and 3 to its right
    P = np.zeros(L.shape, bool)
    P[:, 2:-3] = (L[:, 2:-3] - L[:, :-5] >= 30) & (L[:, 2:-3] - L[:, 4:-1] >= 20) & (L[:, 2:-3] - L[:, 5:] >= 20)
    return P
for group, tier, tick in ((1, "film", 950), (3, "film", 1500), (2, "rough", 1200), (4, "rough", 950), (5, "rough", 1500)):
    A, B, NR = ld("ring", tier, tick, "all"), ld("ring", tier, tick, "bare"), ld("ring", tier, tick, "norail")
    rail = np.abs(B - NR).max(-1) > 0
    la, lb = lum(A), lum(B)
    pa, pb = pale(la), pale(lb)
    rows = range(586, 765)
    out = {}
    for y in rows:
        xs = np.nonzero(rail[y, 900:])[0]
        if len(xs): out[y] = 900 + xs.max()
    on = lambda P: [y for y, x in out.items() if P[y, x] or P[y, x + 1]]
    ra, rb = on(pa), on(pb)
    both = sorted(set(ra) & set(rb))
    la_on = [la[y, out[y] + (0 if pa[y, out[y]] else 1)] for y in ra]
    lb_on = [lb[y, out[y] + (0 if pb[y, out[y]] else 1)] for y in rb]
    print(f"group {group} {tier} tick {tick}: the rail's last px on the right taken in {len(out)} of the rows 586-764 (x {min(out.values())} to {max(out.values())}); rows with a pale px on the outline or the next: as it stands {len(ra)} (mean Lum {np.mean(la_on) if la_on else 0:.1f}), with the flare's draws off {len(rb)} (mean Lum {np.mean(lb_on) if lb_on else 0:.1f}); the same rows in both {len(both)}; only as it stands {len(set(ra) - set(rb))}, only with the draws off {len(set(rb) - set(ra))}")
    print(f"   whole frame, px by the same rule: as it stands {int(pa.sum())}, with the draws off {int(pb.sum())}, the same px in both {int((pa & pb).sum())}; rows 445-764 alone: {int(pa[445:].sum())}, {int(pb[445:].sum())}, {int((pa & pb)[445:].sum())}; px that differ at all between the two stills {int((np.abs(A - B).max(-1) > 0).sum())}")
print()
for group, tier, tick in ((1, "film", 950), (3, "film", 1500), (4, "rough", 950), (5, "rough", 1500)):
    T, C, S = (lum(ld(t, tier, tick, "all")) for t in ("ring", "ray", "stands"))
    m = (np.minimum(C, S) - T >= 1.0)
    ys, xs = np.nonzero(m)
    print(f"group {group} {tier} tick {tick}: the trial darker than both others by 1.0 Lum or more: {int(m.sum())} px" + (f"; rows {ys.min()}-{ys.max()}, cols {xs.min()}-{xs.max()}; greatest {float((np.minimum(C, S) - T)[m].max()):.1f} Lum; places (x,y) {[(int(x), int(y)) for x, y in zip(xs, ys)][:24]}" if m.sum() else ""))
print()
for group, tier, tick in ((1, "film", 950), (2, "rough", 1200)):
    B, NR = ld("ring", tier, tick, "bare"), ld("ring", tier, tick, "norail")
    rail = np.abs(B - NR).max(-1) > 0
    lb, ln = lum(B), lum(NR)
    pb = pale(lb)
    k_on = k_next = 0; rows = []
    for y in range(586, 765):
        xs = np.nonzero(rail[y, 900:])[0]
        if not len(xs): continue
        x = 900 + xs.max()
        if pb[y, x]: k_on += 1; rows.append((y, x, round(lb[y, x]), round(ln[y, x]), [int(v) for v in B[y, x]]))
        elif pb[y, x + 1]: k_next += 1; rows.append((y, x + 1, round(lb[y, x + 1]), round(ln[y, x + 1]), [int(v) for v in B[y, x + 1]]))
    print(f"group {group} {tier} tick {tick}, the flare's draws off: pale px that are the rail's own last px {k_on}, the next px beyond {k_next}; (row, x, Lum, Lum with the rail left out, R G B): {rows[:8]}")
