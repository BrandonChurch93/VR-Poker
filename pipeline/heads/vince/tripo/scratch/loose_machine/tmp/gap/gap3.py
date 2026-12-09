"""gap3.py <glb>...: the laugh's peak (jawOpen 0.50) as the seat sees the mouth (flat, 0.2 mm a cell, the nearest surface a cell): which
surface each cell shows; the upper row's end on the stick's side; the dark beyond it up to the lips."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import pick_seat as ps
LAUGH = {'mouthSmileLeft': 1, 'mouthSmileRight': 1, 'eyeSquintLeft': 0.57, 'eyeSquintRight': 0.57, 'cheekSquintLeft': 0.5, 'cheekSquintRight': 0.5,
         'noseSneerLeft': 0.11, 'noseSneerRight': 0.11, 'jawOpen': 0.5, 'mouthLowerDownLeft': 0.5, 'mouthLowerDownRight': 0.5, 'mouthUpperUpLeft': 0.16, 'mouthUpperUpRight': 0.16}
VIEWS = {'seat': ([0.947, 0, 0.322], [-0.011, 0.999, 0.034]), 'front': ([1, 0, 0], [0, 1, 0])}
C = 0.0002
COL = {0: (0, 0, 0), 1: (205, 150, 130), 2: (150, 60, 60), 3: (245, 245, 240), 4: (200, 200, 215), 5: (230, 110, 110), 6: (190, 80, 100), 7: (40, 10, 10), 8: (90, 70, 40)}
def raster(x, y, z, T, cls, w, h):
    zb = np.full((h, w), -1e9); cb = np.zeros((h, w), np.uint8)
    for t, c in zip(T, cls):
        X = x[t]; Y = y[t]; Z = z[t]; x0 = max(int(np.floor(X.min())), 0); x1 = min(int(np.ceil(X.max())), w - 1); y0 = max(int(np.floor(Y.min())), 0); y1 = min(int(np.ceil(Y.max())), h - 1)
        if x0 > x1 or y0 > y1: continue
        den = (Y[1] - Y[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Y[0] - Y[2])
        if abs(den) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        a = ((Y[1] - Y[2]) * (gx - X[2]) + (X[2] - X[1]) * (gy - Y[2])) / den; b = ((Y[2] - Y[0]) * (gx - X[2]) + (X[0] - X[2]) * (gy - Y[2])) / den; c2 = 1 - a - b
        m = (a >= 0) & (b >= 0) & (c2 >= 0); zz = a * Z[0] + b * Z[1] + c2 * Z[2]; sub = zb[y0:y1 + 1, x0:x1 + 1]; m &= zz > sub
        sub[m] = zz[m]; cb[y0:y1 + 1, x0:x1 + 1][m] = c
    return cb, zb
def read(f, W=LAUGH, say=True, save=None, views=VIEWS):
    head, g = ps.load(f); Q = head.posed(W); T = head.T; n = len(Q); nums = g['head']['node']['extras']['partNumbers']
    hid = np.zeros(n, bool); hid[np.asarray(g['head']['node']['extras'].get('skinBehindTheLips', []), int)] = True
    pt = head.part[T[:, 0]]; cls = np.full(len(T), 8, np.uint8)
    cls[pt == nums['skin']] = 1; cls[(pt == nums['skin']) & hid[T].any(1)] = 2
    for k, c in (('teeth_upper', 3), ('teeth_lower', 4), ('tongue', 5), ('gums', 6), ('mouth_interior', 7)): cls[pt == nums[k]] = c
    skin = T[head.kind['skin']]; mixed = hid[skin].any(1); on = np.zeros(n, bool); on[np.unique(skin[mixed])] = True; on &= ~hid; rim = np.where(on)[0]; out = {}
    for name, (A, U) in views.items():
        A = np.array(A); U = np.array(U); D = np.cross(A, U); xm = Q @ A; ym = Q @ U; z = Q @ D
        x0, x1, y0, y1 = xm[rim].min() - 0.012, xm[rim].max() + 0.012, ym[rim].min() - 0.012, ym[rim].max() + 0.012
        w, h = int((x1 - x0) / C), int((y1 - y0) / C); x = (xm - x0) / C; y = (y1 - ym) / C
        near = ((x[T] > -5).all(1) & (x[T] < w + 5).all(1) & (y[T] > -5).all(1) & (y[T] < h + 5).all(1))
        cb, zb = raster(x, y, z, T[near], cls[near], w, h)
        inside = (cb != 1) & (cb != 0) & (cb != 8); lab, k = ndimage.label(inside); sizes = ndimage.sum(inside, lab, range(1, k + 1)); O = lab == (1 + int(np.argmax(sizes)))
        cols = np.where(O.any(0))[0]; xl, xr = cols.min(), cols.max() + 1; wide = xr - xl
        Tm = (cb == 3) & O; tc = np.where(Tm.sum(0) >= 3)[0]; end = tc.max() + 1; endR = tc.min(); B = O[:, end:] & (cb[:, end:] != 4)
        out[name] = dict(mouthMm=round(wide * C * 1e3, 2), rowEndToCornerMm=round((xr - end) * C * 1e3, 2), widthShare=round((xr - end) / wide, 3), otherSideShare=round((endR - xl) / wide, 3),
                         openingAtRowEndShare=round(int(O[:, end - 1].sum()) / wide, 3), areaShare=round(int(B.sum()) / wide ** 2, 4), rowsLast4mmTallShare=round(int(Tm[:, max(end - 20, 0):end].sum(0).max()) / wide, 3),
                         rowTallestShare=round(int(Tm.sum(0).max()) / wide, 3), openingMostShare=round(int(O.sum(0).max()) / wide, 3))
        if save:
            rgb = np.zeros((h, w, 3), np.uint8)
            for c, v in COL.items(): rgb[cb == c] = v
            rgb[:, end:][B] = (255, 0, 255); Image.fromarray(rgb).save(f'{save}.{name}.png')
        if say: print(f.split('/')[-3][:9], f.split('/')[-1].split('.')[1], name, {k: float(v) for k, v in out[name].items()})
    return out
if __name__ == '__main__':
    for k, f in enumerate(sys.argv[1:]): read(f, save=f'/tmp/vh/gap/z{k}')
def profile(f, W=LAUGH, view='front'):
    """The opening's height (cells that do not show the lips' showing skin, the biggest such patch) at shares of the mouth's width from his left corner."""
    head, g = ps.load(f); Q = head.posed(W); T = head.T; n = len(Q); nums = g['head']['node']['extras']['partNumbers']
    hid = np.zeros(n, bool); hid[np.asarray(g['head']['node']['extras'].get('skinBehindTheLips', []), int)] = True
    pt = head.part[T[:, 0]]; cls = np.full(len(T), 8, np.uint8); cls[pt == nums['skin']] = 1; cls[(pt == nums['skin']) & hid[T].any(1)] = 2
    for k, c in (('teeth_upper', 3), ('teeth_lower', 4), ('tongue', 5), ('gums', 6), ('mouth_interior', 7)): cls[pt == nums[k]] = c
    skin = T[head.kind['skin']]; on = np.zeros(n, bool); on[np.unique(skin[hid[skin].any(1)])] = True; on &= ~hid; rim = np.where(on)[0]
    A, U = (np.array(v) for v in VIEWS[view]); D = np.cross(A, U); xm = Q @ A; ym = Q @ U; z = Q @ D
    x0, x1, y0, y1 = xm[rim].min() - 0.012, xm[rim].max() + 0.012, ym[rim].min() - 0.012, ym[rim].max() + 0.012
    w, h = int((x1 - x0) / C), int((y1 - y0) / C); x = (xm - x0) / C; y = (y1 - ym) / C
    near = ((x[T] > -5).all(1) & (x[T] < w + 5).all(1) & (y[T] > -5).all(1) & (y[T] < h + 5).all(1)); cb, zb = raster(x, y, z, T[near], cls[near], w, h)
    inside = (cb != 1) & (cb != 0) & (cb != 8); lab, k = ndimage.label(inside); sizes = ndimage.sum(inside, lab, range(1, k + 1)); O = lab == (1 + int(np.argmax(sizes)))
    cols = np.where(O.any(0))[0]; xl, xr = cols.min(), cols.max() + 1; wide = xr - xl
    return {s: round(int(O[:, int(xr - s * wide) - 1].sum()) / wide, 3) for s in (0.04, 0.076, 0.15, 0.21, 0.35, 0.5, 0.65, 0.76, 0.85, 0.93)}, round(wide * C * 1e3, 1)
