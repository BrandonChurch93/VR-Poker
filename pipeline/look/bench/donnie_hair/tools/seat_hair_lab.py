"""The hair's mean Lab on a game still against Brandon's file's on its still, and the black blot's px with what lies under it (B1478 (3)).

  python3 -B seat_hair_lab.py --his his.rough.rest.png --stills bound=bound.rough.rest.png,n4=... --json out.json [--sheet out.jpg] [--dark 60]

Each still is one of tools/game_three_views.mjs (its .record.json beside it gives the camera and the head file); view rest only (the head's
whole turn 0:0: the file's z to the room's -x, its x to the room's +z, the file's point --centre at the record's centreInTheRoomM).
The built head's hair px: the head mesh's rows drawn here into a depth picture through the record's camera; a px is hair when the nearest
row's three points are _PART 6. Brandon's hair px: his points (arrays in --arrays, frame --frames/--key) drawn as dots of 2 x --dot + 1 px a side into a depth
picture (his points stand about 3 px apart at 6x: smaller dots let the back of the head show through); a px is hair when the nearest point is a point of a kept hair triangle (--kept). Both masks are drawn by this tool, not by the game.
Lab: CIE Lab (D65) of the still's own 8-bit sRGB values, the mean over a mask shrunk by --shrink px; the distance is between two means.
Blot: the px of the built hair mask whose r+g+b is under --dark where Brandon's still has hair that is NOT under --dark, as pieces (4-joined); for the largest pieces, the rows under them, the z
of the normal picture's texels and the colour picture's values there. --against NAME (a still named before): the hair px of NAME's
mask that this still's mask has lost, and won, with how many of them are his hair (his dots stand up to 3 px beyond his hair's edge); whatStandsThereNow lists row, px and the row's _PART. The crop of the sheet is cut where the first still's hair stands."""
import sys, io, json, argparse, os, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--json'); ap.add_argument('--sheet')
ap.add_argument('--arrays', default='/tmp/tripo/donnie'); ap.add_argument('--frames', default=os.path.join(HERE, '..', 'tripo', 'hair.on_head.frames.json')); ap.add_argument('--key', default='donnie.rough')
ap.add_argument('--kept', default=os.path.join(HERE, '..', 'tripo', 'donnie.hair.kept.npz')); ap.add_argument('--dark', type=int, default=60); ap.add_argument('--shrink', type=int, default=4); ap.add_argument('--dot', type=int, default=3); ap.add_argument('--box', default=''); ap.add_argument('--against', default=''); ap.add_argument('--sheetStills', default='')        # --box x0,y0,x1,y1: the hair's dark px inside that box of the still, each still
a = ap.parse_args()

def cam(rec):
    W, H = rec['format']; e = np.array(rec['camera']['placeM'], float); f = np.array(rec['camera']['aimM'], float) - e; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(rec['camera']['fovDeg']) / 2)
    c = np.array(rec['centreInTheHeadFileM'], float); C = np.array(rec['asDrawn']['centreInTheRoomM'], float)
    def proj(P):
        q = P - c; room = C + np.stack([-q[:, 2], q[:, 1], q[:, 0]], 1); d = room - e; z = d @ f
        return np.stack([(d @ r / (z * t * W / H) + 1) / 2 * W, (1 - d @ u / (z * t)) / 2 * H, z], 1)
    return W, H, proj

