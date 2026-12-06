"""The sideburns read against Brandon's surface, from the side, as the hair's builder reads them (B1317 (3)).

python3 sideburn_read.py <fit_head's cache dir> <a built head .glb | a lay dump .npz> [--box zmin,ymin,zmax,ymax] [--map <stem>] [--json <file>]

Both surfaces are drawn straight from each side (along x) on a 0.1 mm grid over the box (head's frame, mm; +z forward, y up),
nearest surface kept, back faces culled unless the material draws both. Read on each side:
  pits       mm2 drawn more than 3 mm behind Brandon's surface, by place (4 cells or more), with what draws there
  the cap    mm2 of hair cap standing more than 1 mm proud over his SKIN, and more than 2 mm proud of his HAIR
  kinds      mm2 of his hair that my skin draws, and of his skin that my cap draws
Nothing here judges a look. It writes no file but the ones named."""
import sys, os, json, struct
import numpy as np
from scipy import ndimage

K = 10.0; DEEP = 3.0; EAR_Z = -101.8                      # cells a mm; a pit's depth, mm; behind this z the ear pieces stand
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def read_glb(p):
    f = open(p, 'rb').read(); n = struct.unpack('<I', f[12:16])[0]; g = json.loads(f[20:20 + n]); b = f[20 + n + 8:]
    def acc(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.frombuffer(b, CT[a['componentType']], a['count'] * NC[a['type']], o).reshape(a['count'], -1)
    return g, acc


def draw(u, v, d, W, H, zb, ib, ids):
    for t in range(len(u)):
        x0 = max(int(np.floor(u[t].min())), 0); x1 = min(int(np.ceil(u[t].max())), W - 1); y0 = max(int(np.floor(v[t].min())), 0); y1 = min(int(np.ceil(v[t].max())), H - 1)
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); ax, ay = u[t, 0], v[t, 0]; bx, by = u[t, 1] - ax, v[t, 1] - ay; cx, cy = u[t, 2] - ax, v[t, 2] - ay; den = bx * cy - cx * by
        if abs(den) < 1e-9: continue
        px = gx - ax; py = gy - ay; l1 = (px * cy - cx * py) / den; l2 = (bx * py - px * by) / den; m = (l1 >= -1e-6) & (l2 >= -1e-6) & (l1 + l2 <= 1 + 1e-6)
        if not m.any(): continue
        dd = d[t, 0] + l1 * (d[t, 1] - d[t, 0]) + l2 * (d[t, 2] - d[t, 0]); zs = zb[y0:y1 + 1, x0:x1 + 1]; nearer = m & (dd < zs); zs[nearer] = dd[nearer]; ib[y0:y1 + 1, x0:x1 + 1][nearer] = ids[t]


def depth(P, T, two, sg, box, W, H):
    zmin, ymin, zmax, ymax = box; p = P[T]; n = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); vd = np.array([-sg, 0, 0.0]); u = (p[:, :, 2] - zmin) * K; v = (ymax - p[:, :, 1]) * K
    keep = (sg * p[:, :, 0].min(1) > 40) & (two | (n @ vd < 0)) & (u.max(1) > 0) & (u.min(1) < W) & (v.max(1) > 0) & (v.min(1) < H)
    zb = np.full((H, W), 1e9); ib = np.full((H, W), -1, dtype=np.int64); draw(u[keep], v[keep], p[keep] @ vd, W, H, zb, ib, np.where(keep)[0]); return zb, ib


