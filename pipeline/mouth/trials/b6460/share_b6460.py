# share_b6460.py — B6460 (2)(ii): the share of the paint at each of the 5 px, by sum. Opens no still. Reads the grade's lines from sum_b6435.py.
import numpy as np, re
src = open("/dev/shm/mi/b6435/sum_b6435.py").read().split("\n")
keep = [l for l in src[32:45] if re.match(r"^(def (s2l|l2s|fit|shown|px)\b|IN\s*=|OUT\s*=|GAIN\s*=|[A-Z_0-9]+\s*=)", l) or l.startswith("    c=")]
print("the grade's lines taken (sum_b6435.py lines 33 to 45):"); [print("   ", l[:200]) for l in keep]
ns = {"np": np}; exec("\n".join(keep), ns); shown = ns["shown"]
def back(target):  # linear light whose shown() is the target, by Newton with a numeric slope
    t = np.asarray(target, float); c = (t / 255.0) ** 2.2 * 0.6
    for _ in range(80):
        f = shown(c) - t
        if np.abs(f).max() < 1e-7: break
        J = np.zeros((3, 3))
        for j in range(3):
            d = np.zeros(3); d[j] = 1e-6; J[:, j] = (shown(c + d) - shown(c - d)) / 2e-6
        c = np.maximum(c - np.linalg.solve(J, f), 1e-9)
    return c, float(np.abs(shown(c) - t).max())
full = shown(np.array([0.0, 1.0, 0.0])); print("full paint (0, 1, 0) by the sum shows", np.round(full, 1).tolist(), "| the stills' full paint reads about (156, 221, 86)")
gl, e = back([156, 221, 86]); print("  the stills' full paint back in linear:", np.round(gl, 3).tolist(), "left over", round(e, 6))
PX = [("c2_seat_r20 (504, 545)", "lining", [103, 70, 57], [117, 164, 70]), ("c3_seat_l20 (497, 527)", "lining", [70, 41, 33], [85, 156, 45]), ("c3_seat_l20 (502, 562)", "lining", [113, 80, 67], [125, 167, 80]),
      ("c3_seat_l20 (528, 556)", "lower teeth", [177, 135, 104], [122, 165, 72]), ("c4_draws_seat (540, 566)", "lower teeth", [157, 119, 90], [109, 163, 66])]
for name, part, plain, painted in PX:
    a, ea = back(plain); b, eb = back(painted); D = b - a
    print(f"\n{name} {part}: plain {plain} -> linear {np.round(a, 4).tolist()}; painted {painted} -> linear {np.round(b, 4).tolist()} (left over {max(ea, eb):.1e})")
    print(f"   D = painted - plain = {np.round(D, 4).tolist()}")
    for k in (1, 2, 3, 4):
        s = k / 4; partc = np.array([0, 1.0, 0]) - D / s  # the colour the k points held in the plain still, if k of 4 points turned to (0,1,0)
        mixc = (b - s * np.array([0, 1.0, 0])) / (1 - s) if k < 4 else None  # the other points' colour, if the px is s green + (1-s) of something
        ok = bool((partc > -0.01).all())
        print(f"   if {k} of 4 points turned green: those points held {np.round(partc, 3).tolist()} in the plain still ({'can be' if ok else 'cannot be: a channel under 0'})" + (f"; the other {4-k} hold {np.round(mixc, 3).tolist()} -> would show {np.floor(shown(np.maximum(mixc, 0)) + 0.5).astype(int).tolist()}" if mixc is not None else ""))
    # the one-number share by screen values (m4)
    gr = lambda c: c[1] - c[0]
    print(f"   by screen values, (G-R of painted - G-R of plain) / (65 - G-R of plain): {(gr(painted) - gr(plain)) / (65 - gr(plain)):.3f}")
