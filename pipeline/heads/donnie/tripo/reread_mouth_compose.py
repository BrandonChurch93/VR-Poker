#!/usr/bin/env python3
"""reread_mouth_compose.py: puts the readers' outputs of the mouth on the page into the four jsons the head's test reads
(lips_on_the_page.json, lower_lip_on_the_page.json, mustache_on_the_page.json, lower_lip_top_band_on_the_page.json). It reads no
picture itself, changes no head file and judges nothing.

    python3 reread_mouth_compose.py --stills S --out P --page-says "..." [--write]

S holds ring_still.mjs's stills TIER.rest.png and TIER.laugh.png with their records (each tier's own head file of this folder, drawn
with 0 changed files in one checkout); P holds, for each, lips3.TIER.FACE.json (lips_on_the_page.py), llc.TIER.FACE.json
(lower_lip_colour.py), mu.TIER.FACE.json (mustache_on_the_page.py) and band.TIER.FACE.json (lower_lip_top_band.py). The tool stops if a
reader's output is not of this folder's head file or the stills are of more than one checkout or of changed files. Each json keeps its
other keys (says, sheetF3 ..); `page` is written anew from the stills' records with --page-says under `says`, and `readAgain` names
the page the json's own `says` speaks of where that is an older one. Without --write it only prints, per json, tier and face, how
many numbers differ from the json as it stands."""
import argparse, json, os, sys, hashlib
ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--out', required=True); ap.add_argument('--page-says', required=True); ap.add_argument('--write', action='store_true'); a = ap.parse_args()
D = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); L = lambda p: json.load(open(p))
own = {t: sha(os.path.join(D, 'donnie-head.%s.glb' % t)) for t in ('film', 'rough')}; recs = {(t, f): L(os.path.join(a.stills, '%s.%s.png.record.json' % (t, f))) for t in own for f in ('rest', 'laugh')}
cks = {json.dumps(r['checkout'], sort_keys=True) for r in recs.values()}; assert len(cks) == 1, 'the stills are of more than one checkout'; ck = next(iter(recs.values()))['checkout']; assert ck['filesThatDifferFromTheCommit'] == 0
looks = {r['lookJsonSha256'] for r in recs.values()}; assert len(looks) == 1
page = dict(checkout=ck, says=a.page_says, lookJsonSha256=looks.pop(), drawerAsked=sorted({r['drawerAsked'] for r in recs.values()}), camera=recs[('film', 'rest')]['camera'], stillPx=recs[('film', 'rest')]['px'])
SAYS = 'lips_on_the_page.py on that still and this head file'
def ndiff(x, y):
    if isinstance(x, dict) and isinstance(y, dict): return sum(ndiff(x.get(k), y.get(k)) for k in set(x) | set(y))
    if isinstance(x, list) and isinstance(y, list) and len(x) == len(y): return sum(ndiff(u, v) for u, v in zip(x, y))
    return int(x != y)
def lips(o, r):
    e = {k: v for k, v in o.items() if k not in ('tool', 'head', 'headSha256', 'checkout', 'tier', 'lights')}
    e['columns'] = {c: {k: v for k, v in col.items() if k != 'rowsFromTheLowerLipDown'} for c, col in o['columns'].items()}
    e['stillPx'] = r['px']; e['lightsOnDonnie'] = [l for l in o['lights'] if 'donnie' in l['name']]; e['lightsInAll'] = len(o['lights']); return e
def llc(o, r): e = dict(o); e['picture'] = os.path.basename(o['picture']); e['lipsRowsFrom'] = SAYS; return e
def mu(o, r): e = dict(o); e['lipsFrom'] = SAYS; return e
def band(o, r): e = {k: v for k, v in o.items() if k not in ('tool', 'head', 'headSha256')}; e['lipsFrom'] = SAYS; return e
for f, pre, fn in [('lips_on_the_page.json', 'lips3', lips), ('lower_lip_on_the_page.json', 'llc', llc), ('mustache_on_the_page.json', 'mu', mu), ('lower_lip_top_band_on_the_page.json', 'band', band)]:
    J = L(os.path.join(D, f)); was = J['page'].get('checkout', {}).get('commit')
    for t in own:
        e = {k: v for k, v in J['tiers'][t].items() if k not in ('rest', 'laugh')} if pre == 'band' else {}
        e['headSha256'] = own[t]
        for face in ('rest', 'laugh'):
            o = L(os.path.join(a.out, '%s.%s.%s.json' % (pre, t, face))); lp = L(os.path.join(a.out, 'lips3.%s.%s.json' % (t, face)))
            assert lp['headSha256'] == own[t] and o.get('headSha256', own[t]) == own[t], 'a reading of another head file: %s %s %s' % (pre, t, face)
            e[face] = fn(o, recs[(t, face)]); print(f, t, face, ndiff(J['tiers'][t].get(face), e[face]), 'values differ from the json as it stood')
        J['tiers'][t] = e
    if was and was != ck['commit']: J['readAgain'] = 'the numbers under `tiers` are of the stills `page` names (checkout %s); where `says` names the page %s, that was the page of the reading before this one' % (ck['commit'], was)
    J['page'] = page
    if a.write: json.dump(J, open(os.path.join(D, f), 'w'), indent=1)
