#!/usr/bin/env python3
# c130.py <film glb> <page_c124.film.log> <ps1.hold.png> <ps1 record json> <copy png, a /tmp copy> <print limit> [<eyes pictures dir in /tmp> [<half width> <half height> of the reader's window on ps1; 12 and 9 when not given, as the first run had them]]
# B6624 (5): the mouth's width over the distance between the pupils' middles, the build against the copy. No draw.
# THE BUILD, BY SUM: no still of the page that I hold has the eyes in it (the page's logs keep only px of the mouth's box), so the
#   pupils of the page's own still are laid by sum: the eyeballs' matrixWorld and the page's own camera as my kept c124 log prints
#   them, the ball's shape from the film file; the pupil's middle is taken as the ball's point farthest along its own +z.
#   The mouth, the row and the dark at the corners are the page's own print in the same log (row and both gaps = the mouth).
# THE READER'S OWN CHECK, on a still I hold: /tmp/s113/ps1.hold.png (ring_still.mjs, another film file, another camera place,
#   the same eyeballs' places by its record). The reader takes the dark px (Lum under a cut, readers' weights 0.2126/0.7152/0.0722)
#   that hang together in a window round a seed and gives the largest lot's middle. On ps1 the seed is the sum's own px;
#   the check is that the reader's distance between the two middles stands within 3 px of the sum's.
# THE COPY: the same reader on the /tmp copy of F3 (laugh panel); seeds from my own look at the half-size /tmp copy. The copy's
#   mouth, row and gaps are STATED by my page test's lines 83 and 84 (gap2.py on the same /tmp copy at full size).
# No px of the copy is printed: only places and counts. With a 7th argument, enlarged crops of the eyes with the reader's
#   middles marked are written there for my own look (they stay in /tmp, are pushed nowhere and mailed nowhere).
# Print limit as an argument; the count of lines left out is printed.
import sys, re, json, struct, os
import numpy as np
from PIL import Image
GLB, LOG, PS1, REC, COPY = sys.argv[1:6]; LIM = int(sys.argv[6]) if len(sys.argv) > 6 else 30; PICS = sys.argv[7] if len(sys.argv) > 7 else None
WX, WY = (int(sys.argv[8]), int(sys.argv[9])) if len(sys.argv) > 9 else (12, 9); dR = {}
lines = []
def out(s): lines.append(s)
def done():
    out('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
    for s in lines[:LIM]: print(s[:1500] + (' ...[%d letters left out]' % (len(s) - 1500) if len(s) > 1500 else ''))
    print('(%d lines left out of %d; limit %d)' % (max(0, len(lines) - LIM), len(lines), LIM)); sys.exit(0)
nums = lambda t: [float(q) for q in t.strip().split(' ')]
log = open(LOG, errors='replace').read().split('\n'); pr = [s.split('] film probe ', 1)[1] for s in log if 'SCRATCH c120] film probe ' in s]
e = [s for s in pr if s.startswith('eye: ')][0]
PJ = np.array(nums(e.split('projectionMatrix ')[1].split(';')[0])).reshape(4, 4).T; CW = np.array(nums(e.split('matrixWorld ')[1])).reshape(4, 4).T
VP = PJ @ np.linalg.inv(CW); EYE = CW[:3, 3]
def proj(VPm, p):
    v = VPm @ np.array([p[0], p[1], p[2], 1.0]); return np.array([(v[0] / v[3] + 1) * 800, (1 - v[1] / v[3]) * 450])
M = {}
for s in pr:
    if s.startswith('draw: eyeball_'): M[s[6:].split('; ')[0]] = np.array(nums(s.split('matrixWorld ')[1])).reshape(4, 4).T
raw = open(GLB, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); BIN = raw[20 + jl + 8:]
def pos(nm):
    nd = [q for q in J['nodes'] if q.get('name') == nm and 'mesh' in q][0]; a = J['accessors'][J['meshes'][nd['mesh']]['primitives'][0]['attributes']['POSITION']]
    bv = J['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', 0) or 12
    return np.stack([np.frombuffer(BIN, dtype=np.float32, count=3, offset=off + k * st) for k in range(a['count'])]).astype(float)
LOC = {}
for nm in ('eyeball_L', 'eyeball_R'):
    P = pos(nm); lo, hi = P.min(0), P.max(0); mid = (lo + hi) / 2; LOC[nm] = (mid, hi[2], (hi - lo) / 2)
def pupil(Mx, nm):
    mid, zmax, half = LOC[nm]; return (Mx @ np.array([mid[0], mid[1], zmax, 1.0]))[:3]
if len(M) != 2: out('the log holds %d eyeball draws, not 2; no sum' % len(M)); done()
# ---- the build, the page's own still, by sum
B = {}
for nm in ('eyeball_L', 'eyeball_R'):
    c = M[nm][:3, 3]; p = pupil(M[nm], nm); to = EYE - p; ang = np.degrees(np.arccos(np.dot(M[nm][:3, 2] / np.linalg.norm(M[nm][:3, 2]), to / np.linalg.norm(to))))
    B[nm] = (proj(VP, c), proj(VP, p), ang)
    out('THE BUILD BY SUM, %s on the page\'s own camera: the ball\'s middle (the node\'s own place) at still px %.1f, %.1f; the pupil\'s middle (the ball\'s point farthest along its own +z; half sizes of the ball in its own axes %.4f %.4f %.4f) at %.1f, %.1f; the ball\'s +z stands %.1f deg off the line to the camera' % (
        nm, B[nm][0][0], B[nm][0][1], LOC[nm][2][0], LOC[nm][2][1], LOC[nm][2][2], B[nm][1][0], B[nm][1][1], ang))
dB = float(np.linalg.norm(B['eyeball_L'][1] - B['eyeball_R'][1])); dBx = float(abs(B['eyeball_L'][1][0] - B['eyeball_R'][1][0])); dBc = float(np.linalg.norm(B['eyeball_L'][0] - B['eyeball_R'][0]))
own = [s for s in log if '[mouthpage] film corners on' in s]
q = re.search(r'stands on x (\d+) to (\d+), (\d+) px .*?outward of its ends (\S+) and (\S+) px of a mouth of (\S+) px', own[0]) if own else None
if not q: out('the page\'s own print of the corners is not in the log; no share'); done()
bRow, bGl, bGr, bMouth = float(q.group(3)), float(q.group(4)), float(q.group(5)), float(q.group(6))
out('THE BUILD: between the pupils\' middles %.1f px (%.1f px along x; between the balls\' middles %.1f px). The page\'s own print in the same log: the row %.0f px, the dark at the corners %.0f and %.0f px, the mouth %.0f px.' % (dB, dBx, dBc, bRow, bGl, bGr, bMouth))
# ---- the reader
def lum(path): a = np.asarray(Image.open(path).convert('RGB')).astype(float); return a @ np.array([0.2126, 0.7152, 0.0722]), a
def reader(L, seed, cut, hx, hy):
    x0, y0 = int(round(seed[0])) - hx, int(round(seed[1])) - hy; W = L[y0:y0 + 2 * hy + 1, x0:x0 + 2 * hx + 1] < cut; seen = np.zeros(W.shape, bool); best = []
    for yy in range(W.shape[0]):
        for xx in range(W.shape[1]):
            if W[yy, xx] and not seen[yy, xx]:
                st = [(yy, xx)]; seen[yy, xx] = True; lot = []
                while st:
                    a, b = st.pop(); lot.append((a, b))
                    for da, db in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        u, v = a + da, b + db
                        if 0 <= u < W.shape[0] and 0 <= v < W.shape[1] and W[u, v] and not seen[u, v]: seen[u, v] = True; st.append((u, v))
                if len(lot) > len(best): best = lot
    if not best: return None
    ys = np.array([p[0] for p in best]) + y0; xs = np.array([p[1] for p in best]) + x0
    edge = int(xs.min() == x0) + int(xs.max() == x0 + 2 * hx) + int(ys.min() == y0) + int(ys.max() == y0 + 2 * hy)
    return dict(n=len(best), cx=float(xs.mean()), cy=float(ys.mean()), x=(int(xs.min()), int(xs.max())), y=(int(ys.min()), int(ys.max())), edge=edge)
def mark(a, pts, box, path, k=4):
    x0, y0, x1, y1 = box; im = Image.fromarray(a[y0:y1, x0:x1].astype(np.uint8)).resize(((x1 - x0) * k, (y1 - y0) * k), Image.NEAREST); px = im.load()
    for (x, y) in pts:
        X, Y = int((x - x0 + 0.5) * k), int((y - y0 + 0.5) * k)
        for d in range(-6, 7):
            for (u, v) in ((X + d, Y), (X, Y + d)):
                if 0 <= u < im.size[0] and 0 <= v < im.size[1]: px[u, v] = (0, 255, 0)
    im.save(path)
# ---- the reader's own check on ps1.hold.png
R = json.load(open(REC)); cam = R['camera']; pl, aim = np.array(cam['placeM'], float), np.array(cam['aimM'], float)
f = aim - pl; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
V1 = np.eye(4); V1[0, :3], V1[1, :3], V1[2, :3] = r, u, -f; V1[:3, 3] = -V1[:3, :3] @ pl
t = 1 / np.tan(np.radians(cam['fovDeg']) / 2); P1 = np.array([[t / (1600 / 900), 0, 0, 0], [0, t, 0, 0], [0, 0, -1, -0.1], [0, 0, -1, 0]]); VP1 = P1 @ V1
L1, A1 = lum(PS1); S = {}; same = True
for nm in ('eyeball_L', 'eyeball_R'):
    Mx = np.array(R['eyeballsInTheRoom'][nm]['world'], float).reshape(4, 4).T; same = same and float(np.abs(Mx - M[nm]).max()) < 1e-6; S[nm] = proj(VP1, pupil(Mx, nm))
out('THE READER\'S OWN CHECK, the still: %s, %d x %d, film file sha %s (not the base film 1b847a62), camera at %s aimed at %s, fov %s (the page\'s own camera stands at %.4f %.4f %.4f); its record\'s eyeballs stand as the page\'s log has them to 1e-6: %s' % (
    PS1, L1.shape[1], L1.shape[0], R['head']['sha256'][:8], cam['placeM'], cam['aimM'], cam['fovDeg'], EYE[0], EYE[1], EYE[2], same))
dS = float(np.linalg.norm(S['eyeball_L'] - S['eyeball_R'])); okc = []; pts1 = []
for cut in (40, 60, 80):
    g = {nm: reader(L1, S[nm], cut, WX, WY) for nm in S}
    if None in g.values(): out('THE READER\'S OWN CHECK at cut %d: no dark px in a window; no read' % cut); continue
    d = float(np.hypot(g['eyeball_L']['cx'] - g['eyeball_R']['cx'], g['eyeball_L']['cy'] - g['eyeball_R']['cy'])); okc.append(abs(d - dS) <= 3); dR[cut] = (d, g['eyeball_L']['edge'] + g['eyeball_R']['edge'])
    if cut == 60: pts1 = [(g[nm]['cx'], g[nm]['cy']) for nm in g]
    out('THE READER\'S OWN CHECK at cut %d: %s; between the two middles %.1f px by the reader, %.1f px by sum (off by %.1f; within 3: %s)' % (cut, '; '.join(
        '%s by sum %.1f, %.1f, by the reader %.1f, %.1f (off %.1f, %.1f; %d px, x %d to %d, y %d to %d, sides of the window touched %d)' % (nm, S[nm][0], S[nm][1], g[nm]['cx'], g[nm]['cy'], g[nm]['cx'] - S[nm][0], g[nm]['cy'] - S[nm][1], g[nm]['n'], g[nm]['x'][0], g[nm]['x'][1], g[nm]['y'][0], g[nm]['y'][1], g[nm]['edge']) for nm in g), d, dS, d - dS, abs(d - dS) <= 3))
out('THE READER\'S OWN CHECK: %s (within 3 px of the sum at %d of %d cuts)' % ('HELD' if okc and all(okc) else 'MISSED: the copy\'s read below is not leaned on', sum(okc), len(okc)))
if PICS:
    xs = [S[nm][0] for nm in S]; ys = [S[nm][1] for nm in S]
    mark(A1, pts1, (int(min(xs)) - 40, int(min(ys)) - 30, int(max(xs)) + 40, int(max(ys)) + 30), os.path.join(PICS, 'c130_ps1_eyes_x4.png'))
# ---- the copy
LC, AC = lum(COPY); SEED = {'screen-left eye': (1716, 360), 'screen-right eye': (1874, 356)}; cRow, cGl, cGr, cMouth = 118.0, 15.5, 27.0, 160.5
out('THE COPY: a /tmp copy, %d x %d; seeds from my own look at the half-size /tmp copy: %s; windows 34 px to each side, 16 px up and down. The mouth %.1f px, the row %.0f px, the dark at the corners %.1f and %.1f px: STATED by my page test\'s lines 83 and 84 (gap2.py, the same /tmp copy at full size).' % (LC.shape[1], LC.shape[0], SEED, cMouth, cRow, cGl, cGr))
dC = {}; ptsC = []
for cut in (40, 60, 80):
    g = {nm: reader(LC, SEED[nm], cut, 34, 16) for nm in SEED}
    if None in g.values(): out('THE COPY at cut %d: no dark px in a window; no read' % cut); continue
    a, b = g['screen-left eye'], g['screen-right eye']; d = float(np.hypot(a['cx'] - b['cx'], a['cy'] - b['cy'])); dm = ((b['x'][0] + b['x'][1]) - (a['x'][0] + a['x'][1])) / 2.0; dC[cut] = (d, dm, a['edge'] + b['edge'])
    if cut == 60: ptsC = [(a['cx'], a['cy']), (b['cx'], b['cy'])]
    out('THE COPY at cut %d: %s; between the two middles %.1f px (between the middles of the two lots\' x spans %.1f px)' % (cut, '; '.join(
        '%s: middle %.1f, %.1f (%d px, x %d to %d, y %d to %d, sides of the window touched %d)' % (nm, g[nm]['cx'], g[nm]['cy'], g[nm]['n'], g[nm]['x'][0], g[nm]['x'][1], g[nm]['y'][0], g[nm]['y'][1], g[nm]['edge']) for nm in g), d, dm))
if PICS and ptsC: mark(AC, ptsC, (1716 - 60, 356 - 40, 1874 + 60, 360 + 40), os.path.join(PICS, 'c130_copy_eyes_x4.png'))
if 60 not in dC: out('no read of the copy at cut 60; no share'); done()
dc = dC[60][0]; sp = [v[0] for v in dC.values()]
out('THE COPY: between the pupils\' middles %.1f px at cut 60 (from %.1f to %.1f over the cuts read: the read hangs on the cut by %.1f px).' % (dc, min(sp), max(sp), max(sp) - min(sp)))
# ---- the shares
out('OVER THE PUPILS, the build against the copy: the mouth %.3f against %.3f (the build over the copy %.3f); the row %.3f against %.3f (%.3f); the dark at both corners %.3f against %.3f (%.3f). With the copy\'s pupils at the cuts\' ends the copy\'s mouth share runs %.3f to %.3f.' % (
    bMouth / dB, cMouth / dc, (bMouth / dB) / (cMouth / dc), bRow / dB, cRow / dc, (bRow / dB) / (cRow / dc), (bGl + bGr) / dB, (cGl + cGr) / dc, ((bGl + bGr) / dB) / ((cGl + cGr) / dc), cMouth / max(sp), cMouth / min(sp)))
mAs = cMouth / dc * dB; rAs = cRow / dc * dB
out('ROW 13 LAID: the build\'s share %.3f, the copy\'s %.3f. At the build\'s pupils the copy\'s mouth would be %.1f px (the build\'s is %.0f: over by %.1f) and the copy\'s row %.1f px (the build\'s is %.0f: over by %.1f). The build\'s row over the copy\'s mouth at the build\'s pupils: %.3f. The copy\'s row at the build\'s pupils over the build\'s mouth: %.3f.' % (
    bRow / bMouth, cRow / cMouth, mAs, bMouth, bMouth - mAs, rAs, bRow, bRow - rAs, bRow / mAs, rAs / bMouth))
if 60 in dR:
    for cut in sorted(dR):
        db = dR[cut][0] * dB / dS; cc = dC.get(cut, dC[60])[0]; mA = cMouth / cc * db; rA = cRow / cc * db
        out('BY THE READER ON BOTH (window on ps1 %d by %d to each side; sides touched %d), cut %d: the build between the pupils %.1f px on ps1, %.1f px on the page\x27s camera (by the sum\x27s scale %.4f); the copy %.1f px. The mouth over the pupils %.3f against %.3f (the build over the copy %.3f); the row %.3f against %.3f (%.3f). At the build\x27s pupils the copy\x27s mouth would be %.1f px (the build over by %.1f) and the copy\x27s row %.1f px (the build over by %.1f).' % (
            WX, WY, dR[cut][1], cut, dR[cut][0], db, dB / dS, cc, bMouth / db, cMouth / cc, (bMouth / db) / (cMouth / cc), bRow / db, cRow / cc, (bRow / db) / (cRow / cc), mA, bMouth - mA, rA, bRow - rA))
done()
