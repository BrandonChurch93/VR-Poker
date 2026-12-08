#!/usr/bin/env python3
"""lit_px_by_owner.py: a READER (B2757 (2)). Whose draw each lit px in the black of lit_px_in_the_black.py's reading is: the head file's
or the mouth's own draw. It changes nothing and judges nothing.

    python3 lit_px_by_owner.py --lit lit_px_in_the_black_rough_laugh_gl.json --still S.png --glb HEAD.glb --out by_owner.json

--still: one of the three draws the reading counted (its record beside it; its sha256 must be one of the reading's draws). Each px the
reading holds (in two draws of three) and its 8 neighbours are traced by held_px_trace.py (a ray through the px's middle; the triangle it
meets first). The owner said per px:
  head            the px's own ray meets a triangle of the head's draw first and no neighbour's ray meets the mouth's draw first
  mouth           the px's own ray meets a triangle of the mouth's draw first (its row is said)
  besideTheMouth  the px's own ray meets the head's draw first but a neighbour's ray meets the mouth's draw first (a px on a tooth's
                  edge, mixed by the drawer; the neighbour's rows are said). It is counted with the mouth's, apart.
What it cannot say: how a px looks."""
import argparse, hashlib, json, os, subprocess, sys
ap = argparse.ArgumentParser(); ap.add_argument('--lit', required=True); ap.add_argument('--still', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
D = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); L = json.load(open(a.lit))
assert L['head']['sha256'] == sha(a.glb), 'the reading is of another head file'; assert sha(a.still) in [d['sha256'] for d in L['draws']], 'the still is none of the reading\'s draws'
held = [tuple(p['at']) for g in L['groups'] for p in g['pxAt'] if p['inDraws'] >= 2]; want = sorted(set((x + dx, y + dy) for x, y in held for dx in (-1, 0, 1) for dy in (-1, 0, 1)))
part = a.out + '.part.json'
if want:
    r = subprocess.run([sys.executable, '-B', os.path.join(D, 'held_px_trace.py'), '--still', a.still, '--glb', a.glb, '--px', ';'.join('%d,%d' % p for p in want), '--out', part], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[-800:])
else: json.dump(dict(px=[], check='no px is held: nothing was traced'), open(part, 'w'))
T = json.load(open(part)); os.remove(part); first = {tuple(p['at']): p.get('drawnByThatRule') for p in T['px']}; out = []
for x, y in held:
    f = first.get((x, y)); nb = sorted(set(first[(x + dx, y + dy)]['triangleRow'] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and first.get((x + dx, y + dy)) and first[(x + dx, y + dy)]['draw'] == 'mouth'))
    owner = 'mouth' if f and f['draw'] == 'mouth' else 'besideTheMouth' if nb else 'head' if f else 'none'
    out.append(dict(at=[x, y], owner=owner, draw=f and f['draw'], triangleRow=f and f['triangleRow'], parts=f and f.get('parts'), neighboursRowsOfTheMouthsDraw=nb))
cnt = lambda o: sum(1 for q in out if q['owner'] == o)
rep = dict(tool='pipeline/heads/donnie/tripo/lit_px_by_owner.py', reading=dict(file=os.path.basename(a.lit), sha256=sha(a.lit)), head=L['head'], drawer=L['drawer'], box=L['box'], still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), check=T.get('check'),
           pxHeldInTwoDrawsOfThree=len(held), theHeadFiles=cnt('head'), theMouthsOwnDraw=cnt('mouth'), besideTheMouthsDraw=cnt('besideTheMouth'), metNoTriangle=cnt('none'), rowsOfTheMouthsDraw=sorted(set([q['triangleRow'] for q in out if q['owner'] == 'mouth'] + [r_ for q in out if q['owner'] == 'besideTheMouth' for r_ in q['neighboursRowsOfTheMouthsDraw']])), px=out)
json.dump(rep, open(a.out, 'w'), indent=1); print(json.dumps({k: rep[k] for k in rep if k not in ('px', 'check', 'head', 'reading')})); [print(' ', q['at'], q['owner'], q['draw'], q['triangleRow'], q['neighboursRowsOfTheMouthsDraw']) for q in out]
