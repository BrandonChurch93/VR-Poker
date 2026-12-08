#!/usr/bin/env python3
"""rows_c_and_sp.py: a READER that writes down, for named rough heads, the hair's builder's two rows at point 1457 as HIS readers count
them on stills drawn by HIS tool in HIS game tree (the lead's B2129 (4): "rows C and SP both read on one trial copy").

    python3 rows_c_and_sp.py --tools /tmp/n1457/t/pipeline/look/bench/donnie_hair/tools --tools-commit 656f81298a64...
            --his-c HIS.x1.rest.toPlayer.png --his-sp HIS.x3.rest.rest.png --draws DIR[,DIR] --heads NAME=file.glb[,..] --out r.json

Row C: on the still `NAME.rough.x1.rest.toPlayer.png` (camera 70 degrees at 0,1.25,-0.88 from the seat, the head turned toPlayer
30.09/0.55), on the line y 570 from x 1680 to 1739, the px whose lum is under 60; the bar is the hair's builder's: no more than 2 px.
Row SP: on the still `NAME.rough.x3.rest.rest.png` (camera 26.3 degrees at 0.698,1.320,0.041, at rest), in the box 1215,755,1265,780,
the px lighter than his file's still by his reader's step; the bar is the hair's builder's: no more than 10 px.
Neither reader nor bar is mine; they are run as they stand at the commit named, and their own jsons are kept whole in this one. For each
head: the file's sha256, each still's sha256 and its record's commit, row C's px on lines 568 to 572 and the lum along line 570, row
SP's lighter and darker px. It changes nothing and judges nothing but the two bars as they were handed over.
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--tools', required=True); ap.add_argument('--tools-commit', required=True); ap.add_argument('--his-c', required=True); ap.add_argument('--his-sp', required=True); ap.add_argument('--draws', required=True); ap.add_argument('--heads', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); heads = dict(h.split('=', 1) for h in a.heads.split(','))
def still(name, tail):
    for d in a.draws.split(','):
        p = os.path.join(d, '%s.rough.%s.png' % (name, tail))
        if os.path.exists(p): return p
    raise SystemExit('no still %s.rough.%s.png in %s' % (name, tail, a.draws))
def record(p):
    r = p + '.record.json'
    if not os.path.exists(r): return None
    j = json.load(open(r)); return {k: j[k] for k in ('checkout', 'headSha256', 'head', 'drawer', 'cameraOfThisStill') if k in j}
tmp = tempfile.mkdtemp(); cj = os.path.join(tmp, 'c.json'); sj = os.path.join(tmp, 'sp.json')
subprocess.run([sys.executable, '-B', os.path.join(a.tools, 'still_line_px.py'), '--stills', ','.join(['his=' + a.his_c] + ['%s=%s' % (n, still(n, 'x1.rest.toPlayer')) for n in heads]), '--y', '570', '--x0', '1680', '--x1', '1740', '--json', cj], check=True, stdout=subprocess.DEVNULL)
subprocess.run([sys.executable, '-B', os.path.join(a.tools, 'still_lighter_px.py'), '--his', a.his_sp, '--stills', ','.join('%s=%s' % (n, still(n, 'x3.rest.rest')) for n in heads), '--box', '1215,755,1265,780', '--json', sj], check=True, stdout=subprocess.DEVNULL)
C = json.load(open(cj)); SP = json.load(open(sj))
rep = dict(tool='pipeline/heads/donnie/tripo/rows_c_and_sp.py', readers=dict(branch='agent/head-donnie-hair', commit=a.tools_commit, rowC='pipeline/look/bench/donnie_hair/tools/still_line_px.py', rowSP='pipeline/look/bench/donnie_hair/tools/still_lighter_px.py', drawnBy='pipeline/look/bench/donnie_hair/tools/game_three_views.mjs'),
           rowC=dict(still='NAME.rough.x1.rest.toPlayer.png', cameraDeg=70, y=570, x0=1680, x1=1739, hairLumUnder=C.get('hairLumUnder'), barPx=2, whoseBar="the hair's builder's"), rowSP=dict(still='NAME.rough.x3.rest.rest.png', cameraDeg=26.3, box_x0_y0_x1_y1=SP.get('box_x0_y0_x1_y1'), stepLum=SP.get('stepLum'), barPx=10, whoseBar="the hair's builder's"),
           hisFile=dict(rowC=dict(stillSha256=sha(a.his_c), hairPxOnTheLine=C['stills']['his']['lines']['570']['hairPx'], firstLastX=C['stills']['his']['lines']['570']['firstLastX']), rowSP=dict(stillSha256=sha(a.his_sp))), heads={})
for n, f in heads.items():
    c = C['stills'][n]; s = SP['kinds'][n]; pc = still(n, 'x1.rest.toPlayer'); ps = still(n, 'x3.rest.rest')
    rep['heads'][n] = dict(sha256=sha(f), rowC=dict(hairPxOnTheLine=c['lines']['570']['hairPx'], firstLastX=c['lines']['570']['firstLastX'], met=c['lines']['570']['hairPx'] <= 2, lines={k: v for k, v in c['lines'].items()}, lumOnTheLine=c.get('lumOnTheLine'), stillSha256=sha(pc), record=record(pc)),
                           rowSP=dict(lighterPx=s['lighterPx'], met=s['lighterPx'] <= 10, darkerPx=s.get('darkerPx'), lighterSpan_x0_y0_x1_y1=s.get('lighterSpan_x0_y0_x1_y1'), lighterMeanRgb=s.get('lighterMeanRgb'), stillSha256=sha(ps), record=record(ps)))
    rep['heads'][n]['bothMetOnThisOneCopy'] = bool(rep['heads'][n]['rowC']['met'] and rep['heads'][n]['rowSP']['met'])
    print(n, 'sha256', rep['heads'][n]['sha256'][:8], '| row C', c['lines']['570']['hairPx'], 'px', c['lines']['570']['firstLastX'], '(bar 2) | row SP', s['lighterPx'], 'lighter px (bar 10), darker', s.get('darkerPx'))
json.dump(rep, open(a.out, 'w'), indent=1)
