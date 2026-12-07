"""Why the stored normal texels under named rows lean (B1987 (1), Vince's lump): one reading for each of two causes. Nothing is made.

  python3 -B lump_lean_parts.py --head head.glb --his his.inframe.glb --rows48 rows.json --lump r,r,.. --json out.json [--mesh head] [--edge 0.12]

Every texel of the head's normal picture whose middle lies under a row named in --rows48 (json with "rows") is read, the --lump rows told apart from the rest.
TRIAL A (the bake on a row lying off his surface). At the texel's place on the row (mm): OFF = the distance to the nearest point of Brandon's file (--his, in
the head's frame); SHAPE = the angle between the row's own normal there (its points' normals, weighed) and his nearest point's own normal; HIS = the angle between
the row's own normal and his facing there (his point normal turned by his own normal picture, hairline_island.his_shaded); STORED = the lean of the stored texel
(angle to 0, 0, 1); HELD = the angle between the stored texel, turned into the head by the file's TANGENT (bitangent = normal x tangent times the fourth number),
and his facing at the nearest point. If HELD is small while STORED is large, the texel leans because it holds his facing on a row that lies at an angle to it.
TRIAL B (neighbours' texels bled in). The same texels split: EDGE = a texel whose least weight to a corner of its row is under --edge (it lies by the row's
side, where a neighbour's value could bleed), INSIDE = the rest. If bleeding made the lean, EDGE leans more than INSIDE and its HELD is the worse.
Each number is told as mean, median and greatest, with the count of texels.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from hairline_island import his_shaded
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-30)
ang = lambda a, b: np.degrees(np.arccos(np.clip((a * b).sum(-1), -1, 1)))

def tri_texels(uv, S):
    p = uv * S; x0, y0 = np.floor(p.min(0)).astype(int); x1, y1 = np.ceil(p.max(0)).astype(int); xs, ys = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); q = np.stack([xs.ravel() + .5, ys.ravel() + .5], 1)
    a, b, c = p; d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if abs(d) < 1e-12: return np.zeros((0, 2), int), np.zeros((0, 3))
    w0 = ((b[1] - c[1]) * (q[:, 0] - c[0]) + (c[0] - b[0]) * (q[:, 1] - c[1])) / d; w1 = ((c[1] - a[1]) * (q[:, 0] - c[0]) + (a[0] - c[0]) * (q[:, 1] - c[1])) / d; w = np.stack([w0, w1, 1 - w0 - w1], 1); k = (w >= 0).all(1); return q[k].astype(int), w[k]

def picture(J, B, tex):
    im = J['images'][J['textures'][tex['index']]['source']]; v = J['bufferViews'][im['bufferView']]; return np.asarray(Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB')).astype(float)

def tell(x): return {'n': int(len(x)), 'mean': round(float(np.mean(x)), 2), 'median': round(float(np.median(x)), 2), 'greatest': round(float(np.max(x)), 2)} if len(x) else {'n': 0}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--his', required=True); ap.add_argument('--rows48', required=True); ap.add_argument('--lump', required=True); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--edge', type=float, default=0.12)
    a = ap.parse_args(); rows = [int(r) for r in json.load(open(a.rows48))['rows']]; lump = [int(r) for r in a.lump.split(',')]
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); T = M['T']; P = M['P'].astype(float); Nv = unit(M['N'].astype(float)); tan = np.asarray(g.acc(J, B, pr['attributes']['TANGENT'])).astype(float); Npic = picture(J, B, J['materials'][pr['material']]['normalTexture']); S = Npic.shape[0]
    Jh, Bh = g.load(a.his); mh, ph = g.mesh(Jh, Bh, Jh['meshes'][0]['name']); H = g.read_mesh(Jh, Bh, Jh['meshes'][0]['name']); Ph = H['P'].astype(float); Nh = unit(H['N'].astype(float)); lo = P[T[rows]].reshape(-1, 3).min(0) - 0.015; hi = P[T[rows]].reshape(-1, 3).max(0) + 0.015; near = np.where(((Ph >= lo) & (Ph <= hi)).all(1))[0]; inNear = np.zeros(len(Ph), bool); inNear[near] = True
    Th = H['T'][inNear[H['T']].any(1)]; HS = his_shaded(Ph, Nh, H['UV'].astype(float), Th, picture(Jh, Bh, Jh['materials'][ph['material']]['normalTexture'])); ok = np.where(inNear & (np.abs(HS).sum(1) > 0))[0]; tree = cKDTree(Ph[ok])
    per = []; allv = {k: [] for k in ('off', 'shape', 'his', 'stored', 'held', 'edge', 'lump')}
    for r in rows:
        t = T[r]; tx, w = tri_texels(M['UV'][t].astype(float), S)
        if not len(tx): per.append({'row': r, 'lump': r in lump, 'texels': 0}); continue
        place = w @ P[t]; No = unit(w @ Nv[t]); Tt = unit(w @ tan[t, :3]); sg = np.sign(w @ tan[t, 3:4]); Bt = np.cross(No, Tt) * sg; c = unit(Npic[np.clip(tx[:, 1], 0, S - 1), np.clip(tx[:, 0], 0, S - 1)] / 127.5 - 1); world = unit(Tt * c[:, 0:1] + Bt * c[:, 1:2] + No * c[:, 2:3])
        d, i = tree.query(place); hn = Nh[ok[i]]; hs = HS[ok[i]]; v = {'off': d * 1000, 'shape': ang(No, hn), 'his': ang(No, hs), 'stored': np.degrees(np.arccos(np.clip(c[:, 2], -1, 1))), 'held': ang(world, hs), 'edge': w.min(1) < a.edge, 'lump': np.full(len(tx), r in lump)}
        for k in allv: allv[k].append(v[k])
        per.append({'row': r, 'lump': r in lump, 'points': [int(x) for x in t], 'texels': int(len(tx)), 'offMm': tell(v['off']), 'shapeDeg': tell(v['shape']), 'hisDeg': tell(v['his']), 'storedDeg': tell(v['stored']), 'heldDeg': tell(v['held']), 'edgeStoredDeg': tell(v['stored'][v['edge']]), 'insideStoredDeg': tell(v['stored'][~v['edge']]), 'edgeHeldDeg': tell(v['held'][v['edge']]), 'insideHeldDeg': tell(v['held'][~v['edge']])})
    A = {k: np.concatenate(x) for k, x in allv.items()}; sets = {'lumpRows': A['lump'], 'otherRows': ~A['lump']}; summ = {}
    for nm, mk in sets.items():
        summ[nm] = {'offMm': tell(A['off'][mk]), 'shapeDeg': tell(A['shape'][mk]), 'hisDeg': tell(A['his'][mk]), 'storedDeg': tell(A['stored'][mk]), 'heldDeg': tell(A['held'][mk]), 'edge': {'storedDeg': tell(A['stored'][mk & A['edge']]), 'heldDeg': tell(A['held'][mk & A['edge']])}, 'inside': {'storedDeg': tell(A['stored'][mk & ~A['edge']]), 'heldDeg': tell(A['held'][mk & ~A['edge']])}}
        print(nm, json.dumps(summ[nm]))
    cc = lambda x, y: round(float(np.corrcoef(x, y)[0, 1]), 3); summ['overAllTexels'] = {'n': int(len(A['off'])), 'storedAgainstHis_r': cc(A['stored'], A['his']), 'storedAgainstShape_r': cc(A['stored'], A['shape']), 'storedAgainstOff_r': cc(A['stored'], A['off'])}; print(json.dumps(summ['overAllTexels']))
    for p_ in per:
        if p_['lump']: print(p_['row'], 'off', p_['offMm'], 'shape', p_['shapeDeg'], 'his', p_['hisDeg'], 'stored', p_['storedDeg'], 'held', p_['heldDeg'])
    sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
    json.dump({'tool': 'pipeline/look/bench/donnie_hair/tools/lump_lean_parts.py', 'head': {'file': os.path.basename(a.head), 'sha256': sha(a.head)}, 'his': {'file': os.path.basename(a.his), 'sha256': sha(a.his), 'pointsNear': int(len(ok))}, 'rowsFile': os.path.basename(a.rows48), 'lumpRows': lump, 'edgeWeight': a.edge, 'normalPictureSide': S, 'summary': summ, 'rows': per}, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
