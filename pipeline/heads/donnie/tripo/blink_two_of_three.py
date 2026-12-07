#!/usr/bin/env python3
"""blink_two_of_three.py: the ball px showing at eyeBlink 1, counted as B1988 (4) counts specks: only px that stand in two draws of three.

    python3 blink_two_of_three.py --tier rough --row lid_edge_on_the_page_26_3.json --pairs N1.png,M1.png N2.png,M2.png N3.png,M3.png [--out r.json]
                                  [--another N.png,M.png]

WHY: lid_page_rows.py's blink reading counts, on ONE draw of the head file and its whole-ball marked copy (seat_pair.mjs --eyes-at-rest,
eyeBlinkLeft 1 and eyeBlinkRight 1, 26.3 handed to the page's camera), the px where the marked copy's still stands over 40 from the head
file's still in a channel, inside the two eyes' boxes of the cards reading grown by 12 px. On the joiner's 2e3f4fe7 page that count read
1 px on rough, a single px with no neighbour. This reads the same count on three draws of the same call and says which px stand in two.
READS: the boxes from --row's tiers.TIER.blink.eyesFromThePicturesLeft (already grown); each pair's records (same head file, same marked
copy, same camera, both blink shapes at 1, no changed file).
WRITES: per draw the px in each box and the px in the whole picture; the px of each box that stand in two draws or more.
--another: ONE draw of another head file and its marked copy on the same checkout with the same camera (the head file of the reading
before, to tell a px the page brings from a px the file brings): its px in each box and in the whole picture, and which of the px that
stand in two draws of three it also holds. One draw, so it stands against no bar.
What it does not say: whether a px that stands is seen as a fault, or what another camera, look or drawer shows.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--row', required=True); ap.add_argument('--pairs', nargs=3, required=True); ap.add_argument('--out', default=''); ap.add_argument('--another', default=''); a = ap.parse_args()
for p in a.pairs: assert '/references/' not in os.path.abspath(p.split(',')[0])
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
boxes = [e['boxPx'] for e in json.load(open(a.row))['tiers'][a.tier]['blink']['eyesFromThePicturesLeft']]; draws, masks, first = [], [], None
for pair in a.pairs:
    named, marked = pair.split(','); rn, rm = json.load(open(named + '.record.json')), json.load(open(marked + '.record.json'))
    for r in (rn, rm):
        assert r['checkout'].get('filesThatDifferFromTheCommit', 0) in (0, []), 'a still was drawn with changed files'
        assert r['face']['shapes'].get('eyeBlinkLeft') == 1 and r['face']['shapes'].get('eyeBlinkRight') == 1, 'a still is not at eyeBlink 1'
    key = (rn['head']['sha256'], rm['head']['sha256'], json.dumps(rn['camera'], sort_keys=True), rn['checkout']['commit']); first = first or key
    assert key == first and rm['camera'] == rn['camera'] and rm['checkout']['commit'] == rn['checkout']['commit'], 'the three pairs are not of one head file, one marked copy, one camera and one checkout'
    dif = np.abs(np.asarray(Image.open(marked).convert('RGB'), float) - np.asarray(Image.open(named).convert('RGB'), float)).max(2) > 40; masks.append(dif)
    draws.append(dict(named=dict(still=named.split('/')[-2] + '/' + os.path.basename(named), sha256=sha(named)), marked=dict(still=marked.split('/')[-2] + '/' + os.path.basename(marked), sha256=sha(marked)),
                      pxInEachBox=[int(dif[y0:y1 + 1, x0:x1 + 1].sum()) for x0, y0, x1, y1 in boxes], pxInTheWholePicture=int(dif.sum())))
two = np.sum(masks, axis=0) >= 2; eyes = []
for x0, y0, x1, y1 in boxes:
    ys, xs = np.nonzero(two[y0:y1 + 1, x0:x1 + 1]); eyes.append(dict(boxPx=[x0, y0, x1, y1], ballPxShowingInTwoDrawsOfThree=int(len(ys)), at=[[int(x0 + x), int(y0 + y)] for x, y in list(zip(xs, ys))[:12]]))
ys, xs = np.nonzero(two)
out = dict(tool='pipeline/heads/donnie/tripo/blink_two_of_three.py', tier=a.tier, headSha256=first[0], markedCopySha256=first[1], checkout=first[3], camera=json.loads(first[2]),
           counted="px where the marked copy's still stands over 40 from the head file's still in a channel, that do so in two or more of the three draws (B1988 (4))",
           draws=draws, eyesFromThePicturesLeft=eyes, pxInTheWholePictureInTwoDrawsOfThree=dict(px=int(len(ys)), at=[[int(x), int(y)] for x, y in list(zip(xs, ys))[:20]]))
if a.another:
    named, marked = a.another.split(','); rn, rm = json.load(open(named + '.record.json')), json.load(open(marked + '.record.json'))
    for r in (rn, rm):
        assert r['checkout'].get('filesThatDifferFromTheCommit', 0) in (0, []) and r['checkout']['commit'] == first[3] and json.dumps(r['camera'], sort_keys=True) == first[2], 'the other pair is not of this checkout and camera'
        assert r['face']['shapes'].get('eyeBlinkLeft') == 1 and r['face']['shapes'].get('eyeBlinkRight') == 1, 'a still is not at eyeBlink 1'
    dif = np.abs(np.asarray(Image.open(marked).convert('RGB'), float) - np.asarray(Image.open(named).convert('RGB'), float)).max(2) > 40; ys2, xs2 = np.nonzero(dif)
    out['anotherHeadFileOneDraw'] = dict(headSha256=rn['head']['sha256'], markedCopySha256=rm['head']['sha256'], named=dict(still=named.split('/')[-2] + '/' + os.path.basename(named), sha256=sha(named)), marked=dict(still=marked.split('/')[-2] + '/' + os.path.basename(marked), sha256=sha(marked)),
        pxInEachBox=[int(dif[y0:y1 + 1, x0:x1 + 1].sum()) for x0, y0, x1, y1 in boxes], pxInTheWholePicture=int(dif.sum()), at=[[int(x), int(y)] for x, y in list(zip(xs2, ys2))[:20]],
        ofThePxThatStandInTwoDrawsOfThreeAlsoHere=int((two & dif).sum()))
    print('another head file, one draw:', out['anotherHeadFileOneDraw']['headSha256'][:8], out['anotherHeadFileOneDraw']['pxInEachBox'], out['anotherHeadFileOneDraw']['pxInTheWholePicture'], 'of the px that stand, also here:', out['anotherHeadFileOneDraw']['ofThePxThatStandInTwoDrawsOfThreeAlsoHere'])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(dict(tier=a.tier, head=first[0][:8], perDraw=[(d['pxInEachBox'], d['pxInTheWholePicture']) for d in draws], twoOfThree=[e['ballPxShowingInTwoDrawsOfThree'] for e in eyes], wholePicture=out['pxInTheWholePictureInTwoDrawsOfThree'])))
