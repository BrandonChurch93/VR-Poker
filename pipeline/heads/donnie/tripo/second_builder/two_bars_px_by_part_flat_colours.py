#!/usr/bin/env python3
"""two_bars_px_by_part_flat_colours.py: a PRINT, read-only (B4840 (3)): the px of bar 3's row (a thin pale line) and the px of
bar 5's shade in frames of stills, each px by the part that draws it, in flat part colours beside the lit frame, with counts by
part and the points under them. It changes nothing and judges nothing; no bar is in this tool.

    python3 -B second_builder/two_bars_px_by_part_flat_colours.py --frame NAME=STILL.png,TRACE.json,ROW.json|-,x0,y0,x1,y1 [--frame ..] \
        [--other NAME=PXBYSTATE.json,READ,TIER] [--lum 90,140] [--sat 0.6] [--times 8] [--says ".."] --out r.json --picture p.png

A FRAME: a still, trace_box.py's trace of it, a print of thin_pale_line_px_by_part.py on it (or - for none) and a box of the
still's px (both edges inside) in which the shade is counted. BAR 3'S PX: the rows of ROW.json; those whose two neighbours are
both the head's skin are the count the bar reads, the others are named apart. BAR 5'S PX: the px of the box with Lum = 0.299 R
+ 0.587 G + 0.114 B inside --lum and saturation (max - min) / max at or over --sat, as px_of_a_shade_in_a_box.py counts them.
THE PART of a px, by the trace, as thin_pale_line_px_by_part.py names it: 'the head's skin' (the draw head, its triangle's
three _PART all 0), 'the mouth's piece N' (the draw head, the greatest _PART N), or the draw's own name (teeth_upper,
teeth_lower, a body's draw); 'not in the trace' when the trace does not hold the px. PRINTED per frame: both sets' px by part,
the px that are in both sets, the triangles and the points under each set, and the triangles and points under both. --other:
a read of a print of px_by_the_state_of_their_points.py on another kind's still (the same rows of points); its points are laid
beside the bar 3 points (points under both) of each frame whose trace's head is of TIER; other frames get none. THE PICTURE: a row a frame, in the order given; in a row four panels
of the trace's box, each still px drawn --times times its size with no smoothing: the lit still; every px in its part's flat
colour; bar 3's px in their part's flat colour over the still in grey at a third of its Lum; bar 5's px likewise. No words are
drawn in the picture; the colours and the rows are named in the report. numpy and PIL.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--frame', action='append', required=True); ap.add_argument('--other', action='append', default=[]); ap.add_argument('--lum', default='90,140'); ap.add_argument('--sat', type=float, default=0.6)
ap.add_argument('--times', type=int, default=8); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); ap.add_argument('--picture', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); lo, hi = [float(v) for v in a.lum.split(',')]
COL = {"the head's skin": (236, 190, 160), 'teeth_upper': (255, 255, 255), 'teeth_lower': (170, 200, 255), 'nothing': (0, 0, 0), 'not in the trace': (60, 60, 60)}; PIECE = [(200, 40, 40), (40, 160, 60), (50, 90, 220), (230, 200, 30), (170, 60, 200), (30, 190, 200), (240, 130, 20), (120, 90, 50)]; OTHER = [(255, 0, 255), (0, 255, 160), (140, 255, 0)]; used = {}
def colour(k):
    if k not in used: used[k] = COL[k] if k in COL else PIECE[(int(k.rsplit(' ', 1)[1]) - 1) % len(PIECE)] if k.startswith("the mouth's piece ") else OTHER[len([u for u in used if u not in COL and not u.startswith("the mouth's piece ")]) % len(OTHER)]
    return used[k]
def kind(p):
    if p is None: return 'not in the trace'
    d = p.get('drawnByThatRule')
    if not d: return 'nothing'
    if d['draw'] != 'head': return d['draw']
    return "the head's skin" if max(d['parts']) == 0 else "the mouth's piece %d" % max(d['parts'])
def tally(pxs, at):
    by = {}; tris = set(); pts = set()
    for q in pxs:
        p = at.get(q); k = kind(p); by[k] = by.get(k, 0) + 1; d = (p or {}).get('drawnByThatRule')
        if d and d['draw'] == 'head': tris.add(int(d['triangleRow'])); pts.update(int(i) for i in d['points'])
    return dict(sorted(by.items(), key=lambda kv: -kv[1])), tris, pts
others = {}
for o in a.other:
    name, v = o.split('=', 1); f, rd, tier = v.split(','); P = json.load(open(f)); r = [x for x in P['reads'] if x['name'] == rd][0]
    others[name] = dict(file=os.path.basename(f), sha256=sha(f), read=rd, tier=tier, kindFile=P['files']['kind'], px=r['px'], points=sorted({int(i) for w in r['rows'] for i in w.get('points', [])}), triangles=sorted({int(w['triangleRow']) for w in r['rows'] if 'triangleRow' in w}))
frames = []; strips = []
for s in a.frame:
    name, v = s.split('=', 1); f, tr, rj, x0, y0, x1, y1 = v.split(','); x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1); im = np.asarray(Image.open(f).convert('RGB')); T = json.load(open(tr))
    if T['still']['sha256'] != sha(f): raise SystemExit('the trace %s is not of the still %s' % (tr, f))
    at = {tuple(p['at']): p for p in T['px']}; xs = [q[0] for q in at]; ys = [q[1] for q in at]; bx = [min(xs), min(ys), max(xs), max(ys)]
    row3 = []; rowOther = []; R = None
    if rj != '-':
        R = json.load(open(rj))
        if R['still']['sha256'] != sha(f): raise SystemExit('the row print %s is not of the still %s' % (rj, f))
        for w in R['rows']: (row3 if w['neighbours'] == ["the head's skin", "the head's skin"] and w['kind'] == "the head's skin" else rowOther).append(tuple(w['px']))
    c = im[y0:y1 + 1, x0:x1 + 1].astype(float); L = 0.299 * c[..., 0] + 0.587 * c[..., 1] + 0.114 * c[..., 2]; mx = c.max(2); sa = (mx - c.min(2)) / np.maximum(mx, 1); yy, xx = np.nonzero((L >= lo) & (L <= hi) & (sa >= a.sat)); shade = [(int(x) + x0, int(y) + y0) for x, y in zip(xx, yy)]
    b3, t3, p3 = tally(row3, at); bo, to, po = tally(rowOther, at); b5, t5, p5 = tally(shade, at); both = sorted(set(row3 + rowOther) & set(shade)); allBy, _, _ = tally(list(at), at)
    fr = dict(name=name, still=dict(file=os.path.basename(f), sha256=sha(f)), trace=dict(file=os.path.basename(tr), sha256=sha(tr), head=T['head'], camera=T['camera'], boxOfItsPx=bx), rowPrint=None if R is None else dict(file=os.path.basename(rj), sha256=sha(rj), box=R['box']),
              everyPxOfTheTracesBoxByPart=allBy,
              bar3=dict(pxTheBarReads=len(row3), byPart=b3, otherLinePxOfTheRowPrint=len(rowOther), otherLinePxByPart=bo, px=[list(q) for q in row3], otherPx=[list(q) for q in rowOther], triangles=sorted(t3 | to), points=sorted(p3 | po)),
              bar5=dict(box=[x0, y0, x1, y1], pxOfTheBox=int(L.size), pxOfTheShade=len(shade), byPart=b5, px=[list(q) for q in shade], triangles=sorted(t5), points=sorted(p5)),
              pxInBothSets=[list(q) for q in both], trianglesUnderBoth=sorted((t3 | to) & t5), pointsUnderBoth=sorted((p3 | po) & p5),
              bar3PointsAlsoUnderAnotherKindsRead=dict((k, dict(points=sorted((p3 | po) & set(o['points'])), triangles=sorted((t3 | to) & set(o['triangles'])))) for k, o in others.items() if o['tier'] == T['head'].get('tier')))
    frames.append(fr)
    w, h = bx[2] - bx[0] + 1, bx[3] - bx[1] + 1; lit = im[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1]; g = (0.299 * lit[..., 0] + 0.587 * lit[..., 1] + 0.114 * lit[..., 2]) / 3; grey = np.repeat(g[..., None], 3, 2).astype(np.uint8); flat = np.zeros((h, w, 3), np.uint8); m3 = grey.copy(); m5 = grey.copy()
    for (x, y), p in at.items(): flat[y - bx[1], x - bx[0]] = colour(kind(p))
    for (x, y) in row3 + rowOther:
        if bx[0] <= x <= bx[2] and bx[1] <= y <= bx[3]: m3[y - bx[1], x - bx[0]] = colour(kind(at.get((x, y))))
    for (x, y) in shade:
        if bx[0] <= x <= bx[2] and bx[1] <= y <= bx[3]: m5[y - bx[1], x - bx[0]] = colour(kind(at.get((x, y))))
    up = lambda z: np.repeat(np.repeat(z, a.times, 0), a.times, 1); gap = np.full((h * a.times, 8, 3), 128, np.uint8); strips.append(np.concatenate([up(lit), gap, up(flat), gap, up(m3), gap, up(m5)], 1))
    print(name, '| bar 3 px', len(row3), b3, 'other line px', len(rowOther), bo, '| shade px', len(shade), b5, '| px in both', len(both), '| triangles under both', len(fr['trianglesUnderBoth']), 'points under both', len(fr['pointsUnderBoth']), '| with others', {k: len(v['points']) for k, v in fr['bar3PointsAlsoUnderAnotherKindsRead'].items()})
Wd = max(s.shape[1] for s in strips); rows = []
for i, s in enumerate(strips):
    if i: rows.append(np.full((8, Wd, 3), 128, np.uint8))
    rows.append(np.concatenate([s, np.full((s.shape[0], Wd - s.shape[1], 3), 128, np.uint8)], 1))
pic = np.concatenate(rows, 0); Image.fromarray(pic, 'RGB').save(a.picture)
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/two_bars_px_by_part_flat_colours.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, theShade=dict(lum=[lo, hi], saturationAtLeast=a.sat),
               picture=dict(file=os.path.basename(a.picture), sha256=sha(a.picture), bytes=os.path.getsize(a.picture), size=[int(pic.shape[1]), int(pic.shape[0])], eachStillPxDrawnTimes=a.times, rowsTopToBottom=[f['name'] for f in frames], panelsLeftToRight=['the lit still', "every px in its part's flat colour", "bar 3's px in their part's flat colour over the still in grey", "bar 5's shade's px in their part's flat colour over the still in grey"], flatColourByPart={k: list(v) for k, v in used.items()}, between='grey 128, 8 px'),
               others=others, frames=frames, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.out, 'w'), indent=1, allow_nan=False)
