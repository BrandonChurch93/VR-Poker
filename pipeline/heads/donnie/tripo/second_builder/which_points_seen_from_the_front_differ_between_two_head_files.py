#!/usr/bin/env python3
"""which_points_seen_from_the_front_differ_between_two_head_files.py: a read of two head files. It writes NO head file; no bar
is here; it changes no reader.

    python3 -B which_points_seen_from_the_front_differ_between_two_head_files.py --his HIS.glb --a A.glb --b B.glb --scratch DIR [--says TEXT] [--out r.json]

head_against_brandons_file_by_part.py is run inside this process as it stands on A and B (`a`, `b`); its own Glb, zbuffer and
seen are then taken from its memory and used, not copied: every triangle of every draw at its node's place on the reader's
grid of 0.5 mm keeping the frontmost z; a point of the draw "head" is seen if it stands within 0.75 mm of the frontmost z of
its cell. The counts for A and for B must be the reader's own printed counts, or this stops.
Printed: the points of the draw head whose "seen" differs between A and B, each way: its row, its place in A (mm), its z in B
less its z in A, whether it stands inside the brows' box of that reader (12 <= |x| <= 70, 12 <= y <= 34), the frontmost z of
its cell in A and in B, and how far it stands behind that frontmost z in A and in B.
The two files must hold the same count of rows in the draw head and the same x and y in every row, or this stops.
It says nothing of how a head looks.
"""
import argparse, contextlib, hashlib, io, json, os, subprocess, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--scratch', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
HERE = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); os.makedirs(a.scratch, exist_ok=True); ARGV0 = list(sys.argv)
T2 = 'head_against_brandons_file_by_part.py'; p = os.path.join(HERE, T2); oj = os.path.join(a.scratch, 'by_part_a_b.json'); r = dict(__name__='__main__', __file__=p); sys.argv = [p, '--his', a.his, '--head', 'a=' + a.a, '--head', 'b=' + a.b, '--out', oj]; buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(compile(open(p).read(), p, 'exec'), r)
sys.argv = ARGV0; open(os.path.join(a.scratch, 'by_part_a_b.log'), 'w').write(buf.getvalue())
Glb, zbuffer, seen = r['Glb'], r['zbuffer'], r['seen']; CELL, GX0, GY0, GW, GH = r['CELL'], r['GX0'], r['GY0'], r['GW'], r['GH']; own = [h['pointsSeenFromTheFront']['head'] for h in json.load(open(oj))['heads']]
def read(path):
    G = Glb(path); P = G.acc(G.mesh('head')['primitives'][0]['attributes']['POSITION']) * 1000.0; out = []
    for n in G.g['nodes']:
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0
        for q in G.g['meshes'][n['mesh']]['primitives']: out.append((G.acc(q['attributes']['POSITION']) * 1000.0 + off)[G.acc(q['indices']).astype(int).reshape(-1, 3)])
    zb = zbuffer(np.vstack(out)); return P, zb, seen(P, zb)
PA, zA, sA = read(a.a); PB, zB, sB = read(a.b); assert PA.shape == PB.shape and np.array_equal(PA[:, :2], PB[:, :2]), 'the two files do not hold the same rows in x and y'
assert [int(sA.sum()), int(sB.sum())] == own, ('the counts are not the counts of the reader', int(sA.sum()), int(sB.sum()), own)
print('points of the draw head seen from the front: A', int(sA.sum()), '; B', int(sB.sum()), '; the reader printed', own, '; rows whose z differs', int((PA[:, 2] != PB[:, 2]).sum()))
cx = np.clip(np.rint((PA[:, 0] - GX0) / CELL).astype(int), 0, GW - 1); cy = np.clip(np.rint((PA[:, 1] - GY0) / CELL).astype(int), 0, GH - 1)
inbox = (np.abs(PA[:, 0]) >= 12) & (np.abs(PA[:, 0]) <= 70) & (PA[:, 1] >= 12) & (PA[:, 1] <= 34); mv = PB[:, 2] - PA[:, 2]; rows = []
for i in np.where(sA != sB)[0]:
    rows.append(dict(row=int(i), placeInAMm=[round(float(v), 2) for v in PA[i]], zInBLessZInAMm=round(float(mv[i]), 3), seenInA=bool(sA[i]), seenInB=bool(sB[i]), insideTheBrowsBox=bool(inbox[i]),
                     frontmostZOfItsCellInAMm=round(float(zA[cy[i], cx[i]]), 3), frontmostZOfItsCellInBMm=round(float(zB[cy[i], cx[i]]), 3), behindTheFrontmostInAMm=round(float(zA[cy[i], cx[i]] - PA[i, 2]), 3), behindTheFrontmostInBMm=round(float(zB[cy[i], cx[i]] - PB[i, 2]), 3)))
    print(json.dumps(rows[-1]))
summ = dict(seenInAAloneOfTheTwo=int((sA & ~sB).sum()), seenInBAloneOfTheTwo=int((~sA & sB).sum()), ofThoseWithAnotherZ=int(((sA != sB) & (mv != 0)).sum()), ofThoseInsideTheBrowsBox=int(((sA != sB) & inbox).sum()),
            seenInsideTheBrowsBoxInA=int((sA & inbox).sum()), seenInsideTheBrowsBoxInB=int((sB & inbox).sum()), cellsWhoseFrontmostZDiffers=int((zA != zB).sum()))
print('in sum:', json.dumps(summ))
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/which_points_seen_from_the_front_differ_between_two_head_files.py', says=a.says, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])),
                   his=dict(file=os.path.basename(a.his), sha256=sha(a.his)), a=dict(path=a.a, sha256=sha(a.a)), b=dict(path=a.b, sha256=sha(a.b)), readerRunInside={T2: sha(p)}, pointsOfTheDrawHeadSeenFromTheFront=dict(a=int(sA.sum()), b=int(sB.sum()), theReadersOwn=own),
                   rowsWhoseZDiffers=int((PA[:, 2] != PB[:, 2]).sum()), pointsWhoseSeenDiffers=rows, inSum=summ), open(a.out, 'w'), indent=1)
