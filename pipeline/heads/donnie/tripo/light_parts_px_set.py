#!/usr/bin/env python3
"""light_parts_px_set.py: TRACE READER (B2512 (5)): which part of the light makes a set of px dark on the game's page.
Reads light_parts_still.mjs's stills of one head file (the page's still as it is, and once more with each part of the light taken away
for that one draw) on two sets of px taken from a dark_px_rows.py reading of the same head file and the same camera:
  the set   the px that reading lists under --pair / --drawer / --which (turnedDark: dark on the trial, not on the named file), kept
            only where the reading says the page draws the head's skin there on that file (--side a or b; --all keeps every px
            of the list, whatever row is drawn there);
  beside    the other px of the reading's box that the stills' own asis picture draws lit (R + G + B of --lit, 300, or more), as a
            measure of what the same lights do to the skin next to them.
  python3 light_parts_px_set.py --dir STILLS_DIR --dark-rows READING.json --pair trialBox --drawer gl --which turnedDark --side b --out OUT.json
SAID for each part and each set: px, mean colour, mean lum (0.2126 R + 0.7152 G + 0.0722 B), the mean of the px's light in linear terms
(the sRGB curve undone; the page's tone curve is NOT undone), and both as parts of the asis still's. linearLostByTakingItAway is the asis still's linear mean less the part's still's, on the set and beside, and the set's over beside's:
how much of that part the set has against the skin next to it. A part whose taking away lowers
the set's lum is light the set has; one whose taking away raises it (no_shadows, or a skin picture taken away) is what darkens it.
With --glb HEAD.glb --mix JSON (the stills' own head file and the shapes the stills were drawn with): the rows drawn at the set's px,
each with the normal the file stores, its face at rest and at the mix, and the up part of each.
The stills' head must be the reading's (sha256), and the camera the same. It says nothing of how the place looks."""
import argparse, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--dark-rows', required=True); ap.add_argument('--pair', required=True); ap.add_argument('--drawer', required=True)
ap.add_argument('--which', default='turnedDark'); ap.add_argument('--side', default='b'); ap.add_argument('--lit', type=int, default=300); ap.add_argument('--out'); ap.add_argument('--all', action='store_true'); ap.add_argument('--glb'); ap.add_argument('--mix'); a = ap.parse_args()
R = json.load(open(a.dark_rows))[a.pair][a.drawer]; rec = json.load(open(os.path.join(a.dir, 'record.json'))); side = R[a.side]
assert rec['head']['sha256'] == side['head']['sha256'], 'the stills are of another head file than the reading\'s side'
assert [round(float(v), 4) for v in rec['camera']['placeM']] == [round(float(v), 4) for v in R['camera']['placeM']] and abs(float(rec['camera']['fovDeg']) - float(R['camera']['fovDeg'])) < 1e-6, 'another camera'
key = 'onB' if a.side == 'b' else 'onA'; the = [tuple(p['at']) for p in R[a.which]['they'] if a.all or (p[key].get('draw') == 'head' and p[key].get('what') == 'the skin')]
x0, y0, x1, y1 = R['box']; LUM = np.array([0.2126, 0.7152, 0.0722])
lin = lambda c: np.where(c / 255 > 0.04045, ((c / 255 + 0.055) / 1.055) ** 2.4, c / 255 / 12.92)
asis = np.asarray(Image.open(os.path.join(a.dir, 'asis.png')).convert('RGB')).astype(float)
beside = [(x, y) for y in range(y0, y1) for x in range(x0, x1) if (x, y) not in set(the) and asis[y, x].sum() >= a.lit]
def tell(im, px):
    c = np.array([im[y, x] for x, y in px]); return dict(px=len(px), meanColour=[round(float(v), 1) for v in c.mean(0)], lum=round(float((c @ LUM).mean()), 1), linear=round(float((lin(c) @ LUM).mean()), 4))
parts = {}
for part in rec['pngSha256']:
    f = os.path.join(a.dir, part + '.png')
    if not os.path.exists(f): continue
    im = np.asarray(Image.open(f).convert('RGB')).astype(float); parts[part] = dict(theSet=tell(im, the), beside=tell(im, beside))
for part, v in parts.items():
    for k in ('theSet', 'beside'): v[k]['lumOverAsis'] = round(v[k]['lum'] / max(1e-6, parts['asis'][k]['lum']), 3); v[k]['linearOverAsis'] = round(v[k]['linear'] / max(1e-9, parts['asis'][k]['linear']), 3)
    v['theSetsLinearOverBesides'] = round(v['theSet']['linear'] / max(1e-9, v['beside']['linear']), 3)
    ts = parts['asis']['theSet']['linear'] - v['theSet']['linear']; tb = parts['asis']['beside']['linear'] - v['beside']['linear']
    v['linearLostByTakingItAway'] = dict(theSet=round(ts, 4), beside=round(tb, 4), theSetsOverBesides=round(ts / tb, 3) if abs(tb) > 1e-4 else None)