def raster_rows(S, T, W, H):
    zb = np.full((H, W), np.inf); who = np.full((H, W), -1, np.int32); bw = np.zeros((H, W, 2), np.float32)
    for k, tr in enumerate(T):
        p = S[tr]; x0 = int(max(np.floor(p[:, 0].min()), 0)); x1 = int(min(np.ceil(p[:, 0].max()), W - 1)); y0 = int(max(np.floor(p[:, 1].min()), 0)); y1 = int(min(np.ceil(p[:, 1].max()), H - 1))
        if x1 < x0 or y1 < y0: continue
        d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
        if abs(d) < 1e-9: continue
        gy, gx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; gx = gx + 0.5; gy = gy + 0.5
        w0 = ((p[1, 1] - p[2, 1]) * (gx - p[2, 0]) + (p[2, 0] - p[1, 0]) * (gy - p[2, 1])) / d; w1 = ((p[2, 1] - p[0, 1]) * (gx - p[2, 0]) + (p[0, 0] - p[2, 0]) * (gy - p[2, 1])) / d; w2 = 1 - w0 - w1
        z = w0 * p[0, 2] + w1 * p[1, 2] + w2 * p[2, 2]; sub = zb[y0:y1 + 1, x0:x1 + 1]; m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (z < sub)
        sub[m] = z[m]; who[y0:y1 + 1, x0:x1 + 1][m] = k; bw[y0:y1 + 1, x0:x1 + 1][m] = np.stack([w0[m], w1[m]], 1)
    return who, bw

def lab(rgb):
    c = rgb.astype(np.float64) / 255; c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]]).T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def shrink(m, n): return nd.binary_erosion(m, iterations=n) if n > 0 else m
def mean_lab(im, m): return [round(float(v), 2) for v in lab(im[m]).mean(0)] if m.any() else None
def dist(p, q): return round(float(np.linalg.norm(np.array(p) - np.array(q))), 2) if p and q else None

# Brandon's file
rec = json.load(open(a.his + '.record.json')); W, H, proj = cam(rec); HIS = np.asarray(Image.open(a.his).convert('RGB'))
F = json.load(open(a.frames))[a.key]; I = np.load(a.arrays + '/I.npy'); kept = np.unpackbits(np.load(a.kept)['kept'])[:len(I)].astype(bool)
Pb = (F['s'] * (np.load(a.arrays + '/P.npy').astype(np.float64) @ np.array(F['R']).T) + np.array(F['t'])); ish = np.zeros(len(Pb), bool); ish[np.unique(I[kept])] = True
S = proj(Pb); ok = (S[:, 2] > 0) & (S[:, 0] >= 1) & (S[:, 0] < W - 1) & (S[:, 1] >= 1) & (S[:, 1] < H - 1); S = S[ok]; ish = ish[ok]
o = np.argsort(-S[:, 2]); S = S[o]; ish = ish[o]; hz = np.zeros((H, W), np.int8)       # far first, so the nearest is written last
R_ = a.dot; xi = np.clip(S[:, 0].astype(int), R_, W - 1 - R_); yi = np.clip(S[:, 1].astype(int), R_, H - 1 - R_); zb = np.full((H, W), np.inf); offs = [(dy, dx) for dy in range(-R_, R_ + 1) for dx in range(-R_, R_ + 1)]
for dy, dx in offs: np.minimum.at(zb, (yi + dy, xi + dx), S[:, 2])
for dy, dx in offs:
    near = S[:, 2] <= zb[yi + dy, xi + dx] + 1e-9; hz[yi[near] + dy, xi[near] + dx] = np.where(ish[near], 2, 1)
his_hair = hz == 2; his_any = hz > 0
UVb = np.load(a.arrays + '/UV.npy'); hpts = np.unique(I[kept]); info = json.load(open(a.arrays + '/info.json')); hm = info['materials'][0]
def hpic(ti):
    k = info['textures'][ti]['source']; f = [q for q in sorted(os.listdir(a.arrays)) if q.startswith('image%d.' % k)][0]; return np.asarray(Image.open(a.arrays + '/' + f).convert('RGB'))
