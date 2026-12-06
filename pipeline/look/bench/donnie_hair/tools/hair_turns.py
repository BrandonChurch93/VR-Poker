"""The row for Donnie's strands (RECORD.md, B1713 (5)), read from stills: light-dark turns per 100 px across the hair, rows of dots, stair steps.

  python3 -B hair_turns.py --mask mask.png --against bound.png --stills name=still.png,name=still.png [--marks out.jpg] [--json out.json]

Every still and the mask still are drawn in ONE frame. THE HAIR'S PX: the mask still's magenta px (r - g > 60 and b - g > 30; the mask is lit, so no one colour), that also differ from the still --against (the bound file's) by over 90 in the sum of r, g, b (the room's own pink things drop out), shrunk by 2 px. The same px are read in every still.
Luma = 0.299 r + 0.587 g + 0.114 b, 0 to 255.
T1/T2 TURNS: every 4th px row and every 4th px column; on a line only runs of 20 px or more on end under the mask; no smoothing. A turn is ONE change: it is counted each time the
  luma has come back from its last extreme by --back (6) or more. Turns per 100 px = 100 x turns / px walked; px rows and px columns apart.
BESIDE IT, the reader mo2's own count as he wrote it (his mail of 11:59 AM MT), on the still's px instead of the sheet's cells: px rows every 4th, brightness = mean of r, g, b,
  a step between neighbours counts only when over 1.0 level, the last direction carried over smaller steps and reset at a gap, a turn = one change of direction,
  100 x turns / steps walked; given with no smoothing and with a 3 px box along the line.
T3 ROWS OF DOTS: a LIGHT PX has luma over the mean of the 7 x 7 px round it by --light (8) or more. A DOT: a joined piece (8 neighbours) of 1 to 6 light px, its box 3 px or less both ways.
  A ROW OF DOTS: 4 dots or more in a chain, each next dot's middle 2 to 6 px from the last, the chain bending by 25 degrees or less at each dot. Chains are grown from every pair of
  neighbour dots (the least bend first), counted longest first; a chain holding a dot already counted is not counted (so the count is a floor).
T4 STAIRS: a TREAD: 3 to 12 light px on end in one px row with no light px straight over or under any of them (px columns likewise, read on the turned picture). A STAIR: 3 treads or
  more on end, each next one beginning 1 or 2 px after the last one's end and exactly 1 px off it sideways, all stepping one way."""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ap = argparse.ArgumentParser(); ap.add_argument('--mask', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--back', type=float, default=6.0); ap.add_argument('--light', type=float, default=8.0); ap.add_argument('--against'); ap.add_argument('--marks'); ap.add_argument('--json')
a = ap.parse_args(); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
def rec(f):
    r = f + '.record.json'
    if not os.path.exists(r): return None
    d = json.load(open(r)); return {'headSha256': (d.get('head') or {}).get('sha256'), 'camera': d.get('camera'), 'view': d.get('view'), 'headsForwardInTheRoom': (d.get('asDrawn') or {}).get('headsForwardInTheRoom') or d.get('forward'), 'checkout': (d.get('checkout') or {}).get('commit')}
mk = np.asarray(Image.open(a.mask).convert('RGB')).astype(int); M0 = (mk[..., 0] - mk[..., 1] > 60) & (mk[..., 2] - mk[..., 1] > 30)
if a.against: M0 &= np.abs(mk - np.asarray(Image.open(a.against).convert('RGB')).astype(int)).sum(2) > 90
M = ndi.binary_erosion(M0, structure=np.ones((3, 3), bool), iterations=2)
def runs(row):
    """starts and ends (end not in) of the runs of True in a 1-d array"""
    d = np.diff(np.concatenate([[0], row.astype(np.int8), [0]])); return np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]
