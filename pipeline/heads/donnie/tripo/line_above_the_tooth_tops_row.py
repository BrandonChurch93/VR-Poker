#!/usr/bin/env python3
"""line_above_the_tooth_tops_row.py: writes line_above_the_tooth_tops_on_the_page.json for the head's test (B3227 (2)). It runs
line_above_the_tooth_tops.py (the reader) on stills of the laugh's peak from the seat, 26.3 handed to setCamera, 1600x900, one per tier
and drawer, each drawn by ring_still.mjs with this folder's head file handed by --head, and on a copy of F3 (outside git). It stops if
a still's record names another head file than this folder's, another camera, or changed files. It judges nothing.

    python3 -B line_above_the_tooth_tops_row.py --tier film --gl S.png --ss S.png [--copy /tmp/ref/F3.png] [--dir FOLDER]

Other tiers' entries in the json are kept as they stand."""
import argparse, hashlib, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--gl', required=True); ap.add_argument('--ss', required=True); ap.add_argument('--copy'); ap.add_argument('--dir'); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); D = a.dir or H; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); BOX = '700,515,885,615'; COPYBOX = '1691,470,1891,560'
KEYS = ('columnsWithATeethsTop', 'columnsWhoseFirstToothLikePxIsNotTheToothsTop', 'columnsWithALine', 'linesDarkPx', 'columnsWhereThePxRightAboveIsDark', 'medianOfTheLeastLumAbove', 'leastOfTheLeastLumAbove')
def read(still, box):
    t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(H, 'line_above_the_tooth_tops.py'), '--still', still, '--box', box, '--out', t], capture_output=True, text=True, check=True)
    r = json.load(open(t)); os.remove(t); r['columnsWithALineAtX'] = [c['x'] for c in r['columns'] if c['lineDarkPx'] >= 1]; return r
p = os.path.join(D, 'line_above_the_tooth_tops_on_the_page.json'); own = sha(os.path.join(D, 'donnie-head.%s.glb' % a.tier))
doc = json.load(open(p)) if os.path.exists(p) else dict(tool='pipeline/heads/donnie/tripo/line_above_the_tooth_tops_row.py', reader='pipeline/heads/donnie/tripo/line_above_the_tooth_tops.py',
    what="at the laugh's peak from the seat (place 0,1.25,0.898, aim 0.827,1.26,0, the look held on the player), 26.3 handed to setCamera, 1600x900, box " + BOX + ": in every column with a tooth's top (the first run of 6 tooth-like px under a lip's px), the 4 px right above it. Counted: the columns where one of those 4 px is under Lum 40 (the line), and those px.", tiers={})
e = dict(headSha256=own)
for d in ('gl', 'ss'):
    still = getattr(a, d); rec = json.load(open(still + '.record.json')); ck = rec['checkout']
    assert rec['head']['sha256'] == own, 'the %s still was drawn with another head file' % d
    assert rec['tier'] == a.tier and rec['drawerAsked'] == d and rec['px'] == [1600, 900] and abs(rec['camera']['fovDeg'] - 26.3) < 1e-6 and not any(ck['filesThatDifferFromTheCommit'] if isinstance(ck['filesThatDifferFromTheCommit'], list) else [ck['filesThatDifferFromTheCommit']]), 'not the row\'s still: ' + d
    r = read(still, BOX); e[d] = dict(still=r['still'], checkout=ck['commit'], lookJsonSha256=rec.get('lookJsonSha256'), face=rec.get('face'), **{k: r[k] for k in KEYS}, columnsWithALineAtX=r['columnsWithALineAtX'])
doc['tiers'][a.tier] = e
if a.copy: r = read(a.copy, COPYBOX); doc['copyOfF3'] = dict(still=r['still'], box=r['box'], **{k: r[k] for k in KEYS})
json.dump(doc, open(p, 'w'), indent=1); print(json.dumps({a.tier: {d: [e[d]['columnsWithALine'], e[d]['linesDarkPx'], e[d]['columnsWithATeethsTop']] for d in ('gl', 'ss')}, 'copy': [doc.get('copyOfF3', {}).get(k) for k in ('columnsWithALine', 'columnsWithATeethsTop')]}))
