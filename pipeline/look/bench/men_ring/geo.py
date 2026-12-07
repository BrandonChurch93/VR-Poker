#!/usr/bin/env python3
"""geo.py DUMP_DIR RIB_NOW BODY_NOW.glb TRIAL.glb RIB_TRIAL [--map DIR] [--stills PREFIX]
A count by geometry alone, no page: the dump's own head and body as posed, with the dump's collar taken out and the TRIAL
file's collar put in its place by the chest's own move in each pose (the collar hangs on the chest alone: its rest points
fitted to its posed points, worst error printed). Rastered from the still's camera. Per pose:
  insidePx  px whose first-met triangle is the collar's INSIDE wall (normal toward the ring's middle by over cos 60)
  capPx     px whose first-met triangle is the collar's top or end face
  headBehindOuter  px where the collar's OUTSIDE wall is met first... (not counted)
  through   the head's points standing outside the trial collar's outer wall, inside its heights (count)
RIB: mesh:NAME or rows:DRAW:FROM:TO (the body file's own triangle rows)."""
import sys, json, os, numpy as np
from PIL import Image
from glbpos import mesh_positions
sys.path.insert(0, '/tmp/gen/ring')
from wedge import camera, raster

def ribsel(rib):
    if rib.startswith('rows'): _, dn, f, t = rib.split(':'); return dn, int(f), int(t)
    return rib[5:], 0, 10**9

