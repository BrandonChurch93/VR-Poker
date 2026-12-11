#!/usr/bin/env python3
"""fold2_p1_older_read.py -- Vince's head, FILM. Its words and forecast: fold2_p1_older_words_VIII.txt (pushed before this tool).
Run in the head's tree, capped. A READ BY FILES ALONE: no make, no draw, NO BAR; nothing written but mode VIII's small reference.
  python3 -B fold2_p1_older_read.py VIII <the placed film of the tree> <a copy of the older film blob under /dev/shm>
  python3 -B fold2_p1_older_read.py rows <a film file under /dev/shm>
VIII: the control first (the placed film's heights with no shape against read VI's print; if they are not VI's the tool stops),
then the older film: rows (a) to (e) of the words. rows: a film's blob hash, bytes, count of points and how far the 27 points'
rest rows lie from the reference VIII wrote.
fold, rim: jaw050_rows_faces.py lines 25, 26, line for line. The height: own_peak_fold_eased.py lines 40 to 46, line for line,
with no shape laid (the points as the file has them)."""
import sys, json, re, hashlib, shutil, time, resource
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
from scipy.spatial import cKDTree
t0 = time.time()
PTS = [5883, 5884, 5886, 5887, 5950, 5965, 5983, 5984, 6010, 6011, 6012, 6013, 6378, 6379, 6454, 6468, 6469, 6515, 27815, 27831, 27834, 27835, 27839, 27889, 27904, 27906, 27907]
FIVE = [5883, 5884, 5886, 5887, 27815]; REST22 = [i for i in PTS if i not in FIVE]
VI = '/dev/shm/fold2_sheet/fold2_p1_shapes_read.VI.print.txt'; REF = '/dev/shm/fold2_sheet/fold2_p1_older_ref.json'
def gblob(p):
    b = open(p, 'rb').read(); return hashlib.sha1(b'blob %d\0' % len(b) + b).hexdigest(), len(b)
def head(p):
    g = mr.load(p); j = g['json']; ex = [n for n in j['nodes'] if n.get('name') == 'head'][0]['extras']; h = g['head']
    P0 = np.asarray(h['P'], np.float32); T = np.asarray(h['T']).reshape(-1, 3); part = np.asarray(h['part']); n = len(P0)
    dj = np.asarray(g['acc'](h['targets'][h['names'].index('jawOpen')]['POSITION']), np.float32)
    behind = np.zeros(n, bool); behind[ex['skinBehindTheLips']] = True
    return dict(P0=P0, T=T, part=part, n=n, dj=dj, behind=behind, skin=ex['partNumbers']['skin'])
def sums(H):
    P0, T, part, behind = H['P0'], H['T'], H['part'], H['behind']
    step = np.linalg.norm(H['dj'].astype(np.float64), axis=1); skin = part == H['skin']; lower = skin & (step >= 0.5 * step.max()); fold = lower & behind; shows = lower & ~behind
    rim = [(c[e], c[(e + 1) % 3]) for c in T if fold[c].any() for e in range(3) if shows[c[e]] and shows[c[(e + 1) % 3]]]; ra = np.array([a for a, b in rim]); rb = np.array([b for a, b in rim])
    Q = P0.copy().astype(np.float64); xa, xb, ya, yb = Q[ra, 0], Q[rb, 0], Q[ra, 1], Q[rb, 1]; out = {}
    for i in np.nonzero(fold & (np.abs(Q[:, 0]) < 0.036))[0]:
        x = Q[i, 0]; ok = (x >= np.minimum(xa, xb) - 5e-5) & (x <= np.maximum(xa, xb) + 5e-5)
        if not ok.any(): continue
        u = np.where(np.abs(xb - xa) < 1e-12, 0, np.clip((x - xa) / np.where(np.abs(xb - xa) < 1e-12, 1, xb - xa), 0, 1)); out[int(i)] = Q[i, 1] - (ya + u * (yb - ya))[ok].max()
    return out, fold, ra, rb
