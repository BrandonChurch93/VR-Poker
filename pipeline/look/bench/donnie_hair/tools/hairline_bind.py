"""The binder of a hairline_island.py patch on a head file (B1584 (2), Vince): the five steps, written into a file of the head's own kind
(sparse shapes, the pictures in their own formats, no bytes left unused). A TRIAL binder: its output is a trial file on a scratch branch, nothing lands from it.

  python3 -B hairline_bind.py --head head.glb --patch patch.npz --out bound_trial.glb [--json out.json] [--shapes jawOpen,eyeBlinkLeft,mouthSmileLeft]

(a) every (piece, point) pair of the patch gets a point of its own at the end of the head mesh (a point that no row outside the patch uses stays itself for its
    first piece): a copy of its point's every value (POSITION, NORMAL, COLOR_0, _PART,
    TEXCOORD_1 ...), TEXCOORD_0 from the patch's row_uv; the patch's rows point to the copies. Every shape that moves the point moves its copies the same (the
    shapes are sparse: the copy's number and the point's offset are added at the end of the shape's own list; a shape that does not move the point gets nothing).
(b) the colour picture: the patch's colour_rgb written at (colour_row, colour_col), stored in the picture's own format (a JPEG with the picture's own tables).
(c) the normal picture: the patch's normal_rgb written at (normal_row, normal_col), stored in its own format.
(d) a head with TANGENT: the copies' tangents made anew by the head builder's rule (hairline_island.split_tangents), fourth number +1.
(e) a roughness picture read by TEXCOORD_0 and larger than 8 texels: the texels at the new places (scaled to its size) take the mean of the texels the rows held.
The patch must be made on this very file: row_points and row_places are checked against the head, colour_was and normal_was against the pictures as they decode.
A JPEG stored anew moves every texel of the picture a little; `jpegStoredAnew` says by how much outside the patch's texels.
The shapes' check: for each of --shapes the largest move (mm) and the count of moved points, before and after."""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, JpegImagePlugin
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import split_tangents, raster, unit

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--patch', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json'); ap.add_argument('--mesh', default='head'); ap.add_argument('--shapes', default='jawOpen,eyeBlinkLeft,mouthSmileLeft')
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); at = pr['attributes']; p = np.load(a.patch); V = J['bufferViews']
    raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]
    users = {}
    for i, A in enumerate(J['accessors']):
        for v in [A.get('bufferView')] + ([A['sparse']['indices']['bufferView'], A['sparse']['values']['bufferView']] if 'sparse' in A else []):
            if v is not None: users.setdefault(v, []).append(i)
    assert all(len(u) == 1 for u in users.values()) and not any('byteStride' in v for v in V) and not any(A.get('byteOffset') for A in J['accessors']), 'this binder wants one view an accessor'
    P = g.acc(J, B, at['POSITION']).astype(float); N = unit(g.acc(J, B, at['NORMAL']).astype(float)); T = g.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64); UV = g.acc(J, B, at['TEXCOORD_0']).astype(float)
    rows = p['rows'].astype(np.int64); row_uv = p['row_uv'].astype(float); row_piece = p['row_piece'].astype(np.int64); nP = len(P)
    assert (T[rows] == p['row_points']).all(), 'the patch is not of this file: row_points'; assert np.abs(P[T[rows]] * 1000 - p['row_places']).max() < 1e-2, 'the patch is not of this file: row_places'
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_bind.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'patch': os.path.basename(a.patch), 'patchSha256': hashlib.sha256(open(a.patch, 'rb').read()).hexdigest(),
           'rows': int(len(rows)), 'pieces': int(row_piece.max() + 1), 'pointsBefore': nP, 'triangles': int(len(T))}
    names = J['meshes'][mi].get('extras', {}).get('targetNames', [])
    def shape_read(name):
        A = J['accessors'][pr['targets'][names.index(name)]['POSITION']]; d = g.acc(J, B, pr['targets'][names.index(name)]['POSITION']).astype(float); l = np.linalg.norm(d, axis=1)
        return {'largestMoveMm': round(float(l.max() * 1000), 3), 'pointsMoved': int((l > 0).sum()), 'listed': int(A['sparse']['count']) if 'sparse' in A else None}
    want = [s for s in a.shapes.split(',') if s in names]; out['shapesBefore'] = {s: shape_read(s) for s in want}
    # (a) the copies
    isl = np.zeros(len(T), bool); isl[rows] = True; outside = set(np.unique(T[~isl]).tolist()); allp = sorted({(int(row_piece[i]), int(pt)) for i, r in enumerate(rows) for pt in T[r]}); first = {}
    for pc, pt in allp: first.setdefault(pt, pc)
    keep = {kp for kp in allp if kp[1] not in outside and first[kp[1]] == kp[0]}                                 # a point no other row uses stays itself for its first piece
    pairs = [kp for kp in allp if kp not in keep]; num = {kp: nP + j for j, kp in enumerate(pairs)}; num.update({kp: kp[1] for kp in keep}); src = np.array([kp[1] for kp in pairs], np.int64); T2 = T.copy()
    for i, r in enumerate(rows): T2[r] = [num[(int(row_piece[i]), int(pt))] for pt in T[r]]
    left = np.setdiff1d(np.unique(T[rows]), np.unique(T2)); out['pointsMore'] = int(len(src)); out['pointsAfter'] = int(nP + len(src)); out['pointsOfTheRowsNowUsedByNoRow'] = int(len(left))
    tan = split_tangents(P, N, T, rows, row_uv, row_piece) if 'TANGENT' in at else None
    for name, ai in at.items():
        A = J['accessors'][ai]; arr = g.acc(J, B, ai); arr2 = np.concatenate([arr, arr[src]])
        if name == 'TEXCOORD_0':
            for i, r in enumerate(rows): arr2[T2[r]] = row_uv[i]
        if name == 'TANGENT':                                                                                   # (d)
            for kp in allp: arr2[num[kp]] = list(tan[kp]) + [1.0]
        raws[A['bufferView']] = np.ascontiguousarray(arr2.astype(arr.dtype)).tobytes(); A['count'] = int(len(arr2))
        if 'min' in A: A['min'] = arr2.min(0).tolist(); A['max'] = arr2.max(0).tolist()
    Ai = J['accessors'][pr['indices']]; dt = g.CT[Ai['componentType']]; assert T2.max() < (65536 if Ai['componentType'] == 5123 else 2 ** 32); raws[Ai['bufferView']] = T2.reshape(-1).astype(dt).tobytes()
    added = 0
    for tg in pr.get('targets', []):
        for name, ai in tg.items():
            A = J['accessors'][ai]
            if 'sparse' in A:
                s = A['sparse']; assert 'bufferView' not in A; idt = np.dtype(g.CT[s['indices']['componentType']]); idx = np.frombuffer(raws[s['indices']['bufferView']], idt).astype(np.int64); val = np.frombuffer(raws[s['values']['bufferView']], '<f4').reshape(len(idx), -1)
                pos = np.minimum(np.searchsorted(idx, src), len(idx) - 1); hit = idx[pos] == src; idx2 = np.concatenate([idx, nP + np.where(hit)[0]]); val2 = np.concatenate([val, val[pos[hit]]]); assert (np.diff(idx2) > 0).all() and idx2.max() <= np.iinfo(idt).max
                raws[s['indices']['bufferView']] = idx2.astype(idt).tobytes(); raws[s['values']['bufferView']] = np.ascontiguousarray(val2.astype('<f4')).tobytes(); s['count'] = int(len(idx2)); added += int(hit.sum())
            elif 'bufferView' in A:                                                                             # (an accessor with neither is all zeros and stays so)
                arr = g.acc(J, B, ai); raws[A['bufferView']] = np.ascontiguousarray(np.concatenate([arr, arr[src]])).tobytes()
            A['count'] = int(nP + len(src))
    out['shapes'] = len(pr.get('targets', [])); out['shapeEntriesAdded'] = added
    # (b), (c), (e) the pictures
    mat = J['materials'][pr['material']]; tex = lambda t: J['textures'][t['index']]['source']
    def picture(ii): im = Image.open(io.BytesIO(raws[J['images'][ii]['bufferView']])); return im, np.asarray(im.convert('RGB')).copy()
    def store(ii, im0, arr, was, changed):
        bio = io.BytesIO(); jpg = J['images'][ii]['mimeType'] == 'image/jpeg'
        if jpg: Image.fromarray(arr).save(bio, 'JPEG', qtables=im0.quantization, subsampling=JpegImagePlugin.get_sampling(im0), optimize=True)
        else: Image.fromarray(arr).save(bio, 'PNG', optimize=True)
        r = {'name': J['images'][ii].get('name'), 'format': 'JPEG, the picture\'s own tables' if jpg else 'PNG', 'bytesWas': len(raws[J['images'][ii]['bufferView']]), 'bytesNow': len(bio.getvalue()), 'texelsWritten': int(changed.sum())}
        back = np.asarray(Image.open(io.BytesIO(bio.getvalue())).convert('RGB')).astype(int)
        if jpg: d = np.abs(back - was.astype(int))[~changed]; r['jpegStoredAnew_otherTexelsMoved_mean_p99_most'] = [round(float(d.mean()), 3), int(np.percentile(d, 99)), int(d.max())]
        d2 = np.abs(back - arr.astype(int))[changed]; r['writtenTexelsOffTheirValue_mean_most'] = [round(float(d2.mean()), 3), int(d2.max())] if changed.any() else None
        raws[J['images'][ii]['bufferView']] = bio.getvalue(); return r
    ci = tex(mat['pbrMetallicRoughness']['baseColorTexture']); im0, col = picture(ci); S = col.shape[0]; assert S == int(p['picture']); was = col.copy(); cy, cx = p['colour_row'], p['colour_col']
    out['colourWasAsThePatchSays'] = bool((col[cy, cx] == p['colour_was']).all()); ch = np.zeros((S, S), bool); ch[cy, cx] = True; col[cy, cx] = p['colour_rgb']; out['colourPicture'] = store(ci, im0, col, was, ch)
    if 'normal_row' in p.files and 'normalTexture' in mat:
        ni = tex(mat['normalTexture']); im0, nrm = picture(ni); was = nrm.copy(); ny, nx = p['normal_row'], p['normal_col']; out['normalWasAsThePatchSays'] = bool((nrm[ny, nx] == p['normal_was']).all()); nch = np.zeros(nrm.shape[:2], bool); nch[ny, nx] = True
        nrm[ny, nx] = p['normal_rgb']; out['normalPicture'] = store(ni, im0, nrm, was, nch)
    mr = mat['pbrMetallicRoughness'].get('metallicRoughnessTexture')
    if mr and mr.get('texCoord', 0) == 0:
        ri = tex(mr); im0, rp = picture(ri); k = rp.shape[0] / S
        if rp.shape[0] > 8:
            old = np.zeros((S, S), bool)
            for r in rows:
                xs, ys, w = raster(UV[T[r]] * S); old[np.clip(ys, 0, S - 1), np.clip(xs, 0, S - 1)] = True
            oy, ox = np.where(old); mean = rp[np.clip((oy * k).astype(int), 0, rp.shape[0] - 1), np.clip((ox * k).astype(int), 0, rp.shape[0] - 1)].mean(0); was = rp.copy(); rch = np.zeros(rp.shape[:2], bool)
            rch[np.clip((cy * k).astype(int), 0, rp.shape[0] - 1), np.clip((cx * k).astype(int), 0, rp.shape[0] - 1)] = True; rp[rch] = np.round(mean).astype(np.uint8); out['roughnessPicture'] = store(ri, im0, rp, was, rch); out['roughnessPicture']['meanLaid'] = [round(float(v), 1) for v in mean]
    # the file anew, no bytes unused
    B2 = bytearray()
    for v, raw in zip(V, raws):
        B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
    g.save(a.out, J, B2); out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out); out['bytesMore'] = out['outBytes'] - out['headBytes']
    # read back
    J, B = g.load(a.out); mi, pr = g.mesh(J, B, a.mesh); at = pr['attributes']; out['shapesAfter'] = {s: shape_read(s) for s in want}
    P2 = g.acc(J, B, at['POSITION']).astype(float); T3 = g.acc(J, B, pr['indices']).reshape(-1, 3); out['everyRowStandsWhereItStood'] = bool(np.abs(P2[T3] - P[T]).max() == 0)
    D0 = None; worst = 0.0
    M0 = g.read_mesh(*g.load(a.head), a.mesh); M1 = g.read_mesh(J, B, a.mesh)
    if len(M0.get('S', [])):
        S0 = np.asarray(M0['S']); S1 = np.asarray(M1['S']); worst = float(np.abs(S1[:, T3.reshape(-1)] - S0[:, T.reshape(-1)]).max()); out['everyShapeMovesEveryRowCornerAsBefore_mostOffM'] = worst
    if 'TANGENT' in at:
        tg = g.acc(J, B, at['TANGENT']).astype(float); n2 = unit(g.acc(J, B, at['NORMAL']).astype(float)); out['tangents'] = {'lengthOffOne_most': float(np.abs(np.linalg.norm(tg[:, :3], axis=1) - 1).max()), 'dotWithNormal_most': float(np.abs((tg[:, :3] * n2).sum(1)).max()), 'fourthNumbers': sorted(set(tg[:, 3].tolist()))}
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
