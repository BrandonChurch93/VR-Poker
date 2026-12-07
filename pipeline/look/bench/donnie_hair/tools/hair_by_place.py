"""Two trials by the PLACE of the hair on Donnie's head (B2007 (2)); trial copies only, nothing is bound, no draw, point, row or unwrapping changes.

  R1  python3 -B hair_by_place.py --head head.glb --roughIn two_values.png --roughOut r1.png --json out.json [--low 0.80]
  R2  python3 -B hair_by_place.py --head head.glb --leanOut trial.glb --json out.json [--lean 0.35]

Places are in the head file's own frame, metres: x to his left, y up, z forward (Donnie's hair: x -0.127..0.127, y -0.162..0.176, z -0.256..0.019).
ramp(v; a -> b) is 0 at a, 1 at b, straight between, held outside.
R1, a roughness picture: every HAIR texel of --roughIn (green 255; the other texels are left as they are) takes green = 255 x (low + (1 - low) x F), where
  F = ramp(z; -0.11 -> -0.06) x ramp(y; 0.04 -> 0.07)      (1 on the roll and the fringe: the front top; 0 on the side and back hair)
and the texel's place is that of its middle on the row of the draw `head` that covers it in TEXCOORD_0 (a hair texel under no row keeps 255). Told: how many
hair texels stand at 1.0, at --low and between; the PNG's bytes.
R2, a point row _FLOWLEAN (one number a point; tools/game_three_views.mjs --strandTile reads it as the weight of the tile's lean; 1 where the row is absent):
  lean = 1 - (1 - L) x S,  S = (1 - ramp(y; 0.075 -> 0.095)) x ramp(z; -0.21 -> -0.19) x ramp(|x|; 0.06 -> 0.08)
(S is 1 on the sideburn and over the ear: the hair on the head's sides below the temple's height and forward of the back; 0 on the roll, the fringe, the crown
and the back). L is --lean. Points that are not hair take 1. Told: how many hair points stand at L, at 1 and between; the row's bytes as written (float32 on
all points) and RECKONED as one byte on the hair points alone.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
ramp = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1)
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()

def places(M, S):
    P = M['P']; T = M['T']; UV = M['UV']; place = np.full((S, S, 3), np.nan)
    for r in range(len(T)):
        p = UV[T[r]] * S; x0, y0 = np.floor(p.min(0)).astype(int); x1, y1 = np.ceil(p.max(0)).astype(int)
        xs, ys = np.meshgrid(np.arange(max(x0, 0), min(x1 + 1, S)), np.arange(max(y0, 0), min(y1 + 1, S))); q = np.stack([xs.ravel() + .5, ys.ravel() + .5], 1); a, b, c = p; d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-12 or not len(q): continue
        w0 = ((b[1] - c[1]) * (q[:, 0] - c[0]) + (c[0] - b[0]) * (q[:, 1] - c[1])) / d; w1 = ((c[1] - a[1]) * (q[:, 0] - c[0]) + (a[0] - c[0]) * (q[:, 1] - c[1])) / d; w = np.stack([w0, w1, 1 - w0 - w1], 1); k = (w >= -1e-6).all(1)
        place[q[k, 1].astype(int), q[k, 0].astype(int)] = w[k] @ P[T[r]]
    return place

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True); ap.add_argument('--roughIn'); ap.add_argument('--roughOut'); ap.add_argument('--low', type=float, default=0.80); ap.add_argument('--leanOut'); ap.add_argument('--lean', type=float, default=0.35); ap.add_argument('--hair', type=int, default=6)
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_by_place.py', 'head': os.path.basename(a.head), 'headSha256': sha(a.head)}
    if a.roughOut:
        im = np.asarray(Image.open(a.roughIn).convert('RGB')).copy(); S = im.shape[0]; hair = im[..., 1] == 255; pl = places(M, S); got = hair & ~np.isnan(pl[..., 0]); p = pl[got]
        F = ramp(p[:, 2], -0.11, -0.06) * ramp(p[:, 1], 0.04, 0.07); v = np.round(255 * (a.low + (1 - a.low) * F)).astype(np.uint8); gch = im[..., 1].copy(); gch[got] = v; im[..., 1] = gch
        Image.fromarray(im).save(a.roughOut, optimize=True); lowv = int(round(255 * a.low))
        out['R1'] = {'in': os.path.basename(a.roughIn), 'inSha256': sha(a.roughIn), 'side': S, 'low': a.low, 'hairTexels': int(hair.sum()), 'hairTexelsWithAPlace': int(got.sum()), 'at1.0': int((v == 255).sum()), 'atLow': int((v == lowv).sum()), 'between': int(((v < 255) & (v > lowv)).sum()),
                     'out': os.path.basename(a.roughOut), 'outSha256': sha(a.roughOut), 'outBytes': os.path.getsize(a.roughOut), 'inBytes': os.path.getsize(a.roughIn)}
    if a.leanOut:
        if '_FLOW' not in pr['attributes']: print('STOP: the head carries no point row _FLOW'); sys.exit(2)
        if '_FLOWLEAN' in pr['attributes']: print('STOP: the head carries a point row _FLOWLEAN already'); sys.exit(2)
        P = M['P']; part = M['part'].ravel(); n = len(P); hp = part == a.hair
        S_ = (1 - ramp(P[:, 1], 0.075, 0.095)) * ramp(P[:, 2], -0.21, -0.19) * ramp(np.abs(P[:, 0]), 0.06, 0.08); row = np.ones(n, np.float32); row[hp] = (1 - (1 - a.lean) * S_[hp]).astype(np.float32)
        B2 = bytearray(B); B2 += b'\x00' * ((-len(B2)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': row.nbytes, 'target': 34962}); B2.extend(row.tobytes())
        J['accessors'].append({'bufferView': len(J['bufferViews']) - 1, 'componentType': 5126, 'count': n, 'type': 'SCALAR', 'min': [float(row.min())], 'max': [float(row.max())]}); pr['attributes']['_FLOWLEAN'] = len(J['accessors']) - 1; g.save(a.leanOut, J, B2)
        h = row[hp]; out['R2'] = {'lean': a.lean, 'points': n, 'hairPoints': int(hp.sum()), 'atLean': int((h <= a.lean + 1e-6).sum()), 'at1': int((h >= 1 - 1e-6).sum()), 'between': int(((h > a.lean + 1e-6) & (h < 1 - 1e-6)).sum()),
                              'rowBytes_asWritten_float32OnAllPoints': int(row.nbytes), 'rowBytes_reckoned_oneByteOnTheHairPointsAlone': int(hp.sum()), 'out': os.path.basename(a.leanOut), 'outSha256': sha(a.leanOut), 'outBytes': os.path.getsize(a.leanOut), 'bytesMore': os.path.getsize(a.leanOut) - os.path.getsize(a.head)}
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out))

if __name__ == '__main__': main()