def hat(Pc, uv): return Pc[np.clip((uv[:, 1] * Pc.shape[0]).astype(int), 0, Pc.shape[0] - 1), np.clip((uv[:, 0] * Pc.shape[1]).astype(int), 0, Pc.shape[1] - 1)]
hn = hat(hpic(hm['normalTexture']['index']), UVb[hpts]).astype(float) / 127.5 - 1; hzz = hn[:, 2] / np.maximum(np.linalg.norm(hn, axis=1), 1e-9); hc = hat(hpic(hm['pbrMetallicRoughness']['baseColorTexture']['index']), UVb[hpts])
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/seat_hair_lab.py', 'darkRule': 'r+g+b under %d' % a.dark, 'shrinkPx': a.shrink, 'view': rec['view'], 'camera': rec['camera'], 'tree': rec['checkout'],
       'his': {'still': os.path.basename(a.his), 'hairPx': int(his_hair.sum()), 'hairPxInSpecksThatA2pxOpeningRemoves': int(his_hair.sum() - nd.binary_opening(his_hair, iterations=2).sum()), 'headPx': int(his_any.sum()), 'hairMeanLab': mean_lab(HIS, shrink(his_hair, a.shrink)), 'hairPxInTheMean': int(shrink(his_hair, a.shrink).sum()),
               'hairDarkPx': int((his_hair & (HIS.astype(int).sum(2) < a.dark)).sum()), 'hairMeanRgb': [round(float(v), 1) for v in HIS[shrink(his_hair, a.shrink)].mean(0)],
               'atHisHairPoints': {'points': int(len(hpts)), 'normalZ_5_mid_95': [round(float(v), 3) for v in np.percentile(hzz, [5, 50, 95])], 'shareNormalZOver0.98': round(float((hzz > 0.98).mean()), 4), 'shareNormalZUnder0.85': round(float((hzz < 0.85).mean()), 4), 'colourMeanRgb': [round(float(v), 1) for v in hc.mean(0)], 'colourMeanLab': [round(float(v), 2) for v in lab(hc).mean(0)]}}, 'stills': {}}
