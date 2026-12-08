#!/usr/bin/env python3
"""dark_over_the_opening_row.py: writes eye_dark_over_the_opening_at_the_laugh.json for the head's test (B3297 (4), B3311 (2)).
It runs dark_over_the_opening.py (the reader) on the copy of F3 (outside git) and on stills of the laugh's peak from the seat
(26.3 handed to setCamera, 1600 x 900, the look held on the player), each drawn by ring_still.mjs. It judges nothing.

    python3 -B dark_over_the_opening_row.py --copy /tmp/ref/F3.png [--still TIER:DRAWER=S.png ...] [--trial NAME:DRAWER=S.png ...] [--dir FOLDER]

A --still must be of FOLDER's head file of that tier (its record's sha256), the row's camera, 0 files differing from the
checkout's commit; it is written under tiers.TIER.DRAWER and the tool stops otherwise. A --trial is a still of a file that
is not landed; it is written under trials.NAME.DRAWER with its head's sha256 from the record. Entries not named are kept."""
import argparse, hashlib, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--copy', required=True); ap.add_argument('--still', action='append', default=[]); ap.add_argument('--trial', action='append', default=[]); ap.add_argument('--dir'); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); D = a.dir or H; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
COPYBOXES = 'left=1684,338,1762,374;right=1850,344,1903,372'; STILLBOXES = 'left=700,378,764,414;right=834,378,916,414'
def read(pic, boxes):
    t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(H, 'dark_over_the_opening.py'), '--picture', pic, '--boxes', boxes, '--out', t], capture_output=True, text=True, check=True)
    r = json.load(open(t)); os.remove(t); return r
def rec(still, tier=None, drawer=None, own=None):
    r = json.load(open(still + '.record.json')); ck = r['checkout']; n = ck['filesThatDifferFromTheCommit']
    assert r['px'] == [1600, 900] and abs(r['camera']['fovDeg'] - 26.3) < 1e-6 and r['drawerAsked'] == drawer and (n == 0 or n == []), "not the row's still: " + still
    if own: assert r['head']['sha256'] == own and r['tier'] == tier, 'the still was drawn with another head file: ' + still
    return dict(headSha256=r['head']['sha256'], tier=r['tier'], checkout=ck['commit'], lookJsonSha256=r.get('lookJsonSha256'), face=r.get('face'))
p = os.path.join(D, 'eye_dark_over_the_opening_at_the_laugh.json'); doc = json.load(open(p)) if os.path.exists(p) else dict(tiers={}, trials={})
c = read(a.copy, COPYBOXES)
doc.update(tool='pipeline/heads/donnie/tripo/dark_over_the_opening_row.py', reader='pipeline/heads/donnie/tripo/dark_over_the_opening.py', rules=c['rules'],
    what="each eye at the laugh, on a picture alone: the dark px over the px of the opening between the lids, and the part of the opening's width that lies left of the disc (the white at the picture's left). The copy of F3's laugh face and the page's still of the laugh's peak from the seat (26.3 handed to setCamera, 1600 x 900, the look held on the player) are read by one rule; a ratio does not ask that they are of one scale. Boxes drawn by hand round each eye; the copy's right box is drawn inside the fold at the nose's side and inside the end of the upper lid's line.",
    copyOfF3=dict(picture=c['picture'], boxes=COPYBOXES, eyes=c['eyes']), stillBoxes=STILLBOXES)
for kv in a.still:
    k, still = kv.split('='); tier, d = k.split(':'); own = sha(os.path.join(D, 'donnie-head.%s.glb' % tier)); r = read(still, STILLBOXES); e = doc['tiers'].get(tier, {})
    if e.get('headSha256') != own: e = dict(headSha256=own)
    e[d] = dict(still=r['picture'], record=rec(still, tier, d, own), eyes=r['eyes']); doc['tiers'][tier] = e
for kv in a.trial:
    k, still = kv.split('='); name, d = k.split(':'); r = read(still, STILLBOXES); e = doc['trials'].get(name, {}); e[d] = dict(still=r['picture'], record=rec(still, None, d), eyes=r['eyes']); doc['trials'][name] = e
json.dump(doc, open(p, 'w'), indent=1)
row = lambda eyes: {k: [v['darkOverOpening'], v['whiteLeftOfTheDiscOverWidth'], v['darkPx'], v['openingPx']] for k, v in eyes.items()}
print('copy', json.dumps(row(doc['copyOfF3']['eyes'])), '(dark over opening, white left of the disc over width, dark px, opening px)')
for g in ('tiers', 'trials'):
    for n, e in doc[g].items():
        for d in ('gl', 'ss'):
            if d in e: print(g, n, d, json.dumps(row(e[d]['eyes'])))