def turns(L, Mk):
    t = 0; px = 0
    for y in range(0, L.shape[0], 4):
        s, e = runs(Mk[y])
        for i, j in zip(s, e):
            if j - i < 20: continue
            v = L[y, i:j]; px += j - i; hi = lo = ext = v[0]; way = 0
            for x in v[1:]:
                if way == 0:
                    hi = max(hi, x); lo = min(lo, x)
                    if x - lo >= a.back: way = 1; ext = x
                    elif hi - x >= a.back: way = -1; ext = x
                elif way == 1:
                    if x > ext: ext = x
                    elif ext - x >= a.back: t += 1; way = -1; ext = x
                else:
                    if x < ext: ext = x
                    elif x - ext >= a.back: t += 1; way = 1; ext = x
    return {'turns': int(t), 'pxWalked': int(px), 'per100px': round(100 * t / max(px, 1), 2)}
def mo2(B, Mk, box):
    t = 0; st = 0
    for y in range(0, B.shape[0], 4):
        s, e = runs(Mk[y])
        for i, j in zip(s, e):
            if j - i < 2: continue
            v = B[y, i:j]
            if box: v = np.convolve(v, np.ones(3) / 3, mode='same')
            d = np.diff(v); st += len(d); sg = np.sign(d) * (np.abs(d) > 1.0); sg = sg[sg != 0]; t += int((sg[1:] != sg[:-1]).sum())
    return {'turns': int(t), 'stepsWalked': int(st), 'per100px': round(100 * t / max(st, 1), 2)}
def dots(Lt):
    lab, n = ndi.label(Lt, structure=np.ones((3, 3), bool)); sl = ndi.find_objects(lab); size = ndi.sum(Lt, lab, np.arange(1, n + 1)); keep = [k for k in range(n) if 1 <= size[k] <= 6 and sl[k][0].stop - sl[k][0].start <= 3 and sl[k][1].stop - sl[k][1].start <= 3]
    if not keep: return 0, [], np.zeros((0, 2))
    C = np.array(ndi.center_of_mass(Lt, lab, [k + 1 for k in keep])); from scipy.spatial import cKDTree
    tr = cKDTree(C); nb = [[j for j in tr.query_ball_point(C[i], 6.0) if j != i and np.linalg.norm(C[j] - C[i]) >= 2.0] for i in range(len(C))]; cosb = np.cos(np.radians(25))
    def grow(p, q):
        ch = [p, q]
        while True:
            u = C[ch[-1]] - C[ch[-2]]; u /= np.linalg.norm(u); best = None; bc = cosb
            for j in nb[ch[-1]]:
                if j in ch: continue
                w = C[j] - C[ch[-1]]; c = float(u @ w / np.linalg.norm(w))
                if c >= bc: bc = c; best = j
            if best is None: return ch
            ch.append(best)
    cand = []
    for i in range(len(C)):
        for j in nb[i]:
            if j > i:
                f = grow(i, j); b = grow(j, i); ch = b[::-1][:-2] + f if len(b) > 2 else f; ch = list(dict.fromkeys(ch))
                if len(ch) >= 4: cand.append(ch)
    cand.sort(key=len, reverse=True); used = set(); rows = []
    for ch in cand:
        if used.isdisjoint(ch): rows.append(ch); used.update(ch)
    return len(C), rows, C