cells = []; cache = {}; masks = {}; whos = {}
for item in a.stills.split(','):
    name, path = item.split('='); rec = json.load(open(path + '.record.json')); W, H, proj = cam(rec); IM = np.asarray(Image.open(path).convert('RGB')); glb = rec['head']['file']
    assert hashlib.sha256(open(glb, 'rb').read()).hexdigest() == rec['head']['sha256'], 'the head file at %s is not the one the still was drawn on' % glb
    J, B = g.load(glb); M = g.read_mesh(J, B, 'head'); T = M['T']; part = M['part'].ravel(); key = hashlib.sha256(M['P'].tobytes() + T.tobytes()).hexdigest()
    if key not in cache: cache[key] = raster_rows(proj(M['P'].astype(np.float64)), T, W, H)
    who, bw = cache[key]; ishair = (part[T] == 6).all(1); hair = (who >= 0) & ishair[np.maximum(who, 0)]; s = IM.astype(int).sum(2); dark = hair & (s < a.dark); blot = dark & his_hair & (HIS.astype(int).sum(2) >= a.dark)
    mat = [m for m in J['materials'] if 'normalTexture' in m][0]
    def pic(ti):
        v = J['bufferViews'][J['images'][J['textures'][ti]['source']]['bufferView']]; return np.asarray(Image.open(io.BytesIO(bytes(B[v['byteOffset']:v['byteOffset'] + v['byteLength']]))).convert('RGB'))
    NP = pic(mat['normalTexture']['index']); CP = pic(mat['pbrMetallicRoughness']['baseColorTexture']['index'])
    def texels(m):
        r = who[m]; w = bw[m]; uv = M['UV'][T[r]]; q = uv[:, 0] * w[:, :1] + uv[:, 1] * w[:, 1:2] + uv[:, 2] * (1 - w[:, :1] - w[:, 1:2])
        def at(Pc): Sx = Pc.shape[1]; Sy = Pc.shape[0]; return Pc[np.clip((q[:, 1] * Sy).astype(int), 0, Sy - 1), np.clip((q[:, 0] * Sx).astype(int), 0, Sx - 1)]
        n = at(NP).astype(float) / 127.5 - 1; z = n[:, 2] / np.maximum(np.linalg.norm(n, axis=1), 1e-9); return z, at(CP)
    own = shrink(hair, a.shrink); both = shrink(hair & his_hair, a.shrink); lo = mean_lab(IM, own); lb = mean_lab(IM, both); hb = mean_lab(HIS, both)
    zh, ch = texels(hair)
    o_ = {'still': os.path.basename(path), 'head': rec['head'], 'hairPx': int(hair.sum()), 'hairMeanLab': lo, 'hairMeanRgb': [round(float(v), 1) for v in IM[own].mean(0)], 'distanceToHisHairMeanLab': dist(lo, out['his']['hairMeanLab']),
          'onThePxThatAreHairInBoth': {'px': int(both.sum()), 'meanLab': lb, 'hisMeanLab': hb, 'distance': dist(lb, hb), 'meanRgb': [round(float(v), 1) for v in IM[both].mean(0)], 'hisMeanRgb': [round(float(v), 1) for v in HIS[both].mean(0)]},
          'hairDarkPx': int(dark.sum()), 'blotPx_darkHereAndHisHairNotDark': int(blot.sum()), 'hairPxTexels': {'normalZ_5_mid_95': [round(float(v), 3) for v in np.percentile(zh, [5, 50, 95])], 'shareNormalZOver0.98': round(float((zh > 0.98).mean()), 4), 'colourMeanRgb': [round(float(v), 1) for v in ch.mean(0)], 'colourMeanLab': [round(float(v), 2) for v in lab(ch).mean(0)]}, 'blotPieces': []}
    if a.box:
        x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; bm = np.zeros((H, W), bool); bm[y0:y1 + 1, x0:x1 + 1] = True; zb_, cb_ = texels(hair & bm)
        o_['box'] = {'box': [x0, y0, x1, y1], 'hairPx': int((hair & bm).sum()), 'hairDarkPx': int((dark & bm).sum()), 'blotPx': int((blot & bm).sum()), 'hisHairPx': int((his_hair & bm).sum()), 'hisHairDarkPx': int((his_hair & bm & (HIS.astype(int).sum(2) < a.dark)).sum()),
                     'hairMeanRgb': [round(float(v), 1) for v in IM[hair & bm].mean(0)], 'hisHairMeanRgb': [round(float(v), 1) for v in HIS[his_hair & bm].mean(0)], 'hairPxWithTexelZUnder0.5': int((zb_ < 0.5).sum()), 'hairPxWithTexelZUnder0.85': int((zb_ < 0.85).sum())}
    labp, n = nd.label(blot); sizes = nd.sum(np.ones_like(labp), labp, range(1, n + 1)) if n else []
    o_['blotPiecesCount'] = int(n)
    for i in np.argsort(sizes)[::-1][:40]:
        m = labp == i + 1; yy, xx = np.where(m); z, c = texels(m); rows, cnt = np.unique(who[m], return_counts=True); P3 = M['P'][T[rows]].astype(np.float64); gn = np.cross(P3[:, 1] - P3[:, 0], P3[:, 2] - P3[:, 0]); gn /= np.maximum(np.linalg.norm(gn, axis=1, keepdims=True), 1e-12)
        o_['blotPieces'].append({'px': int(m.sum()), 'box': [int(xx.min()), int(yy.min()), int(xx.max()), int(yy.max())], 'rows': int(len(rows)), 'rowsWithMostPx': [[int(r), int(k)] for r, k in sorted(zip(rows, cnt), key=lambda t: -t[1])[:6]],
                                'texelNormalZ_5_mid_95': [round(float(v), 3) for v in np.percentile(z, [5, 50, 95])], 'pxWithTexelZUnder0.5': int((z < 0.5).sum()), 'pxWithTexelZUnder0.85': int((z < 0.85).sum()),
                                'colourTexelMeanRgb': [round(float(v), 1) for v in c.mean(0)], 'stillMeanRgb': [round(float(v), 1) for v in IM[m].mean(0)], 'hisStillMeanRgbThere': [round(float(v), 1) for v in HIS[m].mean(0)], 'hisHairPxThere': int((m & his_hair).sum()),
                                'placeInTheHeadFileMm': [round(float(v) * 1000, 1) for v in M['P'][T[rows]].reshape(-1, 3).mean(0)], 'rowsMeanNormalInTheHeadFile': [round(float(v), 2) for v in gn.mean(0)]})
    out['stills'][name] = o_; masks[name] = hair; whos[name] = (who, M['P'], T)
    if a.against and a.against in masks and name != a.against:      # the mask's px lost and won against another still's, and what Brandon's file has there
        lost = masks[a.against] & ~hair; won = hair & ~masks[a.against]; ll, ln = nd.label(lost); ls = nd.sum(np.ones_like(ll), ll, range(1, ln + 1)) if ln else np.zeros(0); pieces = []
        for i in np.argsort(ls)[::-1][:5]:
            m = ll == i + 1; yy, xx = np.where(m); w_, P_, T_ = whos[a.against]; rr, cc = np.unique(w_[m], return_counts=True); pieces.append({'rowsOfTheOtherStillThere': [[int(r), int(k)] for r, k in sorted(zip(rr, cc), key=lambda t: -t[1])[:6]], 'placeInTheOtherFileMm': [round(float(v) * 1000, 1) for v in P_[T_[rr]].reshape(-1, 3).mean(0)], 'whatStandsThereNow': [[int(r), int(k), int(part[T[r]].max()) if r >= 0 else -1] for r, k in sorted(zip(*np.unique(who[m], return_counts=True)), key=lambda t: -t[1])[:4]], 'px': int(m.sum()), 'box': [int(xx.min()), int(yy.min()), int(xx.max()), int(yy.max())], 'hisHairPxThere': int((m & his_hair).sum()), 'stillMeanRgb': [round(float(v), 1) for v in IM[m].mean(0)], 'hisStillMeanRgbThere': [round(float(v), 1) for v in HIS[m].mean(0)]})
        o_['against'] = {'still': a.against, 'hairPxLost': int(lost.sum()), 'ofThemHisHair': int((lost & his_hair).sum()), 'hairPxWon': int(won.sum()), 'ofThemHisHair_': int((won & his_hair).sum()), 'largestLostPieces': pieces,
                         'hisHairNotUnderTheBuiltHairPx': int((his_hair & ~hair).sum()), 'builtHairBeyondHisHairPx': int((hair & ~his_hair).sum())}
    if a.sheet and (not a.sheetStills or name in a.sheetStills.split(',')):
        ys, xs = np.where(hair | his_hair); bx = (max(xs.min() - 20, 0), max(ys.min() - 20, 0), min(xs.max() + 20, W), min(ys.max() + 20, H))
        def edge(im, m, col): e = m & ~nd.binary_erosion(m, iterations=2); im = im.copy(); im[e] = col; return im
        def boxed(im):
            if a.box: im = im.copy(); im[y0:y1 + 1, [x0, x1]] = (255, 255, 0); im[[y0, y1], x0:x1 + 1] = (255, 255, 0)
            return im
        if not cells: cells.append([Image.fromarray(boxed(HIS)).crop(bx), Image.fromarray(edge(HIS, his_hair, (0, 255, 255))).crop(bx)])
        q2 = IM.copy(); q2[blot] = (255, 0, 0); cells.append([Image.fromarray(boxed(IM)).crop(bx), Image.fromarray(edge(q2, hair, (0, 255, 255))).crop(bx)])
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
if a.sheet:      # rows: Brandon's file, then each still named; left the still (the --box in yellow), right the hair mask's edge in cyan and the blot's px in red
    k = 2; cw, chh = cells[0][0].size[0] // k, cells[0][0].size[1] // k; sh = Image.new('RGB', (cw * 2 + 6, (chh + 6) * len(cells) - 6), (40, 40, 40))
    for r, row in enumerate(cells):
        for c, im in enumerate(row): sh.paste(im.resize((cw, chh), Image.LANCZOS), (c * (cw + 6), r * (chh + 6)))
    sh.save(a.sheet, quality=88); print(a.sheet, sh.size)
