#!/usr/bin/env python3
"""points_moved_and_outline_move.py: a PRINT, read-only (B4751 (1)): how far a trial's points stand from the standing head's at
rest, and how far the skin's outline moves in the picture. It changes nothing and judges nothing; no bar is set on it.

    python3 -B second_builder/points_moved_and_outline_move.py --standing A.glb --trial B.glb [--trace NAME=A.trace.json,B.trace.json ..] [--says ".."] --out r.json

THE POINTS: the head's point rows of both files at rest (POSITION, mm); the rows whose place differs by more than 0.001 mm, their
count, the greatest and the median move, and each moved row's number with its move (at most 80 listed). The files must hold the
same count of rows.
THE OUTLINE: read on two traces of the same box (held_px_trace.py's, by trace_box.py: for each px of a still the draw and the
points that drew it). A px is SKIN if the head drew it with three points of part 0; any other px is NOT SKIN (the mouth's piece,
teeth, anything else). The outline = the skin px that have a NOT SKIN px at a side, inside the box; the box = the px both traces hold. Its move = for each outline
px of one trace the distance in px to the nearest outline px of the other, read both ways; the greatest and the mean of them.
Beside it the px whose kind (skin or not) differs between the two traces. numpy.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--standing', required=True); ap.add_argument('--trial', required=True); ap.add_argument('--trace', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rest(glb):
    J, B = glbio.load(glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; return glbio.acc(J, B, m['primitives'][0]['attributes']['POSITION']).astype(float) * 1000
A, T = rest(a.standing), rest(a.trial); assert A.shape == T.shape, 'the files hold different counts of point rows: %s %s' % (A.shape, T.shape)
mv = np.linalg.norm(T - A, axis=1); rows = np.nonzero(mv > 0.001)[0]
points = dict(standing=dict(file=os.path.basename(a.standing), sha256=sha(a.standing)), trial=dict(file=os.path.basename(a.trial), sha256=sha(a.trial)), pointRows=int(len(A)), rowsMoved=int(len(rows)),
              greatestMoveMm=round(float(mv.max()), 3), medianMoveOfTheMovedMm=round(float(np.median(mv[rows])), 3) if len(rows) else 0.0, movedOverHalfAMm=int((mv > 0.5).sum()), movedOver1Mm=int((mv > 1).sum()),
              theMovedRows=[[int(r), round(float(mv[r]), 3)] for r in rows[np.argsort(-mv[rows])][:80]])
def outline(f):
    d = json.load(open(f)); skin = {}
    for p in d['px']:
        r = p.get('drawnByThatRule') or {}; skin[tuple(p['at'])] = bool(r.get('draw') == 'head' and all(q == 0 for q in r.get('parts', [1])))
    return d, skin
def edge(skin, keep):
    skin = {k: v for k, v in skin.items() if k in keep}
    e = [k for k, s in skin.items() if s and any(skin.get((k[0] + dx, k[1] + dy)) is False for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    xs = [k[0] for k in skin]; ys = [k[1] for k in skin]
    return skin, np.array(sorted(e), float).reshape(-1, 2), [min(xs), min(ys), max(xs), max(ys)]
outs = []
for t in a.trace:
    name, rest_ = t.split('=', 1); fa, fb = rest_.split(','); da, sa = outline(fa); db, sb = outline(fb); keep = set(sa) & set(sb); sa, ea, ba = edge(sa, keep); sb, eb, bb = edge(sb, keep)
    def far(P, Q): return np.sqrt(((P[:, None, :] - Q[None, :, :]) ** 2).sum(2)).min(1) if len(P) and len(Q) else np.zeros(0)
    ab, bA = far(ea, eb), far(eb, ea); both = np.concatenate([ab, bA]); w = int(np.argmax(ab)) if len(ab) else None
    outs.append(dict(name=name, box=ba, standing=dict(trace=os.path.basename(fa), still=da['still'], head=da['head'], outlinePx=int(len(ea))), trial=dict(trace=os.path.basename(fb), still=db['still'], head=db['head'], outlinePx=int(len(eb))),
                     outlinesGreatestMovePx=round(float(both.max()), 2) if len(both) else None, meanMovePx=round(float(both.mean()), 3) if len(both) else None, outlinePxMovedOver1Px=int((both > 1.01).sum()),
                     whereTheGreatestIs=[int(v) for v in ea[w]] if w is not None else None, pxWhoseKindDiffers=int(sum(1 for k in sa if sa[k] != sb.get(k))), pxOfTheBox=len(sa)))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/points_moved_and_outline_move.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, thePoints=points, theOutline=outs,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.out, 'w'), indent=1, allow_nan=False)
print('rows', points['pointRows'], 'moved', points['rowsMoved'], 'greatest mm', points['greatestMoveMm'], 'median', points['medianMoveOfTheMovedMm'], 'over 0.5', points['movedOverHalfAMm'], 'over 1', points['movedOver1Mm'])
for o in outs: print(o['name'], 'box', o['box'], 'outline px', o['standing']['outlinePx'], o['trial']['outlinePx'], 'greatest move px', o['outlinesGreatestMovePx'], 'mean', o['meanMovePx'], 'over 1 px', o['outlinePxMovedOver1Px'], 'at', o['whereTheGreatestIs'], 'kind differs', o['pxWhoseKindDiffers'], 'of', o['pxOfTheBox'])
