"""How far the stored normal texels under named rows lean (B1987 (1), Vince's lump): a reading of files; nothing is made.

  python3 -B row_normal_lean.py --heads 'name=head.glb[,...]' --rows r,r,.. --json out.json [--mesh head] [--over 30]

For each head and each named row of the --mesh draw: its points and their parts; the texels of the normal picture whose middles lie under the row in TEXCOORD_0
(their number and box); the LEAN of each such texel: the angle between the stored normal (rgb / 127.5 - 1, made unit) and the flat normal 0, 0, 1 of the row's
own frame, so 0 is a texel that changes nothing; told: mean, greatest, and how many lean more than --over degrees. Beside: the angle between the row's flat
face and each of its three points' normals (how far the row lies off the shading its points give it), and the row's area in mm2 with its texels a mm
(the square root of texels over area).
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def tri_texels(uv, S):
    p = uv * S; x0, y0 = np.floor(p.min(0)).astype(int); x1, y1 = np.ceil(p.max(0)).astype(int); xs, ys = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); q = np.stack([xs.ravel() + .5, ys.ravel() + .5], 1)
    a, b, c = p; d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if abs(d) < 1e-12: return np.zeros((0, 2), int)
    w0 = ((b[1] - c[1]) * (q[:, 0] - c[0]) + (c[0] - b[0]) * (q[:, 1] - c[1])) / d; w1 = ((c[1] - a[1]) * (q[:, 0] - c[0]) + (a[0] - c[0]) * (q[:, 1] - c[1])) / d; k = (w0 >= 0) & (w1 >= 0) & (1 - w0 - w1 >= 0); return q[k].astype(int)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--heads', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--over', type=float, default=30)
    a = ap.parse_args(); rows = [int(r) for r in a.rows.split(',')]; out = {'tool': 'pipeline/look/bench/donnie_hair/tools/row_normal_lean.py', 'rows': rows, 'overDeg': a.over, 'heads': {}}
    for s in a.heads.split(','):
        n, f = s.split('=', 1); J, B = g.load(f); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); T = M['T']; P = M['P'].astype(float); mat = J['materials'][pr['material']]; im = J['images'][J['textures'][mat['normalTexture']['index']]['source']]; v = J['bufferViews'][im['bufferView']]
        N = np.asarray(Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB')).astype(float); S = N.shape[0]; unit = 1000 if np.ptp(P, axis=0).max() < 5 else 1
        e = {'file': os.path.basename(f), 'sha256': hashlib.sha256(open(f, 'rb').read()).hexdigest(), 'rowsOfTheDraw': int(len(T)), 'points': int(len(P)), 'normalPicture': {'name': im.get('name'), 'side': S}, 'rows': []}
        for r in rows:
            if r >= len(T): continue
            t = T[r]; tx = tri_texels(M['UV'][t].astype(float), S); fn = np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]]); area = float(np.linalg.norm(fn)) / 2 * unit * unit; fn = fn / np.linalg.norm(fn); vn = M['N'][t].astype(float); vn /= np.linalg.norm(vn, axis=1)[:, None]
            row = {'row': r, 'points': [int(x) for x in t], 'parts': [int(x) for x in M['part'].ravel()[t]], 'texels': int(len(tx)), 'areaMm2': round(area, 2), 'texelsAMm': round(float(np.sqrt(len(tx) / area)), 3) if area > 0 else None, 'faceAgainstPointNormalsDeg': [round(float(x), 1) for x in np.degrees(np.arccos(np.clip(vn @ fn, -1, 1)))]}
            if len(tx):
                c = N[np.clip(tx[:, 1], 0, S - 1), np.clip(tx[:, 0], 0, S - 1)] / 127.5 - 1; c /= np.linalg.norm(c, axis=1)[:, None]; lean = np.degrees(np.arccos(np.clip(c[:, 2], -1, 1)))
                row.update({'texelBox': [int(x) for x in tx.min(0)] + [int(x) + 1 for x in tx.max(0)], 'leanMeanDeg': round(float(lean.mean()), 1), 'leanGreatestDeg': round(float(lean.max()), 1), 'texelsLeaningOver': int((lean > a.over).sum()), 'meanStoredNormal_xyz': [round(float(x), 3) for x in c.mean(0)]})
            e['rows'].append(row); print(n, {k: row[k] for k in row if k not in ('points', 'parts', 'texelBox')})
        out['heads'][n] = e
    json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
