#!/usr/bin/env python3
"""far_skin_cause.py: a READER (B2660 (1)): why the skin 4 to 8 px out from the hair's front edge before the ear reads darker on a head
file than on his file under the page's light. It reads stills of from_the_hairs_builder/game_three_views.mjs (rest, 26.3, 1920x1080,
--his HIS --hisShader), all of one drawer, his file and the head file side by side in each:

    python3 far_skin_cause.py --lit DIR --grey DIR --normals DIR --normalsShape DIR --noShadow DIR --colour DIR --look LOOK.json [--name file] --out r.json

--lit as the page lights and paints them; --grey with --paint grey; --normals and --normalsShape with --paint grey --part normals /
normalsShape (the px's colour is the shading normal / the shape's own normal in the camera's frame, the page's grade laid on it);
--noShadow with --paint grey --noShadow (every light's cast shadow off); --colour with --paint colour (the colour picture alone, no light).
THE PX: on each head's own lit still, the lines pale_rim_line_by_line.py reads (the px 4 to 8 out to the left of the hair's front edge
all skin); the far px are those px 4 to 8 out, the rim px those 1 to 3 out. Each head's px are its own.
It says per head, for the far px and the rim px: the mean lum of the grey still, of the no-shadow still and of the colour still; the
mean unit normal of the normals still and of the shape-normals still (the grade undone as from_the_hairs_builder/normals_still_angle.py
undoes it: 400,000 unit normals sent through the Sampler's grade with --look's numbers, each px taking the nearest; the left-over
distance is told), in the camera's frame (x right, y up, z to the camera); and between the two heads the angle of those means.
It judges nothing and sets no bar. What it cannot say: which lamp, or how the skin looks.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, 'from_the_hairs_builder'))
import pale_rim_line_by_line as lbl
import normals_still_angle as nsa
ap = argparse.ArgumentParser()
for k in ('lit', 'grey', 'normals', 'normalsShape', 'noShadow', 'colour', 'look', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--tier', default='rough'); ap.add_argument('--name', default='file'); a = ap.parse_args()
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); W = np.array([0.2126, 0.7152, 0.0722]); git = lambda *c: subprocess.check_output(('git',) + c, cwd=HERE).decode().strip()
f = lambda n, D: os.path.join(D, '%s.%s.x3.rest.rest.png' % (n, a.tier)); rgb = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(np.float64)
look = json.load(open(a.look)); N = nsa.sphere(400000); tree = cKDTree(nsa.grade(N * 0.5 + 0.5, look))
def undo(im): d, i = tree.query(im.reshape(-1, 3)); return N[i].reshape(im.shape), d.reshape(im.shape[:2])
r2 = lambda v: round(float(v), 2); doc = dict(tool='pipeline/heads/donnie/tripo/far_skin_cause.py', checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').splitlines() if l.strip()])),
                                             look=dict(sha256=sha(a.look), toneCurve=look.get('toneCurve'), exposure=look.get('exposure')), frame='the camera frame: x right, y up, z to the camera', heads={})
means = {}
for n in ('his', a.name):
    ls = lbl.lines(f(n, a.lit), f(n, a.grey)); px = dict(far=[(l['y'], l['edgeX'] - k) for l in ls for k in range(4, 9)], rim=[(l['y'], l['edgeX'] - k) for l in ls for k in range(1, 4)])
    recs = {k: json.load(open(f(n, getattr(a, k)) + '.record.json')) for k in ('lit', 'grey', 'normals', 'normalsShape', 'noShadow', 'colour')}
    assert len({r['head']['sha256'] for r in recs.values()}) == 1 and len({r['drawer'] for r in recs.values()}) == 1 and len({r['checkout']['commit'] for r in recs.values()}) == 1
    G = rgb(f(n, a.grey)) @ W; NS = rgb(f(n, a.noShadow)) @ W; C = rgb(f(n, a.colour)); nN, lN = undo(rgb(f(n, a.normals))); nS, lS = undo(rgb(f(n, a.normalsShape))); out = {}
    for k, p in px.items():
        yy = np.array([q[0] for q in p]); xx = np.array([q[1] for q in p]); mN = nN[yy, xx].mean(0); mS = nS[yy, xx].mean(0); means[(n, k)] = (mN, mS)
        out[k] = dict(px=len(p), greyLum_mean=r2(G[yy, xx].mean()), greyNoCastShadowLum_mean=r2(NS[yy, xx].mean()), colourPictureAloneLum_mean=r2((C[yy, xx] @ W).mean()), colourPictureAlone_rgb_mean=[r2(v) for v in C[yy, xx].mean(0)],
                      shadingNormal_meanUnit_xyz=[round(float(v), 3) for v in mN / np.linalg.norm(mN)], shapesNormal_meanUnit_xyz=[round(float(v), 3) for v in mS / np.linalg.norm(mS)],
                      degBetweenTheShadingAndTheShapesMeans=r2(np.degrees(np.arccos(np.clip(mN @ mS / np.linalg.norm(mN) / np.linalg.norm(mS), -1, 1)))), leftOverOfTheUndoing_mean_shading_shape=[r2(lN[yy, xx].mean()), r2(lS[yy, xx].mean())])
    doc['heads'][n] = dict(headSha256=recs['lit']['head']['sha256'], drawer=recs['lit']['drawer'], pagesCommit=recs['lit']['checkout']['commit'], pagesFilesThatDifferFromTheCommit=sum(r['checkout']['filesThatDifferFromTheCommit'] for r in recs.values()),
                           lightsWhoseShadowWasPinnedOff=recs['noShadow'].get('asDrawn', {}).get('lightsWhoseShadowWasPinnedOff') if isinstance(recs['noShadow'].get('asDrawn'), dict) else None, linesRead=len(ls), stills={k: sha(f(n, getattr(a, k))) for k in recs}, **out)
ang = lambda u, v: r2(np.degrees(np.arccos(np.clip(u @ v / np.linalg.norm(u) / np.linalg.norm(v), -1, 1))))
doc['between'] = {k: dict(degBetweenTheTwoHeadsShadingNormalMeans=ang(means[('his', k)][0], means[(a.name, k)][0]), degBetweenTheTwoHeadsShapesNormalMeans=ang(means[('his', k)][1], means[(a.name, k)][1])) for k in ('far', 'rim')}
json.dump(doc, open(a.out, 'w'), indent=1)
for n, h in doc['heads'].items():
    for k in ('far', 'rim'): print(n, h['headSha256'][:8], k, {q: h[k][q] for q in ('px', 'greyLum_mean', 'greyNoCastShadowLum_mean', 'colourPictureAloneLum_mean', 'shadingNormal_meanUnit_xyz', 'shapesNormal_meanUnit_xyz', 'degBetweenTheShadingAndTheShapesMeans', 'leftOverOfTheUndoing_mean_shading_shape')})
print(doc['between'], doc['heads']['his']['lightsWhoseShadowWasPinnedOff'])
