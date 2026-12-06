"""What a roughness picture for a head would cost (B1800 (5)), and whether a picture the head already loads has a channel to spare.

  python3 -B rough_picture_cost.py --head head.glb --json out.json [--sides 256,512] [--hair 0.86,1.0] [--skin 0.72] [--outDir /tmp/x]

For each picture in the file: its mode, side, bytes in the file, and each channel's least and greatest value (a channel that is one value all over is spare).
For each side: a two-value roughness picture is made (green = roughness as glTF reads it; the texels under the hair's rows, all points _PART 6, take the
hair's value, all others the skin's; red and blue 0), saved as an optimised PNG, and its bytes on disk told. That is the least such a picture costs; a
painted one costs more. On the card: side x side x 4 bytes (the game loads PNG pictures as 8-bit RGBA), and with all the smaller levels.
Nothing is put into any head file.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--json'); ap.add_argument('--sides', default='256,512'); ap.add_argument('--hair', default='0.86,1.0'); ap.add_argument('--skin', type=float, default=0.72); ap.add_argument('--outDir', default='/tmp'); a = ap.parse_args()
    J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); T = M['T']; UV = M['UV']; part = M['part'].ravel().round().astype(int); hair = (part[T] == 6).all(1)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rough_picture_cost.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'picturesTheHeadLoads': [], 'roughnessPicture': []}
    for im in J['images']:
        v = J['bufferViews'][im['bufferView']]; o = v.get('byteOffset', 0); I = Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']]))); A = np.asarray(I); A = A[..., None] if A.ndim == 2 else A
        out['picturesTheHeadLoads'].append({'name': im.get('name'), 'mode': I.mode, 'side': list(I.size), 'bytesInTheFile': v['byteLength'], 'channels_least_greatest': [[int(A[..., c].min()), int(A[..., c].max())] for c in range(A.shape[2])], 'channelsOfOneValue': int(sum(A[..., c].min() == A[..., c].max() for c in range(A.shape[2])))})
    for S in [int(x) for x in a.sides.split(',')]:
        for hv in [float(x) for x in a.hair.split(',')]:
            A = np.zeros((S, S, 3), np.uint8); A[..., 1] = round(a.skin * 255); n = 0
            for r in np.where(hair)[0]:
                xs, ys, w = raster(UV[T[r]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S); A[ys[ok], xs[ok], 1] = round(hv * 255)
            p = os.path.join(a.outDir, 'rough.%d.%s.png' % (S, str(hv).replace('.', ''))); Image.fromarray(A).save(p, optimize=True)
            out['roughnessPicture'].append({'side': S, 'skin': a.skin, 'hair': hv, 'hairTexels': int((A[..., 1] != round(a.skin * 255)).sum()), 'bytesOnDiskPng': os.path.getsize(p), 'bytesOnTheCard_level0_rgba8': S * S * 4, 'bytesOnTheCard_withAllLevels': int(sum((S >> k) * (S >> k) * 4 for k in range(int(np.log2(S)) + 1)))})
    if a.json: open(a.json, 'w').write(json.dumps(out, indent=1))
    print(json.dumps(out))

if __name__ == '__main__': main()
