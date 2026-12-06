#!/usr/bin/env python3
"""wedge.py DUMP_DIR STILLS_PREFIX RIB [--map DIR]
B1440 (2): what the seat sees of the INSIDE of Donnie's jacket collar, pose by pose, from neck_probe.mjs's dumps.
  DUMP_DIR       dump.<tier> (dump.meta.json and <pose>.f32: every read point in the room, mm)
  STILLS_PREFIX  the stills' path up to the pose's name: <prefix>.<pose>.png is the page's own picture of that pose
  RIB            how the jacket's rib is found in the dump: mesh:NAME (the draw of that name is the rib), or
                 rows:DRAW:FROM:TO (triangles FROM..TO-1 of that draw, by the body file's own index, are the rib)
The collar = the rib's triangles whose every corner stands within 80 mm under the rib's highest read point in the pose
'cards' (or the first pose). Its axis = a circle fitted to its points seen from above in that pose's chest frame; a
collar triangle is INSIDE when its normal (by its winding) points to the axis by more than cos 60, OUTSIDE when away by
more than that, else RIM. The winding's sense is checked by radius (inside triangles nearer the axis than outside ones).
Each pose is rastered at the still's size from the still's camera with a depth buffer (one-sided draws' away-facing
triangles left out, as the page leaves them out). Counted per pose:
  insidePx       px whose first-met triangle is an INSIDE triangle of the collar
  insideUnder32  of those, px whose max channel in the page's still is under 32      <- the bar, 0
  insideUnder24  the same under 24
  loopPlaces     places of the head's open lower rim seen (as neck_count.py reads them; bar 0)
  headThrough    the head's read points standing outside the collar's inside wall at their own height and angle (count,
                 and the farthest, mm), on the collar's own heights
"""
import sys, json, os
from collections import Counter, defaultdict
import numpy as np
from PIL import Image

def camera(meta):
    c = meta['camera']; W, H = meta['px']
    place = np.array(c['placeM']) * 1000.0; aim = np.array(c['aimM']) * 1000.0
    f = aim - place; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    t = np.tan(np.radians(c['fovDeg']) / 2)
    def project(P):
        d = P - place; z = d @ f
        x = (d @ r) / (z * t * W / H) * 0.5 + 0.5; y = 0.5 - (d @ u) / (z * t) * 0.5
        return np.stack([x * W, y * H], 1), z
    return project, W, H

def raster(px, z, tris, ids, roi, zbuf, ibuf):
    x0, y0, x1, y1 = roi
    A = px[tris]; Z = z[tris]
    lo = np.floor(A.min(1) - 0.5).astype(int); hi = np.ceil(A.max(1) - 0.5).astype(int)
    ok = (hi[:, 0] >= x0) & (lo[:, 0] < x1) & (hi[:, 1] >= y0) & (lo[:, 1] < y1) & (Z.min(1) > 1.0)
    for k in np.nonzero(ok)[0]:
        a, b, c = A[k]; den = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(den) < 1e-12: continue
        xa, xb = max(lo[k, 0], x0), min(hi[k, 0] + 1, x1); ya, yb = max(lo[k, 1], y0), min(hi[k, 1] + 1, y1)
        if xa >= xb or ya >= yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb) + 0.5, np.arange(ya, yb) + 0.5)
        w1 = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / den
        w2 = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / den
        w0 = 1 - w1 - w2; m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not m.any(): continue
        zz = 1.0 / (w0 / Z[k, 0] + w1 / Z[k, 1] + w2 / Z[k, 2])
        sub = zbuf[ya - y0:yb - y0, xa - x0:xb - x0]; si = ibuf[ya - y0:yb - y0, xa - x0:xb - x0]
        m &= zz < sub; sub[m] = zz[m]; si[m] = ids[k]

def circle(xy):
    A = np.c_[2 * xy, np.ones(len(xy))]; b = (xy ** 2).sum(1); s = np.linalg.lstsq(A, b, rcond=None)[0]
    return s[:2], float(np.sqrt(s[2] + s[:2] @ s[:2]))

