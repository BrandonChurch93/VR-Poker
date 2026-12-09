#!/usr/bin/env python3
"""hwsink.py <head.glb> <weights> <lowstrip.py's --lines for that file and pose> <fit report json> [--scale 1.84]: B4603 (A), no draw, no fit, a print
to aim by. The lower row is parted into its teeth (lowtops.py's parting: triangles joined through points at one place at rest). For each tooth: its
middle x and z at rest in the head's mm, the piece's z of its middle (from the fit report's lowerBackSink.teethLoweredMm where the report names it, else
by the line through those: head z = a + scale * piece z), how far the standing fit sank it (the report), and over which columns its top is the row's top
at the laugh and how far that top stands over the lip's crest there (lowstrip.py's lines: level, from before, columns of 0.5 mm).
Then, with the fit's own form of sink (each tooth lowered whole by mm * s(t), t = (z - fromZ) / (toZ - fromZ) clipped to 0..1, s = t t (3 - 2 t); the
piece's mm, times scale in the head), for other values of fromZ (toZ and mm as they stand): each tooth's sink, the strip's seen width over the upper
row's seen width, its median and greatest height in mm and over the upper row's median seen height, its area over the upper row's. The sink is laid on
the posed row straight down; the lip is not touched. The table that counts is the fit's and the picture's."""
import sys, os, json, numpy as np
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lowtops.py'); ns = {}; exec(compile(open(T).read().replace('\nmain()\n', '\n'), 'lowtops.py', 'exec'), ns); read = ns['read']
src, w, lines, rep = sys.argv[1:5]; scale = float(sys.argv[sys.argv.index('--scale') + 1]) if '--scale' in sys.argv else 1.84
wts = {k: float(v) for k, v in (kv.split('=') for kv in w.split(','))}; R, P, part, F, jaw, miss = read(src, wts)
L = np.genfromtxt(lines, skip_header=1); x, rim, crest, tipU, topL = L.T; col = x[1] - x[0]; h = 0.2; n = len(x); x0 = x[0] - col / 2
lowF = F[(part[F] == 2).all(axis=1)]; pts = np.unique(lowF); key = {i: tuple(np.round(R[i] * 1e6).astype(int)) for i in pts}; par = {}
def find(a):
    while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
    return a
for t in lowF:
    k = [find(key[i]) for i in t]; par[k[1]] = k[0]; par[find(k[2])] = find(k[0])
teeth = {}
for i in pts: teeth.setdefault(find(key[i]), []).append(i)
teeth = sorted(teeth.values(), key=lambda Lt: P[Lt, 0].mean()); tooth_of = np.full(len(R), -1)
for k, Lt in enumerate(teeth): tooth_of[Lt] = k
X, Y = P[:, 0] * 1000, P[:, 1] * 1000
def top_line(tris):
    out = np.full(n, -1e9)
    for t in tris:
        xs, vs = X[t], Y[t]; c0, c1 = int(np.ceil((xs.min() - x0) / col - 0.5)), int(np.floor((xs.max() - x0) / col - 0.5))
        for c in range(max(c0, 0), min(c1, n - 1) + 1):
            xx = x[c]; hit = [vs[i] + (xx - xs[i]) / (xs[j] - xs[i]) * (vs[j] - vs[i]) for i, j in ((0, 1), (1, 2), (2, 0)) if (xs[i] - xx) * (xs[j] - xx) <= 0 and xs[i] != xs[j]]
            if len(hit) >= 2: out[c] = max(out[c], max(hit))
    return out
tops = np.array([top_line(lowF[tooth_of[lowF[:, 0]] == k]) for k in range(len(teeth))])
rp = json.load(open(rep))['lowerBackSink']; fz, tz, mm = float(rp['fromZ']), float(rp['toZ']), float(rp['mm'])
known = sorted(((float(s.split()[1]), float(s.split()[3]), v) for s, v in rp['teethLoweredMm'].items()))   # piece x, piece z, sunk
hz = np.array([R[Lt, 2].mean() * 1000 for Lt in teeth]); hx = np.array([R[Lt, 0].mean() * 1000 for Lt in teeth]); pz = np.full(len(teeth), np.nan); was = np.zeros(len(teeth))
for kx, kz, v in known:
    k = int(np.argmin(np.abs(hx - kx * scale) + np.abs(hz - (hz.max() + (kz - max(z for _, z, _ in known)) * scale)) * 0)) if False else None
# the report's teeth, matched by side and order from the back: on each side the backmost teeth are the report's, in order of z
for side in (-1, 1):
    mine = sorted([k for k in range(len(teeth)) if np.sign(hx[k]) == side], key=lambda k: hz[k]); theirs = sorted([kn for kn in known if np.sign(kn[0]) == side], key=lambda kn: kn[1])
    for k, kn in zip(mine, theirs): pz[k] = kn[1]; was[k] = kn[2]
