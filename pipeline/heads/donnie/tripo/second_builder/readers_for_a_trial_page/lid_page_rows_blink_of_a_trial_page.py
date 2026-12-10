"""lid_page_rows.py: the lids' rows at 26.3 degrees upright from the seat, put together for the head's test (runs lid_edge.py and lid_edge_lamp_left_out.py; numpy, PIL).

    python3 lid_page_rows.py --tier film --mark-report wb.film.json [--held NAMED.png,MARKED.png] [--cards NAMED.png,MARKED.png]
                             [--blink NAMED.png,MARKED.png] --out lid_edge_on_the_page_26_3.json

One tier a call; the json keeps the other tier and the parts not given again only while they are of the same head file. Every still
carries its record and must have been drawn with the number 26.3 handed to the page's camera (the lead's 3x, B1814 (2)) and 0 changed files.
  held    the look held on the player (ring_still.mjs, the page's own eye shapes): lid_edge_lamp_left_out.py --step 1.3 on the head
          file's still and its whole-ball marked copy's still (B3884 (5): lid_edge.py's copy that leaves the lamp highlight's px out
          of the edge find; lid_edge.py read the highlight's rim as the upper lid's edge at this look, 3.0 and 2.0 px where the trace
          reads 1.0; second_builder/held_look_readers_side_by_side_lamp_left_out.json).
  cards   the look at his cards as the page shows it (seat_pair.mjs --page-eye-look, frame 33): lid_edge.py --step 1.3, the same way.
  blink   the head file and its whole-ball marked copy at eyeBlinkLeft 1 and eyeBlinkRight 1 alone, the balls at rest (seat_pair.mjs
          --eyes-at-rest, frame 33, no other eye shape), one call so both stand in one pose: the pixels where the marked copy's still
          stands over 40 from the head file's still in a channel, inside the two eyes' boxes of the cards reading grown by 12 px on
          every side. The two files differ in the balls' colours alone, so such a pixel is ball showing through or past a shut lid.
          (A first reader counted mark-coloured pixels of the marked still alone and took dark skin of colour [26,5,2] for a mark.)
          Needs the cards reading first (same frame, same camera).
  specks  at each of the two looks (B1787 (3) (c)): pixels inside the two eyes' box grown by 14 px that are not the opening's (the
          ball's joined pixels of lid_edge.py) nor next to it (8 neighbours), where the marked copy's still stands over 40 from the head
          file's still in a channel and is over 40 redder (red less the greater of green and blue): ball seen away from the opening,
          through or past the lid's skin. Said: the count, each place and the head file's still's luma there (a pale speck reads high).
The head's test (shapes.test.mjs) holds the bars the lead gave in B1824 (2) and asks that every reading is of the head file as it
stands. It does not say how the eye looks.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--mark-report', required=True); ap.add_argument('--out', required=True)
for k in ('held', 'cards', 'blink'): ap.add_argument('--' + k, default='')
a = ap.parse_args(); here = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); M = json.load(open(a.mark_report))
doc = json.load(open(a.out)) if os.path.exists(a.out) else dict(tool='pipeline/heads/donnie/tripo/lid_page_rows.py', what='the lids at 26.3 degrees upright from the seat (the number 26.3 handed to setCamera, 3.0 times): the look held on the player, the look at his cards at frame 33, and eyeBlink 1; the page\'s own eye shapes at the two looks', tiers={})
row = doc['tiers'].get(a.tier, {})
if row.get('headSha256') != M['readSha256']: row = dict(headSha256=M['readSha256'], markedCopySha256=M['sha256'])
def edge(pair, reader='lid_edge.py'):
    named, marked = pair.split(','); tmp = '/tmp/lid_page_rows.%d.json' % os.getpid()
    p = subprocess.run([sys.executable, os.path.join(here, reader), named, marked, '--mark-report', a.mark_report, '--step', '1.3', '--report', tmp], capture_output=True, text=True)
    assert p.returncode == 0, p.stderr[-600:]; r = json.load(open(tmp)); os.remove(tmp)
    assert abs(r['camera']['fovDeg'] - 26.3) < 1e-6, 'the still was not drawn at 26.3'
    from scipy import ndimage
    K = np.asarray(Image.open(marked).convert('RGB'), float); N = np.asarray(Image.open(named).convert('RGB'), float); mx, mn = K.max(2), K.min(2); raw = (mx > 24) & (mn < 0.08 * mx)
    R_, G_, B_ = K[..., 0], K[..., 1], K[..., 2]; marks = ((G_ > 40) & (G_ > 2 * R_) & (G_ > 2 * B_)) | ((B_ > 40) & (B_ > 2 * R_) & (B_ > 2 * G_))
    lab, _ = ndimage.label(raw, structure=np.ones((3, 3))); keep = np.unique(lab[marks]); ball = np.isin(lab, keep[keep > 0]); ys, xs = np.nonzero(ball)
    box = [int(xs.min()) - 14, int(ys.min()) - 14, int(xs.max()) + 14, int(ys.max()) + 14]; red = lambda Q: Q[..., 0] - np.maximum(Q[..., 1], Q[..., 2])
    sp = (np.abs(K - N).max(2) > 40) & (red(K) > red(N) + 40) & ~ndimage.binary_dilation(ball, structure=np.ones((3, 3))); m = np.zeros_like(sp); m[box[1]:box[3] + 1, box[0]:box[2] + 1] = True; sp &= m
    ys, xs = np.nonzero(sp); r['ballSeenAwayFromTheOpening'] = dict(boxPx=box, px=int(sp.sum()), at=[dict(px=[int(x), int(y)], lumaInTheHeadFilesStill=int(round(float(N[y, x] @ np.array([0.2126, 0.7152, 0.0722]))))) for x, y in zip(xs, ys)][:40])
    return r
if a.held: row['held'] = edge(a.held, 'lid_edge_lamp_left_out.py')
if a.cards: row['cards'] = edge(a.cards)
if a.blink:
    assert 'cards' in row, 'the cards reading comes first'; named, marked = a.blink.split(','); rn, rec = json.load(open(named + '.record.json')), json.load(open(marked + '.record.json')); c = row['cards']
    blinkTrialFiles = [r_['checkout'].get('filesThatDifferFromTheCommit', 0) for r_ in (rn, rec)]  # second builder, B5926 (2): the row's reader refuses a blink still drawn with changed files; this copy reads it and prints what differed
    print('second_builder/readers_for_a_trial_page: a copy of the reader that reads a blink still of a trial page; not a row record; the blink stills files that differ from their commit:', json.dumps(blinkTrialFiles)[:600])
    assert rn['head']['sha256'] == M['readSha256'] and rec['head']['sha256'] == M['sha256'] and rec['camera'] == c['camera'] == rn['camera'], 'the blink stills are not of the head file and its marked copy at the cards reading\'s camera'
    sh = rec.get('eyeballs', {}).get('eyeShapesTheStillWasDrawnWith', {})
    for r_ in (rn, rec): assert r_['face']['shapes'].get('eyeBlinkLeft') == 1 and r_['face']['shapes'].get('eyeBlinkRight') == 1, 'a still is not at eyeBlink 1'
    K = np.asarray(Image.open(marked).convert('RGB'), float); N = np.asarray(Image.open(named).convert('RGB'), float); dif = np.abs(K - N).max(2) > 40; eyes = []
    for e in c['eyesFromThePicturesLeft']:
        x0, y0, x1, y1 = e['boxPx']; x0, y0, x1, y1 = x0 - 12, y0 - 12, x1 + 12, y1 + 12; m = dif[y0:y1 + 1, x0:x1 + 1]; ys, xs = np.nonzero(m)
        eyes.append(dict(boxPx=[x0, y0, x1, y1], ballPxShowing=int(m.sum()), at=[[int(x0 + x), int(y0 + y)] for x, y in list(zip(xs, ys))[:12]]))
    row['blink'] = dict(named=dict(still=os.path.basename(named), sha256=sha(named)), marked=dict(still=os.path.basename(marked), sha256=sha(marked)), checkout=rec['checkout']['commit'], camera=rec['camera'], page=rec.get('page'), faceShapes=rec['face']['shapes'],
                        eyeballs=rec.get('eyeballs', {}).get('look'), eyeShapesTheStillWasDrawnWith=sh, counted='pixels where the marked copy\'s still stands over 40 from the head file\'s still in a channel', eyesFromThePicturesLeft=eyes)
doc['tiers'][a.tier] = row; json.dump(doc, open(a.out, 'w'), indent=1)
say = lambda r: [(e['lowerEdge']['greatestStepPx'], e['upperEdge']['greatestStepPx'], e['crossed']['px']) for e in r['eyesFromThePicturesLeft']] + [dict(specks=r['ballSeenAwayFromTheOpening']['px'])]
print(json.dumps(dict(tier=a.tier, head=row['headSha256'][:8], held=say(row['held']) if 'held' in row else None, cards=say(row['cards']) if 'cards' in row else None, blink=[e['ballPxShowing'] for e in row['blink']['eyesFromThePicturesLeft']] if 'blink' in row else None)))
