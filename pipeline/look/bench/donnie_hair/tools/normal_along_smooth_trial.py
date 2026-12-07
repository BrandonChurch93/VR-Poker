"""ONE CAUSE, a trial copy (B2251 (3) and (4), Donnie: the beads low in the stem): the stored-normal texels under a named list of rows evened ALONG the strand
lines and left as they are ACROSS them. Nothing is bound; no point, row, colour texel, roughness texel or unwrapping changes.

  python3 -B normal_along_smooth_trial.py --head head.glb --rowsJson made.json --along 2.5 [--way flow|picture] [--broad 4] [--out trial.glb] --json out.json [--mesh head] [--hair 6]

--rowsJson: a json of tools/dent_px_whose.py (its `rows`, each with its three `points`). The normal picture is the material's normalTexture on coordinate set 0.
THE WAY at each texel under the rows:
  --way flow (as when not given): the level line of the point row `_FLOW` (the page's across-strand distance c) on the texel's own row, laid into the picture by the
      row's own unwrapping (the page's tile lines run along it).
  --way picture: the weaker axis of the slopes of the stored normals' first two numbers, gathered with a bell of --broad texels over the hair's texels (the stored
      bands' own way).
WHAT: each such texel takes the mean of the stored normals (as vectors) read at steps of half a texel along a straight line through it on that way, weighed by a
bell of --along texels (out to three bells), only where the step falls on a texel under an all-hair row (_PART --hair at all three corners); made one long again.
TOLD: the texels set, how far each normal turned (degrees: mean, middle, most), the share of the steps that fell off the hair, and over the set texels the stored
normals' step along the way over their step across it, before and after (one texel apart, first two numbers). Without --out nothing is written but the json.

--picture colour (added for SB2 by parts, the plain light's share): the SAME evening laid on the COLOUR picture (baseColorTexture, coordinate set 0) instead of the
normal picture: each texel under the rows takes the bell's mean of the colour's own 8-bit values along the way (no making long, they are not vectors); the normal
picture is then left as it is. TOLD in place of the turn: how far each texel's colour moved (8-bit levels, the largest of its three numbers: mean, middle, most);
the steps along and across are of red and green. The colour picture is written back as PNG. Without --picture the tool does what it did.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
import scipy.ndimage as nd
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def take(A, x, y):
    """A read between its texels at index places x, y (texel i's middle at i)"""
    return np.stack([nd.map_coordinates(A[..., k], [y, x], order=1, mode='nearest') for k in range(A.shape[-1])], -1)

def steps(V, own, d):
    yy, xx = np.nonzero(own); x = xx.astype(float); y = yy.astype(float); dx, dy = d[own][:, 0], d[own][:, 1]
    al = np.abs(take(V, x + 0.5 * dx, y + 0.5 * dy) - take(V, x - 0.5 * dx, y - 0.5 * dy))[:, :2].sum(1); ac = np.abs(take(V, x - 0.5 * dy, y + 0.5 * dx) - take(V, x + 0.5 * dy, y - 0.5 * dx))[:, :2].sum(1)
    return round(float(al.mean() / max(ac.mean(), 1e-12)), 4), round(float(al.mean()), 5), round(float(ac.mean()), 5)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rowsJson', required=True); ap.add_argument('--along', type=float, required=True); ap.add_argument('--way', default='flow', choices=['flow', 'picture'])
    ap.add_argument('--broad', type=float, default=4.0); ap.add_argument('--out'); ap.add_argument('--json', required=True); ap.add_argument('--mesh', default='head'); ap.add_argument('--hair', type=int, default=6); ap.add_argument('--picture', default='normal', choices=['normal', 'colour']); a = ap.parse_args(); col = a.picture == 'colour'
    sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); T = M['T']; part = M['part'].ravel(); UV = M['UV'].astype(float)
    mat = J['materials'][pr['material']]; Vw = J['bufferViews']; raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in Vw]; tx = mat['pbrMetallicRoughness']['baseColorTexture'] if col else mat['normalTexture']; ni = J['images'][J['textures'][tx['index']]['source']]
    assert tx.get('texCoord', 0) == 0, 'the picture is not on coordinate set 0'
    Nn = np.asarray(Image.open(io.BytesIO(raws[ni['bufferView']])).convert('RGB')); h, w = Nn.shape[:2]; V = Nn.astype(float) / 255.0 if col else Nn.astype(float) / 255.0 * 2.0 - 1.0
    if not col: V /= np.maximum(np.linalg.norm(V, axis=2, keepdims=True), 1e-9)
    rows = json.load(open(a.rowsJson))['rows']; q_ = lambda i: (float(UV[i, 0] * w - 0.5), float(UV[i, 1] * h - 0.5))
    hk = Image.new('L', (w, h), 0); dh = ImageDraw.Draw(hk)
    for t in T[(part[T] == a.hair).all(1)]: dh.polygon([q_(i) for i in t], fill=255, outline=255)
    hairTex = np.asarray(hk) > 0; own = np.zeros((h, w), bool); d = np.zeros((h, w, 2)); noWay = 0
    if a.way == 'flow':
        assert '_FLOW' in pr['attributes'], 'the head carries no point row _FLOW'; c = g.acc(J, B, pr['attributes']['_FLOW']).astype(np.float64).ravel()
    for r in rows:
        p = [int(i) for i in r['points']]; mk = Image.new('L', (w, h), 0); ImageDraw.Draw(mk).polygon([q_(i) for i in p], fill=255, outline=255); m = np.asarray(mk) > 0; own |= m
        if a.way == 'flow':
            q = np.array([q_(i) for i in p]); A = np.array([q[1] - q[0], q[2] - q[0]]); det = A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0]
            if abs(det) < 1e-12: noWay += 1; continue
            gc = np.linalg.solve(A, np.array([c[p[1]] - c[p[0]], c[p[2]] - c[p[0]]])); n_ = np.hypot(gc[0], gc[1])
            if n_ < 1e-12: noWay += 1; continue
            d[m] = (-gc[1] / n_, gc[0] / n_)
    if a.way == 'picture':
        wgt = hairTex.astype(float); jxx = jxy = jyy = 0
        for k in (0, 1):
            gx = nd.gaussian_filter(V[..., k], 1.0, order=(0, 1)); gy = nd.gaussian_filter(V[..., k], 1.0, order=(1, 0)); jxx = jxx + nd.gaussian_filter(gx * gx * wgt, a.broad); jxy = jxy + nd.gaussian_filter(gx * gy * wgt, a.broad); jyy = jyy + nd.gaussian_filter(gy * gy * wgt, a.broad)
        th = 0.5 * np.arctan2(2 * jxy, jxx - jyy); d = np.stack([-np.sin(th), np.cos(th)], -1)      # (cos th, sin th) is the stronger axis (across the bands); the way is square to it
    has = own & (np.hypot(d[..., 0], d[..., 1]) > 0.5); yy, xx = np.nonzero(has); x = xx.astype(float); y = yy.astype(float); dx, dy = d[has][:, 0], d[has][:, 1]
    acc = np.zeros((len(x), 3)); wsum = np.zeros(len(x)); off = 0; tried = 0; hf = hairTex.astype(float)[..., None]
    for s in np.arange(-3 * a.along, 3 * a.along + 1e-9, 0.5):
        wt = np.exp(-0.5 * (s / max(a.along, 1e-9)) ** 2); px = x + s * dx; py = y + s * dy; ok = (take(hf, px, py)[:, 0] > 0.999) | (s == 0); tried += len(x); off += int((~ok).sum())
        acc += take(V, px, py) * (wt * ok)[:, None]; wsum += wt * ok
    new = acc / np.maximum(wsum, 1e-12)[:, None]
    if col: turned = np.abs(new - V[has]).max(1) * 255.0
    else: new /= np.maximum(np.linalg.norm(new, axis=1, keepdims=True), 1e-12); turned = np.degrees(np.arccos(np.clip((new * V[has]).sum(1), -1, 1)))
    V2 = V.copy(); V2[has] = new; N2 = Nn.copy(); N2[has] = np.clip(np.round((new if col else new * 0.5 + 0.5) * 255.0), 0, 255).astype(np.uint8)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/normal_along_smooth_trial.py', 'head': os.path.basename(a.head), 'headSha256': sha(a.head), 'headBytes': os.path.getsize(a.head), 'rowsJson': os.path.basename(a.rowsJson), 'rows': len(rows),
           ('colourPicture' if col else 'normalPicture'): {'name': ni.get('name'), 'size': [w, h], 'wasStoredAs': ni.get('mimeType')}, 'way': a.way, 'alongBell_texels': a.along, 'broadBell_texels': a.broad if a.way == 'picture' else None, 'rowsWithNoWay': noWay, 'texelsUnderTheRows': int(own.sum()), 'texelsSet': int(has.sum()),
           'texelBox_x0_y0_x1_y1': [int(xx.min()), int(yy.min()), int(xx.max()), int(yy.max())] if len(xx) else None, ('moved_8bitLevels_mean_middle_most' if col else 'turned_deg_mean_middle_most'): [round(float(turned.mean()), 2), round(float(np.median(turned)), 2), round(float(turned.max()), 2)] if len(xx) else None,
           'shareOfStepsOffTheHair': round(off / max(tried, 1), 4), 'stepAlongOverStepAcross_meanAlong_meanAcross': {'before': steps(V, has, d), 'after': steps(V2, has, d)} if len(xx) else None, 'aTrialCopy_boundNowhere': True}
    if a.out:
        bio = io.BytesIO(); Image.fromarray(N2).save(bio, 'PNG'); raws[ni['bufferView']] = bio.getvalue(); ni['mimeType'] = 'image/png'; B2 = bytearray()
        for v, raw in zip(Vw, raws): B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
        g.save(a.out, J, B2); out['out'] = os.path.basename(a.out); out['outSha256'] = sha(a.out); out['outBytes'] = os.path.getsize(a.out); out['theColourPictureIsNowPng' if col else 'theNormalPictureIsNowPng'] = True
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out))

if __name__ == '__main__': main()
