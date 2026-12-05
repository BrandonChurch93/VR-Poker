# Donnie's ears in his builder's head files: what is counted on each tier, each ear. python3 ear_counts.py <film.glb> <rough.glb> <out.json>
import glbio, json, numpy as np, sys, io
from PIL import Image
from scipy.spatial import cKDTree
U = 529.262
BOX = dict(x=50.0, y=(-34.0, 38.0), z=(-98.0, -44.0))   # mm in the file's frame: |x| over 50, y up from the eye line, z forward
def tri_n(P, T):
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); a = np.linalg.norm(n, axis=1); return n / np.maximum(a, 1e-30)[:, None], a / 2
def picture(J, B, tex):
    im = J['images'][J['textures'][tex['index']]['source']]; v = J['bufferViews'][im['bufferView']]
    return np.asarray(Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB'))
def read(path):
    J, B = glbio.load(path); m = glbio.read_mesh(J, B, 'head'); mat = J['materials'][glbio.mesh(J, B, 'head')[1]['material']]
    m['P'] = m['P'] * U; m['colourPic'] = picture(J, B, mat['pbrMetallicRoughness']['baseColorTexture']); m['normalPic'] = picture(J, B, mat['normalTexture']); m['mat'] = mat
    return m
def ear_tris(m, sg):
    P, T = m['P'], m['T']; c = P[T].mean(1); part = m.get('part'); skin = np.ones(len(T), bool) if part is None else ~(part.ravel()[T] == 6).any(1)
    return skin & (sg * c[:, 0] > BOX['x']) & (c[:, 1] > BOX['y'][0]) & (c[:, 1] < BOX['y'][1]) & (c[:, 2] > BOX['z'][0]) & (c[:, 2] < BOX['z'][1])
def counts(m, sg):
    P, T, N, UV, C = m['P'], m['T'], m['N'], m['UV'], m['C']; e = ear_tris(m, sg); Te = T[e]; fn, ar = tri_n(P, T); out = {}
    out['triangles'] = int(e.sum()); out['points'] = int(len(np.unique(Te))); out['area_mm2'] = round(float(ar[e].sum()), 1)
    # 1. winding against the file's own normals
    d = (fn * N[T].mean(1)).sum(1); opp = e & (d < 0); out['windingOpposesTheFilesNormals'] = dict(triangles=int(opp.sum()), area_mm2=round(float(ar[opp].sum()), 2))
    # 2. point normals against the geometry: each point's normal to the area-weighted mean of its triangles' normals
    _, wid = np.unique(np.round(P, 4), axis=0, return_inverse=True); wid = wid.ravel(); gw = np.zeros((wid.max() + 1, 3)); [np.add.at(gw, wid[T[:, k]], fn * ar[:, None]) for k in range(3)]; gn = gw[wid]; gl = np.linalg.norm(gn, axis=1); gn = gn / np.maximum(gl, 1e-30)[:, None]
    pe = np.unique(Te); ang = np.degrees(np.arccos(np.clip((gn[pe] * N[pe]).sum(1), -1, 1))); out['pointNormalOffItsTrianglesDeg'] = dict(middle=round(float(np.median(ang)), 1), over30=int((ang > 30).sum()), over60=int((ang > 60).sum()), over90=int((ang > 90).sum()))
    sk = np.ones(len(T), bool) if m.get('part') is None else ~(m['part'].ravel()[T] == 6).any(1); out['windingOpposesTheFilesNormals']['inTheWholeHeadsSkin'] = int(((d < 0) & sk).sum()); out['windingOpposesTheFilesNormals']['inTheWholeHeadsSkin_mm2'] = round(float(ar[(d < 0) & sk].sum()), 1)
    # 3. edges: two triangles on an edge that run it the same way (winding not agreed), edges with more than two triangles, folds (neighbours' normals over 120 / 150 degrees apart)
    TW = wid[T]
    ed = {}
    for ti in np.nonzero(e | np.isin(T, pe).any(1))[0]:
        for k in range(3):
            a, b = TW[ti, k], TW[ti, (k + 1) % 3]
            if a != b: ed.setdefault((min(a, b), max(a, b)), []).append((ti, a < b))
    same = fold120 = fold150 = many = 0; foldT = set(); sameT = set(); open_ = 0
    for k, l in ed.items():
        if not any(e[t] for t, _ in l): continue
        if len(l) == 1: open_ += 1
        if len(l) > 2: many += 1
        if len(l) == 2:
            (t0, d0), (t1, d1) = l
            if d0 == d1: same += 1; sameT.update((t0, t1)); continue
            dd = float(fn[t0] @ fn[t1])
            if dd < -0.5: fold120 += 1; foldT.update((t0, t1))
            if dd < -0.866: fold150 += 1
    out['edges'] = dict(twoTrianglesRunTheEdgeTheSameWay=same, withMoreThanTwoTriangles=many, open=open_, foldedOver120deg=fold120, foldedOver150deg=fold150, trianglesAtAFoldOver120=int(sum(e[t] for t in foldT)))
    # 4. doubled points (one place, more than one row)
    u, cnt = np.unique(wid[pe], return_counts=True); dbl = pe[np.isin(wid[pe], u[cnt > 1])]; out['pointsDoubled'] = dict(rows=int(len(dbl)), places=int((cnt > 1).sum()))
    if len(dbl):
        nd = ud = 0
        for g in u[cnt > 1]:
            r = pe[wid[pe] == g]; nd += int(np.degrees(np.arccos(np.clip(N[r] @ N[r[0]], -1, 1))).max() > 1); ud += int(np.abs(UV[r] - UV[r[0]]).max() > 1e-6)
        out['pointsDoubled'].update(placesWhereTheNormalsDiffer=nd, placesWhereThePicturePlaceDiffers=ud)
    # 5. the picture places: triangles on under one texel, on one texel, mirrored; texels a mm
    S = m['colourPic'].shape[0]; uv = UV * S; a2 = 0.5 * ((uv[T[:, 1], 0] - uv[T[:, 0], 0]) * (uv[T[:, 2], 1] - uv[T[:, 0], 1]) - (uv[T[:, 2], 0] - uv[T[:, 0], 0]) * (uv[T[:, 1], 1] - uv[T[:, 0], 1]))
    span = (uv[T].max(1) - uv[T].min(1)).max(1); one = e & (span < 1.0); sign = np.sign(np.median(a2[np.abs(a2) > 1]))
    dens = np.sqrt(np.abs(a2[e & ~one]) / np.maximum(ar[e & ~one], 1e-9)); out['picture'] = dict(size=int(S), trianglesWithinOneTexel=int(one.sum()), theirArea_mm2=round(float(ar[one].sum()), 2), trianglesUnderOneTexelOfArea=int((e & (np.abs(a2) < 1.0)).sum()),
        mirrored=int((e & (np.sign(a2) == -sign) & (np.abs(a2) >= 1)).sum()), texelsAMm_5_50_95=[round(float(x), 2) for x in np.percentile(dens, [5, 50, 95])] if len(dens) else None)
    if one.any():
        px = np.clip((uv[T[one]].mean(1)).astype(int), 0, S - 1); cols = m['colourPic'][px[:, 1], px[:, 0]]; uq, cn = np.unique(px, axis=0, return_counts=True)
        out['picture']['theOneTexels'] = dict(places=int(len(uq)), mostTrianglesOnOne=int(cn.max()), at=[int(x) for x in uq[cn.argmax()]], colourThere=[int(x) for x in cols[0]])
    # 6. the points' own colour (it multiplies the picture)
    cc = np.round(C[pe, :3] * 255); lum = cc.mean(1); out['pointColour'] = dict(middle=[int(x) for x in np.median(cc, 0)], darkUnder128=int((lum < 128).sum()), white=int((lum > 250).sum()), darkest=[int(x) for x in cc[lum.argmin()]])
    # 7. the normal picture under the ear's triangles: its values at the triangles' middles
    px = np.clip((uv[Te].mean(1)).astype(int), 0, S - 1); S2 = m['normalPic'].shape[0]; k = S2 / S; nv = m['normalPic'][np.clip((px[:, 1] * k).astype(int), 0, S2 - 1), np.clip((px[:, 0] * k).astype(int), 0, S2 - 1)].astype(float) / 255 * 2 - 1
    tilt = np.degrees(np.arccos(np.clip(nv[:, 2] / np.maximum(np.linalg.norm(nv, axis=1), 1e-9), -1, 1))); out['normalPicture'] = dict(size=int(S2), tiltFromTheSurfaceDeg_5_50_95=[round(float(x), 1) for x in np.percentile(tilt, [5, 50, 95])], trianglesTiltedOver45=int((tilt > 45).sum()), over70=int((tilt > 70).sum()))
    cv = m['colourPic'][px[:, 1], px[:, 0]].astype(float); out['colourPictureAtTheMiddles'] = dict(middle=[int(x) for x in np.median(cv, 0)], darkUnder100=int((cv.mean(1) < 100).sum()), nearWhiteOver235=int((cv.min(1) > 235).sum()))
    marks = dict(opposed=np.nonzero(opp)[0], fold=np.array(sorted(t for t in foldT if e[t]), int), sameWay=np.array(sorted(t for t in sameT if e[t]), int), oneTexel=np.nonzero(one)[0], ear=np.nonzero(e)[0],
                 tilt45=np.nonzero(e)[0][tilt > 45], dark=np.nonzero(e)[0][cv.mean(1) < 100])
    return out, marks
if __name__ == '__main__':
    res = {}
    for t, p in (('film', sys.argv[1]), ('rough', sys.argv[2])):
        m = read(p); res[t] = dict(file=p.split('/')[-1], headPoints=int(len(m['P'])), headTriangles=int(len(m['T'])), material=dict(name=m['mat']['name'], doubleSided=m['mat'].get('doubleSided', False)), box_mm=BOX)
        for nm, sg in (('hisLeft', 1), ('hisRight', -1)):
            o, mk = counts(m, sg); res[t][nm] = o; np.savez('marks.%s.%s.npz' % (t, nm), **mk); print(t, nm, json.dumps(o))
    json.dump(res, open(sys.argv[3], 'w'), indent=1)
