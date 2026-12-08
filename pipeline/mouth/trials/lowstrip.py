#!/usr/bin/env python3
"""lowstrip.py <head.glb> <shape=weight,...> [--col 0.5] [--elev 0] [--h 0.2] [--to 6] [--ref 0.75]: B3893 (2), no draw. In a pose, by columns of --col mm
across the mouth, seen level from before (or from --elev degrees over the level: v = y cos e - z sin e), what share of the upper row's seen width the
lower teeth's seen strip takes, for each raise of the lower row (all of _PART 2, straight up) and for each drop of the lower lip's rim (the lip's crest,
straight down), in steps of 0.5 mm up to --to.
The lines, each the edge of its triangles in the column: the upper lip's rim and the lower lip's crest: of the skin triangles whose middle at rest lies from 25 mm
under to 20 mm over the mouth's line, those that jawOpen carries by half its greatest step or less are the upper lip's (the rim: their lowest v), the
others the lower lip's (the crest: their highest v); cheeks beside the corners fall in one or the other, so the back teeth they cover are not counted, the upper row's tips (lowest v of _PART 1), the lower row's tops (highest v
of _PART 2). The mouth's line is lowtops.py's. A column of the upper row is seen where its tips hang under the rim by --h mm or more and the crest does
not stand over the rim. A column of the lower strip is seen where the lower tops stand --h mm or more over the crest inside the window (crest up to the
upper tips where they hang under the rim, else up to the rim). --h 0.2 mm is about one px of the film's front cell (the upper row's width in mm over
its 270 px is printed). Also printed: the rows' nearest approach at rest with the lower row raised (a raise that brings it under 0 crosses the upper
row), and at the pose the room between the lower tops and the upper tips. Reads the file only."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
spec = importlib.util.spec_from_file_location('lowtops_read', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lowtops.py'))
src_txt = open(spec.origin).read().replace('\nmain()\n', '\n'); ns = {}; exec(compile(src_txt, spec.origin, 'exec'), ns); read = ns['read']
def opt(name, d): return float(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else d
def main():
    src = sys.argv[1]; wts = {k: float(v) for k, v in (kv.split('=') for kv in sys.argv[2].split(','))}
    col, elev, h, to, ref = opt('--col', 0.5), opt('--elev', 0.0), opt('--h', 0.2), opt('--to', 6.0), opt('--ref', 0.75)
    R, P, part, F, jaw, miss = read(src, wts); e = np.radians(elev); ce, se = np.cos(e), np.sin(e)
    X = P[:, 0] * 1000; V = (P[:, 1] * ce - P[:, 2] * se) * 1000
    up, lo = part == 1, part == 2; line = (R[up, 1].min() + R[lo, 1].max()) / 2; zback = P[lo, 2].min(); near = (np.abs(P[:, 0]) < 0.06) & (P[:, 2] > zback) & (part == 0)
    cy = R[F, 1].mean(axis=1); nearF = near[F].all(axis=1)
    share = jaw[:, 1] / jaw[part == 0, 1].min(); fs = share[F].mean(axis=1); inband = nearF & (cy > line - 0.025) & (cy < line + 0.020)
    FLo = F[inband & (fs > 0.5)]; FUp = F[inband & (fs <= 0.5)]
    x0 = -45.0; n = int(90 / col); xc = x0 + (np.arange(n) + 0.5) * col
    def edge_line(tris, hi):
        out = np.full(n, -1e9 if hi else 1e9)
        for a, b in ((0, 1), (1, 2), (2, 0)):
            A, B = tris[:, a], tris[:, b]
            for i, j in zip(A, B):
                xa, xb = X[i], X[j]
                if xa > xb: i, j, xa, xb = j, i, xb, xa
                c0, c1 = int(np.ceil((xa - x0) / col - 0.5)), int(np.floor((xb - x0) / col - 0.5))
                if c1 < c0 or c1 < 0 or c0 >= n: continue
                c = np.arange(max(c0, 0), min(c1, n - 1) + 1); t = (xc[c] - xa) / (xb - xa) if xb > xa else np.zeros(len(c)); v = V[i] + t * (V[j] - V[i])
                out[c] = np.maximum(out[c], v) if hi else np.minimum(out[c], v)
        return out
    def tris_of(mask, k=3): return F[mask[F].sum(axis=1) >= k]
    topL = edge_line(tris_of(lo), True); tipU = edge_line(tris_of(up), False); crest = edge_line(FLo, True); rim = edge_line(FUp, False)
    hasL, hasU, hasC, hasR = topL > -1e8, tipU < 1e8, crest > -1e8, rim < 1e8
    openc = hasC & hasR & (rim > crest); seenU = hasU & hasR & hasC & (rim - tipU >= h) & (rim > crest) & (rim - np.maximum(tipU, crest) >= h); WU = seenU.sum() * col
    print(f"{src}: {len(R)} points; shapes the file lacks: {miss or 'none'}; view {elev:g} deg over the level; columns of {col:g} mm; a thing is seen from {h:g} mm")
    print(f"  the pose: " + ", ".join(f"{k} {v:g}" for k, v in wts.items()))
    midc = np.abs(xc) < 8; print(f"  check against the faces' reader (its lip gap at this pose, the middle |x| < 8 mm): rim over crest here, the middle columns' mean {np.mean((rim - crest)[midc]):.2f} mm, least {np.min((rim - crest)[midc]):.2f}")
    print(f"  the lips' triangles taken: upper {len(FUp)}, lower {len(FLo)}; the mouth open (rim over crest) across {openc.sum() * col:.1f} mm, x {xc[openc].min():+.1f} to {xc[openc].max():+.1f}" if openc.any() else "  the mouth is not open in any column")
    if not seenU.any(): print("  no column of the upper row is seen"); return
    print(f"  the upper row seen across {WU:.1f} mm (x {xc[seenU].min():+.1f} to {xc[seenU].max():+.1f}); over the film front cell's 270 px that is {WU / 270:.3f} mm a px")
    both = hasL & hasC & openc
    m = (topL - crest)[both]; print(f"  lower tops against the crest, the columns where the mouth is open and the lower row stands ({both.sum() * col:.1f} mm): least {m.min():+.2f}, median {np.median(m):+.2f}, greatest {m.max():+.2f} mm (plus = over the crest)")
    bu = hasL & hasU; g = (tipU - topL)[bu]; print(f"  room between the lower tops and the upper tips at the pose: least {g.min():.2f}, median {np.median(g):.2f} mm")
    def strip(raise_, drop):
        c2 = crest - drop; t2 = topL + raise_ * ce; win = np.where(hasU & (tipU < rim), np.maximum(tipU, c2), rim)
        winok = hasC & hasR & (rim > c2); seen = hasL & winok & (np.minimum(t2, win) - c2 >= h)
        hts = (np.minimum(t2, win) - c2)[seen]; return seen.sum() * col, (float(np.median(hts)) if seen.any() else 0.0), seen
    # the rows' nearest approach at rest, lower row raised
    RU, RL = R[up] * 1000, R[lo] * 1000
    def approach(d):
        Q = RL + np.array([0, d, 0]); best = 1e9
        for k in range(0, len(Q), 500): best = min(best, float(np.sqrt(((Q[k:k + 500, None, :] - RU[None, :, :]) ** 2).sum(-1)).min()))
        return best
    print(f"  at rest: the rows' nearest approach {approach(0):.2f} mm; lower row's highest top y {RL[:, 1].max():.2f}, upper row's lowest tip y {RU[:, 1].min():.2f} (the lower over the upper by {RL[:, 1].max() - RU[:, 1].min():+.2f} mm); front z upper {RU[:, 2].max():.1f}, lower {RL[:, 2].max():.1f}")
    print("  | mm | raise of the lower row: strip mm, share of the upper row, median height mm, rows' approach at rest mm | drop of the lip's rim: strip mm, share, median height mm |")
    steps = np.arange(0, to + 1e-9, 0.5); first = {'raise': {}, 'drop': {}}
    for d in steps:
        a = strip(d, 0); b = strip(0, d)
        print(f"  | {d:3.1f} | {a[0]:5.1f}, {a[0] / WU:5.3f}, {a[1]:4.2f}, {approach(d):5.2f} | {b[0]:5.1f}, {b[0] / WU:5.3f}, {b[1]:4.2f} |")
    for name, fn in (('raise of the lower row', lambda d: strip(d, 0)), ('drop of the lip\'s rim', lambda d: strip(0, d))):
        outs = []
        for goal in (0.25, 0.50, ref):
            dd = next((d for d in np.arange(0, 12.001, 0.05) if fn(d)[0] / WU >= goal), None); outs.append(f"{goal:g} at {dd:.2f} mm" if dd is not None else f"{goal:g} not reached by 12 mm")
        gr = max(fn(d)[0] / WU for d in np.arange(0, 12.001, 0.25)); print(f"  least {name} for a share of " + "; ".join(outs) + f"; the greatest share up to 12 mm: {gr:.3f}")
    if '--plot' in sys.argv:
        import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
        fig, ax = plt.subplots(figsize=(11, 5.2), dpi=110); w = (xc > -42) & (xc < 42)
        def ln(arr, ok, **k): ax.plot(xc[w & ok], arr[w & ok], **k)
        ln(rim, hasR, color='#b03030', lw=1.6, label="upper lip's rim"); ln(crest, hasC, color='#d06060', lw=1.6, ls='--', label="lower lip's crest")
        ln(tipU, hasU, color='#303030', lw=1.2, label="upper row's tips"); ln(topL, hasL, color='#2050c0', lw=1.4, label="lower row's tops as they stand")
        for d, c in ((1.05, '#60a0e0'), (2.75, '#30b070'), (3.35, '#e09020')): ln(topL + d * ce, hasL, color=c, lw=1.0, label=f"lower tops raised {d:g} mm")
        ax.set_xlabel("x, mm (the head's own; Sal's left to the right)"); ax.set_ylabel("height in the view, mm"); ax.set_ylim(np.nanmin(topL[w & hasL]) - 3, np.nanmax(rim[w & hasR & (np.abs(xc) < 30)]) + 3)
        ax.set_title(f"{sys.argv[sys.argv.index('--title') + 1] if '--title' in sys.argv else os.path.basename(src)}: the laugh's peak from the file, view {elev:g} deg over the level; no draw", fontsize=10)
        ax.grid(alpha=0.3); ax.legend(fontsize=8, loc='center', ncol=2, bbox_to_anchor=(0.45, 0.42)); fig.tight_layout(); fig.savefig(sys.argv[sys.argv.index('--plot') + 1]); print('  plot ' + sys.argv[sys.argv.index('--plot') + 1])
    s0 = strip(0, 0)[2]; print(f"  as it stands: strip columns at x " + (", ".join(f"{x:+.1f}" for x in xc[s0]) if s0.any() else "none"))
main()
