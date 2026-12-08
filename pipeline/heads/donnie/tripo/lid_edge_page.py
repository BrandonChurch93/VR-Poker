"""Where the px that the page's probe counts along Donnie's lower lids lie: on the opening's own edge, or out in the closed skin.

Reads the five cuts that lid_edge_stills.mjs writes (the page's own frame of the look at his cards, the probe's four draws and one more
with both balls hidden at 1 sample a px). It counts a px for a ball by the probe's own rule (tools/donnie-lid-probe.mjs of the page's
builder: the still at 1 sample reads as the still without that ball within 6, summed over r, g, b, and the still at 4 samples differs from
both by 15 or more) and then says of each counted px:
  - whether a px whose middle lies on a ball touches it (side by side, or corner to corner): a px's middle lies on a ball where the still
    at 1 sample differs by more than 6 from the still at 1 sample with both balls hidden;
  - if none touches it, how many px away the nearest such px is.
It also counts the whole edge of each opening in the same frame (px whose middle is on the skin and that touch a px whose middle is on a
ball), and how many of those the probe's rule counts, how many it leaves out although the still at 4 samples differs there by 15 or more
from the still at 1 sample (there the skin seen with the ball hidden differs from the skin at the px's middle by more than 6).
It judges nothing and moves no bar.

  python3 lid_edge_page.py --stills DIR --root CHECKOUT [--probe-json P.json] --out lid_counted_px_on_the_page.json [--picture X.png]
"""
import argparse, hashlib, json, os, subprocess, numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--root', required=True); ap.add_argument('--probe-json', default=''); ap.add_argument('--out', required=True); ap.add_argument('--picture', default='')
a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); git = lambda *c: subprocess.run(['git', '-C', a.root, *c], capture_output=True, text=True).stdout.strip()
S = json.load(open(os.path.join(a.stills, 'stills.json'))); im = {k: np.asarray(Image.open(os.path.join(a.stills, k + '.png')).convert('RGB')).astype(int) for k in ('a4', 'noL4', 'noR4', 'a1', 'none1')}
l1 = lambda x, y: np.abs(x - y).sum(-1); cx, cy = S['crop']['x'], S['crop']['y']
on_ball = l1(im['a1'], im['none1']) > 6                       # the px's middle lies on a ball
cols = np.where(on_ball.any(0))[0]; gap = int(np.argmax(np.diff(cols))); split = (cols[gap] + cols[gap + 1]) // 2   # between the two openings
def grow(m, corners=True):
    g = np.zeros_like(m); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]
    if corners: g[1:, 1:] |= m[:-1, :-1]; g[1:, :-1] |= m[:-1, 1:]; g[:-1, 1:] |= m[1:, :-1]; g[:-1, :-1] |= m[1:, 1:]
    return g
side = grow(on_ball, False); touch = grow(on_ball, True); d41 = l1(im['a4'], im['a1']); X = np.arange(on_ball.shape[1])[None, :] + 0 * on_ball
yb, xb = np.where(on_ball); doc_b = {}
for ball, no, half in (('eyeball_L', 'noL4', X > split), ('eyeball_R', 'noR4', X <= split)):   # in the picture his left eye is at the right
    counted = (d41 >= 15) & (l1(im['a1'], im[no]) <= 6) & (l1(im['a4'], im[no]) >= 15)
    ys, xs = np.where(counted); rows = []
    for y, x in zip(ys, xs):
        far = None if touch[y, x] else round(float(np.sqrt(((yb - y) ** 2 + (xb - x) ** 2).min())), 1)
        rows.append(dict(at=[int(cx + x), int(cy + y)], middleOnABall=bool(on_ball[y, x]), sideBySide=bool(side[y, x]), touches=bool(touch[y, x]), pxToTheNearestBallsMiddle=far))
    edge = touch & ~on_ball & half
    doc_b[ball] = dict(counted=int(counted.sum()), countedThatTouchAPxWhoseMiddleIsOnABall=int((counted & touch).sum()), countedSideBySideWithOne=int((counted & side).sum()), countedThatTouchNone=int((counted & ~touch).sum()),
                       farthestCountedPxFromABallsMiddle=max([r['pxToTheNearestBallsMiddle'] or 0 for r in rows] or [0]),
                       openingsWholeEdgePx=int(edge.sum()), ofThoseCounted=int((edge & counted).sum()), ofThoseNotCountedThough4SamplesDifferBy15=int((edge & ~counted & (d41 >= 15)).sum()), ofThose4SamplesWithin15=int((edge & (d41 < 15)).sum()), px=rows)
doc = dict(tool='pipeline/heads/donnie/tripo/lid_edge_page.py', stills='pipeline/heads/donnie/tripo/lid_edge_stills.mjs', checkout=dict(commit=git('rev-parse', 'HEAD'), parents=git('log', '-1', '--format=%P').split(), changedFiles=len([l for l in git('status', '--short').splitlines() if l.strip()])),
           tier=S['tier'], headSha256=S.get('headSha256') or sha(os.path.join(a.root, 'public/assets/men/donnie-head.%s.glb' % S['tier'])), camera=dict(fovDeg=S['state']['fov']), seed=S['seed'], tick=S['state']['tick'], cut=S['crop'], pxWhoseMiddleIsOnABall=int(on_ball.sum()), balls=doc_b, total=sum(v['counted'] for v in doc_b.values()))
if a.probe_json:
    R = json.load(open(a.probe_json)); doc['theProbesOwnCount'] = dict(total=R['total'], samePxAsHere=all(sorted([p['x'], p['y']] for p in R[b]['pixels']) == sorted(r['at'] for r in doc_b[b]['px']) for b in doc_b))
json.dump(doc, open(a.out, 'w'), indent=1)
print(json.dumps({k: doc[k] for k in ('headSha256', 'total', 'pxWhoseMiddleIsOnABall', 'theProbesOwnCount') if k in doc})); [print(b, {k: v for k, v in d.items() if k != 'px'}) for b, d in doc_b.items()]
if a.picture:   # the still at 4 samples, 6 times, nearest; nothing drawn on it
    Image.fromarray(im['a4'].astype(np.uint8)).resize((im['a4'].shape[1] * 6, im['a4'].shape[0] * 6), Image.NEAREST).save(a.picture)
