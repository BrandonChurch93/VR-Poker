# dealhand_clear.py <tree tag: 0674f2d5 or 61985a33>: by sums alone, no page: the least move of each resting hand of
# the player that leaves, on seeds 2, 3, 5 and 8 together, (a) no card-tick of his five dealt cards with one of the
# nine points between faces of the hand and (b) no card at rest with a point under a face of it.
# Roads: first a raster of each hand from above, 0.5 mm a cell, with the lowest and the highest face over each cell,
# searched over moves of whole mm to 200 mm each way along x and z; then the found move is read again, exactly, face
# by face (dealhand_shift.py's own sum), the raster's passes nearest first, until one reads 0 and 0; that move is
# read again at 1 mm less along the same line. The raster can miss a sliver at a hand's edge; the face-by-face read decides.
# The cards' places: the no-browser dumps (zz_dealdump); the landing places and the hands' faces: the .hand.json
# files of the landing ticks (still-file.hand.mjs). Not reckoned: a hand turned, lifted or in another pose, the
# tracked hand, a card's edge between the nine points.
import sys, json, glob, re
import numpy as np
T = sys.argv[1]; H = "/home/user/see/hand"; W = "/tmp/words"; CARD = (0.0635, 0.089)
def dump_of(s): return f"{W}/dump5300.{T}.s{s}.txt" if s != 3 else (f"{W}/dump12k.before.0674f2d5.txt" if T == "0674f2d5" else f"{W}/dump12k.after.61985a33.txt")
def json_of(s): return sorted(glob.glob(f"{H}/see.scan.tick4*.a.{T if not (T == '0674f2d5' and s == 3) else '61985a33'}.s{s}.rough.png.hand.json"))[0]
P = []  # rows: seed, tick, card index, x, y, z (m), is landing
for s in (2, 3, 5, 8):
    ways = {}; at = {}
    for l in open(dump_of(s)):
        w = l.split()
        if len(w) < 16 or int(w[0]) > 5300: continue
        at[(int(w[0]), w[1])] = [float(x) for x in w[5:13]]
        if w[2] == 'goes' and w[4] == 'deal': ways.setdefault(w[1], []).append((int(w[0]), float(w[7])))
    mine = {c: (v[0][0] - 1, v[-1][0] + 1) for c, v in ways.items() if v[-1][1] > 300}
    hj = json_of(s)
    for ci, (c, (a, b)) in enumerate(sorted(mine.items(), key=lambda kv: kv[1])):
        for t in range(a, b + 1):
            r = at.get((t, c))
            if r is None and t == b:
                m = json.load(open(re.sub(r"tick\d+", f"tick{b}", hj)))["cards"][c]["m"]; r = [m[12] * 1000, m[13] * 1000, m[14] * 1000, m[0], m[2], m[8], m[10], m[5]]
            if r is None: continue
            x, y, z, e0, e2, e8, e10, e5 = r
            for i in (-1, 0, 1):
                for k in (-1, 0, 1):
                    P.append((s, t, ci, x / 1000 + e0 * i * CARD[0] / 2 + e8 * k * CARD[1] / 2, y / 1000, z / 1000 + e2 * i * CARD[0] / 2 + e10 * k * CARD[1] / 2, t == b))
P = np.array(P, dtype=np.float64)
j = json.load(open(json_of(2)))
tri = {s: np.array(j["world"][s], dtype=np.float64).reshape(-1, 3, 3) for s in ("left", "right")}
R = 0.0005
def raster(Tr):
    x0, z0 = Tr[:, :, 0].min() - R, Tr[:, :, 2].min() - R
    nx, nz = int((Tr[:, :, 0].max() - x0) / R) + 3, int((Tr[:, :, 2].max() - z0) / R) + 3
    lo = np.full((nx, nz), np.inf); hi = np.full((nx, nz), -np.inf)
    for a, b, c in Tr:
        i0, i1 = int((min(a[0], b[0], c[0]) - x0) / R), int((max(a[0], b[0], c[0]) - x0) / R) + 1
        k0, k1 = int((min(a[2], b[2], c[2]) - z0) / R), int((max(a[2], b[2], c[2]) - z0) / R) + 1
        gx, gz = np.meshgrid(x0 + np.arange(i0, i1 + 1) * R, z0 + np.arange(k0, k1 + 1) * R, indexing="ij")
        d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2])
        if abs(d) < 1e-14: continue
        u = ((b[2] - c[2]) * (gx - c[0]) + (c[0] - b[0]) * (gz - c[2])) / d; v = ((c[2] - a[2]) * (gx - c[0]) + (a[0] - c[0]) * (gz - c[2])) / d
        inn = (u >= -1e-9) & (v >= -1e-9) & (1 - u - v >= -1e-9)
        y = u * a[1] + v * b[1] + (1 - u - v) * c[1]
        sl = (slice(i0, i1 + 1), slice(k0, k1 + 1))
        lo[sl] = np.where(inn, np.minimum(lo[sl], y), lo[sl]); hi[sl] = np.where(inn, np.maximum(hi[sl], y), hi[sl])
    return x0, z0, lo, hi