out = dict(tool='pipeline/heads/donnie/tripo/light_parts_px_set.py', stills={k: rec.get(k) for k in ('checkout', 'tier', 'head', 'camera', 'px', 'state', 'drawerAsked', 'lookJsonSha256', 'lights', 'pageErrors')},
           reading=dict(file=os.path.basename(a.dark_rows), pair=a.pair, drawer=a.drawer, which=a.which, side=a.side, everyPxOfTheList=a.all, box=R['box'],
                        whatTheReadingSaysIsDrawnAtTheSet=dict(__import__('collections').Counter(p[key].get('what') for p in R[a.which]['they'] if tuple(p['at']) in set(the))),
                        theSetsMeanLeanUpDeg=round(float(np.mean([p[key]['leansUpDeg'] for p in R[a.which]['they'] if tuple(p['at']) in set(the) and p[key].get('leansUpDeg') is not None])), 1),
                        theSetsMeanDrawnLumOverThePaints=round(float(np.mean([p[key]['drawnLumOverThePaints'] for p in R[a.which]['they'] if tuple(p['at']) in set(the) and p[key].get('drawnLumOverThePaints') is not None])), 3)), theSetPx=[list(p) for p in the], besideIsLitAtLeast=a.lit, parts=parts)
if a.glb:
    import sys, hashlib, collections; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
    assert hashlib.sha256(open(a.glb, 'rb').read()).hexdigest() == rec['head']['sha256'], '--glb is not the stills\' head file'
    g = glbio.load(a.glb); m = glbio.read_mesh(*g, 'head'); P = np.asarray(m['P'], float); N = np.asarray(m['N'], float); T = np.asarray(m['T']); S = np.asarray(m['S'], float); mix = json.loads(a.mix)
    Q = P + sum(w * S[m['names'].index(k)] for k, w in mix.items()); unit = lambda v: v / np.linalg.norm(v); deg = lambda u, v: round(float(np.degrees(np.arccos(np.clip(u @ v, -1, 1)))), 1)
    tk = sorted({k for me in g[0]['meshes'] if me.get('name') == 'head' for t in (me['primitives'][0].get('targets') or []) for k in t}); rows = []
    for r, n in collections.Counter(p[key]['row'] for p in R[a.which]['they'] if tuple(p['at']) in set(the) and p[key].get('draw') == 'head').most_common():
        t = T[r]; sn = unit(N[t].mean(0)); fr = unit(np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]])); fm = unit(np.cross(Q[t[1]] - Q[t[0]], Q[t[2]] - Q[t[0]]))
        rows.append(dict(row=int(r), px=n, middleAtRestMm=(P[t].mean(0) * 1000).round(1).tolist(), storedNormal=sn.round(3).tolist(), faceAtRest=fr.round(3).tolist(), faceAtTheMix=fm.round(3).tolist(),
                         storedNormalAgainstTheFaceAtRestDeg=deg(sn, fr), storedNormalAgainstTheFaceAtTheMixDeg=deg(sn, fm), upPartOfTheStoredNormal=round(float(sn[1]), 3), upPartOfTheFaceAtTheMix=round(float(fm[1]), 3)))
    out['theSetsRows'] = dict(says="the rows the reading says are drawn at the set's px, each with the normal the file stores at its three points (mean), its own face at rest and at the mix, in the head file's frame (+y up, +z to his front). The head draw's shapes carry " + ', '.join(tk) + " only, so the page lights a moved row by the normals stored at rest. The top lamp stands above his head in the room (its place is in stills.lights); the head's tilt in the room is not taken into the up part.",
                               shapesCarry=tk, mix=mix, rows=rows, meanUpPartOfTheStoredNormalByPx=round(float(sum(r['upPartOfTheStoredNormal'] * r['px'] for r in rows) / max(1, sum(r['px'] for r in rows))), 3))
    for r in rows: print(f"   row {r['row']} {r['px']} px: stored normal {r['storedNormal']} (up part {r['upPartOfTheStoredNormal']}), face at the mix {r['faceAtTheMix']}, {r['storedNormalAgainstTheFaceAtTheMixDeg']} deg apart")
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
for part, v in parts.items(): print(f"{part:62s} the set lum {v['theSet']['lum']:6.1f} ({v['theSet']['lumOverAsis']:.3f}) lin {v['theSet']['linear']:.4f} ({v['theSet']['linearOverAsis']:.3f}) | beside lum {v['beside']['lum']:6.1f} ({v['beside']['lumOverAsis']:.3f}) lin {v['beside']['linear']:.4f} ({v['beside']['linearOverAsis']:.3f}) | set/beside lin {v['theSetsLinearOverBesides']:.3f}")