def main():
    a = sys.argv[1:]; maps = None
    if '--map' in a:
        i = a.index('--map'); maps = a[i + 1]; del a[i:i + 2]; os.makedirs(maps, exist_ok=True)
    dump, prefix, rib = a
    meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); project, W, H = camera(meta)
    off = 0; tri = []; tdraw = []; trow = []; rim = None; poff = []
    for di, s in enumerate(meta['sel']):
        q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4)
        lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
        tri.append(q[:, 1:] + off); tdraw.append(np.full(len(q), di)); trow.append(q[:, 0]); poff.append(off)
        if s['head'] and s['name'] == 'head':
            R = np.array(s['restMmInTheDrawsOwnFrame']); u, inv = np.unique(np.round(R, 3), axis=0, return_inverse=True); inv = inv.ravel()
            tw = inv[q[:, 1:]]; c = Counter(); own = {}
            for k, t in enumerate(tw):
                if len(set(t.tolist())) < 3: continue
                for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                    e2 = tuple(sorted(e)); c[e2] += 1; own[e2] = (k, e)
            adj = defaultdict(list); be = [e for e, n in c.items() if n == 1]
            for x, y in be: adj[x].append(y); adj[y].append(x)
            seen = set(); loops = []
            for s0 in adj:
                if s0 in seen: continue
                st = [s0]; comp = []
                while st:
                    v = st.pop()
                    if v in seen: continue
                    seen.add(v); comp.append(v); st += adj[v]
                loops.append(comp)
            low = min(loops, key=lambda L: u[L][:, 1].mean()); lowset = set(low)
            first = {}
            for i2, w in enumerate(inv): first.setdefault(int(w), i2)
            base_tri = sum(len(x) for x in tri[:-1])
            rim = dict(points=len(low), edges=[(first[int(x)] + off, first[int(y)] + off, base_tri + own[(x, y)][0]) for x, y in be if x in lowset and y in lowset])
            headpts = (off, off + len(s['pointRows']))
        off += len(s['pointRows'])
    tri = np.concatenate(tri); tdraw = np.concatenate(tdraw); trow = np.concatenate(trow); ids = np.arange(len(tri))
    ishead = np.array([s['head'] for s in meta['sel']])[tdraw]; side = np.array([s['side'] for s in meta['sel']])[tdraw]
    names = [s['name'] for s in meta['sel']]
    if rib.startswith('mesh:'): isrib = tdraw == names.index(rib[5:])
    else:
        _, dn, f, t = rib.split(':'); isrib = (tdraw == names.index(dn)) & (trow >= int(f)) & (trow < int(t))
    assert isrib.any(), 'no triangle of the rib is in the dump'
    poses = sorted(os.path.basename(f)[:-4] for f in os.listdir(dump) if f.endswith('.f32'))
    ref = 'cards' if 'cards' in poses else poses[0]
    P0 = np.fromfile(os.path.join(dump, ref + '.f32'), np.float32).reshape(-1, 3).astype(np.float64)
    top = P0[np.unique(tri[isrib])][:, 1].max()
    col = isrib & (P0[tri][:, :, 1].min(1) > top - 80.0)
    rows = []
    for name in poses:
        P = np.fromfile(os.path.join(dump, name + '.f32'), np.float32).reshape(-1, 3).astype(np.float64)
        cp = np.unique(tri[col]); C = P[cp]
        # the collar's own frame in this pose: up = the normal of the plane through its top points; seen from above
        cen0 = C.mean(0); _, _, vt = np.linalg.svd(C - cen0); up = vt[2] if abs(vt[2][1]) > abs(vt[0][1]) else vt[np.argmax(np.abs(vt[:, 1]))]
        if up[1] < 0: up = -up
        e1 = np.cross(up, [0, 0, 1.0]); e1 /= np.linalg.norm(e1); e2 = np.cross(up, e1)
        def flat(Q): d = Q - cen0; return np.stack([d @ e1, d @ e2], 1), d @ up
        cxy, ch = flat(C); c0, r0 = circle(cxy)
        T = P[tri[col]]; n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
        txy, th = flat(T.mean(1)); d = c0 - txy; rad = np.linalg.norm(d, axis=1); d3 = (d[:, :1] * e1 + d[:, 1:] * e2) / np.maximum(rad, 1e-9)[:, None]
        dot = (n * d3).sum(1); ins = dot > 0.5; outs = dot < -0.5
        if ins.any() and outs.any() and rad[ins].mean() > rad[outs].mean(): ins, outs = outs, ins; flipped = True
        else: flipped = False
        colids = ids[col]; inside_ids = colids[ins]
        px, z = project(P)
        A = px[tri]; area = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])
        front = area < 0; drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)
        cpx = px[cp]; x0, y0 = np.floor(cpx.min(0)).astype(int) - 30; x1, y1 = np.ceil(cpx.max(0)).astype(int) + 30
        roi = (max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)); shp = (roi[3] - roi[1], roi[2] - roi[0])
        zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[drawn], ids[drawn], roi, zb, ib)
        isin = np.zeros(len(tri) + 1, bool); isin[inside_ids] = True; m_in = isin[ib]
        iscol = np.zeros(len(tri) + 1, bool); iscol[colids] = True
        row = dict(pose=name, box=list(map(int, roi)), collarTriangles=int(col.sum()), inside=int(ins.sum()), outside=int(outs.sum()), windingFlipped=flipped,
                   collarInsideRadiusMm=[round(float(rad[ins].min()), 1), round(float(rad[ins].max()), 1)] if ins.any() else None, insidePx=int(m_in.sum()))
        still = f'{prefix}.{name}.png'
        if os.path.exists(still):
            S = np.asarray(Image.open(still).convert('RGB'))[roi[1]:roi[3], roi[0]:roi[2]]; mx = S.max(2)
            row['insideUnder32'] = int((m_in & (mx < 32)).sum()); row['insideUnder24'] = int((m_in & (mx < 24)).sum())
            if maps:
                M = (S * 0.45).astype(np.uint8); hd = np.zeros(len(tri) + 1, bool); hd[ids[ishead]] = True
                M[m_in] = (255, 0, 255); M[m_in & (mx < 32)] = (255, 0, 0)
                Image.fromarray(np.concatenate([S, M], 1)).resize((shp[1] * 4, shp[0] * 2), Image.NEAREST).save(os.path.join(maps, name + '.wedge.png'))
        places = 0
        for ea, eb, et in rim['edges']:
            for t in (0.1, 0.3, 0.5, 0.7, 0.9):
                p = px[ea] * (1 - t) + px[eb] * t; x, y = int(np.floor(p[0])) - roi[0], int(np.floor(p[1])) - roi[1]
                if 1 <= x < shp[1] - 1 and 1 <= y < shp[0] - 1 and (ib[y - 1:y + 2, x - 1:x + 2] == et).any(): places += 1
        row['loopPlaces'] = places
        # the head's points against the inside wall, at the collar's heights: the wall's radius by angle (5 degree bins) and height (5 mm bins)
        ang = np.degrees(np.arctan2(*(txy - c0).T[::-1])); wall = {}
        for k in np.nonzero(ins)[0]:
            for q in T[k]:
                qxy, qh = flat(q[None]); key = (int(np.floor(np.degrees(np.arctan2(qxy[0, 1] - c0[1], qxy[0, 0] - c0[0])) / 5)), int(np.floor(qh[0] / 5)))
                r = float(np.linalg.norm(qxy[0] - c0)); wall[key] = min(wall.get(key, 1e9), r)
        Hd = P[headpts[0]:headpts[1]]; hxy, hh = flat(Hd); hr = np.linalg.norm(hxy - c0, axis=1); ha = np.degrees(np.arctan2(hxy[:, 1] - c0[1], hxy[:, 0] - c0[0]))
        over = []; gaps = []
        for r, a_, h_ in zip(hr, ha, hh):
            key = (int(np.floor(a_ / 5)), int(np.floor(h_ / 5)))
            if key in wall: gaps.append(wall[key] - r); over.append(r - wall[key])
        over = np.array(over) if over else np.zeros(0)
        row['headThrough'] = dict(pointsRead=len(over), outsideTheWall=int((over > 0).sum()), farthestMm=round(float(over.max()), 1) if len(over) else None,
                                  leastGapMm=round(float(-over.max()), 1) if len(over) else None, medianGapMm=round(float(np.median(-over)), 1) if len(over) else None, mostGapMm=round(float((-over).max()), 1) if len(over) else None)
        rows.append(row)
    for r in rows: print(json.dumps(r))
if __name__ == "__main__": main()
