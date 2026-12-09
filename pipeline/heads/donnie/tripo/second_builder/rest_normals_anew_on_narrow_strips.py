#!/usr/bin/env python3
"""rest_normals_anew_on_narrow_strips.py: a TRIAL tool (B4655: one trial, rough alone); it lands nothing and writes no named
file. The REST NORMALS of the points of the NARROW STRIPS seen in the row's box at the mouth corners are written anew. No place
moves, no triangle changes, no shape changes: the file is copied byte for byte and only rows of the head draw's NORMAL change.

    python3 -B second_builder/rest_normals_anew_on_narrow_strips.py --glb RAW.glb --json TIER.json --traced FITTED.glb
            --trace T.json=x0,y0,x1,y1 [--trace ..] [--thin-mm 1.0] [--off-deg 30] --out TRIAL.glb --report r.json

A NARROW STRIP: a SKIN triangle of --glb (the first fit.linings.trianglesThatOwnTexels of the head draw; --json must name the
file's sha256) whose width at rest (twice its area over its longest edge) is under --thin-mm and one of whose points carries a
rest normal over --off-deg from the triangle's own flat normal (line_px_triangles_shape.py's two measures; a point with a
0-long normal is not counted and never written). THE STRIPS TAKEN: those the traces name as drawn at a px of the box given with
each trace (x0 <= x < x1, y0 <= y < y1; trace_box.py's traces of stills of --traced, the fitted file; a traced triangle is
found in --glb by its three points' places at rest in --traced, to 0.001 mm). THE POINTS WRITTEN: each point (by its own row,
not its place) of a taken strip whose normal stands over --off-deg from the flat of a taken strip that holds it. ITS NEW
NORMAL: the area-weighted mean of the flat normals of the taken strips that hold it, made 1 long. Nothing else is written.
THE REPORT: the strips taken by trace, the points written and how far each normal turned; the taken strips still over
--off-deg after; and the checks that must read 0: points whose place differs, triangle rows that differ, bytes that differ
outside the NORMAL rows written, points not of a taken strip whose normal differs, the difference in the files' length.
numpy, glbio.py (one folder up).
"""
import argparse, hashlib, json, os, struct, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser()
for k in ('glb', 'json', 'traced', 'out', 'report'): ap.add_argument('--' + k, required=True)
ap.add_argument('--trace', action='append', required=True); ap.add_argument('--thin-mm', type=float, default=1.0); ap.add_argument('--off-deg', type=float, default=30.0); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); s = sha(a.glb); tj = json.load(open(a.json)); assert tj['sha256'] == s, '--json is not of --glb'
def head(g):
    J, B = glbio.load(g); mi, pr = glbio.mesh(J, B, 'head'); return J, pr, np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), np.float64) * 1000, np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), np.float64), np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)
J, pr, P, N, I = head(a.glb); n = tj['fit']['linings']['trianglesThatOwnTexels']; T = I[:n]; Jf, prf, Pf, Nf, If = head(a.traced); sf = sha(a.traced)
def shape(P, N, T):
    Fa = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); area = np.linalg.norm(Fa, axis=1) / 2; F = Fa / np.maximum(np.linalg.norm(Fa, axis=1, keepdims=True), 1e-20)
    L = np.stack([np.linalg.norm(P[T[:, k]] - P[T[:, (k + 1) % 3]], axis=1) for k in range(3)], 1).max(1); width = 2 * area / np.maximum(L, 1e-20)
    ln = np.linalg.norm(N[T], axis=2); off = np.degrees(np.arccos(np.clip((N[T] / np.maximum(ln, 1e-20)[:, :, None] * F[:, None, :]).sum(2), -1, 1))); off[ln < 0.5] = 0.0
    return F, area, width, off
F, area, width, off = shape(P, N, T); strip = (width < a.thin_mm) & (off.max(1) > a.off_deg)
key = lambda p: tuple(np.round(p, 3).tolist()); byPlaces = {}
for t in range(len(T)): byPlaces.setdefault(frozenset(key(P[v]) for v in T[t]), []).append(t)
taken = set(); traces = []
for spec in a.trace:
    f, box = spec.rsplit('=', 1); x0, y0, x1, y1 = [int(x) for x in box.split(',')]; tr = json.load(open(f)); assert tr['head']['sha256'] == sf, f + ' is not a trace of --traced'
    seen = set(); notFound = 0; skinPx = 0
    for p in tr['px']:
        x, y = p['at']; q = p.get('drawnByThatRule') or {}
        if not (x0 <= x < x1 and y0 <= y < y1) or q.get('draw') != 'head' or 'points' not in q: continue
        ts = byPlaces.get(frozenset(key(Pf[v]) for v in q['points']))
        if ts is None: notFound += 1; continue
        skinPx += 1; seen.update(ts)
    st = sorted(t for t in seen if strip[t]); taken.update(st)
    traces.append(dict(trace=os.path.basename(f), sha256=sha(f), still=tr['still'], box=[x0, y0, x1, y1], pxOfTheBoxDrawnFromASkinTriangleOfTheFile=skinPx, pxWhoseTriangleIsNotInTheFilesSkin=notFound, skinTrianglesSeen=len(seen), ofThemNarrowStrips=len(st)))
