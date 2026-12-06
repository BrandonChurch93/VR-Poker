"""A SMALL PATCH of an ear piece laid out again in its own chart and its texels read again from his file, the rest of the tile left as it is.

    python3 -B ear_patch_bake.py --ears <piece .npz, co in head metres, uv 0..1 of the tile> --rows 2318,4676,... (the patch: every row whose texels are read again)
        --free 2688,1301,1303 (points whose uv may move: every row on them must be in the patch) [--start "2688:957:338,1301:970:347,1303:952:352" (tile px)]
        --his <folder of P.npy I.npy N.npy UV.npy image0.jpg image1.jpg image2.png> --frames f.json --key sal.film --tile <folder>/<name>_ears.<tier>
        (reads <stem>.colour.png .normal.png .rough.png) --out <folder> [--density 4.15] [--pad 8] [--over 2] [--normalAt 2688 (points that take his normal)]

Why: where rim points were moved after the first bake (welds, rows that go from the head) the texels under their rows are read at the old places and the
rows that close a place afterwards have no texels of their own. The uv of the free points is found by least stretch (each patch triangle against its
shape in the piece at --density texels a mm, no triangle turned over), then every texel under a patch row is read from his file as ear_bake.py reads it
(his colour, his normal picture turned into the piece's frame, his third picture), texels that the patch no longer covers and no other row draws are
padded again from the nearest drawn texel. Texels drawn by rows outside the patch are kept; where a patch row and an outside row meet in one texel
the two are averaged by their sample counts. Writes <out>/<stem name>.colour.png .normal.png .rough.png, <out>/<ears name> (uv, no changed) and a json.
"""
import sys, os, json, hashlib, numpy as np
from PIL import Image
from scipy import ndimage, optimize
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_surf, ear_bake  # noqa: E402
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); den = float(arg.get('--density', 4.15)); pad = int(arg.get('--pad', 8)); O = int(arg.get('--over', 2)); os.makedirs(arg['--out'], exist_ok=True)
E = dict(np.load(arg['--ears'], allow_pickle=True)); co = E['co'].astype(np.float64) * 1000; tri = E['tri']; rows = [int(v) for v in arg['--rows'].split(',')]; free = [int(v) for v in arg['--free'].split(',')] if arg.get('--free') else []
im = {k: np.asarray(Image.open(arg['--tile'] + '.%s.png' % k)).copy() for k in ('colour', 'normal', 'rough')}; TH, TW = im['colour'].shape[:2]; uv = E['uv'].astype(np.float64) * [TW, TH]; said = dict(tool='ear_patch_bake.py', tilePx=[TW, TH], rows=rows, freePoints=free)
cross = lambda u: (u[1, 0] - u[0, 0]) * (u[2, 1] - u[0, 1]) - (u[1, 1] - u[0, 1]) * (u[2, 0] - u[0, 0])
# a row outside the patch may stand on a free point only if it draws no texel (a skirt row: two corners at one uv)
for p in free: assert all(int(r) in rows or abs(cross(uv[tri[r]])) < 1e-6 for r in np.nonzero((tri == p).any(1))[0]), 'point %d is on a drawn row outside the patch' % p
# the chart's hand: the sign of the uv area of drawn rows near the patch
near = [r for r in range(len(tri)) if r not in rows and np.isin(tri[r], np.unique(tri[rows])).any() and abs(cross(uv[tri[r]])) > 1]; sg = np.sign(np.median([cross(uv[tri[r]]) for r in near])); said['chartHand'] = float(sg)
# ---- uv of the free points by least stretch
X2 = []
for r in rows:
    A, B, C = co[tri[r]]; e1 = B - A; e2 = C - A; x = e1 / np.linalg.norm(e1); n = np.cross(e1, e2); y = np.cross(n / np.linalg.norm(n), x); X2.append((np.array([[e1 @ x, e2 @ x], [e1 @ y, e2 @ y]]) * den, np.linalg.norm(n) / 2))
def energy(v, U=None):
    U = uv.copy() if U is None else U; U[free] = v.reshape(-1, 2); e = 0.0
    for r, (X, ar) in zip(rows, X2):
        u = U[tri[r]]; Jm = np.array([[u[1, 0] - u[0, 0], u[2, 0] - u[0, 0]], [u[1, 1] - u[0, 1], u[2, 1] - u[0, 1]]]) @ np.linalg.inv(X); s = np.linalg.svd(Jm, compute_uv=False); d = np.linalg.det(Jm) * sg * np.sign(np.linalg.det(X))
        # 3D rows wind for an outward normal; X is right-handed by construction, so det(J) carries the chart's hand
        e += ar * ((s[0] - 1) ** 2 + (s[1] - 1) ** 2 + (0.0 if d > 0.15 else 50.0 * (0.15 - d) ** 2 + 5.0))
    return e
