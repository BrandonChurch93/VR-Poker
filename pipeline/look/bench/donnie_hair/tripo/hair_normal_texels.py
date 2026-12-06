"""Read the normal picture's texels under the hair rows of a head file, and write a trial copy with the steep ones laid flat.

  python3 -B hair_normal_texels.py <head glb> [--zmax 0.5] [--grow 1] [--all] [--clamp Z] [--rows r,..] [--ease N] [--out trial.glb] [--patch texels.npz] [--json counts.json] [--png map.png]

The head's material has one colour and one normal picture; the hair is the rows whose three points are all _PART 6.
A texel is "steep" when the z of its decoded normal (rgb / 127.5 - 1, made unit) is under --zmax: the row's own normal
is turned by more than acos(zmax) there. Only texels under hair rows and under NO other row are counted and changed.
--grow adds the hair texels within that many texels of a steep one (the game reads the picture with a linear filter).
--all lays every hair-only texel flat. --clamp Z does not lay flat: every hair-only texel whose z is under Z has its
normal tilted back toward the row's own until its z is Z (the direction of the tilt kept), the others untouched.
The trial copy carries the new picture as a new view at the file's end (the old
bytes stay); it is a trial, not a bound file. The patch lists the texels (row, column in the picture, top row first)
and their new values, so the head's builder can write them in his own picture."""
import sys, io, json, argparse, hashlib, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ears_tripo'))
import ear_glbio as g

def cover(UV, T, rows, S, slack=0.02):
    m = np.zeros((S, S), bool)
    for r in rows:
        uv = UV[T[r]] * S
        x0 = int(max(np.floor(uv[:, 0].min()), 0)); x1 = int(min(np.ceil(uv[:, 0].max()), S - 1)); y0 = int(max(np.floor(uv[:, 1].min()), 0)); y1 = int(min(np.ceil(uv[:, 1].max()), S - 1))
        d = (uv[1, 1] - uv[2, 1]) * (uv[0, 0] - uv[2, 0]) + (uv[2, 0] - uv[1, 0]) * (uv[0, 1] - uv[2, 1])
        if abs(d) < 1e-12 or x1 < x0 or y1 < y0: continue
        gy, gx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; gx = gx + 0.5; gy = gy + 0.5
        w0 = ((uv[1, 1] - uv[2, 1]) * (gx - uv[2, 0]) + (uv[2, 0] - uv[1, 0]) * (gy - uv[2, 1])) / d
        w1 = ((uv[2, 1] - uv[0, 1]) * (gx - uv[2, 0]) + (uv[0, 0] - uv[2, 0]) * (gy - uv[2, 1])) / d
        m[y0:y1 + 1, x0:x1 + 1] |= (w0 >= -slack) & (w1 >= -slack) & (1 - w0 - w1 >= -slack)
    return m

