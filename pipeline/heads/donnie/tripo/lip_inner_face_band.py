#!/usr/bin/env python3
"""lip_inner_face_band.py: a READER (B2834 (3), B2851 (3)). The band between the upper lip's skin and the upper teeth at one face from the
seat, read from trace_box.py's trace of one still (every triangle each px's ray meets, nearest first). It changes nothing and judges nothing.

    python3 lip_inner_face_band.py --trace T.json --record STILL.png.record.json [--out r.json]

THE UPPER TEETH: the draw `teeth_upper` (film), or the rows of the draw `mouth` whose three points are of _PART 1 (rough).
A COLUMN OVER THE UPPER TEETH: a px column of the trace's box that shows a px of them. In each, THE BAND is the unbroken run of px that
stands straight above the topmost px of the upper teeth and is drawn by none of the head's rows that own texels seen from their front
(the skin): each of its px is said by kind: the head's own lining (a row of the head's draw that owns no texels), the skin's back, the gums
(film's draw `gums`), the mouth's other parts, another draw, no triangle. The run ends at the first px of the skin's front.
SAID: the columns over the upper teeth; the columns with a band; the band's px in all, by kind, and of the HEAD FILE'S OWN (the head's own
lining, the skin's back); per column the band's height in px (middle, most, and how many columns at each height); the head's rows with
the most px; the band's mean colour and lum (0.2126 r + 0.7152 g + 0.0722 b) by kind. What it cannot say: whether a band is one a real
lip shows; how the approved sheet's lip meets its teeth (that sheet is a picture with no triangles to trace).
"""
import argparse, collections, hashlib, json, os, statistics
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--record', required=True); ap.add_argument('--out'); a = ap.parse_args()
T = json.load(open(a.trace)); rec = json.load(open(a.record)); tier = T['head']['tier']; assert rec['pngSha256'] == T['still']['sha256'], 'the record is of another still'
own = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
P = {tuple(p['at']): p for p in T['px']}; xs = sorted({x for x, y in P}); ys = sorted({y for x, y in P})
def kind(p):
    r = p.get('drawnByThatRule') or {}
    if not r: return 'no triangle'
    if r['draw'] == 'head':
        if r['triangleRow'] >= own: return "the head's own lining"
        return 'the skin' if r.get('faces') == 'front' else "the skin's back"
    if r['draw'] == 'teeth_upper' or (r['draw'] == 'mouth' and all(q == 1 for q in r.get('parts') or [0])): return 'the upper teeth'
    if r['draw'] == 'gums': return 'the gums'
    if r['draw'] in ('mouth', 'teeth_lower'): return "the mouth's other parts"
    return 'another draw: ' + r['draw']
MINE = ("the head's own lining", "the skin's back"); lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
cols = 0; heights = []; mineH = []; byKind = collections.Counter(); rows = collections.Counter(); colour = collections.defaultdict(list); band = []; noSkinAbove = 0
for x in xs:
    top = next((y for y in ys if kind(P[(x, y)]) == 'the upper teeth'), None)
    if top is None: continue
    cols += 1; run = []; y = top - 1
    while (x, y) in P and kind(P[(x, y)]) != 'the skin': run.append(P[(x, y)]); y -= 1
    if (x, y) not in P: noSkinAbove += 1; continue
    heights.append(len(run)); mineH.append(sum(kind(p) in MINE for p in run))
    for p in run:
        k = kind(p); byKind[k] += 1; colour[k].append(p['colour']); band.append(p['at'])
        if k in MINE: rows[str(p['drawnByThatRule']['triangleRow'])] += 1
mean = lambda v: [round(sum(c[i] for c in v) / len(v), 1) for i in range(3)]
out = dict(tool='pipeline/heads/donnie/tripo/lip_inner_face_band.py', trace=dict(file=os.path.basename(a.trace), sha256=hashlib.sha256(open(a.trace, 'rb').read()).hexdigest()), still=T['still'], head=T['head'], tier=tier,
           drawer=rec['drawerAsked'], camera=T['camera'], face=rec.get('face'), lights=rec.get('lights'), checkout=rec.get('checkout'), box=[xs[0], ys[0], xs[-1] + 1, ys[-1] + 1], rowsThatOwnTexels=own,
           columnsOverTheUpperTeeth=cols, columnsWhoseRunLeavesTheBoxBeforeTheSkinNotCounted=noSkinAbove, columnsWithABand=sum(h > 0 for h in heights), bandPx=sum(heights), bandPxByKind=dict(byKind.most_common()),
           bandPxOfTheHeadFilesOwn=sum(mineH), columnsWithTheHeadFilesOwnInTheBand=sum(h > 0 for h in mineH),
           heightPx=dict(middle=statistics.median(heights) if heights else None, most=max(heights) if heights else None, columnsByHeight={str(k): v for k, v in sorted(collections.Counter(heights).items())}),
           heightPxOfTheHeadFilesOwn=dict(middle=statistics.median(mineH) if mineH else None, most=max(mineH) if mineH else None, columnsByHeight={str(k): v for k, v in sorted(collections.Counter(mineH).items())}),
           headsRowsWithTheMostPx=dict(rows.most_common(8)), meanColourByKind={k: mean(v) for k, v in colour.items()}, meanLumByKind={k: round(sum(lum(c) for c in v) / len(v), 1) for k, v in colour.items()},
           bandsBox=[min(p[0] for p in band), min(p[1] for p in band), max(p[0] for p in band) + 1, max(p[1] for p in band) + 1] if band else None)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({k: out[k] for k in ('tier', 'drawer', 'columnsOverTheUpperTeeth', 'columnsWithABand', 'bandPx', 'bandPxByKind', 'bandPxOfTheHeadFilesOwn', 'heightPx', 'heightPxOfTheHeadFilesOwn', 'meanColourByKind', 'bandsBox', 'columnsWhoseRunLeavesTheBoxBeforeTheSkinNotCounted')}))
