#!/usr/bin/env python3
"""eye_parts_print.py: a print by parts (B3315 (4)). It holds no bar and judges nothing.

dark_over_the_opening.py (the reader, as it stands) on the laugh's still from the seat (26.3 handed to setCamera, 1600x900, the look
held on the player) as ring_still.mjs draws it, and on parts_still.mjs's stills of the same head file with the eye aim off
(--balls-at-rest), with the lids at rest (--lids-at-rest) and with both; and on the copy of F3. One box for all four stills,
taller than the rows' box so that the opening at rest lies inside it (the reader takes one joined piece, and on the plain still it
reads the same numbers in both boxes: printed as a check). It stops if a still's record names another head file or changed files.

    python3 -B eye_parts_print.py --copy /tmp/ref/F3.png --tier rough --asis S.png --balls S.png --lids S.png --both S.png [--out eye_parts_at_the_laugh.json]
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--copy', required=True); ap.add_argument('--tier', required=True)
for n in ('asis', 'balls', 'lids', 'both'): ap.add_argument('--' + n, required=True)
ap.add_argument('--out'); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
COPY = 'left=1684,338,1762,374;right=1850,344,1903,372'; ROW = 'left=700,378,764,414;right=834,378,916,414'; TALL = 'left=696,366,768,420;right=830,366,920,420'
KEYS = ('darkPx', 'whitePx', 'openingPx', 'darkOverOpening', 'openingsWidthPx', 'openingsTallestColumnPx', 'tallestOverWidth', 'whiteLeftOfTheDiscOverWidth', 'whiteRightOfTheDiscOverWidth', 'boxsEdgeTouched')
def read(pic, boxes):
    t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(H, 'dark_over_the_opening.py'), '--picture', pic, '--boxes', boxes, '--out', t], check=True, capture_output=True)
    r = json.load(open(t)); os.remove(t); return {e: {k: v[k] for k in KEYS} for e, v in r['eyes'].items()}
own = sha(os.path.join(H, 'donnie-head.%s.glb' % a.tier)); out = a.out or os.path.join(H, 'eye_parts_at_the_laugh.json')
doc = json.load(open(out)) if os.path.exists(out) else dict(tool='pipeline/heads/donnie/tripo/eye_parts_print.py', reader='pipeline/heads/donnie/tripo/dark_over_the_opening.py',
    what="B3315 (4): the laugh's still from the seat by parts: as the page draws it; the eye aim off (the two eyeball nodes at no turn, the eyeLook shapes at 0); the lids at rest (cheekSquintLeft/Right and the eyeBlink, eyeSquint, eyeWide shapes at 0); both. left and right are the picture's. Nothing here is a row.", boxes=dict(copy=COPY, stills=TALL, rowsBox=ROW), tiers={})
doc['copyOfF3'] = dict(sha256=sha(a.copy), eyes=read(a.copy, COPY)); e = dict(headSha256=own, stills={})
for n in ('asis', 'balls', 'lids', 'both'):
    p = getattr(a, n); rec = json.load(open(p + '.record.json')); ck = rec['checkout']; parts = rec.get('partsTakenOut', dict(ballsAtRest=False, lidsAtRest=False))
    assert rec['head']['sha256'] == own and rec['tier'] == a.tier and ck['filesThatDifferFromTheCommit'] == 0 and rec['px'] == [1600, 900] and abs(rec['camera']['fovDeg'] - 26.3) < 1e-6, n
    assert parts == dict(ballsAtRest=n in ('balls', 'both'), lidsAtRest=n in ('lids', 'both')), (n, parts)
    e['stills'][n] = dict(pngSha256=sha(p), tool=rec['tool'], drawer=rec['drawerAsked'], checkout=ck['commit'], partsTakenOut=parts, ballsTurnAtTheStillDeg=rec['ballsTurnAtTheStillDeg'], eyes=read(p, TALL))
e['asisInTheRowsBox'] = read(a.asis, ROW); doc['tiers'][a.tier] = e; json.dump(doc, open(out, 'w'), indent=1)
row = lambda k: ' '.join('%s %.3f / %.3f' % (n, e['stills'][n]['eyes']['left'][k], e['stills'][n]['eyes']['right'][k]) for n in ('asis', 'balls', 'lids', 'both'))
print(a.tier, 'sha256', own[:8], '| copy white left %.3f / %.3f, dark share %.3f / %.3f' % tuple(doc['copyOfF3']['eyes'][s][k] for k in ('whiteLeftOfTheDiscOverWidth', 'darkOverOpening') for s in ('left', 'right')))
for k in ('whiteLeftOfTheDiscOverWidth', 'whiteRightOfTheDiscOverWidth', 'darkOverOpening', 'tallestOverWidth', 'openingsWidthPx', 'boxsEdgeTouched'): print(' ', k, row(k) if k != 'boxsEdgeTouched' else [e['stills'][n]['eyes'][s][k] for n in e['stills'] for s in ('left', 'right')])
