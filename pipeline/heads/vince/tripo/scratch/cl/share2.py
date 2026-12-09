"""scratch: like for like with share.py's 'his': my file's ball drawn straight on along the head's +z at rest with its own texels' lum, dark = under lo + 0.45 (p85 - lo) over the open px. share2.py <glb>"""
import sys, io, json, struct, numpy as np; sys.path.insert(0, '/tmp/vh/cl'); import disc
from PIL import Image
DT = disc.DT; W = disc.W; half = 0.03; pxm = 20000; LUM = np.array([0.2126, 0.7152, 0.0722])
def run(src, shift=None):
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def dense(i):
        ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; return np.frombuffer(raw, DT[ac['componentType']], ac['count'] * W[ac['type']], b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).reshape(-1, W[ac['type']]).astype(np.float64)
    M = disc.load(src); n = int(2 * half * pxm); res = {}
    for name in ('eyeball_R', 'eyeball_L'):
        nd = [x for x in g['nodes'] if x.get('name') == name][0]; pr = g['meshes'][nd['mesh']]['primitives'][0]; UV = dense(pr['attributes']['TEXCOORD_0']); mat = g['materials'][pr['material']]; tx = g['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]; im = g['images'][tx['source']]; bv = g['bufferViews'][im['bufferView']]
        img = np.asarray(Image.open(io.BytesIO(raw[b0 + bv.get('byteOffset', 0):b0 + bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB'), float); hh, ww = img.shape[:2]
        b = M[name]; c = b['t']; Q = b['world']; T = b['tris']
        if shift is not None:   # turn the ball about its middle (a trial's turn), rest places turned with it
            Q = (Q - c) @ shift[name].T + c
        others = [(v['world'], v['tris']) for k, v in M.items() if k != name]
        who = disc.zbuf(others + [(Q, T)], c[0], c[1], half, pxm); open_ = who == len(others)
        # the ball's own lum at every px: draw again, the ball alone, carrying uv
        X = (Q[:, 0] - c[0] + half) * pxm; Y = (c[1] + half - Q[:, 1]) * pxm; Z = Q[:, 2]; zb = np.full((n, n), -1e9); lum = np.full((n, n), 255.0)
        for t in T:
            xs = X[t]; ys = Y[t]; zs = Z[t]; xa, xb = int(max(np.floor(xs.min()), 0)), int(min(np.ceil(xs.max()), n - 1)); ya, yb = int(max(np.floor(ys.min()), 0)), int(min(np.ceil(ys.max()), n - 1))
            if xb < xa or yb < ya: continue
            d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
            if abs(d) < 1e-12: continue
            gx, gy = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
            l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d; l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d; l2 = 1 - l0 - l1
            m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); zz = l0 * zs[0] + l1 * zs[1] + l2 * zs[2]; sub = zb[ya:yb + 1, xa:xb + 1]; m &= zz > sub
            if not m.any(): continue
            sub[m] = zz[m]; u = l0 * UV[t[0], 0] + l1 * UV[t[1], 0] + l2 * UV[t[2], 0]; v = l0 * UV[t[0], 1] + l1 * UV[t[1], 1] + l2 * UV[t[2], 1]
            px = np.clip((u * ww).astype(int), 0, ww - 1); py = np.clip((v * hh).astype(int), 0, hh - 1); lum[ya:yb + 1, xa:xb + 1][m] = (img[py, px] @ LUM)[m]
        v = lum[open_]; lo = v.min(); p85 = np.percentile(v, 85); thr = lo + 0.45 * (p85 - lo); dark = (lum < thr) & open_
        yy, xx = np.nonzero(dark); oy, ox = np.nonzero(open_); f = lambda a: (c[0] - half + (a + .5) / pxm) * 1e3; fy = lambda a: (c[1] + half - (a + .5) / pxm) * 1e3
        res[name] = dict(darkX=f(xx.mean()), darkY=fy(yy.mean()), openX=f(ox.mean()), openY=fy(oy.mean()), darkFrom=f(xx.min()), darkTo=f(xx.max()), darkYFrom=fy(yy.max()), darkYTo=fy(yy.min()), thr=thr, lo=lo, p85=p85, openPx=int(open_.sum()), darkPx=int(dark.sum()))
        ys_ = np.nonzero(open_.any(1))[0]; sh = []
        for y in ((ys_.min() + ys_.max()) // 2, int(round(oy.mean()))):
            xs_ = np.nonzero(open_[y])[0]; dx = np.nonzero(dark[y])[0]; mid = (dx.min() + dx.max()) / 2; sh.append('share %.3f (width %.2f, disc on the row %.2f, from %.2f to %.2f)' % ((mid - xs_.min()) / (xs_.max() - xs_.min() + 1), (xs_.max() - xs_.min() + 1) / pxm * 1e3, (dx.max() - dx.min() + 1) / pxm * 1e3, f(dx.min()), f(dx.max())))
        xs_ = np.nonzero(open_.any(0))[0]; sh.append('whole mask %.3f' % ((xx.mean() - xs_.min()) / (xs_.max() - xs_.min() + 1))); print('   rows:', ' | '.join(sh))
        print(src.split('/')[-1], 'picture-left' if c[0] < 0 else 'picture-right', name, 'dark under Lum %.0f (lo %.0f, p85 %.0f) | dark\'s weight middle x %.2f y %.2f | open\'s weight middle x %.2f y %.2f | dark x %.2f to %.2f, y %.2f to %.2f | open px %d dark px %d' % (thr, lo, p85, res[name]['darkX'], res[name]['darkY'], res[name]['openX'], res[name]['openY'], res[name]['darkFrom'], res[name]['darkTo'], res[name]['darkYFrom'], res[name]['darkYTo'], res[name]['openPx'], res[name]['darkPx']), flush=True)
    return res
if __name__ == '__main__':
    for s in sys.argv[1:]: run(s)