def rims(f, W=LAUGH, view='front', shares=(0.02, 0.04, 0.076, 0.11, 0.15, 0.21, 0.3, 0.5)):
    """The opening's upper and lower edge below his left corner's height, as shares of the mouth's width, at shares of the width from that corner."""
    head, g = ps.load(f); Q = head.posed(W); T = head.T; n = len(Q); nums = g['head']['node']['extras']['partNumbers']
    hid = np.zeros(n, bool); hid[np.asarray(g['head']['node']['extras'].get('skinBehindTheLips', []), int)] = True
    pt = head.part[T[:, 0]]; cls = np.full(len(T), 8, np.uint8); cls[pt == nums['skin']] = 1; cls[(pt == nums['skin']) & hid[T].any(1)] = 2
    for k, c in (('teeth_upper', 3), ('teeth_lower', 4), ('tongue', 5), ('gums', 6), ('mouth_interior', 7)): cls[pt == nums[k]] = c
    skin = T[head.kind['skin']]; on = np.zeros(n, bool); on[np.unique(skin[hid[skin].any(1)])] = True; on &= ~hid; rim = np.where(on)[0]
    A, U = (np.array(v) for v in VIEWS[view]); D = np.cross(A, U); xm = Q @ A; ym = Q @ U; z = Q @ D
    x0, x1, y0, y1 = xm[rim].min() - 0.012, xm[rim].max() + 0.012, ym[rim].min() - 0.012, ym[rim].max() + 0.012
    w, h = int((x1 - x0) / C), int((y1 - y0) / C); x = (xm - x0) / C; y = (y1 - ym) / C
    near = ((x[T] > -5).all(1) & (x[T] < w + 5).all(1) & (y[T] > -5).all(1) & (y[T] < h + 5).all(1)); cb, zb = raster(x, y, z, T[near], cls[near], w, h)
    inside = (cb != 1) & (cb != 0) & (cb != 8); lab, k = ndimage.label(inside); sizes = ndimage.sum(inside, lab, range(1, k + 1)); O = lab == (1 + int(np.argmax(sizes)))
    cols = np.where(O.any(0))[0]; xl, xr = cols.min(), cols.max() + 1; wide = xr - xl; yc = np.where(O[:, xr - 1])[0].mean(); out = {}
    for s in shares:
        r = np.where(O[:, int(xr - s * wide) - 1])[0]; out[s] = (round((r.min() - yc) / wide, 3), round((r.max() + 1 - yc) / wide, 3))
    return out, round(wide * C * 1e3, 1)
