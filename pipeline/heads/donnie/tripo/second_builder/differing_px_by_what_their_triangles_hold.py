#!/usr/bin/env python3
"""differing_px_by_what_their_triangles_hold.py: a PRINT, read-only (B4773): of the px in a box that differ between a standing
still and a trial still by more than --over, which part drew them, how far from a place their triangles lie, and what their
triangles hold that differs between the two fitted head files. It changes nothing and judges nothing.

    python3 -B second_builder/differing_px_by_what_their_triangles_hold.py --standing A.glb --trial B.glb --at x,y,z
        --face NAME=STANDING.png,TRIAL.png,TRIAL.trace.json,x0,y0,x1,y1 [--face ..] [--over 8] [--says ".."] --out r.json

The trace is trace_box.py's of the TRIAL still over a box that holds x0,y0 to x1,y1 (both edges inside). A px is SKIN if the head
drew it with three points of part 0. For each skin px that differs: its triangle's three point rows in the trial file; the
triangle's middle at rest (mm) and its distance from --at; and whether the triangle holds
  a MOVED POINT: a row whose rest place differs by more than 0.05 mm between the two files;
  a TURNED POINT NORMAL: a row whose rest normal differs by more than 1 degree;
  CHANGED MAP TEXELS: a texel of the normal map that differs, inside the box of the triangle's paint coordinates.
The two files must hold the same count of point rows. Beside it, for the whole files: rows moved, normals turned, paint
coordinate rows that differ, texels of the normal map and of the colour picture that differ. numpy and PIL.
"""
import argparse, collections, hashlib, io, json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--standing', required=True); ap.add_argument('--trial', required=True); ap.add_argument('--at', required=True); ap.add_argument('--face', action='append', required=True)
ap.add_argument('--over', type=int, default=8); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array([float(v) for v in a.at.split(',')])
def head(glb):
    J, B = glbio.load(glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr = m['primitives'][0]; t = pr['attributes']; mat = J['materials'][pr['material']]
    def img(i):
        im = J['images'][J['textures'][i]['source']]; bv = J['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); return np.asarray(Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']]))).convert('RGB')).astype(int)
    return glbio.acc(J, B, t['POSITION']).astype(float) * 1000, glbio.acc(J, B, t['NORMAL']).astype(float), glbio.acc(J, B, t['TEXCOORD_0']).astype(float), img(mat['normalTexture']['index']), img(mat['pbrMetallicRoughness']['baseColorTexture']['index'])
Ps, Ns, Us, Ms, Cs = head(a.standing); Pt, Nt, Ut, Mt, Ct = head(a.trial); assert Ps.shape == Pt.shape, 'the files hold different counts of point rows'
mv = np.linalg.norm(Pt - Ps, axis=1); ln = np.linalg.norm(Ns, axis=1) * np.linalg.norm(Nt, axis=1); ang = np.where(ln > 1e-9, np.degrees(np.arccos(np.clip((Ns * Nt).sum(1) / np.maximum(ln, 1e-9), -1, 1))), 0.0)
nd = np.abs(Ms - Mt).max(2); H, Wd = nd.shape   # a row with no normal in a file reads 0 degrees
files = dict(standing=dict(file=os.path.basename(a.standing), sha256=sha(a.standing)), trial=dict(file=os.path.basename(a.trial), sha256=sha(a.trial)), pointRows=int(len(Ps)), rowsMovedOver005Mm=int((mv > 0.05).sum()), greatestMoveMm=round(float(mv.max()), 3),
             rowsWhoseNormalTurnedOver1Deg=int((ang > 1).sum()), paintCoordinateRowsThatDiffer=int((np.abs(Ut - Us).max(1) > 1e-6).sum()), normalMapTexelsThatDiffer=int((nd > 0).sum()), colourPictureTexelsThatDiffer=int((np.abs(Cs - Ct).max(2) > 0).sum()))
faces = []
for f in a.face:
    name, rest = f.split('=', 1); st, tr, tj, x0, y0, x1, y1 = rest.split(','); x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    d = np.abs(np.asarray(Image.open(st).convert('RGB')).astype(int) - np.asarray(Image.open(tr).convert('RGB')).astype(int)).max(2); t = json.load(open(tj)); assert t['still']['sha256'] == sha(tr), 'the trace is not of the trial still'
    assert t['head']['sha256'] == sha(a.trial), 'the trace is not of the trial file'; kinds = collections.Counter(); mids = []; tris = set(); n = 0; notskin = 0; traced = {tuple(p['at']) for p in t['px']}
    assert all((x, y) in traced for x in (x0, x1) for y in (y0, y1)), 'the trace does not hold the box'
    for p in t['px']:
        x, y = p['at']
        if not (x0 <= x <= x1 and y0 <= y <= y1) or d[y, x] <= a.over: continue
        n += 1; r = p.get('drawnByThatRule') or {}
        if r.get('draw') != 'head' or any(q != 0 for q in r.get('parts', [1])): notskin += 1; continue
        pts = r['points']; tris.add(int(r['triangleRow'])); mids.append(Pt[pts].mean(0)); uv = Ut[pts]
        u0, u1, v0, v1 = int(np.floor(uv[:, 0].min() * Wd)), int(np.ceil(uv[:, 0].max() * Wd)), int(np.floor(uv[:, 1].min() * H)), int(np.ceil(uv[:, 1].max() * H))
        k = [w for w, on in (('a moved point', any(mv[i] > 0.05 for i in pts)), ('a turned point normal', any(ang[i] > 1 for i in pts)), ('changed map texels', bool((nd[max(v0, 0):v1 + 1, max(u0, 0):u1 + 1] > 0).any()))) if on]
        kinds[' + '.join(k) or 'none of the three'] += 1
    mids = np.array(mids).reshape(-1, 3); dist = np.linalg.norm(mids - at, axis=1); rel = mids - at; q = lambda v: [round(float(v.min()), 1), round(float(np.median(v)), 1), round(float(v.max()), 1)] if len(v) else None
    faces.append(dict(face=name, box=[x0, y0, x1, y1], standingStill=dict(file=os.path.basename(st), sha256=sha(st)), trialStill=dict(file=os.path.basename(tr), sha256=sha(tr)), pxDifferingInTheBox=n, ofThemNotSkin=notskin, skinTriangles=len(tris),
                      trianglesMiddlesAtRestFromThePlaceMmLeastMedianGreatest=q(dist), alongXLeastMedianGreatest=q(rel[:, 0]) if len(rel) else None, alongYLeastMedianGreatest=q(rel[:, 1]) if len(rel) else None, alongZLeastMedianGreatest=q(rel[:, 2]) if len(rel) else None,
                      skinPxByWhatTheirTriangleHolds=dict(kinds), skinPxOnATriangleWithAMovedPoint=int(sum(v for k, v in kinds.items() if 'moved' in k))))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/differing_px_by_what_their_triangles_hold.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, atMm=list(at), over=a.over, theFiles=files, faces=faces,
               checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.out, 'w'), indent=1, allow_nan=False)
print({k: v for k, v in files.items() if k not in ('standing', 'trial')})
for r in faces: print(r['face'], 'px', r['pxDifferingInTheBox'], 'not skin', r['ofThemNotSkin'], 'triangles', r['skinTriangles'], 'mm', r['trianglesMiddlesAtRestFromThePlaceMmLeastMedianGreatest'], 'y', r['alongYLeastMedianGreatest'], 'x', r['alongXLeastMedianGreatest'], r['skinPxByWhatTheirTriangleHolds'])
