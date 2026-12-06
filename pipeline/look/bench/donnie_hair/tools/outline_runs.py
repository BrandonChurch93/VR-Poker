"""The row for the fringe's rim (RECORD.md, B1726 (3)), read from stills: the straight runs of the fringe's outline.

  python3 -B outline_runs.py --box x0,y0,x1,y1 --stills name=still.png,name=still.png [--his name] [--runPx 30] [--dark 70] [--marks out.jpg] [--json out.json]

THE FRINGE'S OUTLINE in a still: inside --box (px of the still; the forehead under the fringe, one box for every kind in a frame) the px whose mean of r, g, b is under --dark
are dark; the dark px joined (8 neighbours) to the largest dark body of the box are the hair; the outline is the hair body's border as OpenCV's findContours walks it
(every px, outer and inner borders), without the px that lie on the box's own side; a border broken by the box's side falls into lines.
A STRAIGHT RUN: a line is walked px by px; a run grows while every px of it lies within 1.0 px of the straight line between its two ends; when one does not, the run ends
and the next begins there. Length = the distance between the run's ends. Lines of under 4 px are left out.
Per still: the outline's px, the longest run, the runs of --runPx or more and the share of the outline's px in them, the runs' lengths at the 50th and 90th hundredth.
AMENDED (RECORD.md): a px is hair when it is NOT skin or wall (skin or wall: r > 110 and r - b > 30) in place of the dark bar; the hair body's inner holes are filled first (lighter ridges inside the hair are not its outline; --inner gives the first way back), and
CORNERS are counted: two runs on end, each of --cornerPx (15) or more, whose directions differ by --cornerDeg (45) or more where they meet.
POINTS are counted: a px of a line where the turn between the --tipPx (12) px before it and the 12 px after it is --tipDeg (110) degrees or more and the greatest within 12 px.
Against --his (the name of his file's still): px that are hair in one and not in the other, inside the box."""
import sys, os, json, argparse, hashlib
import numpy as np, cv2
from scipy import ndimage as ndi
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--box', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--his'); ap.add_argument('--runPx', type=float, default=30.0); ap.add_argument('--dark', type=float, default=70.0); ap.add_argument('--inner', action='store_true', help='as first written: lighter places inside the hair count as outline'); ap.add_argument('--tipPx', type=float, default=12.0); ap.add_argument('--tipDeg', type=float, default=110.0); ap.add_argument('--cornerPx', type=float, default=15.0); ap.add_argument('--cornerDeg', type=float, default=45.0); ap.add_argument('--marks'); ap.add_argument('--json')
a = ap.parse_args(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
def rec(f):
    r = f + '.record.json'
    if not os.path.exists(r): return None
    d = json.load(open(r)); return {'headSha256': (d.get('head') or {}).get('sha256'), 'camera': d.get('camera'), 'view': d.get('view'), 'headsForwardInTheRoom': (d.get('asDrawn') or {}).get('headsForwardInTheRoom'), 'roughnessMipsPutOn': bool(d.get('roughnessMipsPutOn')), 'checkout': (d.get('checkout') or {}).get('commit')}
def runs_of(line):
    """greedy straight runs of an ordered line of px (n, 2); returns [(i, j)] index pairs, ends in"""
    out = []; i = 0; n = len(line)
    while i < n - 1:
        j = i + 1
        while j + 1 < n:
            p, q = line[i], line[j + 1]; d = q - p; L = np.hypot(*d)
            if L < 1e-9: break
            seg = line[i:j + 2] - p; off = np.abs(seg[:, 0] * d[1] - seg[:, 1] * d[0]) / L
            if off.max() > 1.0: break
            j += 1
        out.append((i, j)); i = j
    return out
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/outline_runs.py', 'lighterPlacesInsideTheHairCountAsOutline': bool(a.inner), 'aCornerIs': 'two runs on end, each of %g px or more, turning by %g degrees or more where they meet' % (a.cornerPx, a.cornerDeg), 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'darkIsMeanUnder': a.dark, 'aRunCountsFromPx': a.runPx, 'stills': {}}; bodies = {}; tiles = []
for spec in a.stills.split(','):
    name, f = spec.split('=', 1); im = np.asarray(Image.open(f).convert('RGB')); c = im[y0:y1, x0:x1].astype(np.float64); dark = ((c.mean(2) < a.dark) if a.inner else ~((c[..., 0] > 110) & (c[..., 0] - c[..., 2] > 30))).astype(np.uint8)   # amended: hair is what is not skin or wall (r > 110 and r - b > 30); the first way called a lit place of the hair not hair
    n, lab, st, _ = cv2.connectedComponentsWithStats(dark, connectivity=8); big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])) if n > 1 else 0; body = (lab == big).astype(np.uint8) if big else np.zeros_like(dark)
    if not a.inner: body = ndi.binary_fill_holes(body).astype(np.uint8)   # the amendment: lighter places inside the hair are not its outline
    bodies[name] = body.astype(bool)
    cs, _ = cv2.findContours(body, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE); H, W = body.shape; lines = []
    for ct in cs:
        p = ct[:, 0, :].astype(np.float64); inside = (p[:, 0] > 0) & (p[:, 0] < W - 1) & (p[:, 1] > 0) & (p[:, 1] < H - 1)
        if inside.all(): lines.append(p); continue
        k = int(np.argmin(inside)); p = np.roll(p, -k, 0); inside = np.roll(inside, -k); s = None
        for i, ok in enumerate(inside):
            if ok and s is None: s = i
            if (not ok) and s is not None: lines.append(p[s:i]); s = None
        if s is not None: lines.append(p[s:])
    lines = [l for l in lines if len(l) >= 4]; R = []; t = im[y0:y1, x0:x1].copy()
    corners = 0; tips = 0; h = int(a.tipPx)
    for l in lines:   # POINTS: at each px of a line the turn between the 12 px before it and the 12 px after it; a point is a place where that turn is the greatest within 12 px either way and --tipDeg or more
        if len(l) < 2 * h + 1: continue
        u = l[h:-h] - l[:-2 * h]; w = l[2 * h:] - l[h:-h]; turn = np.degrees(np.arccos(np.clip((u * w).sum(1) / np.maximum(np.hypot(*u.T) * np.hypot(*w.T), 1e-9), -1, 1))); top = ndi.maximum_filter1d(turn, 2 * h + 1)
        idx = np.nonzero((turn >= a.tipDeg) & (turn == top))[0]; keep = [i for n_, i in enumerate(idx) if n_ == 0 or i - idx[n_ - 1] > h]; tips += len(keep)
        for i in keep: cv2.circle(t, tuple(int(v) for v in l[i + h]), 8, (0, 255, 255), 1)
    for l in lines:
        rr = runs_of(l)
        for (i, j) in rr:
            L = float(np.hypot(*(l[j] - l[i]))); R.append((L, j - i + 1))
            if L >= a.runPx: cv2.line(t, tuple(int(v) for v in l[i]), tuple(int(v) for v in l[j]), (255, 0, 0), 1)
        for (i, j), (j2, k) in zip(rr[:-1], rr[1:]):
            u = l[j] - l[i]; w = l[k] - l[j2]; Lu = np.hypot(*u); Lw = np.hypot(*w)
            if Lu >= a.cornerPx and Lw >= a.cornerPx and np.degrees(np.arccos(np.clip(float(u @ w) / (Lu * Lw), -1, 1))) >= a.cornerDeg: corners += 1; cv2.circle(t, tuple(int(v) for v in l[j]), 5, (0, 255, 0), 1)
    tiles.append(Image.fromarray(t)); Ls = np.array([r[0] for r in R]) if R else np.zeros(1); px = int(sum(len(l) for l in lines)); longpx = int(sum(r[1] for r in R if r[0] >= a.runPx))
    out['stills'][name] = {'still': os.path.basename(f), 'sha256': sha(f), 'record': rec(f), 'hairPxInTheBox': int(body.sum()), 'outlinePx': px, 'lines': len(lines), 'runs': len(R), 'longestRunPx': round(float(Ls.max()), 1), 'runsLengthPx_middle_90th': [round(float(v), 1) for v in np.percentile(Ls, [50, 90])],
                           'runsOfThatOrMore': int((Ls >= a.runPx).sum()), 'outlinePxInThemIn100': round(100 * longpx / max(px, 1), 1), 'corners': int(corners), 'points': int(tips)}
