"""gap2.py <glb>...: at the laugh's peak (jawOpen 0.50), as the seat sees the mouth and from the front, drawn flat at 0.1 mm a cell: the
opening is the hole in the showing skin that holds the mouth's middle; the upper row's end on the stick's side (his left) is the
furthest cell of an upper tooth inside the opening; the dark beside the stick is the opening beyond it."""
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import pick_seat as ps
LAUGH = {'mouthSmileLeft': 1, 'mouthSmileRight': 1, 'eyeSquintLeft': 0.57, 'eyeSquintRight': 0.57, 'cheekSquintLeft': 0.5, 'cheekSquintRight': 0.5,
         'noseSneerLeft': 0.11, 'noseSneerRight': 0.11, 'jawOpen': 0.5, 'mouthLowerDownLeft': 0.5, 'mouthLowerDownRight': 0.5, 'mouthUpperUpLeft': 0.16, 'mouthUpperUpRight': 0.16}
VIEWS = {'seat': ([0.947, 0, 0.322], [-0.011, 0.999, 0.034]), 'front': ([1, 0, 0], [0, 1, 0])}
C = 0.0001
def read(f, W=LAUGH, say=True, save=None):
    head, g = ps.load(f); Q = head.posed(W); T = head.T; n = len(Q)
    hid = np.zeros(n, bool); hid[np.asarray(g['head']['node']['extras'].get('skinBehindTheLips', []), int)] = True
    skin = T[head.kind['skin']]; mixed = hid[skin].any(1); on = np.zeros(n, bool); on[np.unique(skin[mixed])] = True; on &= ~hid
    shows = skin[~hid[skin].any(1)]; out = {}
    for name, (A, U) in VIEWS.items():
        A = np.array(A); U = np.array(U); x = Q @ A; y = Q @ U; rim = np.where(on)[0]
        x0, x1, y0, y1 = x[rim].min() - 0.01, x[rim].max() + 0.01, y[rim].min() - 0.01, y[rim].max() + 0.01
        w, h = int((x1 - x0) / C), int((y1 - y0) / C); px = lambda i: ((x[i] - x0) / C, (y1 - y[i]) / C)
        def mask(tris):
            im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im)
            for t in tris: d.polygon([px(t[0]), px(t[1]), px(t[2])], fill=255)
            return np.asarray(im) > 0
        S = mask(shows); lab, _ = ndimage.label(~S); mid = px(rim)[0].mean(), px(rim)[1].mean()
        l = lab[int(mid[1]), int(mid[0])]; assert l > 0 and not S[int(mid[1]), int(mid[0])]; O = lab == l
        assert not (O[0].any() or O[-1].any() or O[:, 0].any() or O[:, -1].any()), 'the opening runs out of the box'
        Tm = mask(T[head.kind['upperTeeth']]) & O; cols = np.where(O.any(0))[0]; xl, xr = cols.min(), cols.max() + 1; wide = xr - xl
        tc = np.where(Tm.any(0))[0]; end = tc.max() + 1; endR = tc.min(); B = O[:, end:]
        lastTall = Tm[:, max(end - 40, 0):end].sum(0).max()
        out[name] = dict(mouthMm=round(wide * C * 1e3, 2), rowEndToCornerMm=round((xr - end) * C * 1e3, 2), widthShare=round((xr - end) / wide, 3), otherSideShare=round((endR - xl) / wide, 3),
                         openingAtRowEndShare=round(int(O[:, end - 1].sum()) / wide, 3), areaShare=round(int(B.sum()) / wide ** 2, 4), rowsLast4mmTallShare=round(int(lastTall) / wide, 3),
                         openingMostShare=round(int(O.sum(0).max()) / wide, 3))
        if save:
            rgb = np.zeros((h, w, 3), np.uint8); rgb[S] = (200, 150, 130); rgb[O] = (30, 10, 10); rgb[Tm] = (240, 240, 235); rgb[:, end:][B] = (255, 0, 255)
            Image.fromarray(rgb).save(f'{save}.{name}.png')
        if say: print(f.split('/')[-3][:9], f.split('/')[-1].split('.')[1], name, {k: float(v) for k, v in out[name].items()})
    return out
if __name__ == '__main__':
    for k, f in enumerate(sys.argv[1:]): read(f, save=f'/tmp/vh/gap/m{k}')
