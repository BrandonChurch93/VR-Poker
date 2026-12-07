"""ONE CAUSE, a trial copy (B2318 (6) and (7), Donnie, the sideburn's SL: thin ruled lines where his file has broad soft locks): a slow LEAN laid into the
stored-normal texels under a named list of rows, across the strand lines, as a wave of the point row `_FLOW` (the page's across-strand distance c). Nothing is
bound; no point, row, colour texel, roughness texel or unwrapping changes; `_FLOW` itself is only read.

  python3 -B normal_lock_band_trial.py --head head.glb --rowsJson made.json --period 5 --lean 10 [--phase 0] [--feather 3] [--out trial.glb] --json out.json [--mesh head] [--hair 6]

--rowsJson: a json whose `rows` each carry their three `points` (as tools/dent_px_whose.py writes). The normal picture is the material's normalTexture on
coordinate set 0, read as the game reads a picture with no stored tangents: its first number along the picture's lines to the right, its second UP the picture.
WHAT: on each texel under the rows, c is laid from the row's three points by the row's own unwrapping; the across-strand way in the picture is c's slope there
(made one long). The stored normal n takes n + tan(lean x sin(2 pi (c / period) + phase) x w) x a, a = that way (second number turned to UP), and is made one
long again. period in mm of c, lean in degrees, w falls to nothing over --feather texels at the border of the texels under the rows.
TOLD: the texels set, c's span over them and the number of waves it holds, texels a wave (the least over the rows), how far the normals turned (degrees: mean,
most), rows with no slope. Without --out nothing is written but the json.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
import scipy.ndimage as nd
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rowsJson', required=True); ap.add_argument('--period', type=float, required=True); ap.add_argument('--lean', type=float, required=True)
    ap.add_argument('--phase', type=float, default=0.0); ap.add_argument('--feather', type=float, default=3.0); ap.add_argument('--out'); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); a = ap.parse_args()
    sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); UV = M['UV'].astype(float)
    mat = J['materials'][pr['material']]; Vw = J['bufferViews']; raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in Vw]; tx = mat['normalTexture']; ni = J['images'][J['textures'][tx['index']]['source']]
    assert tx.get('texCoord', 0) == 0, 'the picture is not on coordinate set 0'; assert '_FLOW' in pr['attributes'], 'the head carries no point row _FLOW'
    c = g.acc(J, B, pr['attributes']['_FLOW']).astype(np.float64).ravel(); Nn = np.asarray(Image.open(io.BytesIO(raws[ni['bufferView']])).convert('RGB')); h, w = Nn.shape[:2]
    V = Nn.astype(float) / 255.0 * 2.0 - 1.0; V /= np.maximum(np.linalg.norm(V, axis=2, keepdims=True), 1e-9)
    rows = json.load(open(a.rowsJson))['rows']; q_ = lambda i: (float(UV[i, 0] * w - 0.5), float(UV[i, 1] * h - 0.5))
    own = np.zeros((h, w), bool); C = np.zeros((h, w)); D = np.zeros((h, w, 2)); noWay = 0; perWave = []; yy0, xx0 = np.mgrid[0:h, 0:w]
    for r in rows:
        p = [int(i) for i in r['points']]; mk = Image.new('L', (w, h), 0); ImageDraw.Draw(mk).polygon([q_(i) for i in p], fill=255, outline=255); m = np.asarray(mk) > 0
        q = np.array([q_(i) for i in p]); A = np.array([q[1] - q[0], q[2] - q[0]]); det = A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0]
        if abs(det) < 1e-12: noWay += 1; continue
        gc = np.linalg.solve(A, np.array([c[p[1]] - c[p[0]], c[p[2]] - c[p[0]]])); n_ = np.hypot(gc[0], gc[1])      # c's slope, metres a texel
        if n_ < 1e-12: noWay += 1; continue
        C[m] = c[p[0]] + (xx0[m] - q[0, 0]) * gc[0] + (yy0[m] - q[0, 1]) * gc[1]; D[m] = (gc[0] / n_, gc[1] / n_); own |= m; perWave.append(a.period / 1000.0 / n_)
    wgt = np.clip(nd.distance_transform_edt(own) / max(a.feather, 1e-9), 0, 1) if a.feather > 0 else own.astype(float)
    yy, xx = np.nonzero(own); th = np.radians(a.lean) * np.sin(2 * np.pi * C[own] / (a.period / 1000.0) + a.phase) * wgt[own]
    new = V[own].copy(); new[:, 0] += np.tan(th) * D[own][:, 0]; new[:, 1] += np.tan(th) * (-D[own][:, 1]); new /= np.maximum(np.linalg.norm(new, axis=1, keepdims=True), 1e-12)
    turned = np.degrees(np.arccos(np.clip((new * V[own]).sum(1), -1, 1))); N2 = Nn.copy(); N2[own] = np.clip(np.round((new * 0.5 + 0.5) * 255.0), 0, 255).astype(np.uint8)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/normal_lock_band_trial.py', 'head': os.path.basename(a.head), 'headSha256': sha(a.head), 'headBytes': os.path.getsize(a.head), 'rowsJson': os.path.basename(a.rowsJson), 'rows': len(rows),
           'normalPicture': {'name': ni.get('name'), 'size': [w, h], 'wasStoredAs': ni.get('mimeType')}, 'period_mm': a.period, 'lean_deg': a.lean, 'phase': a.phase, 'feather_texels': a.feather, 'rowsWithNoSlope': noWay, 'texelsSet': int(own.sum()),
           'texelBox_x0_y0_x1_y1': [int(xx.min()), int(yy.min()), int(xx.max()), int(yy.max())] if len(xx) else None, 'cSpan_mm': [round(float(C[own].min() * 1000), 2), round(float(C[own].max() * 1000), 2)] if len(xx) else None,
           'wavesInTheSpan': round(float((C[own].max() - C[own].min()) * 1000 / a.period), 2) if len(xx) else None, 'texelsAWave_least_middle_most': [round(float(v), 2) for v in (min(perWave), float(np.median(perWave)), max(perWave))] if perWave else None,
           'turned_deg_mean_most': [round(float(turned.mean()), 2), round(float(turned.max()), 2)] if len(xx) else None, 'aTrialCopy_boundNowhere': True}
    if a.out:
        bio = io.BytesIO(); Image.fromarray(N2).save(bio, 'PNG'); raws[ni['bufferView']] = bio.getvalue(); ni['mimeType'] = 'image/png'; B2 = bytearray()
        for v, raw in zip(Vw, raws): B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
        g.save(a.out, J, B2); out['out'] = os.path.basename(a.out); out['outSha256'] = sha(a.out); out['outBytes'] = os.path.getsize(a.out); out['theNormalPictureIsNowPng'] = True
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out))

if __name__ == '__main__': main()