def stairs(Lt):
    H, W = Lt.shape; up = np.zeros_like(Lt); up[1:] = Lt[:-1]; dn = np.zeros_like(Lt); dn[:-1] = Lt[1:]; thin = Lt & ~up & ~dn; tr = {}
    for y in range(H):
        s, e = runs(Lt[y])
        for i, j in zip(s, e):
            if 3 <= j - i <= 12 and thin[y, i:j].all(): tr[(y, i)] = j
    used = set(); found = []
    for (y, i) in sorted(tr, key=lambda k: k[1]):
        if (y, i) in used: continue
        for way in (1, -1):
            ch = [(y, i)]
            while True:
                yy, ii = ch[-1]; e = tr[(yy, ii)]; nx = next(((yy + way, e + g) for g in (0, 1) if (yy + way, e + g) in tr and (yy + way, e + g) not in used), None)
                if nx is None: break
                ch.append(nx)
            if len(ch) >= 3: found.append(ch); used.update(ch); break
    return len(tr), found
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_turns.py', 'mask': {'still': os.path.basename(a.mask), 'sha256': sha(a.mask), 'record': rec(a.mask), 'magentaPx': int(M0.sum()), 'pxReadAfterShrinkingBy2': int(M.sum())}, 'comeBackBy': a.back, 'lightOverThe7x7MeanBy': a.light, 'stills': {}}
ys, xs = np.nonzero(M); bx = (max(xs.min() - 4, 0), max(ys.min() - 4, 0), min(xs.max() + 5, M.shape[1]), min(ys.max() + 5, M.shape[0])) if len(xs) else None; tiles = []
for spec in a.stills.split(','):
    name, f = spec.split('=', 1); im = np.asarray(Image.open(f).convert('RGB')).astype(np.float64); L = im @ np.array([0.299, 0.587, 0.114]); Bm = im.mean(2); Lt = (L - ndi.uniform_filter(L, 7, mode='nearest') >= a.light) & M
    nd, rows, C = dots(Lt); nt, st = stairs(Lt); ntc, stc = stairs(Lt.T)
    out['stills'][name] = {'still': os.path.basename(f), 'sha256': sha(f), 'record': rec(f), 'hairsPx_rgb_mean': [round(float(x), 1) for x in im[M].mean(0)] if M.any() else None, 'lightPx': int(Lt.sum()),
        'T_turnsPer100px': {'pxRows': turns(L, M), 'pxColumns': turns(L.T, M.T)}, 'mo2sCountOnTheStillsPx': {'noSmoothing': mo2(Bm, M, False), 'box3': mo2(Bm, M, True)},
        'T3_rowsOfDots': {'dots': int(nd), 'rowsOfDots': len(rows), 'dotsInThem': int(sum(len(r) for r in rows)), 'theLongestHolds': max([len(r) for r in rows], default=0)},
        'T4_stairs': {'treadsInPxRows': int(nt), 'stairsInPxRows': len(st), 'treadsInPxColumns': int(ntc), 'stairsInPxColumns': len(stc), 'stairs': len(st) + len(stc), 'theLongestHoldsTreads': max([len(r) for r in st + stc], default=0)}}
    if a.marks and bx:
        k = max(1, min(6, 1500 // max(bx[2] - bx[0], 1))); t = im.astype(np.uint8).copy()
        for r in rows:
            for i in r: y, x = np.round(C[i]).astype(int); t[y, x] = (255, 0, 0)
        for ch in st:
            for (y, i) in ch: t[y, i:i + 1] = (0, 255, 0)
        for ch in stc:
            for (x, i) in ch: t[i:i + 1, x] = (0, 255, 255)
        tiles.append(Image.fromarray(t[bx[1]:bx[3], bx[0]:bx[2]]).resize(((bx[2] - bx[0]) * k, (bx[3] - bx[1]) * k), Image.NEAREST))
if a.marks and tiles:
    W = max(t.size[0] for t in tiles); S = Image.new('RGB', (W, sum(t.size[1] + 6 for t in tiles)), (30, 30, 30)); y = 0
    for t in tiles: S.paste(t, (0, y)); y += t.size[1] + 6
    S.save(a.marks, quality=90); out['marks'] = {'file': os.path.basename(a.marks), 'what': 'the stills in the order given, the mask\'s box; red = the middle of a dot counted in a row of dots, green = the first px of a tread of a stair in px rows, cyan = in px columns'}
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
for n, d in out['stills'].items(): print(n, 'T rows/cols', d['T_turnsPer100px']['pxRows']['per100px'], d['T_turnsPer100px']['pxColumns']['per100px'], 'mo2 plain/box3', d['mo2sCountOnTheStillsPx']['noSmoothing']['per100px'], d['mo2sCountOnTheStillsPx']['box3']['per100px'], 'dots', d['T3_rowsOfDots'], 'stairs', d['T4_stairs']['stairs'], d['T4_stairs'], 'rgb', d['hairsPx_rgb_mean'])
