"""Which rows of an ear piece, in a head file its builder bound, still read their texels from the piece's own tile, and the texel density of those that do not.

    python3 -B ear_tile_rows.py <his bound head.glb> <the piece as he bound it .npz> --tile x0,y0,x1,y1 (px in his picture, y down) [--bar 2.5] [--json out.json]

The piece's rows are the head mesh's rows whose three corners all stand at places of the piece's points (so rows his unwrapping gave duplicate points count).
A row is ON the tile when its three uv fall inside the tile's rectangle. Texels a millimetre: the two stretches of the row's map from the surface (mm) to the
picture (px); `least` is the smaller. Medians are by area. B1331 set 2.5 texels a mm for the rough ear piece.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
src, pre = sys.argv[1:3]; a = sys.argv[3:]; arg = dict(zip(a[0::2], a[1::2])); x0, y0, x1, y1 = [float(v) for v in arg['--tile'].split(',')]; bar = float(arg.get('--bar', 2.5)); J, B = g.load(src); M = g.read_mesh(J, B, 'head'); A = np.load(pre, allow_pickle=True)
pr = [m for m in J['meshes'] if m['name'].startswith('head')][0]['primitives'][0]; im = J['images'][J['textures'][J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bv = J['bufferViews'][im['bufferView']]
import io; from PIL import Image; W, Hh = Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).size
P = M['P']; T = M['T']; UV = g.acc(J, B, pr['attributes']['TEXCOORD_0']).astype(np.float64) * [W, Hh]; side = {bytes(q): int(s) for q, s in zip(A['co'].astype(np.float32), A['side'])}; sd = np.array([side.get(bytes(q), -1) for q in P.astype(np.float32)]); rows = np.nonzero((sd[T] >= 0).all(1))[0]
def dens(t):
    p = P[t].astype(np.float64) * 1000; q = UV[t]; e1 = p[1] - p[0]; e2 = p[2] - p[0]; n = np.cross(e1, e2); ar = np.linalg.norm(n) / 2
    if ar < 1e-9: return 0.0, 0.0, 0.0
    ux = e1 / np.linalg.norm(e1); uy = np.cross(n / np.linalg.norm(n), ux); S = np.array([[e1 @ ux, e2 @ ux], [e1 @ uy, e2 @ uy]]); D = np.array([q[1] - q[0], q[2] - q[0]]).T; s = np.linalg.svd(D @ np.linalg.inv(S), compute_uv=False); return ar, float(s[1]), float(s[0])
def wmed(v, w): o = np.argsort(v); c = np.cumsum(w[o]); return float(v[o][np.searchsorted(c, c[-1] / 2)])
out = dict(tool='ear_tile_rows.py', file=os.path.basename(src), picture=[W, Hh], tilePx=[x0, y0, x1, y1], pieceRows=int(len(rows)), barTexelsAMm=bar, sides={})
for s, nm in ((0, 'hisLeft'), (1, 'hisRight')):
    r = rows[sd[T[rows, 0]] == s]; d = np.array([dens(T[k]) for k in r]); on = np.array([((UV[T[k], 0] >= x0 - 0.5) & (UV[T[k], 0] <= x1 + 0.5) & (UV[T[k], 1] >= y0 - 0.5) & (UV[T[k], 1] <= y1 + 0.5)).all() for k in r]); ok = d[:, 0] > 0; f = lambda m: dict(rows=int(m.sum()), areaMm2=round(float(d[m, 0].sum()), 1), leastTexelsAMm_medianByArea=round(wmed(d[m & ok, 1], d[m & ok, 0]), 2) if (m & ok).any() else None, mostTexelsAMm_medianByArea=round(wmed(d[m & ok, 2], d[m & ok, 0]), 2) if (m & ok).any() else None, shareOfAreaUnderTheBarPct=round(100 * float(d[m & (d[:, 1] < bar), 0].sum()) / max(float(d[m, 0].sum()), 1e-9), 1))
    out['sides'][nm] = dict(rows=int(len(r)), onTheTile=f(on), offTheTile=f(~on), offShareOfAreaPct=round(100 * float(d[~on, 0].sum() / d[:, 0].sum()), 1), all=f(np.ones(len(r), bool)))
print(json.dumps(out))
if '--json' in arg: json.dump(out, open(arg['--json'], 'w'), indent=1)
