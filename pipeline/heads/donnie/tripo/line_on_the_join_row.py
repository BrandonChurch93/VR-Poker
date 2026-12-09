#!/usr/bin/env python3
"""line_on_the_join_row.py: writes line_above_the_tooth_tops_on_the_join.json for rough_mouth_on_the_join.test.mjs (B3311 (1), B3315 (1)).

It runs line_above_the_tooth_tops.py (the reader, byte for byte as agent/head-donnie holds it) on two stills of Donnie's laugh's peak
from the seat (place 0,1.25,0.898, aim 0.827,1.26,0, the look held on the player; 26.3 handed to setCamera, 1600x900, box
700,515,885,615), one per drawer (gl, ss), each drawn by ring_still.mjs with THIS LINE'S OWN rough head file,
public/assets/men/donnie-head.rough.glb (the file with the mouth fitted, as the game draws it), handed by --head. It stops if a
still's record names another head file, another camera or changed files. It judges nothing.

    python3 -B pipeline/heads/donnie/tripo/line_on_the_join_row.py --gl S.png --ss S.png
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--gl', required=True); ap.add_argument('--ss', required=True); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(H, '../../../..')); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); BOX = '700,515,885,615'
KEYS = ('columnsWithATeethsTop', 'columnsWhoseFirstToothLikePxIsNotTheToothsTop', 'columnsWithALine', 'linesDarkPx')
own = sha(os.path.join(ROOT, 'public/assets/men/donnie-head.rough.glb'))
doc = dict(tool='pipeline/heads/donnie/tripo/line_on_the_join_row.py', reader='pipeline/heads/donnie/tripo/line_above_the_tooth_tops.py',
    what="rough, the laugh's peak from the seat, 26.3 handed to setCamera, 1600x900, box " + BOX + ": in every column with a tooth's top, the 4 px right above it; counted: the columns where one of those 4 px is under Lum 40. Read on the head file of this line, with the mouth fitted.",
    headSha256=own)
for d in ('gl', 'ss'):
    still = getattr(a, d); rec = json.load(open(still + '.record.json')); ck = rec['checkout']
    assert rec['head']['sha256'] == own, 'the %s still was drawn with another head file than public/assets/men/donnie-head.rough.glb' % d
    assert rec['tier'] == 'rough' and rec['drawerAsked'] == d and rec['px'] == [1600, 900] and abs(rec['camera']['fovDeg'] - 26.3) < 1e-6 and ck['filesThatDifferFromTheCommit'] == 0, d
    t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(H, 'line_above_the_tooth_tops.py'), '--still', still, '--box', BOX, '--out', t], check=True, capture_output=True)
    r = json.load(open(t)); os.remove(t)
    doc[d] = dict(still=r['still'], pageTreeTheStillWasDrawnIn=ck['commit'], lookJsonSha256=rec.get('lookJsonSha256'), face=rec.get('face'), **{k: r[k] for k in KEYS}, columnsWithALineAtX=[c['x'] for c in r['columns'] if c['lineDarkPx'] >= 1])
json.dump(doc, open(os.path.join(H, 'line_above_the_tooth_tops_on_the_join.json'), 'w'), indent=1)
print('rough sha256 %s: columns with a line gl %d of %d (%d px), ss %d of %d (%d px)' % (own[:8], doc['gl']['columnsWithALine'], doc['gl']['columnsWithATeethsTop'], doc['gl']['linesDarkPx'], doc['ss']['columnsWithALine'], doc['ss']['columnsWithATeethsTop'], doc['ss']['linesDarkPx']))
