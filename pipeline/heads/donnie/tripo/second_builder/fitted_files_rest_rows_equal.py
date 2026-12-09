#!/usr/bin/env python3
"""fitted_files_rest_rows_equal.py: a PRINT, read-only (trial f1, bar 2): what differs between two head files, mesh by mesh. It
changes nothing and judges nothing.

    python3 -B second_builder/fitted_files_rest_rows_equal.py --pair NAME=A.glb,B.glb [--pair ..] [--says ".."] --out r.json

FOR EACH PAIR and each node that holds a mesh (by the node's name), each draw of it: the rows that differ in every attribute
(POSITION, NORMAL, the paint coordinates and the rest), whether the triangles' rows are equal, and for every shape the rows
whose POSITION differs with the greatest difference in mm. Beside: the nodes' own lines (place, turn, size, children) equal or
not, and the count of pictures whose bytes differ. AT REST the page lays no shape, so two files that differ in shapes' rows
alone draw the same rest: that sentence is the reader's rule, not a measure of a still. numpy; glbio.py.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--pair', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def img(J, B, i):
    v = J['bufferViews'][J['images'][i]['bufferView']]; o = v.get('byteOffset', 0); return hashlib.sha256(bytes(B[o:o + v['byteLength']])).hexdigest()
out = []
for s in a.pair:
    name, r = s.split('=', 1); fa, fb = r.split(','); JA, BA = glbio.load(fa); JB, BB = glbio.load(fb); meshes = []; restDiffers = 0; shapesDiffer = 0
    na = {n.get('name'): n for n in JA['nodes']}; nb = {n.get('name'): n for n in JB['nodes']}; strip = lambda n: {k: v for k, v in n.items() if k in ('translation', 'rotation', 'scale', 'matrix', 'children')}
    for nm in sorted(set(na) | set(nb), key=str):
        if nm not in na or nm not in nb or ('mesh' in na[nm]) != ('mesh' in nb[nm]): meshes.append(dict(node=nm, inOneFileAlone=True)); restDiffers += 1; continue
        if 'mesh' not in na[nm]: continue
        ma, mb = JA['meshes'][na[nm]['mesh']], JB['meshes'][nb[nm]['mesh']]; tn = (ma.get('extras') or {}).get('targetNames') or []
        for d, (pa, pb) in enumerate(zip(ma['primitives'], mb['primitives'])):
            att = {}
            for k in sorted(set(pa['attributes']) | set(pb['attributes'])):
                if k not in pa['attributes'] or k not in pb['attributes']: att[k] = 'in one file alone'; restDiffers += 1; continue
                x, y = glbio.acc(JA, BA, pa['attributes'][k]), glbio.acc(JB, BB, pb['attributes'][k]); att[k] = 'counts differ' if x.shape != y.shape else int((x != y).any(1).sum()); restDiffers += att[k] != 0
            ia, ib = glbio.acc(JA, BA, pa['indices']), glbio.acc(JB, BB, pb['indices']); same = ia.shape == ib.shape and bool((ia == ib).all()); restDiffers += not same; sh = []
            for t, (ta, tb) in enumerate(zip(pa.get('targets') or [], pb.get('targets') or [])):
                x, y = glbio.acc(JA, BA, ta['POSITION']).astype(float), glbio.acc(JB, BB, tb['POSITION']).astype(float)
                if x.shape != y.shape: sh.append(dict(shape=tn[t] if t < len(tn) else t, countsDiffer=True)); continue
                df = np.abs(x - y).max(1)
                if (df > 0).any(): sh.append(dict(shape=tn[t] if t < len(tn) else t, rowsThatDiffer=int((df > 0).sum()), greatestMm=round(float(df.max()) * 1000, 3)))
            shapesDiffer += len(sh); restDiffers += len(pa.get('targets') or []) != len(pb.get('targets') or [])
            meshes.append(dict(node=nm, draw=d, points=int(len(glbio.acc(JA, BA, pa['attributes']['POSITION']))), rowsThatDifferByAttribute=att, trianglesRowsEqual=same, shapes=len(pa.get('targets') or []), shapesThatDiffer=sh))
    nodesEqual = set(na) == set(nb) and all(strip(na[k]) == strip(nb[k]) for k in na); pics = sum(1 for i in range(min(len(JA.get('images', [])), len(JB.get('images', [])))) if img(JA, BA, i) != img(JB, BB, i)) + abs(len(JA.get('images', [])) - len(JB.get('images', [])))
    out.append(dict(pair=name, a=dict(file=os.path.basename(fa), sha256=sha(fa), bytes=os.path.getsize(fa)), b=dict(file=os.path.basename(fb), sha256=sha(fb), bytes=os.path.getsize(fb)), nodesOwnLinesEqual=nodesEqual, picturesWhoseBytesDiffer=pics,
                    thingsThatDifferOtherThanShapesRows=int(restDiffers) + (0 if nodesEqual else 1) + pics, shapesThatDiffer=shapesDiffer, meshes=meshes))
    print(name, '| other than shapes:', out[-1]['thingsThatDifferOtherThanShapesRows'], '| shapes that differ:', '; '.join('%s %s %d rows %.3f mm' % (m['node'], s['shape'], s.get('rowsThatDiffer', -1), s.get('greatestMm', -1)) for m in meshes for s in m.get('shapesThatDiffer', [])) or 'none')
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/fitted_files_rest_rows_equal.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, pairs=out, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.out, 'w'), indent=1, allow_nan=False)