if free:
    st = {int(k.split(':')[0]): [float(k.split(':')[1]), float(k.split(':')[2])] for k in arg['--start'].split(',')} if arg.get('--start') else {}; v0 = np.array([st.get(p, uv[p].tolist()) for p in free]).ravel(); best = None
    for k in range(12):
        v = v0 + (np.random.RandomState(k).randn(len(v0)) * 2.5 if k else 0); res = optimize.minimize(energy, v, method='Powell', options=dict(xtol=1e-3, ftol=1e-6, maxiter=20000))
        if best is None or res.fun < best.fun: best = res
    said['uvWas'] = {int(p): uv[p].round(2).tolist() for p in free}; uv[free] = best.x.reshape(-1, 2); said['uvNow'] = {int(p): uv[p].round(2).tolist() for p in free}; said['stretchEnergy'] = round(float(best.fun), 4)
said['patch'] = {}
for r, (X, ar) in zip(rows, X2):
    u = uv[tri[r]]; Jm = np.array([[u[1, 0] - u[0, 0], u[2, 0] - u[0, 0]], [u[1, 1] - u[0, 1], u[2, 1] - u[0, 1]]]) @ np.linalg.inv(X); s = np.linalg.svd(Jm, compute_uv=False)
    said['patch'][r] = dict(points=tri[r].tolist(), areaMm2=round(float(ar), 2), texelsAMm_most_least=[round(float(s[0] * den), 2), round(float(s[1] * den), 2)], turnedOver=bool(cross(u) * sg <= 0))
# ---- who draws which texel (samples at O x O a texel)
def raster(rs, U):
    px, py, tt, bb = [], [], [], []
    for ti in rs:
        p = U[tri[ti]] * O; lo = np.floor(p.min(0)).astype(int); hi = np.ceil(p.max(0)).astype(int); xs = np.arange(max(lo[0], 0), min(hi[0], TW * O - 1) + 1); ys = np.arange(max(lo[1], 0), min(hi[1], TH * O - 1) + 1)
        if not len(xs) or not len(ys): continue
        Xg, Yg = np.meshgrid(xs + 0.5, ys + 0.5); Xg = Xg.ravel(); Yg = Yg.ravel(); v0 = p[1] - p[0]; v1 = p[2] - p[0]; dd = v0[0] * v1[1] - v1[0] * v0[1]
        if abs(dd) < 1e-12: continue
        b1 = ((Xg - p[0, 0]) * v1[1] - v1[0] * (Yg - p[0, 1])) / dd; b2 = (v0[0] * (Yg - p[0, 1]) - (Xg - p[0, 0]) * v0[1]) / dd; b0 = 1 - b1 - b2; ins = (b0 >= -1e-9) & (b1 >= -1e-9) & (b2 >= -1e-9)
        px.append(Xg[ins]); py.append(Yg[ins]); tt.append(np.full(int(ins.sum()), ti)); bb.append(np.c_[b0[ins], b1[ins], b2[ins]])
    if not px: return np.zeros(0), np.zeros(0), np.zeros(0, int), np.zeros((0, 3))
    return np.concatenate(px), np.concatenate(py), np.concatenate(tt), np.concatenate(bb)
