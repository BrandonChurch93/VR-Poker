#!/usr/bin/env python3
"""mouth_draws_px.py: a READER (B2834 (1)). What the head file's own dark pieces behind the lips stand for in one still: the landed file's
still beside the stills of mouth_draws_trial.py's copies, px for px in one box (numpy, PIL). It changes nothing and judges nothing.

    python3 mouth_draws_px.py --landed L.png --box x0,y0,x1,y1 [--paint P.png] [--out-node N.png] [--out-lining G.png] [--out-both B.png]
            [--groups "x0,y0,x1,y1;..."] [--out r.json]

Every still has ring_still.mjs's record beside it; all must be of one camera, face, drawer and page (asserted); the head each names is said.
SAID, in the box (x1 and y1 stand outside): the landed still's px at 0,0,0 and under lum 30;
  --paint: the px that stand magenta (red and blue over 200, green under 60): the px the nodes of donnie_clay_mouth draw; of them how many
           are 0,0,0 and how many under lum 30 in the landed still; and the landed still's 0,0,0 px that are NOT magenta (drawn black by
           something else, or by nothing);
  each --out-*: the px that differ from the landed still (any of R, G, B by more than 2); of the landed still's 0,0,0 px how many are still
           0,0,0, how many are skin-coloured (red over 110, red less blue over 30, green over 60), how many else, with the mean colour of each;
  --groups: for each box (the groups of skin px counted inside the opening), per still: the px that differ from the landed still, and the px
           of the box that are skin-coloured.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--landed', required=True); ap.add_argument('--box', required=True); ap.add_argument('--groups', default=''); ap.add_argument('--out')
for k in ('paint', 'out-node', 'out-lining', 'out-both'): ap.add_argument('--' + k)
a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; W = np.array([0.2126, 0.7152, 0.0722])
def load(f):
    r = json.load(open(f + '.record.json')); assert sha(f) == r['pngSha256'], 'a still is not the one its record names'; return np.asarray(Image.open(f).convert('RGB')).astype(int), r
L, rl = load(a.landed); c = L[y0:y1, x0:x1]; blk = c.max(2) == 0; lum = c @ W; skin = lambda q: (q[..., 0] > 110) & (q[..., 0] - q[..., 2] > 30) & (q[..., 1] > 60)
same = lambda r: all(json.dumps(r[k], sort_keys=True) == json.dumps(rl[k], sort_keys=True) for k in ('camera', 'drawerAsked')) and all(r['face'].get(k) == rl['face'].get(k) for k in ('name', 'shapes')) and r['checkout']['commit'] == rl['checkout']['commit']   # the face's name and shapes; on how many meshes a shape is set differs when a node is out
mc = lambda q: [round(float(v), 1) for v in q.mean(0)] if len(q) else None
doc = dict(tool='pipeline/heads/donnie/tripo/mouth_draws_px.py', box=[x0, y0, x1, y1], camera=rl['camera'], face=rl['face'], drawer=rl['drawerAsked'], page=rl['checkout'], landed=dict(file=os.path.basename(a.landed), sha256=sha(a.landed), head=rl['head'], px000=int(blk.sum()), pxUnderLum30=int((lum < 30).sum()), skinColouredPx=int(skin(c).sum())), stills={})
G = [[int(v) for v in g.split(',')] for g in a.groups.split(';') if g]
for k in ('paint', 'out-node', 'out-lining', 'out-both'):
    f = getattr(a, k.replace('-', '_'))
    if not f: continue
    S, r = load(f); assert same(r), k + ': not the landed still\'s camera, face, drawer and page'; s = S[y0:y1, x0:x1]; d = dict(file=os.path.basename(f), sha256=sha(f), head=r['head'])
    if k == 'paint':
        mg = (s[..., 0] > 200) & (s[..., 2] > 200) & (s[..., 1] < 60); ys, xs = np.nonzero(mg)
        d.update(magentaPx=int(mg.sum()), theirBox=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0 + 1, int(ys.max()) + y0 + 1] if len(xs) else None, ofThem000InTheLanded=int((mg & blk).sum()), ofThemUnderLum30InTheLanded=int((mg & (lum < 30)).sum()), ofThemLum30OrMoreInTheLanded=int((mg & (lum >= 30)).sum()),
                 landed000NotMagenta=int((blk & ~mg).sum()), landedUnderLum30NotMagenta=int(((lum < 30) & ~mg).sum()), pxThatDifferFromTheLandedAndAreNotMagenta=int(((np.abs(s - c).max(2) > 2) & ~mg).sum()))
    else:
        df = np.abs(s - c).max(2) > 2; b2 = s.max(2) == 0; sk = skin(s)
        d.update(pxThatDifferFromTheLanded=int(df.sum()), ofTheLanded000=dict(still000=int((blk & b2).sum()), skinColoured=int((blk & sk).sum()), skinColouredMean=mc(s[blk & sk]), other=int((blk & ~b2 & ~sk).sum()), otherMean=mc(s[blk & ~b2 & ~sk])), px000=int(b2.sum()), skinColouredPx=int(sk.sum()), skinColouredPxThatWere000=int((sk & blk).sum()))
    d['groups'] = [dict(box=g, px=(g[2] - g[0]) * (g[3] - g[1]), pxThatDiffer=int((np.abs(S[g[1]:g[3], g[0]:g[2]] - L[g[1]:g[3], g[0]:g[2]]).max(2) > 2).sum()), skinColouredLanded=int(skin(L[g[1]:g[3], g[0]:g[2]]).sum()), skinColouredHere=int(skin(S[g[1]:g[3], g[0]:g[2]]).sum()), px000Landed=int((L[g[1]:g[3], g[0]:g[2]].max(2) == 0).sum()), px000Here=int((S[g[1]:g[3], g[0]:g[2]].max(2) == 0).sum())) for g in G]
    doc['stills'][k] = d
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
print(json.dumps({k: doc[k] for k in ('box', 'drawer')}), json.dumps(doc['landed'])[:300])
for k, d in doc['stills'].items(): print(k, json.dumps({q: v for q, v in d.items() if q not in ('head',)})[:1400])
