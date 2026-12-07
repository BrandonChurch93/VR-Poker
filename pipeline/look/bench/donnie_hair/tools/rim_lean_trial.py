#!/usr/bin/env python3
"""ROW RM's cause tried on a COPY (B2251 (3) and (4); asked by Donnie's head's builder as a reading only): the stored-normal texels under the all-skin rows
beside the hair's front edge leant as Brandon's file's normals lean there. The output is a trial copy, bound nowhere; only texels of the normal picture change.

  python3 -B rim_lean_trial.py --head head.glb --still whole.png --normals this.normals.png --hisStill his.whole.png --hisNormals his.normals.png
        --box x0,y0,x1,y1 [--from 2] [--to 8] [--zeroAt 10] [--look /tmp/join63/config/look.json] [--out trial.glb] --json out.json

THE LEAN, READ: on each still's own lines (tools/front_rim_row.py's edge: the first hair px from the left with 3 hair px behind it, skin on the px 8 to 14 out,
no hair on the px --from to 4 out) the normals' still (tools/game_three_views.mjs --part normals) is brought back to unit normals in the camera's frame (x right,
y up, z to the camera) by undoing the page's grade (tools/normals_still_angle.py's own way: 400,000 unit normals sent through the grade, each px takes the
nearest; the distance left over is told). For each px out k = 1 to 14: the mean unit normal of his file and of this head, the angle between them, and
his less this (three numbers).
THE TRIAL: every texel of the normal picture whose middle lies under an ALL-SKIN row (_PART) that the still shows in --box (tools/still_rows.py raster) is
stood in the still (the row's three corners by the still's record); k = the edge's x on its line + 0.5 - its x. Where k lies from 1.5 to --zeroAt the
normal the page would draw there (T mx - B my + N mz, tools/hair_normal_bake.py's frame) takes his less this at that k (between the px read; the value at
--from from 1.5 to --from; falling straight to 0 from --to to --zeroAt), is made unit, and is written back as the texel. A line without an edge takes the
nearest line's within 3 lines; texels with none are left. TOLD: rows, texels set, their box in the picture, the lean of each set texel in degrees (mean,
greatest), the bytes. Without --out nothing is written but the json.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from still_rows import stand, raster
from normals_still_angle import grade, sphere
from hair_normal_bake import row_frames, frame, cover
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
W3 = np.array([0.2126, 0.7152, 0.0722])

def edges(path, box, a):
    im = np.asarray(Image.open(path).convert('RGB')).astype(float); L = im @ W3; hair = L < 60; skin = (im[..., 0] > 110) & (im[..., 0] - im[..., 2] > 30) & (im[..., 1] > 90); e = {}
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            if not hair[y, x]: continue
            if x - 14 >= 0 and hair[y, x:x + 3].all() and skin[y, x - 14:x - 7].all() and not hair[y, x - 4:x - a.frm + 1].any(): e[y] = x
            break
    return e

def main():
    ap = argparse.ArgumentParser()
    for k in ('head', 'still', 'normals', 'hisStill', 'hisNormals', 'box', 'json'): ap.add_argument('--' + k, required=True)
    ap.add_argument('--from', dest='frm', type=int, default=2); ap.add_argument('--to', type=int, default=8); ap.add_argument('--zeroAt', type=float, default=10); ap.add_argument('--look', default='/tmp/join63/config/look.json'); ap.add_argument('--out'); a = ap.parse_args()
    box = [int(v) for v in a.box.split(',')]; look = json.load(open(a.look)); Ns = sphere(400000); tree = cKDTree(grade(Ns * 0.5 + 0.5, look)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
    def lean(still, nstill):
        e = edges(still, box, a); im = np.asarray(Image.open(nstill).convert('RGB')).astype(float); px = np.array([[im[y, x - k] for k in range(1, 15)] for y, x in e.items()]); d, i = tree.query(px.reshape(-1, 3))
        n = Ns[i].reshape(px.shape); return e, unit(n.mean(0)), float(d.mean()), float(np.percentile(d, 95))
    eh, nh, dh, dh95 = lean(a.hisStill, a.hisNormals); et, nt, dt, dt95 = lean(a.still, a.normals); ang = np.degrees(np.arccos(np.clip((nh * nt).sum(1), -1, 1))); dl = nh - nt
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rim_lean_trial.py', 'head': os.path.basename(a.head), 'headSha256': sha(a.head), 'headBytes': os.path.getsize(a.head), 'box': box, 'frame': 'the camera frame: x right, y up, z to the camera',
           'stills': {'this': [os.path.basename(a.still), sha(a.still)], 'thisNormals': [a.normals.split('/')[-2] + '/' + os.path.basename(a.normals), sha(a.normals)], 'his': [os.path.basename(a.hisStill), sha(a.hisStill)], 'hisNormals': [a.hisNormals.split('/')[-2] + '/' + os.path.basename(a.hisNormals), sha(a.hisNormals)]},
           'look': {'file': a.look, 'sha256': sha(a.look)}, 'lines': {'his': len(eh), 'this': len(et)}, 'gradeUndone_leftOver8bit_mean_95th': {'his': [round(dh, 2), round(dh95, 2)], 'this': [round(dt, 2), round(dt95, 2)]},
           'byPxOut_1To14': [{'pxOut': k + 1, 'hisNormal': [round(float(v), 4) for v in nh[k]], 'thisNormal': [round(float(v), 4) for v in nt[k]], 'angleBetweenDeg': round(float(ang[k]), 2), 'hisLessThis': [round(float(v), 4) for v in dl[k]]} for k in range(14)]}
    for q in out['byPxOut_1To14']: print(q)
    # the trial
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); T = M['T']; part = M['part'].ravel(); P = M['P']; UV = M['UV']; Nv = unit(M['N']); rec = json.load(open(a.still + '.record.json')); S = stand(M, rec)
    f = unit(np.array(rec['asDrawn']['headsForwardInTheRoom'], float)); hx = unit(np.cross([0, 1, 0], f)); hy = np.cross(f, hx); R = np.stack([hx, hy, f], 1)       # head to room: v @ R.T
    place = np.array(rec['camera']['placeM'], float); aim = np.array(rec['cameraOfThisStill']['aim'], float); cz = unit(place - aim); cx = unit(np.cross([0, 1, 0], cz)); cy = np.cross(cz, cx); C = np.stack([cx, cy, cz], 0)   # view comps @ C = room
    wide = [box[0] - 20, box[1], box[2], box[3]]; ids = raster(S, T, wide); seen = np.unique(ids[ids >= 0]); rows = [int(r) for r in seen if (part[T[r]] == 0).all()]
    mat = J['materials'][pr['material']]; ni = J['images'][J['textures'][mat['normalTexture']['index']]['source']]; v = J['bufferViews'][ni['bufferView']]; pic = np.asarray(Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB')).copy(); Sz = pic.shape[0]
    who, Wt = cover(UV, T, rows, Sz, slack=0.0); ty, tx = np.nonzero(who >= 0); r = who[ty, tx]; w = Wt[ty, tx]; sxy = (w[:, :, None] * S[T[r]][:, :, :2]).sum(1); ly = np.floor(sxy[:, 1]).astype(int)
    ex = np.full(len(ly), np.nan)
    for i, y in enumerate(ly):
        for o in (0, -1, 1, -2, 2, -3, 3):
            if y + o in et: ex[i] = et[y + o]; break
    k = ex + 0.5 - sxy[:, 0]; ok = ~np.isnan(k) & (k >= 1.5) & (k < a.zeroAt); ks = np.r_[np.arange(a.frm, a.to + 1), a.zeroAt].astype(float); tab = np.r_[dl[a.frm - 1:a.to], np.zeros((1, 3))]
    kk = np.clip(k[ok], a.frm, a.zeroAt); dv = np.stack([np.interp(kk, ks, tab[:, c]) for c in range(3)], 1); dhd = (dv @ C) @ R          # camera comps -> room -> head
    rr = r[ok]; Pu, Pv, dd, okf = row_frames(P, UV, T); N = unit((w[ok][:, :, None] * Nv[T[rr]]).sum(1)); Tn, Bn = frame(Pu[rr], Pv[rr], dd[rr], N); m = pic[ty[ok], tx[ok]].astype(float) / 127.5 - 1
    n0 = unit(Tn * m[:, 0:1] - Bn * m[:, 1:2] + N * m[:, 2:3]); n1 = unit(n0 + dhd); A = np.stack([Tn, -Bn, N], 2); m1 = unit(np.linalg.solve(A, n1[:, :, None])[:, :, 0]); new = np.clip(np.round((m1 + 1) * 127.5), 0, 255).astype(np.uint8)
    back = unit(Tn * (new[:, 0:1] / 127.5 - 1) - Bn * (new[:, 1:2] / 127.5 - 1) + N * (new[:, 2:3] / 127.5 - 1)); ln = np.degrees(np.arccos(np.clip((n0 * back).sum(1), -1, 1)))
    out['trial'] = {'allSkinRowsSeenInTheBox': len(rows), 'texelsUnderThem': int(len(r)), 'texelsWithNoEdgeOnTheirLine': int(np.isnan(k).sum()), 'texelsSet': int(ok.sum()), 'rowsHoldingASetTexel': int(len(np.unique(rr))),
                    'texelBox_x0_y0_x1_y1': [int(tx[ok].min()), int(ty[ok].min()), int(tx[ok].max()), int(ty[ok].max())] if ok.any() else None, 'normalPicture': {'name': ni.get('name'), 'size': [Sz, Sz]},
                    'leanOfTheSetTexelsDeg_mean_middle_greatest': [round(float(ln.mean()), 2), round(float(np.median(ln)), 2), round(float(ln.max()), 2)], 'setTexelsByPxOut': {str(q): int(((kk >= q - 0.5) & (kk < q + 0.5)).sum()) for q in range(a.frm, int(a.zeroAt) + 1)},
                    'pxOutFrom_to_zeroAt': [a.frm, a.to, a.zeroAt], 'aTrialCopy_boundNowhere': True}
    if a.out:
        pic[ty[ok], tx[ok]] = new; Vw = J['bufferViews']; raws = [bytes(B[q.get('byteOffset', 0):q.get('byteOffset', 0) + q['byteLength']]) for q in Vw]; bio = io.BytesIO(); Image.fromarray(pic).save(bio, 'PNG'); raws[ni['bufferView']] = bio.getvalue(); ni['mimeType'] = 'image/png'; B2 = bytearray()
        for q, raw in zip(Vw, raws): B2.extend(b'\x00' * ((-len(B2)) % 4)); q['byteOffset'] = len(B2); q['byteLength'] = len(raw); B2.extend(raw)
        g.save(a.out, J, B2); out['trial'].update({'out': os.path.basename(a.out), 'outSha256': sha(a.out), 'outBytes': os.path.getsize(a.out)})
    print(out['trial']); json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
