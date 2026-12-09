#!/usr/bin/env python3
"""two_traces_of_a_box_px_by_the_draw.py: a READER; it holds no bar and judges nothing.

Two stills of the same view and face and trace_box.py's trace of the same box on each (A: one head file; B: another, for
instance the fitted head and the raw head with no mouth). For the px of --box (inside the traced box):

    python3 -B two_traces_of_a_box_px_by_the_draw.py --a NAME=TRACE.json --b NAME=TRACE.json --box x0,y0,x1,y1 [--says W] --out J.json

Printed: the px by the draw that shows in A and in B (the head's draw by its _PART where the file holds one), the cross
count (draw in A, draw in B), and, of the px where the head's draw shows in both, how many differ in colour by more than 8
on any channel, with their box; the px where the head's draw shows in B and another draw shows in A, by that draw.
"""
import argparse, hashlib, json
ap = argparse.ArgumentParser()
for k in ('a', 'b', 'box', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--says', default=''); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def load(spec):
    name, path = spec.split('=', 1); T = json.load(open(path)); m = {}
    for p in T['px']:
        x, y = p['at']
        if not (x0 <= x < x1 and y0 <= y < y1): continue
        d = p.get('drawnByThatRule')
        if d is None: kind = 'nothing traced'
        else:
            kind = d['draw']
            if d.get('parts') is not None: kind += ' part ' + '/'.join(sorted(set(str(q) for q in d['parts'])))
        m[(x, y)] = (kind, p['colour'], None if d is None else d.get('faces'))
    return name, path, T, m
na, pa, TA, A = load(a.a); nb, pb, TB, B = load(a.b)
def by(M):
    o = {}
    for k, c, f in M.values(): o[k] = o.get(k, 0) + 1
    return dict(sorted(o.items(), key=lambda kv: -kv[1]))
both = sorted(set(A) & set(B)); cross = {}
for k in both: n = A[k][0] + ' | ' + B[k][0]; cross[n] = cross.get(n, 0) + 1
ishead = lambda k: k.startswith('head')
hb = [k for k in both if ishead(A[k][0]) and ishead(B[k][0])]; df = [k for k in hb if max(abs(int(A[k][1][i]) - int(B[k][1][i])) for i in range(3)) > 8]
sk = [k for k in both if A[k][0] == 'head part 0' and ishead(B[k][0])]; sd = [k for k in sk if max(abs(int(A[k][1][i]) - int(B[k][1][i])) for i in range(3)) > 8]
oth = {}
for k in both:
    if ishead(B[k][0]) and not ishead(A[k][0]): oth[A[k][0]] = oth.get(A[k][0], 0) + 1
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/two_traces_of_a_box_px_by_the_draw.py', says=a.says, box=[x0, y0, x1, y1],
    a=dict(name=na, trace=pa.split('/')[-1], traceSha256=sha(pa), still=TA.get('still'), head=TA.get('head'), pxInTheBox=len(A), pxByTheDraw=by(A)),
    b=dict(name=nb, trace=pb.split('/')[-1], traceSha256=sha(pb), still=TB.get('still'), head=TB.get('head'), pxInTheBox=len(B), pxByTheDraw=by(B)),
    pxInBoth=len(both), crossCountDrawInA_DrawInB=dict(sorted(cross.items(), key=lambda kv: -kv[1])),
    theHeadsDrawInBoth=dict(px=len(hb), differingByMoreThan8=len(df), theirBox=None if not df else [min(k[0] for k in df), min(k[1] for k in df), max(k[0] for k in df), max(k[1] for k in df)]),
    theHeadsDrawInB_AnotherDrawInA=oth,
    # added after the first prints (the keys above are as they were): the px where A shows the head's part 0 (the skin) and B the head's draw
    theSkinPart0InA_TheHeadsDrawInB=dict(px=len(sk), differingByMoreThan8=len(sd), theirBox=None if not sd else [min(k[0] for k in sd), min(k[1] for k in sd), max(k[0] for k in sd), max(k[1] for k in sd)]))
json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(dict(box=out['box'], a=out['a']['pxByTheDraw'], b=out['b']['pxByTheDraw'], headInBoth=out['theHeadsDrawInBoth'], headInB_otherInA=oth, skinInA_headInB=out['theSkinPart0InA_TheHeadsDrawInB'])))