def exact(Tr, pts):
    """Per point: (between faces, a face above)."""
    a, b, c = Tr[:, 0], Tr[:, 1], Tr[:, 2]
    d = (b[:, 2] - c[:, 2]) * (a[:, 0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (a[:, 2] - c[:, 2]); ok = np.abs(d) > 1e-14; dd = np.where(ok, d, 1)
    out = []
    for p in pts:
        u = ((b[:, 2] - c[:, 2]) * (p[0] - c[:, 0]) + (c[:, 0] - b[:, 0]) * (p[2] - c[:, 2])) / dd; v = ((c[:, 2] - a[:, 2]) * (p[0] - c[:, 0]) + (a[:, 0] - c[:, 0]) * (p[2] - c[:, 2])) / dd
        inn = ok & (u >= 0) & (v >= 0) & (1 - u - v >= 0); y = u[inn] * a[inn, 1] + v[inn] * b[inn, 1] + (1 - u[inn] - v[inn]) * c[inn, 1]
        out.append((bool((y > p[1]).any() and (y < p[1]).any()), bool((y > p[1]).any())))
    return np.array(out)
def tally(Tr, dx, dz):
    M = Tr.copy(); M[:, :, 0] += dx; M[:, :, 2] += dz
    near = (P[:, 3] > M[:, :, 0].min()) & (P[:, 3] < M[:, :, 0].max()) & (P[:, 5] > M[:, :, 2].min()) & (P[:, 5] < M[:, :, 2].max())
    e = np.zeros((len(P), 2), bool); e[near] = exact(M, P[near][:, [3, 4, 5]]) if near.any() else e[near]
    through = len({(r[0], r[1], r[2]) for r, q in zip(P, e) if q[0]}); under = len({(r[0], r[2]) for r, q in zip(P, e) if q[1] and r[6]})
    return through, under
g = np.arange(-200, 201) / 1000.0; DX, DZ = np.meshgrid(g, g, indexing="ij")
print(f"CLEAR tree {T}, seeds 2, 3, 5, 8 together: {len(P)} points of {len(P) // 9} card-ticks of 20 cards")
for s in ("left", "right"):
    x0, z0, lo, hi = raster(tri[s]); nx, nz = lo.shape
    bad = np.zeros(DX.shape, bool)
    for r in P:
        ix = np.round((r[3] - DX - x0) / R).astype(int); iz = np.round((r[5] - DZ - z0) / R).astype(int)
        ins = (ix >= 0) & (ix < nx) & (iz >= 0) & (iz < nz); ixc = np.clip(ix, 0, nx - 1); izc = np.clip(iz, 0, nz - 1)
        l, h = lo[ixc, izc], hi[ixc, izc]
        bad |= ins & (((l < r[4]) & (h > r[4])) | ((h > r[4]) & bool(r[6])))
    t0 = tally(tri[s], 0, 0)
    print(f"CLEAR the {s} hand as it rests: card-ticks through {t0[0]}, cards under at rest {t0[1]} (read face by face)")
    for what, sel in (("any way", np.ones(DX.shape, bool)), ("along x alone", DZ == 0), ("along z alone", DX == 0), ("outward along x and toward the player along z only", ((DX <= 0) if s == "left" else (DX >= 0)) & (DZ >= 0))):
        ok = ~bad & sel
        if not ok.any(): print(f"CLEAR the {s} hand, {what}: none within 200 mm"); continue
        d = np.where(ok, np.hypot(DX, DZ), 9); order = np.argsort(d, axis=None)[: int(ok.sum())][:800]
        found = None; tried = 0
        for o in order:
            k = np.unravel_index(o, d.shape); dx, dz, L = DX[k], DZ[k], d[k]; tried += 1
            at_ = tally(tri[s], dx, dz)
            if at_ == (0, 0): found = (dx, dz, L); break
        if not found: print(f"CLEAR the {s} hand, {what}: none found in the {tried} nearest moves the raster passes (to {d.flat[order[-1]] * 1000:.1f} mm)"); continue
        dx, dz, L = found; less = tally(tri[s], dx * (L - 0.001) / L, dz * (L - 0.001) / L) if L > 0 else None
        print(f"CLEAR the {s} hand, {what}: {L * 1000:.1f} mm (x {dx * 1000:+.0f}, z {dz * 1000:+.0f}), the nearest whole-mm move the raster passes that reads through 0 and under 0 face by face ({tried} moves read face by face, nearest first); at 1 mm less along the same line: through {less[0]}, under {less[1]}")
