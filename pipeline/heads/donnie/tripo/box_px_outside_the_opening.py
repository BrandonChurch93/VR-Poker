#!/usr/bin/env python3
"""box_px_outside_the_opening.py: a READER of box_px_what.py's readings: the px of pair rows, of rows that lie under the skin at rest and
of the head's own lining, apart by whether they stand inside the mouth's opening or outside it (the lead's bar of B2529 (4): 0 px of
pair rows, lining and under-rows outside the opening).

    python3 box_px_outside_the_opening.py NAME=what.json [NAME=what.json ..] [--out r.json]

THE OPENING is the one joined piece of box_px_what.py's reading that holds px of the head's own lining or of another draw (the teeth,
the tongue, the mouth's dark): what is seen through the parted lips. Every other piece of the reading stands outside it.
Per reading it writes: the head file's sha256, the box, the opening's own box and px; the px of each of the three kinds outside the
opening and inside it and in the whole box; the px of lum under the reading's near-black bar in the pieces outside the opening
("black beside", the count of row A of B2512 (3)); the lit px of skin rows that lie 10 mm and deeper under the skin at rest and are
joined to the opening (the count of row B of B2512 (3)), and those under 10 mm, as box_px_what.py wrote them; and each outside piece's
box, px by kind and near-black px; and, where the reading was made with the widened reader (B2686 (3)), the skin's front px drawn
inside the opening (runs of at most 10 px between two px of the opening's piece, groups of 3 px or more) with the groups' boxes, as
box_px_what.py wrote them (null where the reading was made before the reader was widened).
It counts nothing itself in a picture and moves no bar; the row of B2488 (3) in shapes.test.mjs (pair rows and under-rows anywhere in
the box, lining outside the opening) stands as it is.
"""
import json, sys
K = ("a pair's row", "a row that lies under the skin at rest", "the head's own lining")
def read(f):
    r = json.load(open(f)); P = r['pieces']
    op = next((p for p in P if p['pxByKind'].get(K[2]) or any(k.startswith('another draw') for k in p['pxByKind'])), None)
    out = {k: sum(p['pxByKind'].get(k, 0) for p in P if p is not op) for k in K}; ins = {k: (op['pxByKind'].get(k, 0) if op else 0) for k in K}
    bes = [p for p in P if p is not op and not all(k.startswith('another draw') for k in p['pxByKind'])]
    j = r.get('skinRowsFromUnderTheSkinJoinedToTheOpeningByMmUnderItAtRest'); lit = lambda ks: sum(j[k]['lit'] for k in ks) if j else None
    return dict(headSha256=r['head']['sha256'], box=r['box'], opening=dict(box=op['box'], px=op['px']) if op else None, outsideTheOpening=out, insideTheOpening=ins,
                inTheWholeBox={k: r['kinds'].get(k, {}).get('px', 0) for k in K}, nearBlackPxBeside=sum(p['lumUnderNearBlack'] for p in bes),
                litSkinPxJoinedToTheOpeningFromUnderTheSkin={'10 mm and deeper at rest': lit(('10 to 20', '20 to 1000')), 'under 10 mm at rest': lit(('0 to 2', '2 to 5', '5 to 10'))},
                skinsFrontPxDrawnInsideTheOpening=(lambda d: dict(px=d['px'], runsOfAtMostPx=d['runsOfAtMostPx'], groupsOfAtLeastPx=d['groupsOfAtLeastPx'], groups=d['groups'], pxInSmallerGroupsNotCounted=d['pxInSmallerGroupsNotCounted'], pxByRunsOfAtMostPx=d['pxByRunsOfAtMostPx']) if d else None)(r.get('skinDrawnInsideTheOpening')),
                piecesOutside=[dict(box=p['box'], px=p['px'], pxByKind=p['pxByKind'], nearBlackPx=p['lumUnderNearBlack']) for p in bes])
if __name__ == '__main__':
    a = sys.argv[1:]; out = None
    if '--out' in a: i = a.index('--out'); out = a[i + 1]; a = a[:i] + a[i + 2:]
    doc = dict(tool='pipeline/heads/donnie/tripo/box_px_outside_the_opening.py', reader='pipeline/heads/donnie/tripo/box_px_what.py', kinds=list(K), readings={})
    for s in a:
        n, f = s.split('=', 1); d = read(f); doc['readings'][n] = d
        print('%s sha256 %s: outside the opening pair %d, under %d, lining %d | inside pair %d, under %d | near-black beside %d' % (n, d['headSha256'][:8], d['outsideTheOpening'][K[0]], d['outsideTheOpening'][K[1]], d['outsideTheOpening'][K[2]], d['insideTheOpening'][K[0]], d['insideTheOpening'][K[1]], d['nearBlackPxBeside']))
    if out: json.dump(doc, open(out, 'w'), indent=1)