def main():
    cache, f = sys.argv[1:3]; a = sys.argv[3:]; arg = dict(zip(a[0::2], a[1::2])); box = [float(v) for v in arg.get('--box', '-110,-60,-55,0').split(',')]
    zmin, ymin, zmax, ymax = box; W = int((zmax - zmin) * K); H = int((ymax - ymin) * K)
    c = np.load(os.path.join(cache, 'his.npz')); HP = c['H'] * 1e3; HK = c['kind']; HT = np.load(os.path.join(cache, 'his_net.npz'))['tri'].astype(np.int64)
    PT = []                                                                 # (points mm, triangles, draws both sides, part of each triangle)
    if f.endswith('.npz'):
        z = np.load(f); PT.append((z['final'] * 1e3, z['tri'], False, z['part'][z['tri']].max(1)))
    else:
        g, acc = read_glb(f)
        for m in g['meshes']:
            pr = m['primitives'][0]; P = acc(pr['attributes']['POSITION']).astype(np.float64) * 1e3; T = acc(pr['indices']).reshape(-1, 3).astype(np.int64)
            tp = acc(pr['attributes']['_PART'])[:, 0].astype(int)[T].max(1) if '_PART' in pr['attributes'] else np.full(len(T), 9)
            if m['name'] == 'head': PT.append((P, T, bool(g['materials'][pr.get('material', 0)].get('doubleSided', False)), tp))
    out = {}
    for sg, nm in ((1, 'hisLeft'), (-1, 'hisRight')):
        zh, ih = depth(HP, HT, False, sg, box, W, H); kh = np.where(ih >= 0, HK[HT[np.maximum(ih, 0), 0]], 0)
        zb = np.full((H, W), 1e9); pb = np.full((H, W), -1)
        for P, T, two, tp in PT:
            z1, i1 = depth(P, T, two, sg, box, W, H); nr = z1 < zb; zb[nr] = z1[nr]; pb[nr] = tp[np.maximum(i1, 0)][nr]
        pit = (zh < 1e8) & (zb - zh > DEEP); lab, n_ = ndimage.label(pit); sizes = ndimage.sum(pit, lab, np.arange(1, n_ + 1)) if n_ else np.zeros(0); big = [i + 1 for i in range(n_) if sizes[i] >= 4]
        rows = []
        for i in sorted(big, key=lambda i: -sizes[i - 1]):
            m = lab == i; ys, xs = np.where(m); bh = (zb - zh)[m]; bh = bh[bh < 1e8]
            rows.append(dict(mm2=round(float(sizes[i - 1]) / K / K, 2), y=[round(ymax - (ys.max() + 1) / K, 1), round(ymax - ys.min() / K, 1)], z=[round(zmin + xs.min() / K, 1), round(zmin + (xs.max() + 1) / K, 1)],
                             inFrontOfTheEarsZone=bool(zmin + xs.max() / K > EAR_Z), hisHairShare=round(float((kh[m] == 2).mean()), 2),
                             drawnByPartMm2={int(k): round(float(v) / K / K, 2) for k, v in zip(*np.unique(pb[m], return_counts=True))},
                             behindMmMedianMost=[round(float(np.median(bh)), 2), round(float(bh.max()), 2)] if len(bh) else None))
        front = np.zeros((H, W), dtype=bool); front[:, int((EAR_Z - zmin) * K):] = True; ok = (zh < 1e8) & (zb < 1e8) & front; pr = zh - zb; mm2 = lambda q: round(float(q.sum()) / K / K, 2)
        on = -pr[ok & (pb == 6) & (kh == 2)]
        out[nm] = dict(pitsMm2=round(float(sum(r['mm2'] for r in rows)), 2), pitsInFrontOfTheEarsZoneMm2=round(float(sum(r['mm2'] for r in rows if r['inFrontOfTheEarsZone'])), 2), places=rows,
                       inFrontOfTheEarsZone=dict(capOver1mmProudOverHisSkinMm2=mm2(ok & (pb == 6) & (kh == 1) & (pr > 1)), capOver2mmProudOfHisHairMm2=mm2(ok & (pb == 6) & (kh == 2) & (pr > 2)),
                                                 hisHairDrawnByMySkinMm2=mm2(ok & (pb == 0) & (kh == 2)), hisSkinDrawnByMyCapMm2=mm2(ok & (pb == 6) & (kh == 1)),
                                                 capBehindHisHairMm=dict(mean=round(float(on.mean()), 2), p95=round(float(np.percentile(on, 95)), 2), most=round(float(on.max()), 2)) if len(on) else None))
        if '--map' in arg:
            from PIL import Image
            sh = np.clip(255 - (zb - np.where(zh < 1e8, zh, zb)) * 20, 60, 255).astype(np.uint8); im = np.stack([sh, sh, sh], 2)
            im[ok & (pb == 6) & (kh == 2) & (pr > 2)] = (60, 90, 255); im[ok & (pb == 6) & (kh == 1) & (pr > 1)] = (230, 60, 230); im[ok & (pb == 0) & (kh == 2)] = (250, 200, 60); im[pit] = (230, 40, 40)
            Image.fromarray(im).resize((W * 2, H * 2), Image.NEAREST).save('%s.%s.png' % (arg['--map'], nm))
    rec = dict(file=f, box=box, cellsPerMm=K, pitDeeperThanMm=DEEP, earsZoneBehindZ=EAR_Z, sides=out)
    if '--json' in arg: json.dump(rec, open(arg['--json'], 'w'), indent=1)
    for k, v in out.items():
        print(k, 'pits %.2f mm2 (in front of the ear\'s zone %.2f)' % (v['pitsMm2'], v['pitsInFrontOfTheEarsZoneMm2']), json.dumps(v['inFrontOfTheEarsZone']))
        for r in v['places']: print('   ', json.dumps(r))


if __name__ == '__main__': main()