def main():
    a = sys.argv[1:]; maps = None; stills = None
    if '--map' in a: i = a.index('--map'); maps = a[i + 1]; del a[i:i + 2]; os.makedirs(maps, exist_ok=True)
    if '--stills' in a: i = a.index('--stills'); stills = a[i + 1]; del a[i:i + 2]
    dump, ribnow, bodynow, trial, ribtrial = a
    meta = json.load(open(dump + '/dump.meta.json')); project, W, H = camera(meta)
    off = 0; tri = []; tdraw = []; trow = []; D = {}
    for di, s in enumerate(meta['sel']):
        q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4)
        lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
        tri.append(q[:, 1:] + off); tdraw.append(np.full(len(q), di)); trow.append(q[:, 0]); D[s['name']] = (off, np.array(s['pointRows']), di, s['side']); off += len(s['pointRows'])
    tri = np.concatenate(tri); tdraw = np.concatenate(tdraw); trow = np.concatenate(trow); npts = off
    ishead = np.array([s['head'] for s in meta['sel']])[tdraw]; side = np.array([s['side'] for s in meta['sel']])[tdraw]
    dn, f, t = ribsel(ribnow); o, rows, di, ribside = D[dn]; isrib = (tdraw == di) & (trow >= f) & (trow < t)
    R = mesh_positions(bodynow, dn)[0] * 1000.0; Rr_all = R[rows]
    idx = np.unique(tri[isrib]) - o; top = Rr_all[idx][:, 1].max()
    col = isrib & (Rr_all[tri - o if False else np.clip(tri - o, 0, len(rows) - 1)][:, :, 1].min(1) > top - 80.0)
    cidx = np.unique(tri[col]) - o; Rr = Rr_all[cidx]
    # the trial's collar
    dn2, f2, t2 = ribsel(ribtrial); V2, T2, _ = mesh_positions(trial, dn2); V2 = V2 * 1000.0; T2 = T2[f2:t2]
    top2 = V2[np.unique(T2)][:, 1].max(); T2 = T2[V2[T2][:, :, 1].min(1) > top2 - 80.0]
    u2, inv2 = np.unique(T2, return_inverse=True); C2 = V2[u2]; T2 = inv2.reshape(-1, 3)
    cen = np.array([0.0, 0.0, (Rr[:, 2].min() + Rr[:, 2].max()) / 2])
    n2 = np.cross(C2[T2][:, 1] - C2[T2][:, 0], C2[T2][:, 2] - C2[T2][:, 0]); n2 /= np.maximum(np.linalg.norm(n2, axis=1), 1e-12)[:, None]
    mid = C2[T2].mean(1); d = cen - mid; d[:, 1] = 0; rad = np.linalg.norm(d, axis=1); d /= rad[:, None]; dot = (n2 * d).sum(1)
    ins = dot > 0.5; outs = dot < -0.5
    if rad[ins].mean() > rad[outs].mean(): ins, outs = outs, ins; n2 = -n2; flipped = True
    else: flipped = False
    print(json.dumps(dict(trialCollarTriangles=len(T2), inside=int(ins.sum()), outside=int(outs.sum()), other=int((~ins & ~outs).sum()), windingFlipped=flipped, heightsMm=[round(float(C2[:, 1].min()), 1), round(float(C2[:, 1].max()), 1)])))
    keep = ~col; triK = tri[keep]; sideK = side[keep]; headK = ishead[keep]
    triT = T2 + npts; allT = np.concatenate([triK, triT]); ids = np.arange(len(allT)); nK = len(triK)
    cls = np.zeros(len(allT) + 1, int); cls[:nK][headK] = 1; cls[:nK][~headK] = 2; cls[nK:nK + len(T2)] = np.where(ins, 3, np.where(outs, 4, 5)); cls[-1] = 0
    for name in sorted(os.path.basename(x)[:-4] for x in os.listdir(dump) if x.endswith('.f32')):
        P = np.fromfile(f'{dump}/{name}.f32', np.float32).reshape(-1, 3).astype(float)
        A = P[o + cidx]; ca, cr = A.mean(0), Rr.mean(0); U, S, Vt = np.linalg.svd((A - ca).T @ (Rr - cr)); dd = np.sign(np.linalg.det(U @ Vt)); M = U @ np.diag([1, 1, dd]) @ Vt
        err = float(np.abs((Rr - cr) @ M.T + ca - A).max())
        PT = (C2 - cr) @ M.T + ca; Pall = np.concatenate([P, PT]); px, z = project(Pall)
        Apx = px[allT]; area = (Apx[:, 1, 0] - Apx[:, 0, 0]) * (Apx[:, 2, 1] - Apx[:, 0, 1]) - (Apx[:, 1, 1] - Apx[:, 0, 1]) * (Apx[:, 2, 0] - Apx[:, 0, 0])
        front = area < 0; sd = np.concatenate([sideK, np.full(len(T2), ribside)]); drawn = (sd == 2) | ((sd == 0) & front) | ((sd == 1) & ~front)
        cpx = px[npts:]; x0, y0 = np.floor(cpx.min(0)).astype(int) - 30; x1, y1 = np.ceil(cpx.max(0)).astype(int) + 30
        roi = (max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)); shp = (roi[3] - roi[1], roi[2] - roi[0])
        zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, allT[drawn], ids[drawn], roi, zb, ib); c = cls[ib]
        # the head against the trial's walls, in the body's rest frame
        Hd = np.concatenate([(P[D[k][0]:D[k][0] + len(D[k][1])] - ca) @ M + cr for k in ('head',)])
        row = dict(pose=name, fitWorstMm=round(err, 3), insidePx=int((c == 3).sum()), capPx=int((c == 5).sum()), outsidePx=int((c == 4).sum()), headPx=int((c == 1).sum()))
        if stills and os.path.exists(f'{stills}.{name}.png'):
            S = np.asarray(Image.open(f'{stills}.{name}.png').convert('RGB'))[roi[1]:roi[3], roi[0]:roi[2]]; mx = S.max(2)
            row['insideUnder32'] = int(((c == 3) & (mx < 32)).sum()); row['capUnder32'] = int(((c == 5) & (mx < 32)).sum()); row['outsideUnder32'] = int(((c == 4) & (mx < 32)).sum())
        if maps:
            pal = np.array([(40, 40, 40), (222, 160, 140), (150, 150, 150), (255, 0, 255), (30, 30, 90), (0, 200, 200)], np.uint8)
            Image.fromarray(pal[c]).resize((shp[1] * 2, shp[0] * 2), Image.NEAREST).save(f'{maps}/{name}.geo.png')
        print(json.dumps(row))
main()
