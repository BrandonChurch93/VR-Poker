"""hair_patch_in.py --glb in.glb --patch patch.npz --out out.glb --marks own:0,...,hair:N [--report r.json]
Lays a patch of the hair's builder on the head's draw (mesh "head") by number. The patch is an .npz in metres with the keys
moved_index, moved_to (points moved), new_co, new_no, new_uv, new_uv_from_row (points added at the end), rows_changed_index,
rows_changed (rows whose three points change), rows_added (rows added at the end, so the hair's rows stay whole and last).
Every moved point and every point of a changed row must be the hair's (_PART 6) and every changed row must stand in the hair's rows;
otherwise the tool stops. A new point gets _PART 6, the points' colour of the hair's nearest old point (by place at rest), and no step
in any shape (place or normal). Moved points keep their normals, uv, colour and steps. Nothing else in the file changes."""
import argparse, hashlib, json, numpy as np
import glbedit
ap = argparse.ArgumentParser()
for k in ('glb', 'patch', 'out', 'marks'): ap.add_argument('--' + k, required=True)
ap.add_argument('--report'); a = ap.parse_args()
marks = [(s.split(':')[0], int(s.split(':')[1])) for s in a.marks.split(',')]; hair0 = dict(marks)['hair']
if marks[-1][0] != 'hair': raise SystemExit('the hair\'s rows are not the last kind')
J, B = glbedit.load(a.glb); sha0 = hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(); m = glbedit.read(J, B, 'head')
z = np.load(a.patch); P = np.array(m['P'], np.float64); T = np.array(m['T']).reshape(-1, 3).astype(np.int64); part = np.array(m['part']).reshape(-1); n0, r0 = len(P), len(T)
mi = z['moved_index'].astype(np.int64); ci = z['rows_changed_index'].astype(np.int64); nn = len(z['new_co'])
hairPts = set(np.unique(T[hair0:]).tolist()); skinPts = set(np.unique(T[:hair0]).tolist())
if not (part[mi] == 6).all() or not set(mi.tolist()) <= hairPts or set(mi.tolist()) & skinPts: raise SystemExit('a moved point is not the hair\'s alone')
if (ci < hair0).any() or (ci >= r0).any(): raise SystemExit('a changed row is not one of the hair\'s rows')
allrows = np.vstack([z['rows_changed'], z['rows_added']]).astype(np.int64)
if allrows.max() >= n0 + nn: raise SystemExit('a row names a point the file will not have')
old = allrows[allrows < n0]
if not (part[old] == 6).all() or set(old.tolist()) & skinPts: raise SystemExit('a row of the patch takes a point that is not the hair\'s alone')
movedBy = np.linalg.norm(z['moved_to'].astype(np.float64) - P[mi], axis=1) * 1000
P[mi] = z['moved_to']
hp = np.array(sorted(hairPts - skinPts)); src = hp[np.linalg.norm(P[hp][None, :, :] - z['new_co'].astype(np.float64)[:, None, :], axis=2).argmin(1)]
m['P'] = np.vstack([P, z['new_co']]); m['N'] = np.vstack([m['N'], z['new_no']]); m['UV'] = np.vstack([m['UV'], z['new_uv']])
m['C'] = np.vstack([m['C'], np.array(m['C'])[src]]); m['part'] = np.concatenate([part, np.full(nn, 6, part.dtype)])
S = np.array(m['S']); m['S'] = np.concatenate([S, np.zeros((S.shape[0], nn, 3), S.dtype)], axis=1)
if m.get('SN') is not None: SN = np.array(m['SN']); m['SN'] = np.concatenate([SN, np.zeros((SN.shape[0], nn, 3), SN.dtype)], axis=1)
stepsOfMoved = float(np.abs(S[:, mi]).max()) * 1000 if len(mi) else 0.0
T[ci] = z['rows_changed']; T = np.vstack([T, z['rows_added'].astype(np.int64)]); m['T'] = T
J2, B2 = glbedit.replace(J, B, 'head', m); glbedit.save(a.out, J2, B2); b = open(a.out, 'rb').read()
k = glbedit.read(*glbedit.load(a.out), 'head'); Pk = np.array(k['P'], np.float64); Tk = np.array(k['T']).reshape(-1, 3)
skin = np.array(sorted(skinPts))
rep = dict(tool='pipeline/heads/donnie/tripo/hair_patch_in.py', file=a.out.split('/')[-1], sha256Before=sha0, patch=a.patch.split('/')[-1], patchSha256=hashlib.sha256(open(a.patch, 'rb').read()).hexdigest(),
           marks=a.marks, pointsMoved=int(len(mi)), movedIndex=mi.tolist(), furthestAMovedPointWentMm=round(float(movedBy.max()), 3) if len(mi) else 0, largestShapeStepOfAMovedPointMm=round(stepsOfMoved, 4),
           pointsAdded=int(nn), coloursOfTheHairsPoints=int(len(np.unique(np.round(np.array(m['C'])[hp] * 65535), axis=0))), newPointsColours=np.round(np.array(m['C'])[n0:], 4).tolist()[:3], rowsChanged=int(len(ci)), rowsAdded=int(len(z['rows_added'])), points=dict(before=n0, after=len(Pk)), rows=dict(before=r0, after=len(Tk)), hairRows=dict(before=r0 - hair0, after=len(Tk) - hair0),
           skinRowsThatDiffer=int((Tk[:hair0] != np.array(m['T'])[:hair0]).any(1).sum()) + int((np.array(glbedit.read(J, B, 'head')['T']).reshape(-1, 3)[:hair0] != Tk[:hair0]).any(1).sum()),
           skinPointsThatMoved=int((np.abs(Pk[skin] - np.array(glbedit.read(J, B, 'head')['P'], np.float64)[skin]) > 0).any(1).sum()),
           readBackAgainstThePatchMm=dict(moved=round(float(np.abs(Pk[mi] - z['moved_to']).max()) * 1000, 6) if len(mi) else 0, new=round(float(np.abs(Pk[n0:] - z['new_co']).max()) * 1000, 6) if nn else 0),
           bytes=len(b), sha256=hashlib.sha256(b).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
