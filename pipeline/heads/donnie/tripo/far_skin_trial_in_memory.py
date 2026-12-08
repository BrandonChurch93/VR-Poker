#!/usr/bin/env python3
"""far_skin_trial_in_memory.py: a READER (B2757 (3)): does the difference of the shading normals carry the difference of lum on the skin
4 to 8 px out from the hair's front edge before the ear? A trial IN MEMORY: no head file and no picture is written.

    python3 far_skin_trial_in_memory.py --lit DIR --grey DIR --normals DIR --look LOOK.json [--name file] [--fit-box 1100,640,1300,860] --out r.json

The stills are far_skin_cause.py's (game_three_views.mjs, rest, 26.3, one drawer, his file and the head file side by side in each):
--lit as the page lights them, --grey with --paint grey, --normals with --paint grey --part normals (the px's colour is the shading normal
in the camera's frame; the grade is undone as far_skin_cause.py undoes it).
THE LIGHT'S RULE OF A HEAD, read from its own two stills: over the SKIN px of --fit-box (skin by the lit still: red over 110, red less
blue over 30, green over 90), what grey lum a px of a given shading normal shows. Two forms, both said: NEAR (the mean grey lum of the 40
fit px whose normals stand nearest the asked one; the mean angle to them is said, so a normal the box does not hold shows) and POLY (a
least-squares fit of lum on 1, x, y, z, xy, yz, zx, x2-y2, 3z2-1 of the normal; its left-over is said).
THE TRIAL: his file's shading normals at HIS far px (4 to 8 px out on the lines pale_rim_line_by_line.py reads) are laid in the HEAD
FILE's rule: the lum the head file's skin would show there if it drew his normals. And the other way round. Each rule is first put on its
own head's far px (what it says against what the still reads), so its error shows.
It judges nothing and sets no bar. What it cannot say: which lamp; anything a rule of normals alone cannot hold (a cast shadow, a gloss
that turns with the place, the two files' own materials: the two rules are set side by side at the same normals so that shows).
--boxes name:x0,y0,x1,y1;... (px of the still, both ends in): the same trial on every px of each box instead of asking where the skin is:
each head's mean grey lum and mean shading normal on the box, his normals of the box laid in the head file's rule and the other way round,
and how far the asked normals stand from the fit px used (a box whose normals the fit box does not hold shows there)."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, 'from_the_hairs_builder'))
import pale_rim_line_by_line as lbl
import normals_still_angle as nsa
ap = argparse.ArgumentParser()
for k in ('lit', 'grey', 'normals', 'look', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--tier', default='rough'); ap.add_argument('--name', default='file'); ap.add_argument('--fit-box', default='1100,640,1300,860'); ap.add_argument('--boxes', default=''); a = ap.parse_args()
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); W = np.array([0.2126, 0.7152, 0.0722]); git = lambda *c: subprocess.check_output(('git',) + c, cwd=HERE).decode().strip()
f = lambda n, D: os.path.join(D, '%s.%s.x3.rest.rest.png' % (n, a.tier)); rgb = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(np.float64); r2 = lambda v: round(float(v), 2)
look = json.load(open(a.look)); N = nsa.sphere(400000); tree = cKDTree(nsa.grade(N * 0.5 + 0.5, look)); x0, y0, x1, y1 = [int(v) for v in a.fit_box.split(',')]
basis = lambda n: np.stack([np.ones(len(n)), n[:, 0], n[:, 1], n[:, 2], n[:, 0] * n[:, 1], n[:, 1] * n[:, 2], n[:, 2] * n[:, 0], n[:, 0] ** 2 - n[:, 1] ** 2, 3 * n[:, 2] ** 2 - 1], 1)
H = {}
for n in ('his', a.name):
    recs = [json.load(open(f(n, D) + '.record.json')) for D in (a.lit, a.grey, a.normals)]; assert len({r['head']['sha256'] for r in recs}) == 1 and len({r['drawer'] for r in recs}) == 1
    L = rgb(f(n, a.lit)); G = rgb(f(n, a.grey)) @ W; imN = rgb(f(n, a.normals)); ls = lbl.lines(f(n, a.lit), f(n, a.grey)); far = np.array([(l['y'], l['edgeX'] - k) for l in ls for k in range(4, 9)])
    box = L[y0:y1, x0:x1]; sk = (box[:, :, 0] > 110) & (box[:, :, 0] - box[:, :, 2] > 30) & (box[:, :, 1] > 90); yy, xx = np.nonzero(sk); yy += y0; xx += x0
    d, i = tree.query(imN[yy, xx]); keep = d < 6.0; fitN = N[i][keep]; fitL = G[yy, xx][keep]; d2, i2 = tree.query(imN[far[:, 0], far[:, 1]]); farN = N[i2]
    coef, *_ = np.linalg.lstsq(basis(fitN), fitL, rcond=None); nt = cKDTree(fitN)
    H[n] = dict(G=G, imN=imN, rec=recs[0], fitN=fitN, fitL=fitL, farN=farN, farL=G[far[:, 0], far[:, 1]], coef=coef, nt=nt, lines=len(ls), leftPoly=float(np.sqrt(((basis(fitN) @ coef - fitL) ** 2).mean())), stills=[sha(f(n, D)) for D in (a.lit, a.grey, a.normals)])
def rule(h, n):
    dd, ii = H[h]['nt'].query(n, k=40); return dict(near=float(H[h]['fitL'][ii].mean()), nearsMeanDegOff=float(np.degrees(2 * np.arcsin(np.clip(dd / 2, 0, 1))).mean()), poly=float((basis(n) @ H[h]['coef']).mean()))
def put(h, of):
    r = rule(h, H[of]['farN']); return dict(near_lum=r2(r['near']), nearsMeanDegOff=r2(r['nearsMeanDegOff']), poly_lum=r2(r['poly']))
mean = lambda v: v.mean(0) / np.linalg.norm(v.mean(0)); me, hi = a.name, 'his'
degB = r2(np.degrees(np.arccos(np.clip(mean(H[me]['farN']) @ mean(H[hi]['farN']), -1, 1))))
doc = dict(tool='pipeline/heads/donnie/tripo/far_skin_trial_in_memory.py', checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').splitlines() if l.strip()])), look=dict(sha256=sha(a.look)), fitBox=[x0, y0, x1, y1],
           frame='the camera frame: x right, y up, z to the camera', heads={n: dict(headSha256=H[n]['rec']['head']['sha256'], drawer=H[n]['rec']['drawer'], pagesCommit=H[n]['rec']['checkout']['commit'], stills_lit_grey_normals=H[n]['stills'], linesRead=H[n]['lines'], farPx=int(len(H[n]['farL'])),
               farGreyLum_mean=r2(H[n]['farL'].mean()), farShadingNormal_meanUnit_xyz=[round(float(v), 3) for v in mean(H[n]['farN'])], skinPxOfTheFitBox=int(len(H[n]['fitL'])), polysLeftOverLum_rms=r2(H[n]['leftPoly']), ownRuleOnItsOwnFarPx=put(n, n)) for n in (hi, me)},
           degBetweenTheTwoFarShadingNormalMeans=degB)
t = put(me, hi); o = put(hi, me); gap = H[hi]['farL'].mean() - H[me]['farL'].mean(); own = doc['heads'][me]['ownRuleOnItsOwnFarPx']
doc['trial'] = dict(says='his far normals laid in the head file\'s rule (the head file\'s light and grey skin, his normals)', hisNormalsInTheHeadFilesRule=t, theHeadFilesNormalsInHisRule=o, lumBetweenTheTwoStills_hisLessTheHeadFiles=r2(gap),
                    lumTheNormalsCarry_near=r2(t['near_lum'] - own['near_lum']), lumTheNormalsCarry_poly=r2(t['poly_lum'] - own['poly_lum']), shareOfTheGap_near=round(float((t['near_lum'] - own['near_lum']) / gap), 3), shareOfTheGap_poly=round(float((t['poly_lum'] - own['poly_lum']) / gap), 3),
                    theTwoRulesAtTheSameNormals=dict(atHisFarNormals=dict(hisRule=doc['heads'][hi]['ownRuleOnItsOwnFarPx'], theHeadFilesRule=t), atTheHeadFilesFarNormals=dict(hisRule=o, theHeadFilesRule=own)))
def r3(v): return [round(float(q), 3) for q in v]
for b in [q for q in a.boxes.split(';') if q]:
    nm, xy = b.split(':'); bx0, by0, bx1, by1 = [int(v) for v in xy.split(',')]; yy, xx = np.mgrid[by0:by1 + 1, bx0:bx1 + 1]; yy = yy.ravel(); xx = xx.ravel(); B = {}
    for n in (hi, me): dq, iq = tree.query(H[n]['imN'][yy, xx]); B[n] = dict(N=N[iq], L=H[n]['G'][yy, xx], left=float(dq.mean()))
    lay = lambda rule_of, normals_of: {k: r2(v) for k, v in zip(('near_lum', 'nearsMeanDegOff', 'poly_lum'), (lambda r: (r['near'], r['nearsMeanDegOff'], r['poly']))(rule(rule_of, B[normals_of]['N'])))}
    doc.setdefault('boxes', {})[nm] = dict(box_x0_y0_x1_y1=[bx0, by0, bx1, by1], px=int(len(yy)), heads={n: dict(greyLum_mean=r2(B[n]['L'].mean()), shadingNormal_meanUnit_xyz=r3(mean(B[n]['N'])), leftOverOfTheUndoing_mean=r2(B[n]['left']), ownNormalsInItsOwnRule=lay(n, n)) for n in (hi, me)},
        degBetweenTheTwoMeans=r2(np.degrees(np.arccos(np.clip(mean(B[me]['N']) @ mean(B[hi]['N']), -1, 1)))), hisNormalsInTheHeadFilesRule=lay(me, hi), theHeadFilesNormalsInHisRule=lay(hi, me))
    print(nm, json.dumps(doc['boxes'][nm]))
json.dump(doc, open(a.out, 'w'), indent=1); print(json.dumps(doc['heads'])); print(json.dumps(doc['trial'])); print('deg between', degB)
