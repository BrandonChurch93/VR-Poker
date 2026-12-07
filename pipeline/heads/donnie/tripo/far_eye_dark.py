"""far_eye_dark.py: the far eye's dark at the steep side view (B2319 (3)): how many px of the far eye's opening are dark, and which
light px stand inside that dark, on stills of the named film file and of another head file drawn alike (numpy, PIL).

    python3 far_eye_dark.py --drawer swiftshader|llvmpipe --box x0,y0,x1,y1 --named A1.png,A2.png,A3.png --file B1.png,B2.png,B3.png
                            --as trialNotLanded|landed --out far_eye_dark_at_the_cards_look_26_3.json

One drawer a call; the json keeps the other drawer's part. Every still carries its record (seat_pair.mjs: the cards look as the page lays
it at frame 33, --page-eye-look, the number 26.3 handed to the page's camera, 0 changed files) and the reader stops if a record is
missing, names another angle, another head file than its fellows, or changed files.

  the dark     inside --box (px, x1 and y1 not counted): the px of lum under 40 that are joined by their sides to the box's darkest px
               (the ball's black in the opening). Lum = 0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit px.
  set inside   a px of the box that is not of the dark and has the dark on three or four of its four sides.
  held         B2033 (2): a px counts only where it stands so in two draws of three. The dark's count is the middle one of the three.

The lead's two bars (B2319 (3)), held by shapes.test.mjs and not by this reader: the other file's dark px no fewer than the named
file's, and no px over lum 100 set inside the dark. Px set inside the dark at or under lum 100 are listed and stand against no bar.
It reads; it does not say how the eye looks.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--drawer', required=True, choices=['swiftshader', 'llvmpipe'])
ap.add_argument('--box', required=True)
ap.add_argument('--named', required=True)
ap.add_argument('--file', required=True)
ap.add_argument('--as', dest='as_', required=True, choices=['trialNotLanded', 'landed'])
ap.add_argument('--out', required=True)
a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def read(still):
    rp = still + '.record.json'
    if not os.path.exists(rp): raise SystemExit('no record beside ' + still)
    rec = json.load(open(rp))
    if abs(rec['camera']['fovDeg'] - 26.3) > 1e-9: raise SystemExit(still + ': not 26.3')
    if rec['checkout']['filesThatDifferFromTheCommit'] != 0: raise SystemExit(still + ': changed files')
    if not rec['eyeballs'].get('pageEyeLookKept'): raise SystemExit(still + ': not the page\'s own eye look')
    asked = {'swiftshader': 'swiftshader', 'gl': 'llvmpipe'}.get(rec.get('drawerAsked'), rec.get('drawerAsked'))
    if asked != a.drawer: raise SystemExit(still + ': drawn on ' + str(asked))
    px = np.asarray(Image.open(still).convert('RGB')).astype(float)
    lum = (0.2126 * px[..., 0] + 0.7152 * px[..., 1] + 0.0722 * px[..., 2])[y0:y1, x0:x1]
    h, w = lum.shape
    sy, sx = np.unravel_index(int(np.argmin(lum)), lum.shape)
    dark = np.zeros(lum.shape, bool); todo = [(sy, sx)]
    while todo:
        y, x = todo.pop()
        if y < 0 or x < 0 or y >= h or x >= w or dark[y, x] or lum[y, x] >= 40: continue
        dark[y, x] = True; todo += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    inside = []
    for y in range(h):
        for x in range(w):
            if dark[y, x]: continue
            n = sum(1 for (yy, xx) in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)) if 0 <= yy < h and 0 <= xx < w and dark[yy, xx])
            if n >= 3: inside.append({'px': [x0 + x, y0 + y], 'lum': round(float(lum[y, x]), 1), 'colour': [int(v) for v in px[y0 + y, x0 + x]], 'darkSides': n})
    return {'still': still, 'stillSha256': sha(still), 'darkPx': int(dark.sum()), 'setInsideTheDark': inside}, rec


def part(stills):
    draws, recs = zip(*[read(s) for s in stills])
    heads = {r['head']['sha256'] for r in recs}; commits = {r['checkout']['commit'] for r in recs}
    if len(heads) != 1 or len(commits) != 1: raise SystemExit('the draws are not of one head file on one commit')
    seen = {}
    for d in draws:
        for p in d['setInsideTheDark']: seen.setdefault(tuple(p['px']), []).append(p['lum'])
    need = 2 if len(draws) >= 3 else len(draws)
    held = [{'px': list(k), 'lumInEachDrawThatHasIt': v, 'draws': len(v)} for k, v in sorted(seen.items()) if len(v) >= need]
    r0 = recs[0]
    return {'headSha256': heads.pop(), 'pageCommit': commits.pop(), 'pageParents': r0['checkout'].get('parents'), 'filesThatDifferFromTheCommit': 0,
            'lookJsonSha256': r0.get('lookJsonSha256'), 'camera': r0['camera'], 'page': r0.get('page'),
            'eyeShapesTheStillWasDrawnWith': r0['eyeballs'].get('eyeShapesTheStillWasDrawnWith'), 'draws': list(draws),
            'darkPxInEachDraw': [d['darkPx'] for d in draws], 'darkPx': int(sorted(d['darkPx'] for d in draws)[len(draws) // 2]),
            'pxSetInsideTheDarkHeld': held, 'pxOverLum100SetInsideTheDarkHeld': [p for p in held if max(p['lumInEachDrawThatHasIt']) > 100]}


named = part(a.named.split(',')); other = part(a.file.split(','))
if named['pageCommit'] != other['pageCommit']: raise SystemExit('the two files were drawn on two commits')
out = json.load(open(a.out)) if os.path.exists(a.out) else {}
if out.get('box', [x0, y0, x1, y1]) != [x0, y0, x1, y1]: raise SystemExit('another box than the json holds')
out.update({'tool': 'pipeline/heads/donnie/tripo/far_eye_dark.py',
            'says': 'The far eye\'s dark at the steep side view of B2319 (3): the look at his cards as the page lays it at frame 33, 26.3 degrees upright from the seat, film. The dark = px of lum under 40 joined by their sides to the box\'s darkest px; set inside = a px not of the dark with the dark on three or four of its sides; held = so in two draws of three; the dark\'s count is the middle draw\'s. The bars are the lead\'s and stand in shapes.test.mjs.',
            'box': [x0, y0, x1, y1]})
out.setdefault('drawers', {})[a.drawer] = {'named': named, a.as_: other}
json.dump(out, open(a.out, 'w'), indent=1)
print(a.drawer, 'named', named['headSha256'][:8], 'dark', named['darkPxInEachDraw'], 'held inside', json.dumps(named['pxSetInsideTheDarkHeld']))
print(a.drawer, a.as_, other['headSha256'][:8], 'dark', other['darkPxInEachDraw'], 'held inside', json.dumps(other['pxSetInsideTheDarkHeld']))