lo = np.floor(np.minimum(uv[np.unique(tri[rows])].min(0), (E['uv'] * [TW, TH])[np.unique(tri[rows])].min(0))).astype(int) - pad - 2; hi = np.ceil(np.maximum(uv[np.unique(tri[rows])].max(0), (E['uv'] * [TW, TH])[np.unique(tri[rows])].max(0))).astype(int) + pad + 2
big = [max(lo[0] - 3 * pad, 0), max(lo[1] - 3 * pad, 0), min(hi[0] + 3 * pad, TW), min(hi[1] + 3 * pad, TH)]
others = [r for r in range(len(tri)) if r not in rows and uv[tri[r]][:, 0].max() >= big[0] and uv[tri[r]][:, 0].min() <= big[2] and uv[tri[r]][:, 1].max() >= big[1] and uv[tri[r]][:, 1].min() <= big[3]]
ox, oy, _, _ = raster(others, uv); n_o = np.zeros((TH, TW)); np.add.at(n_o, ((oy / O).astype(int), (ox / O).astype(int)), 1.0)
px, py, tt, bb = raster(rows, uv); t3 = tri[tt]; P0 = (co[t3] * bb[:, :, None]).sum(1); no = E['no'].astype(np.float64)
# ---- his file there
fr = ear_surf.frame(arg['--key'], arg['--frames']); HP = ear_surf.to_head_mm(np.load(arg['--his'] + '/P.npy').astype(np.float64), fr); HI = np.load(arg['--his'] + '/I.npy').astype(np.int64).reshape(-1, 3)
m = np.linalg.norm(HP - co[np.unique(tri[rows])].mean(0), axis=1) < np.linalg.norm(co[np.unique(tri[rows])] - co[np.unique(tri[rows])].mean(0), axis=1).max() + 6; reg = m[HI].all(1); us, iv = np.unique(HI[reg], return_inverse=True)
hco = HP[us]; htri = iv.reshape(-1, 3); huv_ = np.load(arg['--his'] + '/UV.npy').astype(np.float64)[us]; hno = np.load(arg['--his'] + '/N.npy').astype(np.float64)[us]; S = ear_surf.Surf(hco, htri, k=5)
for p in [int(v) for v in arg['--normalAt'].split(',')] if arg.get('--normalAt') else []:
    d, c, t = S.closest(co[p][None]); q = hno[htri[t[0]]].mean(0); no[p] = q / np.linalg.norm(q)
Nl = (no[t3] * bb[:, :, None]).sum(1); Nl /= np.maximum(np.linalg.norm(Nl, axis=1, keepdims=True), 1e-12)
dq, cq, tq = S.closest(P0); ht = htri[tq]; A, B_, Cc = hco[ht[:, 0]], hco[ht[:, 1]], hco[ht[:, 2]]; v0 = B_ - A; v1 = Cc - A; v2 = cq - A
d00 = (v0 * v0).sum(1); d01 = (v0 * v1).sum(1); d11 = (v1 * v1).sum(1); d20 = (v2 * v0).sum(1); d21 = (v2 * v1).sum(1); dn = np.maximum(d00 * d11 - d01 * d01, 1e-30); hv = (d11 * d20 - d01 * d21) / dn; hw = (d00 * d21 - d01 * d20) / dn; hb = np.c_[1 - hv - hw, hv, hw]
huv = (huv_[ht] * hb[:, :, None]).sum(1); Nh = (hno[ht] * hb[:, :, None]).sum(1); Nh /= np.maximum(np.linalg.norm(Nh, axis=1, keepdims=True), 1e-12)
his_c = np.asarray(Image.open(os.path.join(arg['--his'], 'image0.jpg')).convert('RGB'), np.float32) / 255.0; his_c = np.where(his_c <= 0.04045, his_c / 12.92, ((his_c + 0.055) / 1.055) ** 2.4)
his_n = np.asarray(Image.open(os.path.join(arg['--his'], 'image2.png')).convert('RGB'), np.float32) / 255.0 * 2 - 1; his_r = np.asarray(Image.open(os.path.join(arg['--his'], 'image1.jpg')).convert('RGB'), np.float32) / 255.0
col = ear_bake.bilinear(his_c, huv[:, 0], huv[:, 1]); mh = ear_bake.bilinear(his_n, huv[:, 0], huv[:, 1]); mh /= np.maximum(np.linalg.norm(mh, axis=1, keepdims=True), 1e-12); rr = ear_bake.bilinear(his_r, huv[:, 0], huv[:, 1])
Th, Bh = ear_bake.frame(A, B_, Cc, huv_[ht][:, 0], huv_[ht][:, 1], huv_[ht][:, 2], Nh); nw = Th * mh[:, 0:1] + Bh * mh[:, 1:2] + Nh * mh[:, 2:3]; nw /= np.maximum(np.linalg.norm(nw, axis=1, keepdims=True), 1e-12)
uvt = uv / [TW, TH]; Tl, Bl = ear_bake.frame(co[t3[:, 0]], co[t3[:, 1]], co[t3[:, 2]], uv[t3[:, 0]], uv[t3[:, 1]], uv[t3[:, 2]], Nl)
ml = np.linalg.solve(np.stack([Tl, Bl, Nl], axis=2), nw[:, :, None])[:, :, 0]; ml /= np.maximum(np.linalg.norm(ml, axis=1, keepdims=True), 1e-12); behind = int((ml[:, 2] <= 0.05).sum()); ml[:, 2] = np.maximum(ml[:, 2], 0.05); ml /= np.linalg.norm(ml, axis=1, keepdims=True)
ix = (px / O).astype(int); iy = (py / O).astype(int); acc_c = np.zeros((TH, TW, 3)); acc_n = np.zeros((TH, TW, 3)); acc_r = np.zeros((TH, TW, 3)); n_p = np.zeros((TH, TW)); np.add.at(acc_c, (iy, ix), col); np.add.at(acc_n, (iy, ix), ml); np.add.at(acc_r, (iy, ix), rr); np.add.at(n_p, (iy, ix), 1.0)
lin = lambda c8: np.where(c8 / 255.0 <= 0.04045, c8 / 255.0 / 12.92, ((c8 / 255.0 + 0.055) / 1.055) ** 2.4); srgb = lambda c: np.clip(np.round(np.where(c <= 0.0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - 0.055) * 255), 0, 255)
old = {k: v.copy() for k, v in im.items()}; mine = n_p > 0; w_o = np.where(mine, n_o, 0.0)[:, :, None]; tot = np.maximum(n_p[:, :, None] + w_o, 1.0)
c_new = (acc_c + lin(old['colour'][:, :, :3].astype(np.float64)) * w_o) / tot; n_new = acc_n + (old['normal'][:, :, :3].astype(np.float64) / 255.0 * 2 - 1) * w_o; n_new /= np.maximum(np.linalg.norm(n_new, axis=2, keepdims=True), 1e-12); r_new = (acc_r + old['rough'][:, :, :3].astype(np.float64) / 255.0 * w_o) / tot
im['colour'][mine, :3] = srgb(c_new)[mine]; im['normal'][mine, :3] = np.clip(np.round((n_new * 0.5 + 0.5) * 255), 0, 255)[mine]; im['rough'][mine, :3] = np.clip(np.round(r_new * 255), 0, 255)[mine]
# ---- pad again inside the window where no row draws
drawn = (n_o > 0) | mine; win = np.zeros((TH, TW), bool); win[max(lo[1], 0):min(hi[1], TH), max(lo[0], 0):min(hi[0], TW)] = True; sub = (slice(big[1], big[3]), slice(big[0], big[2]))
dist, (jy, jx) = ndimage.distance_transform_edt(~drawn[sub], return_indices=True); jy = jy + big[1]; jx = jx + big[0]; todo = np.zeros((TH, TW), bool); todo[sub] = (~drawn[sub]) & win[sub]; ty, tx = np.nonzero(todo); d_ = dist[ty - big[1], tx - big[0]]; sy = jy[ty - big[1], tx - big[0]]; sx = jx[ty - big[1], tx - big[0]]; inp = d_ <= pad
for k, blank in (('colour', (0, 0, 0)), ('normal', (128, 128, 255)), ('rough', (0, 0, 0))):
    im[k][ty[inp], tx[inp], :3] = im[k][sy[inp], sx[inp], :3]; im[k][ty[inp], tx[inp], 3] = 255; im[k][ty[~inp], tx[~inp], :3] = blank; im[k][ty[~inp], tx[~inp], 3] = 0; im[k][mine, 3] = 255
