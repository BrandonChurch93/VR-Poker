#!/usr/bin/env python3
"""lid_counted_px_row.py: the page's row of B2013 (2): counted px that touch no px whose middle lies on a ball, each tier, at the preset's
first frame and at the look at his cards, standing in two draws of three.

    python3 lid_counted_px_row.py --draws "rough:first:D1,D2,D3;rough:cards:D4,D5,D6;film:first:..;film:cards:.." --root CHECKOUT
                                  --out lid_counted_px_off_the_edge_on_the_page.json

Each D is a folder of lid_edge_stills.mjs (one draw: five cuts and stills.json). Each is read by lid_edge_page.py (the probe's own rule for
a counted px, and whether a px whose middle lies on a ball touches it). Per tier and frame it writes: each draw's counted px, the counted
px that touch none (their places), the opening's own edge px counted (a count, against no bar); and the px that touch none in at least two
of the three draws (the row's number; with fewer than three draws the row has no number). The frame "first" is the preset's own first
frames with the eye shapes the page itself had set (written beside it): it is the page's nearest to rest, not shapes set to 0.
The drawer's own name (stills.json drawerSays) is written beside each reading. With fewer than three folders the row has no number, the
draws are still listed.
It judges nothing and moves no bar.
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--draws', required=True); ap.add_argument('--root', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); doc = dict(tool='pipeline/heads/donnie/tripo/lid_counted_px_row.py', reader='pipeline/heads/donnie/tripo/lid_edge_page.py', stills='pipeline/heads/donnie/tripo/lid_edge_stills.mjs', readings={})
for spec in a.draws.split(';'):
    tier, frame, dirs = spec.split(':'); draws = []; seen = {}; first = None
    for d in dirs.split(','):
        with tempfile.NamedTemporaryFile(suffix='.json', delete=False) as t: tmp = t.name
        r = subprocess.run([sys.executable, os.path.join(here, 'lid_edge_page.py'), '--stills', d, '--root', a.root, '--out', tmp], capture_output=True, text=True); assert r.returncode == 0, r.stderr[-800:]
        R = json.load(open(tmp)); os.unlink(tmp); S = json.load(open(os.path.join(d, 'stills.json'))); assert R['tier'] == tier and S.get('state', {}).get('frame', 'cards') == frame, 'the folder %s is not of %s %s' % (d, tier, frame)
        off = sorted(tuple(p['at']) for b in R['balls'].values() for p in b['px'] if not p['touches'])
        for p in off: seen[p] = seen.get(p, 0) + 1
        draws.append(dict(a4Sha256=hashlib.sha256(open(os.path.join(d, 'a4.png'), 'rb').read()).hexdigest(), counted=R['total'], countedThatTouchNoPxOfABall=[list(p) for p in off], countedOnTheOpeningsOwnEdge=R['total'] - len(off), openingsWholeEdgePx={k: v['openingsWholeEdgePx'] for k, v in R['balls'].items()}))
        first = first or (R, S)
    R, S = first; stand = sorted(p for p, n in seen.items() if n >= 2) if len(draws) >= 3 else None
    doc['readings'].setdefault(tier, {})[frame] = dict(headSha256=R['headSha256'], checkout=R['checkout'], camera=R['camera'], seed=R['seed'], tick=R['tick'], action=S['state'].get('action'), cut=R['cut'], eyeShapesThePageHadSet=S['state'].get('eyeShapesThePageHadSet'), drawer=S.get('drawerSays', dict(renderer='SwiftShader (the page\'s builder\'s probe\'s drawer; stills written before the drawer\'s name was)')), draws=draws,
                                                     touchNoneInTwoDrawsOfThree=None if stand is None else [list(p) for p in stand], count=None if stand is None else len(stand))
    print(tier, frame, 'draws', len(draws), 'counted', [d['counted'] for d in draws], 'touch none', [len(d['countedThatTouchNoPxOfABall']) for d in draws], 'in two of three', stand)
json.dump(doc, open(a.out, 'w'), indent=1)
