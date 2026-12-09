"""gap.py <glb>...: at the laugh's peak (jawOpen 0.50), as the seat sees the mouth and from the front: the dark between the upper
row's end on the stick's side (his left) and the mouth's corner: its width and area as shares of the mouth's width, and the opening's height at the row's end."""
import sys, numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import pick_seat as ps
LAUGH = {'mouthSmileLeft': 1, 'mouthSmileRight': 1, 'eyeSquintLeft': 0.57, 'eyeSquintRight': 0.57, 'cheekSquintLeft': 0.5, 'cheekSquintRight': 0.5,
         'noseSneerLeft': 0.11, 'noseSneerRight': 0.11, 'jawOpen': 0.5, 'mouthLowerDownLeft': 0.5, 'mouthLowerDownRight': 0.5, 'mouthUpperUpLeft': 0.16, 'mouthUpperUpRight': 0.16}
VIEWS = {'seat': ([0.947, 0, 0.322], [-0.011, 0.999, 0.034]), 'front': ([1, 0, 0], [0, 1, 0])}
def read(f, W=LAUGH, say=True):
    head, g = ps.load(f); Q = head.posed(W); T = head.T; n = len(Q)
    hid = np.zeros(n, bool); hid[np.asarray(g['head']['node']['extras'].get('skinBehindTheLips', []), int)] = True
    skin = T[head.kind['skin']]; mixed = hid[skin].any(1); on = np.zeros(n, bool)
    for t in skin[mixed]:
        for i in t:
            if not hid[i]: on[i] = True
    upS = np.zeros(n, bool); upS[np.unique(T[head.kind['upperShowing']])] = True
    loS = np.zeros(n, bool); loS[np.unique(T[head.kind['lowerShowing']])] = True
    out = {}
    for name, (A, U) in VIEWS.items():
        A = np.array(A); U = np.array(U); x = Q @ A; y = Q @ U
        rim = np.where(on)[0]; xl, xr = x[rim].min(), x[rim].max(); wide = xr - xl
        up = rim[upS[rim]]; lo = rim[loS[rim]]
        cols = np.arange(xl, xr, 0.00025)
        def edge(ix, low):
            e = np.full(len(cols), np.nan)
            for k, c in enumerate(cols):
                m = np.abs(x[ix] - c) < 0.0015
                if m.any(): e[k] = y[ix][m].min() if low else y[ix][m].max()
            return e
        yu = edge(up, True); yl = edge(lo, False); h = np.clip(yu - yl, 0, None)
        ut = np.unique(T[head.kind['upperTeeth']]); k = np.clip(np.searchsorted(cols, x[ut]), 0, len(cols) - 1)
        shown = (y[ut] < yu[k]) & (y[ut] > yl[k]) & (x[ut] > xl) & (x[ut] < xr)
        end = x[ut][shown].max(); endR = x[ut][shown].min(); ke = np.searchsorted(cols, end)
        beyond = cols > end; area = np.nansum(h[beyond]) * 0.00025
        tall = y[ut][shown & (x[ut] > end - 0.004)]; 
        out[name] = dict(mouthMm=round(wide * 1e3, 2), rowEndToCornerMm=round((xr - end) * 1e3, 2), widthShare=round((xr - end) / wide, 3), otherSideShare=round((endR - xl) / wide, 3),
                         rowShare=round((end - endR) / wide, 3), openingAtRowEndShare=round(float(np.nanmax(h[max(ke - 4, 0):ke + 4])) / wide, 3), areaShare=round(area / wide ** 2, 4),
                         rowsLast4mmTallShare=round((tall.max() - tall.min()) / wide, 3), mostOpeningShare=round(float(np.nanmax(h)) / wide, 3))
        if say: print(f.split('/')[-3][:9], f.split('/')[-1].split('.')[1], name, out[name])
    return out
if __name__ == '__main__':
    for f in sys.argv[1:]: read(f)