stem = os.path.join(arg['--out'], os.path.basename(arg['--tile'])); said['pictures'] = {}
for k in ('colour', 'normal', 'rough'):
    Image.fromarray(im[k]).save(stem + '.%s.png' % k, optimize=True); ch = (im[k] != old[k]).any(2); yy, xx = np.nonzero(ch)
    said['pictures'][k] = dict(file=os.path.basename(stem) + '.%s.png' % k, bytes=os.path.getsize(stem + '.%s.png' % k), sha256=hashlib.sha256(open(stem + '.%s.png' % k, 'rb').read()).hexdigest(), texelsChanged=int(ch.sum()), boxPx=[int(xx.min()), int(yy.min()), int(xx.max()) + 1, int(yy.max()) + 1] if len(xx) else None)
said['texels'] = dict(underThePatch=int(mine.sum()), sharedWithRowsOutside=int((mine & (n_o > 0)).sum()), samples=int(len(px)), samplesToHisSurfaceMm_mean_most=[round(float(dq.mean()), 3), round(float(dq.max()), 3)], normalsBehindThePiece=behind, paddedAgain=int(inp.sum()), blankedAgain=int((~inp).sum()))
E['uv'] = (uv / [TW, TH]).astype(E['uv'].dtype); E['no'] = no.astype(E['no'].dtype); outn = os.path.join(arg['--out'], os.path.basename(arg['--ears'])); np.savez(outn, **E); said['ears'] = os.path.basename(outn)
json.dump(said, open(stem + '.patch.json', 'w'), indent=1); print(json.dumps(said))