ok = ~np.isnan(pz); a = float(np.mean(hz[ok] - scale * pz[ok])); res = hz[ok] - (a + scale * pz[ok]); pz = np.where(ok, pz, (hz - a) / scale)
def s(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def sink(f, t=None): t = tz if t is None else t; return mm * s((pz - f) / (t - f))
base = sink(fz)
hasU = ~np.isnan(tipU) & (tipU < 1e8); cr = np.where(np.isnan(crest), -1e9, crest); rm = np.where(np.isnan(rim), 1e9, rim); tu = np.where(hasU, tipU, 1e9)
seenU = hasU & (rm - tu >= h) & (rm > cr) & (rm - np.maximum(tu, cr) >= h); uh = np.where(seenU, rm - np.maximum(tu, cr), 0.0); HU = float(np.median(uh[seenU])); win = np.where(hasU & (tu < rm), np.maximum(tu, cr), rm)
def strip(extra):
    t2 = (tops - (extra * scale)[:, None]).max(axis=0); hasL = t2 > -1e8; lh = np.where(hasL & (rm > cr) & (cr > -1e8), np.minimum(t2, win) - cr, 0.0); seen = lh >= h
    return seen.sum() / seenU.sum(), float(np.median(lh[seen])), float(lh[seen].max()), lh[seen].sum() / uh.sum(), x[seen].min(), x[seen].max(), t2, seen
r0 = strip(np.zeros(len(teeth)))
print(f"{src}: {len(teeth)} lower teeth; the fit's sink fromZ {fz:g}, toZ {tz:g}, {mm:g} mm (the piece's mm; times {scale:g} in the head); head z = {a:.1f} + {scale:g} * piece z holds on the report's {int(ok.sum())} teeth within {np.abs(res).max():.2f} mm")
print(f"   check against lowstrip.py's own lower tops: the greatest difference over its columns {np.nanmax(np.abs(np.where((topL > -1e8) & ~np.isnan(topL) & (r0[6] > -1e8), r0[6] - topL, 0))):.2f} mm; the upper row's median seen height {HU:.2f} mm")
print("   tooth | middle x, z at rest, head mm | piece z | sunk now, piece mm (the report's; reckoned) | columns where its top is the row's top and stands over the crest: x from, to | over the crest there: median, greatest mm")
lead = tops.argmax(axis=0); t0 = tops.max(axis=0)
for k in range(len(teeth)):
    m = (lead == k) & (t0 > -1e8) & (t0 - cr >= h) & (rm > cr) & (cr > -1e8)
    print(f"   {k + 1:2d} | {hx[k]:+6.1f}, {hz[k]:6.1f} | {pz[k]:6.1f}{'' if ok[k] else ' (by the line)'} | {was[k]:.2f}; {base[k]:.2f} | " + (f"{x[m].min():+.1f} to {x[m].max():+.1f} ({m.sum() * col:.1f} mm) | {np.median((t0 - cr)[m]):+.2f}, {(t0 - cr)[m].max():+.2f}" if m.any() else "none | -"))
print("   fromZ | each tooth's sink, piece mm, teeth 1 to 12 | width over the upper row's | x from, to | median height mm (over the upper row's median) | greatest mm | area over the upper row's")
for f in (fz, -7, -6, -5, -4, -3, -2):
    sk = sink(f); r = strip(sk - base)
    print(f"   {f:5g} | " + " ".join(f"{v:.2f}" for v in sk) + f" | {r[0]:.3f} | {r[4]:+.1f}, {r[5]:+.1f} | {r[1]:.2f} ({r[1] / HU:.3f}) | {r[2]:.2f} | {r[3]:.3f}")
if '--grid' in sys.argv:   # --grid "fromZ,toZ;fromZ,toZ;...": other ramps of the same knob; and the lower gum's top (part 4 under the mouth's line) against the crest and the sunk tops
    gumF = F[(part[F] == 4).all(axis=1)]; up_, lo_ = part == 1, part == 2; line = (R[up_, 1].min() + R[lo_, 1].max()) / 2; gumF = gumF[R[gumF, 1].mean(axis=1) < line]; gt = top_line(gumF)
    print("   fromZ, toZ | each tooth's sink, piece mm, teeth 1 to 12 | width over the upper row's | x from, to | strip mm | median height mm (over the upper row's median) | greatest mm | area | columns in the opening where the lower gum's top stands 0.2 mm or more over both the crest and the sunk tops: mm, x from, to, greatest mm over")
    for pair in sys.argv[sys.argv.index('--grid') + 1].split(';'):
        f, t = [float(v) for v in pair.split(',')]; sk = sink(f, t); r = strip(sk - base); t2 = r[6]; g = (gt > -1e8) & (rm > cr) & (cr > -1e8) & (gt - np.maximum(cr, np.where(t2 > -1e8, t2, -1e9)) >= h) & (gt < win)
        print(f"   {f:g}, {t:g} | " + " ".join(f"{v:.2f}" for v in sk) + f" | {r[0]:.3f} | {r[4]:+.1f}, {r[5]:+.1f} | {r[7].sum() * col:.1f} | {r[1]:.2f} ({r[1] / HU:.3f}) | {r[2]:.2f} | {r[3]:.3f} | " + (f"{g.sum() * col:.1f} mm, {x[g].min():+.1f}, {x[g].max():+.1f}, {(gt - np.maximum(cr, np.where(t2 > -1e8, t2, -1e9)))[g].max():.2f}" if g.any() else "none"))