def said(hs):
    v = np.array(list(hs.values())); return int((v > 0.0005).sum()), len(v), float(v.max()) * 1000
def numbers(ix, d, most=60):
    ix = [int(i) for i in ix]; s = ', '.join('%d (%.4f)' % (i, d[i] * 1000) for i in ix[:most])
    return (s or 'none') + ('' if len(ix) <= most else ' | THE LIST IS CUT HERE at %d of %d' % (most, len(ix)))
def end():
    print('ended: %.1f s, memory at its peak %d MB, root free %d MB, /dev/shm free %d MB' % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage('/').free // (1024 * 1024), shutil.disk_usage('/dev/shm').free // (1024 * 1024)))
mode = sys.argv[1] if len(sys.argv) > 1 else ''
free0 = shutil.disk_usage('/').free // (1024 * 1024)
print('fold2_p1_older_read.py %s | root free at the start %d MB (no run under 1,640 MB), /dev/shm free %d MB' % (mode, free0, shutil.disk_usage('/dev/shm').free // (1024 * 1024)))
if free0 < 1640: print('NOT RUN: root reads under 1,640 MB.'); sys.exit(3)
if mode == 'VIII':
    placed, older = sys.argv[2], sys.argv[3]
    if not older.startswith('/dev/shm/'): print('STOPPED: the older film is not under /dev/shm.'); sys.exit(2)
    bp, np_ = gblob(placed); bo, no_ = gblob(older)
    print('the placed film %s: blob %s, %d B | the older film %s: blob %s, %d B' % (placed, bp, np_, older, bo, no_))
    A = head(placed); ha, folda, raa, rba = sums(A); oa, na, hia = said(ha)
    txt = open(VI).read().splitlines(); at = [k for k, l in enumerate(txt) if 'the 27 one by one' in l]; vi = {}
    if len(at) == 1:
        for l in txt[at[0] + 1:at[0] + 28]:
            m = re.match(r'^\s+(\d+) \|\s+[-+0-9.]+ \|\s+([0-9.]+) \|', l)
            if m: vi[int(m.group(1))] = float(m.group(2))
    apart = max([abs(ha[i] * 1000 - vi[i]) for i in PTS if i in ha and i in vi] or [9.0])
    ok = sorted(vi) == sorted(PTS) and all(i in ha for i in PTS) and apart < 0.00051 and (oa, na) == (87, 212) and '%.2f' % hia == '1.99'
    print('== THE CONTROL (no row of the read): the placed film with no shape: fold %d of %d over 0.5 mm, highest %.2f mm (read VI: 87 of 212, 1.99) | of the 27, read VI\'s print holds %d, this sum reads %d; the two apart by at most %.5f mm | the control holds: %s' % (oa, na, hia, len(vi), sum(1 for i in PTS if i in ha), apart, ok))
    if not ok: print('STOPPED: the control does not hold; the older film is not read.'); end(); sys.exit(2)
    B = head(older)
    same = dict(points=A['n'] == B['n'], triangles=A['T'].shape == B['T'].shape and bool(np.array_equal(A['T'], B['T'])), parts=A['n'] == B['n'] and bool(np.array_equal(A['part'], B['part'])), behind=A['n'] == B['n'] and bool(np.array_equal(A['behind'], B['behind'])))
    print('== (a) the older film against the placed: points %d against %d; one and the same: points %s, triangles %s, parts %s, the points named behind the lips %s (%d)' % (B['n'], A['n'], same['points'], same['triangles'], same['parts'], same['behind'], int(B['behind'].sum())))
    if not all(same.values()): print('STOPPED: another mesh; rows (b) to (e) are not read.'); end(); sys.exit(2)
    hb, foldb, rab, rbb = sums(B); ob, nb, hib = said(hb)
    print('== (b) the older film with no shape: fold %d of %d over 0.5 mm, highest %.2f mm | the same fold points as the placed film\'s: %s | the same rim edges: %s' % (ob, nb, hib, bool(np.array_equal(folda, foldb)), bool(np.array_equal(raa, rab) and np.array_equal(rba, rbb))))
    dv = B['P0'].astype(np.float64) - A['P0'].astype(np.float64); d = np.linalg.norm(dv, axis=1)
    print('== (c) the 27 one by one: point | height with no shape in the older film, mm | in the placed film, mm | placed less older, mm | the point\'s own rest place: placed less older, length mm | in y alone, mm')
    for i in PTS:
        print('   %5d | %s | %.3f | %s | %.4f | %+.4f' % (i, '%.3f' % (hb[i] * 1000) if i in hb else 'not read', ha[i] * 1000, '%+.3f' % ((ha[i] - hb[i]) * 1000) if i in hb else 'not read', d[i] * 1000, dv[i, 1] * 1000))
    o27 = [i for i in PTS if i in hb and hb[i] > 0.0005]; m22 = [i for i in REST22 if d[i] > 0]; m5 = [i for i in FIVE if d[i] > 0]
    print('   of the 27, over 0.5 mm in the older film with no shape: %d | not over: %s | of the 22, at another rest place in the two films: %d: %s | of the five: %d: %s' % (len(o27), ', '.join(str(i) for i in PTS if i not in o27) or 'none', len(m22), numbers(m22, d), len(m5), numbers(m5, d)))
    rimp = np.unique(np.concatenate([raa, rba])); rm = [i for i in rimp if d[i] > 0]; fm = [i for i in np.nonzero(folda)[0] if d[i] > 0]; am = np.nonzero(d > 0)[0]
    print('== (d) rim points %d, of them at another rest place in the two films: %d: %s' % (len(rimp), len(rm), numbers(rm, d)))
    print('   fold points %d, of them at another rest place: %d: %s' % (int(folda.sum()), len(fm), numbers(fm, d)))
    print('   all points of the head at another rest place: %d, the greatest distance %.4f mm: %s' % (len(am), float(d.max()) * 1000, numbers(am, d)))
    json.dump({'blob': bo, 'bytes': no_, 'points': B['n'], 'rest': {str(i): [float(v) for v in B['P0'][i]] for i in PTS}}, open(REF, 'w'))
    print('== (e) the 27 points\' rest rows of the older film written to %s' % REF)
    print('NOT READ: the peak, the rough head, blob ce2108cb, the seat, any still, how any of it reads to the eye.')
    end()
elif mode == 'rows':
    f = sys.argv[2]
    if not f.startswith('/dev/shm/'): print('STOPPED: the film is not under /dev/shm.'); sys.exit(2)
    R = json.load(open(REF)); b, nbytes = gblob(f); print('the film %s: blob %s, %d B | the reference: blob %s, %d points' % (f, b, nbytes, R['blob'], R['points']))
    try:
        g = mr.load(f); P = np.asarray(g['head']['P'], np.float32)
    except Exception as ex:
        print('NOT READ as a head of this layout: %s: %s' % (type(ex).__name__, ex)); end(); sys.exit(0)
    ref = np.array([R['rest'][str(i)] for i in PTS], np.float64)
    if len(P) != R['points']:
        dd = cKDTree(P.astype(np.float64)).query(ref)[0]
        print('ANOTHER MESH: the head has %d points, the reference %d; no row is read by number. Beside it, by place alone: of the 27 reference places, a point of this head stands within 0.001 mm of %d, the farthest nearest point %.3f mm' % (len(P), R['points'], int((dd < 1e-6).sum()), float(dd.max()) * 1000))
        end(); sys.exit(0)
    d = dict(zip(PTS, np.linalg.norm(P[PTS].astype(np.float64) - ref, axis=1))); m22 = [i for i in REST22 if d[i] > 0]; m5 = [i for i in FIVE if d[i] > 0]
    print('the head has %d points, as the reference | of the 22, at another rest place than the reference\'s: %d: %s | of the five: %d: %s' % (len(P), len(m22), numbers(m22, d), len(m5), numbers(m5, d)))
    end()
else:
    print('STOPPED: say VIII or rows.'); sys.exit(2)
