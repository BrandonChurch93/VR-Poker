#!/usr/bin/env python3
"""disc_width_over_the_opening_row.py: writes eye_disc_width_over_the_opening_at_13_3.json for the head's test (B3325 (3)).

It runs dark_over_the_opening.py (the reader, as it stands) on stills of the laugh's peak from the seat with the look held on the
player, 13.3 handed to setCamera, 1600 x 900, each drawn by ring_still.mjs, and on the copy of F3 (outside git) at its own size.
Each eye: the dark disc's width (the widest row of dark px of the opening) over the opening's width (the columns that hold a px of
it). The reader thins lines under 3 px on every picture alike; the stills at 13.3 are about 2 px to one px of the copy, so a line the
copy's reading leaves out may stay in the stills'; the ratio is of widths, which a thin line does not carry. It judges nothing.

    python3 -B disc_width_over_the_opening_row.py --copy /tmp/ref/F3.png [--still TIER:DRAWER=S.png ...] [--trial NAME:DRAWER=S.png ...]

A --still must be of this folder's head file of that tier (its record's sha256), 13.3, 1600x900, 0 files differing from the
checkout's commit; the tool stops otherwise. A --trial is a still of a file that is not landed, written under trials.NAME.DRAWER
with its head's sha256 from the record. Entries not named are kept; a tier whose head file changed loses its old readings."""
import argparse, hashlib, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--copy', required=True); ap.add_argument('--still', action='append', default=[]); ap.add_argument('--trial', action='append', default=[]); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
COPYBOXES = 'left=1684,338,1762,374;right=1850,344,1903,372'; STILLBOXES = 'left=592,282,736,390;right=860,282,1040,390'
def read(pic, boxes):
    t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(H, 'dark_over_the_opening.py'), '--picture', pic, '--boxes', boxes, '--out', t], capture_output=True, text=True, check=True)
    r = json.load(open(t)); os.remove(t)
    return r['picture'], {s: dict(discWidthPx=v['darksWidestRowPx'], discHeightPx=v['darksTallestColumnPx'], openingWidthPx=v['openingsWidthPx'], openingHeightPx=v['openingsTallestColumnPx'],
        discWidthOverOpeningWidth=round(v['darksWidestRowPx'] / v['openingsWidthPx'], 3), darkOverOpening=v['darkOverOpening'], whiteLeftOfTheDiscOverWidth=v['whiteLeftOfTheDiscOverWidth'], boxsEdgeTouched=v['boxsEdgeTouched']) for s, v in r['eyes'].items()}
def rec(still, drawer, tier=None, own=None):
    r = json.load(open(still + '.record.json')); ck = r['checkout']; n = ck['filesThatDifferFromTheCommit']
    assert r['px'] == [1600, 900] and abs(r['camera']['fovDeg'] - 13.3) < 1e-6 and r['drawerAsked'] == drawer and (n == 0 or n == []) and r['face']['name'] == 'laughPeakA62f', "not the row's still: " + still
    if own: assert r['head']['sha256'] == own and r['tier'] == tier, 'the still was drawn with another head file: ' + still
    return dict(headSha256=r['head']['sha256'], tier=r['tier'], checkout=ck['commit'], lookJsonSha256=r.get('lookJsonSha256'), face=r['face']['name'], lookHeldOnM=r.get('lookHeldOnM'), ballsTurnAtTheStillDeg=r.get('ballsTurnAtTheStillDeg'))
p = os.path.join(H, 'eye_disc_width_over_the_opening_at_13_3.json'); doc = json.load(open(p)) if os.path.exists(p) else dict(tiers={}, trials={})
pic, eyes = read(a.copy, COPYBOXES)
doc.update(tool='pipeline/heads/donnie/tripo/disc_width_over_the_opening_row.py', reader='pipeline/heads/donnie/tripo/dark_over_the_opening.py',
    what="each eye at the laugh's peak from the seat (place 0,1.25,0.898, aim 0.827,1.26,0), the look held on the player, 13.3 handed to setCamera, 1600x900: the dark disc's width over the opening's width, by dark_over_the_opening.py; beside it the copy of F3's laugh face by the same reader at its own size. left and right are the picture's.",
    copyOfF3=dict(picture=pic, boxes=COPYBOXES, eyes=eyes), stillBoxes=STILLBOXES)
for kv in a.still:
    k, still = kv.split('='); tier, d = k.split(':'); own = sha(os.path.join(H, 'donnie-head.%s.glb' % tier)); pic, eyes = read(still, STILLBOXES); e = doc['tiers'].get(tier, {})
    if e.get('headSha256') != own: e = dict(headSha256=own)
    e[d] = dict(still=pic, record=rec(still, d, tier, own), eyes=eyes); doc['tiers'][tier] = e
for kv in a.trial:
    k, still = kv.split('='); name, d = k.split(':'); pic, eyes = read(still, STILLBOXES); e = doc['trials'].get(name, {}); e[d] = dict(still=pic, record=rec(still, d), eyes=eyes); doc['trials'][name] = e
json.dump(doc, open(p, 'w'), indent=1)
f = lambda e: ' / '.join('%.3f (disc %dx%d, opening %dx%d)' % (e[s]['discWidthOverOpeningWidth'], e[s]['discWidthPx'], e[s]['discHeightPx'], e[s]['openingWidthPx'], e[s]['openingHeightPx']) for s in ('left', 'right'))
print('copy            ', f(doc['copyOfF3']['eyes']))
for g in ('tiers', 'trials'):
    for n, e in doc[g].items():
        for d in ('gl', 'ss'):
            if d in e: print('%-6s %-8s %s' % (g, n, d), f(e[d]['eyes']), '' if not any(v['boxsEdgeTouched'] for v in e[d]['eyes'].values()) else 'BOX EDGE TOUCHED')