taken = sorted(taken); hold = {}
for t in taken:
    for k in range(3): hold.setdefault(int(T[t, k]), []).append((t, k))
N2 = N.copy(); rows = []
for p, tl in sorted(hold.items()):
    if np.linalg.norm(N[p]) < 0.5 or max(off[t, k] for t, k in tl) <= a.off_deg: continue
    m = sum(area[t] * F[t] for t, k in tl); ln = np.linalg.norm(m)
    if ln < 1e-12: continue
    N2[p] = m / ln; rows.append(dict(point=p, placeMm=[round(float(x), 2) for x in P[p]], stripsThatHoldIt=len(tl), turnedDeg=round(float(np.degrees(np.arccos(np.clip((N[p] / np.linalg.norm(N[p]) * N2[p]).sum(), -1, 1)))), 1)))
raw = bytearray(open(a.glb, 'rb').read()); jl = struct.unpack('<I', raw[12:16])[0]; ac = J['accessors'][pr['attributes']['NORMAL']]; bv = J['bufferViews'][ac['bufferView']]
assert ac['componentType'] == 5126 and not bv.get('byteStride') and 'min' not in ac and 'max' not in ac, 'the NORMAL rows are not plain floats without min and max'
base = 20 + jl + 8 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); new = bytearray(raw); written = []
for r in rows: new[base + 12 * r['point']: base + 12 * r['point'] + 12] = N2[r['point']].astype('<f4').tobytes(); written.append(r['point'])
open(a.out, 'wb').write(new)
J2, pr2, P2, Nw, I2 = head(a.out); F2, area2, width2, off2 = shape(P2, Nw, I2[:n]); strip2 = (width2 < a.thin_mm) & (off2.max(1) > a.off_deg)
d = np.frombuffer(bytes(raw), np.uint8) != np.frombuffer(bytes(new), np.uint8) if len(raw) == len(new) else None; wr = np.zeros(len(raw), bool)
for p in written: wr[base + 12 * p: base + 12 * p + 12] = True
ofTaken = np.zeros(len(P), bool); ofTaken[np.unique(T[taken])] = True; dn = np.abs(Nw - N).max(1) > 0; turned = [r['turnedDeg'] for r in rows]
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/rest_normals_anew_on_narrow_strips.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), trial=True, landed=False,
           file=dict(file=os.path.basename(a.glb), sha256=s, bytes=len(raw)), traced=dict(file=os.path.basename(a.traced), sha256=sf), out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=len(new)), thinMm=a.thin_mm, offDeg=a.off_deg,
           skinTriangles=int(n), narrowStripsOfAllTheSkin=dict(before=int(strip.sum()), after=int(strip2.sum())), traces=traces, stripsTaken=len(taken), stripsTakenAreaMm2=round(float(area[taken].sum()), 2), pointsOfTheStripsTaken=int(ofTaken.sum()),
           pointsWritten=len(rows), turnedDeg=dict(median=round(float(np.median(turned)), 1), greatest=max(turned), over30=sum(1 for x in turned if x > 30), over60=sum(1 for x in turned if x > 60)) if rows else None,
           stripsTakenStillOverOffDegAfter=int(strip2[taken].sum()), greatestOffOfATakenStripDeg=dict(before=round(float(off[taken].max()), 1), after=round(float(off2[taken].max()), 1)) if taken else None,
           mustBe0=dict(pointsWhosePlaceDiffers=int((np.abs(P2 - P).max(1) > 0).sum()), triangleRowsThatDiffer=int((I2 != I).any(1).sum()) if I2.shape == I.shape else -1, bytesThatDifferOutsideTheNormalRowsWritten=int((d & ~wr).sum()) if d is not None else -1,
                        pointsNotOfATakenStripWhoseNormalDiffers=int((dn & ~ofTaken).sum()), differenceInTheFilesLength=len(new) - len(raw)), pointsWhoseNormalDiffers=int(dn.sum()), stripsTakenRows=[int(t) for t in taken], points=rows)
json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
for t in traces: print(t['trace'], t['box'], 'skin px', t['pxOfTheBoxDrawnFromASkinTriangleOfTheFile'], 'not in the file', t['pxWhoseTriangleIsNotInTheFilesSkin'], 'triangles', t['skinTrianglesSeen'], 'strips', t['ofThemNarrowStrips'])
print({k: v for k, v in rep.items() if k in ('narrowStripsOfAllTheSkin', 'stripsTaken', 'stripsTakenAreaMm2', 'pointsOfTheStripsTaken', 'pointsWritten', 'turnedDeg', 'stripsTakenStillOverOffDegAfter', 'greatestOffOfATakenStripDeg', 'mustBe0', 'pointsWhoseNormalDiffers')}); print(rep['out'])
