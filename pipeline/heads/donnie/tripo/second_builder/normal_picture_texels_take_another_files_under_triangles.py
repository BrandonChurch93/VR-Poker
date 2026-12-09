#!/usr/bin/env python3
"""normal_picture_texels_take_another_files_under_triangles.py (trial f1, B4789 (3): the slit's end opened again as before e1d).
It writes a TRIAL file: BASE with the normal picture's texels under some triangles of the head's skin taken from FROM. Nothing is
landed by it.

    python3 -B second_builder/normal_picture_texels_take_another_files_under_triangles.py --base BASE.glb --from FROM.glb --carried CARRIED.glb --out OUT.glb --report r.json

The three files' head draws must have the same count of points and the same triangles' rows (the tool stops if not), and the
normal picture must be an RGB PNG of one size in BASE and FROM. THE STATE of a point of BASE, by its rest place and rest normal
together: 'opened again' = equal to FROM's and not to CARRIED's; 'kept' = equal to CARRIED's and not to FROM's; 'never moved' =
equal to both; 'neither'. THE TRIANGLES TAKEN: those with at least one point 'opened again', no point 'kept' or 'neither', and
the same paint coordinates on their three points in BASE and FROM: every point of theirs stands as in FROM. Each is drawn into
a mask in the picture's texels (a point at u W - 0.5, v H - 0.5, filled with its outline) and the mask is grown by 1 texel, as
rest_normals_and_normal_map_eased_at_a_corner.py laid its own. EVERY TEXEL OF THE MASK takes FROM's texel. The picture is
written again as PNG and the buffer packed anew. NOTHING ELSE is written: no point, no normal, no paint coordinate, no shape,
no other picture. COUNTED: the triangles taken, the mask's texels, the texels changed, those of them that a triangle with a
'kept' point also covers (by its own filled outline, not grown), and the texels of the picture that still differ from FROM's
before and after. It never writes BASE, FROM or CARRIED. numpy, PIL; glbio.py, glbedit.py.
"""
import argparse, hashlib, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--base', required=True); ap.add_argument('--from', dest='frm', required=True); ap.add_argument('--carried', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
if os.path.abspath(a.out) in [os.path.abspath(p) for p in (a.base, a.frm, a.carried)]: sys.exit('--out is one of the files read')
def load(f):
    J, B = glbedit.load(f); pr = J['meshes'][[n for n in J['nodes'] if n.get('name') == 'head'][0]['mesh']]['primitives'][0]; A = pr['attributes']; im = J['images'][J['textures'][J['materials'][pr['material']]['normalTexture']['index']]['source']]
    g = lambda k: np.asarray(glbio.acc(J, B, A[k])).astype(np.float64); return J, B, g('POSITION'), g('NORMAL'), g('TEXCOORD_0'), np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3).astype(np.int64), im