if a.his and a.his in bodies:
    for name in bodies:
        if name != a.his: out['stills'][name]['hairInOneAndNotInHisFilesPx'] = int((bodies[name] ^ bodies[a.his]).sum()); out['stills'][name]['outlinePxAgainstHisFiles'] = round(out['stills'][name]['outlinePx'] / max(out['stills'][a.his]['outlinePx'], 1), 2); out['stills'][name]['longestRunAgainstHisFiles'] = round(out['stills'][name]['longestRunPx'] / max(out['stills'][a.his]['longestRunPx'], 1e-9), 2)
if a.marks and tiles:
    k = max(1, min(4, 1400 // tiles[0].size[0])); S = Image.new('RGB', (tiles[0].size[0] * k, sum(t.size[1] * k + 6 for t in tiles)), (30, 30, 30)); y = 0
    for t in tiles: S.paste(t.resize((t.size[0] * k, t.size[1] * k), Image.NEAREST), (0, y)); y += t.size[1] * k + 6
    S.save(a.marks, quality=90); out['marks'] = {'file': os.path.basename(a.marks), 'what': 'the box of each still in the order given; red = a straight run of the outline of %g px or more; a green ring = a corner; a cyan ring = a point' % a.runPx}
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
for n_, d in out['stills'].items(): print(n_, {k: v for k, v in d.items() if k not in ('still', 'sha256', 'record')})
