#!/usr/bin/env python3
"""two_fitted_files_heads_draws_point_by_point.py: a READER of two FITTED head files. It changes nothing and judges nothing.

    python3 -B second_builder/two_fitted_files_heads_draws_point_by_point.py --a A.glb --b B.glb [--out r.json]

A READ OF TWO FITTED FILES: it calls nothing MET and is not laid beside a read of a head file not fitted.
For each file: its sha256, its draws' names with their points, and in the draw `head` for each mark _PART (fit_mouth.py's: 0 the
head's skin as handed to the fit, 1 to 5 the fit's pieces): points; the least own colour; how many read under 0.1 and under 0.5 by
the mean of red, green and blue, and under 0.1 by the largest and by the least of the three.
Then, only if the two `head` draws hold the same count of points and of rows: point by point IN THE FILES' OWN ORDER (no matching
by place), for each mark: the points whose mark is the same in both; the largest difference of place (mm), of own colour, of
TEXCOORD_0 and of NORMAL, and how many points differ by more than 0.001 mm, 0.001, 0.00001 and 0.001; whether the rows' indices
are the same; the shapes' names in A and not in B and in B and not in A; and over the shapes both hold, on mark 0 alone, the
largest difference (mm) and how many shapes differ by more than 0.001 mm anywhere, with the 8 that differ most.
And the sha256 of the picture (the image's bytes) behind the `head` draw's material in each file.
No still, no trace, no draw: the files' own numbers. It does not say what the page draws, nor which file a draw was made of."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def one(path):
    J, B = glbio.load(path); M = glbio.read_mesh(J, B, 'head'); assert 'part' in M, "the head's draw carries no _PART: not a fitted file"
    C = np.asarray(M['C'], float)[:, :3]; part = np.round(np.asarray(M['part'], float).reshape(len(C), -1)[:, 0]).astype(int)
    by = {}
    for p in sorted(set(part.tolist())):
        c = C[part == p]
        by[str(p)] = dict(points=int(len(c)), leastOwnColourByMean=round(float(c.mean(1).min()), 3), under0p1ByMean=int((c.mean(1) < 0.1).sum()),
                          under0p5ByMean=int((c.mean(1) < 0.5).sum()), under0p1ByTheLargestOfThree=int((c.max(1) < 0.1).sum()), under0p1ByTheLeastOfThree=int((c.min(1) < 0.1).sum()))
    draws = {m['name']: int(J['accessors'][m['primitives'][0]['attributes']['POSITION']]['count']) for m in J['meshes']}
    mi, pr = glbio.mesh(J, B, 'head'); mat = J['materials'][pr['material']]; pic = None
    tx = mat.get('pbrMetallicRoughness', {}).get('baseColorTexture')
    if tx is not None:
        im = J['images'][J['textures'][tx['index']]['source']]; v = J['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0)
        pic = dict(bytes=int(v['byteLength']), sha256=hashlib.sha256(bytes(B[o:o + v['byteLength']])).hexdigest())
    return M, part, dict(file=os.path.basename(path), sha256=sha(path), bytes=os.path.getsize(path), draws=draws, headsMaterial=mat.get('name'), headsPicture=pic,
                         headsPointsInAll=int(len(C)), headsRowsInAll=int(len(M['T'])), headsShapes=len(M['names']), headByMark=by)

Ma, pa, ra = one(a.a); Mb, pb, rb = one(a.b)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/two_fitted_files_heads_draws_point_by_point.py', firstLine='A READ OF TWO FITTED FILES: it calls nothing MET.', a=ra, b=rb)
same = len(pa) == len(pb) and len(Ma['T']) == len(Mb['T'])
out['sameCountOfPointsAndRows'] = bool(same)
if same:
    cmpd = {}
    dP = np.linalg.norm(Ma['P'] - Mb['P'], axis=1) * 1000.0; dC = np.abs(np.asarray(Ma['C'], float)[:, :3] - np.asarray(Mb['C'], float)[:, :3]).max(1)
    dU = np.abs(Ma['UV'] - Mb['UV']).max(1) if 'UV' in Ma and 'UV' in Mb else None; dN = np.abs(Ma['N'] - Mb['N']).max(1) if 'N' in Ma and 'N' in Mb else None
    out['pointsWhoseMarkDiffers'] = int((pa != pb).sum())
    for p in sorted(set(pa.tolist())):
        k = (pa == p) & (pb == p)
        if not k.any(): cmpd[str(p)] = dict(pointsWithThatMarkInBoth=0); continue
        d = dict(pointsWithThatMarkInBoth=int(k.sum()), placeLargestMm=round(float(dP[k].max()), 4), placeOver0p001Mm=int((dP[k] > 0.001).sum()),
                 ownColourLargest=round(float(dC[k].max()), 4), ownColourOver0p001=int((dC[k] > 0.001).sum()))
        if dU is not None: d.update(uvLargest=round(float(dU[k].max()), 6), uvOver0p00001=int((dU[k] > 0.00001).sum()))
        if dN is not None: d.update(normalLargest=round(float(dN[k].max()), 4), normalOver0p001=int((dN[k] > 0.001).sum()))
        cmpd[str(p)] = d
    out['byMarkInTheFilesOwnOrder'] = cmpd
    out['rowsIndicesTheSame'] = bool((Ma['T'] == Mb['T']).all())
    na, nb = list(Ma['names']), list(Mb['names']); both = [n for n in na if n in nb]
    out['shapesInAOnly'] = [n for n in na if n not in nb]; out['shapesInBOnly'] = [n for n in nb if n not in na]
    k0 = (pa == 0) & (pb == 0); per = {}
    for n in both:
        per[n] = float(np.linalg.norm(Ma['S'][na.index(n)][k0] - Mb['S'][nb.index(n)][k0], axis=1).max() * 1000.0) if k0.any() else 0.0
    worst = sorted(per.items(), key=lambda t: -t[1])[:8]
    out['shapesOnMark0'] = dict(shapesInBoth=len(both), largestMm=round(max(per.values()), 4) if per else None, shapesOver0p001Mm=int(sum(v > 0.001 for v in per.values())),
                                the8ThatDifferMost={n: round(v, 4) for n, v in worst})
print(json.dumps(out, indent=1)[:6000])
if a.out:
    open(a.out, 'w').write(json.dumps(out, indent=1) + '\n')