J, B, P, N, UV, T, im = load(a.base); J1, B1, P1, N1, UV1, T1, im1 = load(a.frm); J2, B2, P2, N2, UV2, T2, _ = load(a.carried)
if not (len(P) == len(P1) == len(P2)) or T.shape != T1.shape or T.shape != T2.shape or (T != T1).any() or (T != T2).any(): sys.exit('the three files differ in their points\' count or their triangles\' rows')
df = lambda p, n, q, m: (np.abs(p - q).max(1) > 0) | (np.abs(n - m).max(1) > 0); d1, d2 = df(P, N, P1, N1), df(P, N, P2, N2)
opened, kept, neither = ~d1 & d2, d1 & ~d2, d1 & d2; uvSame = (UV[T] == UV1[T]).all((1, 2))
cand = opened[T].any(1) & ~kept[T].any(1) & ~neither[T].any(1); take = cand & uvSame
blobs = glbedit._views(J, B); v1 = glbedit._views(J1, B1); img = Image.open(io.BytesIO(blobs[im['bufferView']])); img1 = Image.open(io.BytesIO(v1[im1['bufferView']]))
if img.mode != 'RGB' or img1.mode != 'RGB' or img.size != img1.size or im.get('mimeType') != 'image/png': sys.exit('the normal picture is not an RGB PNG of one size in both files')
Wd, Hd = img.size; px = lambda t: [(float(UV[r, 0] * Wd - 0.5), float(UV[r, 1] * Hd - 0.5)) for r in T[t]]; mask = Image.new('L', (Wd, Hd), 0); dr = ImageDraw.Draw(mask); oth = Image.new('L', (Wd, Hd), 0); do = ImageDraw.Draw(oth)
for t in np.nonzero(take)[0]: dr.polygon(px(t), fill=255, outline=255)
for t in np.nonzero(kept[T].any(1))[0]: do.polygon(px(t), fill=255, outline=255)
mk = np.asarray(mask.filter(ImageFilter.MaxFilter(3))) > 0; src = np.asarray(img).copy(); frm = np.asarray(img1); before = int((src != frm).any(2).sum()); out = src.copy(); out[mk] = frm[mk]; ch = (out != src).any(2)
bio = io.BytesIO(); Image.fromarray(out, 'RGB').save(bio, 'PNG', optimize=True); blobs = list(blobs); blobs[im['bufferView']] = bio.getvalue(); Bn = glbedit._pack(J, blobs); glbedit.save(a.out, J, Bn)
J3, B3, P3, N3, UV3, T3, im3 = load(a.out); v3 = glbedit._views(J3, B3); back = np.asarray(Image.open(io.BytesIO(v3[im3['bufferView']])))
assert (back == out).all() and (P3 == P).all() and (N3 == N).all() and (UV3 == UV).all() and (T3 == T).all()
v0 = glbedit._views(*glbedit.load(a.base)); otherViews = [i for i in range(len(v0)) if i != im['bufferView'] and v0[i] != v3[i]]
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip(); f = lambda p: dict(file=os.path.basename(p), sha256=sha(p), bytes=os.path.getsize(p))
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/normal_picture_texels_take_another_files_under_triangles.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), landed=False, base=f(a.base), **{'from': f(a.frm)}, carried=f(a.carried), out=f(a.out),
           pointsByState=dict(openedAgain=int(opened.sum()), kept=int(kept.sum()), neither=int(neither.sum()), neverMoved=int((~d1 & ~d2).sum())), trianglesWithAnOpenedPointAndNoKeptPoint=int(cand.sum()), ofThemNotTakenForTheirPaintCoordinatesDiffer=int((cand & ~uvSame).sum()), trianglesTaken=int(take.sum()), trianglesTakenRows=[int(t) for t in np.nonzero(take)[0]],
           picture=dict(image=im.get('name'), size=[Wd, Hd], texelsOfTheMask=int(mk.sum()), texelsChanged=int(ch.sum()), ofThemAlsoCoveredByATriangleWithAKeptPoint=int((ch & (np.asarray(oth) > 0)).sum()), texelsThatDifferFromFROMBefore=before, texelsThatDifferFromFROMAfter=int((out != frm).any(2).sum()), bytesBefore=len(v0[im['bufferView']]), bytesAfter=len(bio.getvalue()), sha256After=hashlib.sha256(bio.getvalue()).hexdigest()),
           bufferViewsOtherThanThePicturesThatDiffer=otherViews, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
print('points', rep['pointsByState'], '| triangles taken', rep['trianglesTaken'], 'not taken for paint coordinates', rep['ofThemNotTakenForTheirPaintCoordinatesDiffer'], '| mask', rep['picture']['texelsOfTheMask'], 'changed', rep['picture']['texelsChanged'], 'also under a kept triangle', rep['picture']['ofThemAlsoCoveredByATriangleWithAKeptPoint'], '| differ from FROM before', before, 'after', rep['picture']['texelsThatDifferFromFROMAfter'], '| other views that differ', otherViews, '| out', rep['out']['sha256'][:8], rep['out']['bytes'], 'B')