def grow(m, n):
    for _ in range(n):
        q = m.copy(); q[1:] |= m[:-1]; q[:-1] |= m[1:]; q[:, 1:] |= m[:, :-1]; q[:, :-1] |= m[:, 1:]; m = q
    return m

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('glb'); ap.add_argument('--zmax', type=float, default=0.5); ap.add_argument('--grow', type=int, default=1)
    ap.add_argument('--all', action='store_true'); ap.add_argument('--clamp', type=float, default=0.0); ap.add_argument('--hairPart', type=int, default=6); ap.add_argument('--hairMesh', default='')        # --hairMesh hair: a file whose hair is a draw of its own with its own pictures (the film head): every row of it is hair
    ap.add_argument('--ease', type=int, default=0); ap.add_argument('--rows', default='')        # only the texels under these rows of the draw (and under no row that is not hair) are counted and changed
    ap.add_argument('--out'); ap.add_argument('--patch'); ap.add_argument('--json'); ap.add_argument('--png')
    a = ap.parse_args()
    J, B = g.load(a.glb); M = g.read_mesh(J, B, a.hairMesh or 'head'); T = M['T']; UV = M['UV']; part = np.full(len(M['P']), a.hairPart) if a.hairMesh else M['part'].ravel()
    mat = J['materials'][g.mesh(J, B, a.hairMesh or 'head')[1]['material']]; ni = J['textures'][mat['normalTexture']['index']]['source']
    v = J['bufferViews'][J['images'][ni]['bufferView']]; raw = bytes(B[v['byteOffset']:v['byteOffset'] + v['byteLength']])
    im = Image.open(io.BytesIO(raw)); mode = im.mode; N = np.asarray(im.convert('RGB')).copy(); S = N.shape[0]
    hair = np.where((part[T] == a.hairPart).all(1))[0]; other = np.where(~(part[T] == a.hairPart).all(1))[0]
    mh = cover(UV, T, hair, S); mo = cover(UV, T, other, S); own = mh & ~mo
    own_all = own.copy()
    if a.rows: own &= cover(UV, T, [int(v) for v in a.rows.split(',')], S)
    n = N.astype(float) / 127.5 - 1; z = n[..., 2] / np.maximum(np.linalg.norm(n, axis=2), 1e-9)
    steep = own & (z < a.zmax); sel = own.copy() if a.all else (grow(steep, a.grow) & own)
    out = {'file': os.path.basename(a.glb), 'sha256': hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), 'picture': J['images'][ni].get('name'), 'size': S, 'mode': mode,
           'texels_under_hair_rows': int(mh.sum()), 'of_them_under_another_row_too': int((mh & mo).sum()), 'hair_only': int(own.sum()),
           'z_5_mid_95': [round(float(q), 3) for q in np.percentile(z[own], [5, 50, 95])],
           'z_over_0.98': int((own & (z > 0.98)).sum()), 'share_z_over_0.98': round(float((own & (z > 0.98)).sum()) / max(int(own.sum()), 1), 4), 'share_z_under_0.85': round(float((own & (z < 0.85)).sum()) / max(int(own.sum()), 1), 4),
           'z_under_0.5': int((own & (z < 0.5)).sum()), 'z_under_0.2': int((own & (z < 0.2)).sum()), 'z_under_0': int((own & (z < 0)).sum()),
           'rowsNamed': a.rows or None, 'zmax': a.zmax, 'grow': a.grow, 'all': bool(a.all), 'steep': int(steep.sum()), 'laid_flat': int(sel.sum())}
    if a.out or a.patch:
        N2 = N.copy()
        if a.clamp > 0:
            u = n / np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-9); sel = own & (u[..., 2] < a.clamp)
            xy = u[..., :2]; l = np.maximum(np.linalg.norm(xy, axis=2, keepdims=True), 1e-9); c = np.concatenate([xy / l * np.sqrt(1 - a.clamp ** 2), np.full(l.shape, a.clamp)], axis=2)
            N2[sel] = np.clip(np.round((c[sel] + 1) * 127.5), 0, 255).astype(np.uint8); out['clamp'] = a.clamp; out['laid_flat'] = 0; out['tilted_back'] = int(sel.sum())
        else: N2[sel] = (128, 128, 255)
        if a.ease > 0 and not a.clamp:        # the border eased: hair-only texels up to --ease texels outside the laid set are turned part of the way to flat (nearest ring most)
            ring_prev = sel.copy(); eased = np.zeros_like(sel); u = n / np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-9)
            for k in range(1, a.ease + 1):
                ring = grow(ring_prev, 1) & ~ring_prev & own_all; w = 1 - k / (a.ease + 1.0)
                c = u[ring] * (1 - w) + np.array([0, 0, 1.0]) * w; c /= np.maximum(np.linalg.norm(c, axis=1, keepdims=True), 1e-9)
                N2[ring] = np.clip(np.round((c + 1) * 127.5), 0, 255).astype(np.uint8); eased |= ring; ring_prev = grow(ring_prev, 1)
            out['ease'] = a.ease; out['eased_texels'] = int(eased.sum()); sel = sel | eased
        yy, xx = np.where(sel)
        if a.patch: np.savez_compressed(a.patch, texel_row=yy.astype(np.int32), texel_col=xx.astype(np.int32), was=N[sel], to=N2[sel], size=np.int32(S))
        if a.out:
            bio = io.BytesIO(); Image.fromarray(N2).save(bio, 'PNG', optimize=True); png = bio.getvalue()
            B = bytearray(B) + b'\x00' * ((-len(B)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B), 'byteLength': len(png)}); B.extend(png)
            J['images'][ni]['bufferView'] = len(J['bufferViews']) - 1; g.save(a.out, J, B)
            out['trial'] = os.path.basename(a.out); out['trial_sha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['trial_bytes'] = os.path.getsize(a.out)
    if a.png:
        C = N.copy(); C[~mh] = C[~mh] // 4; C[sel] = (255, 255, 0); C[steep] = (255, 0, 0); Image.fromarray(C).save(a.png)
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
