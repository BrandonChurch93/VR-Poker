"""A CAUSE TEST's tool (Donnie, the stem's light at 1x): a still drawn by tools/game_three_views.mjs with one camera is laid into the frame of another camera that stands
at the SAME place (another aim, another angle), so that one reader can read both on the same px. Nothing is drawn anew; no head is read.

  python3 -B still_to_other_frame.py --still a.png --place x,y,z --from fov:ax:ay:az --to fov:ax:ay:az --out b.png [--json out.json]

Both cameras are three.js's own (looking at the aim, up 0, 1, 0; fov the upright angle in degrees; the picture's own width and height for both). Every px of --still is
sent along its own ray into the other frame and the px that fall on one px there are averaged (the mean of their r, g, b as stored, not made linear first: the readers
read stored lum). A px of the other frame on which none falls is left black and counted. TOLD: how many px fell on each covered px (mean, least), the covered share.
"""
import sys, json, argparse, hashlib
import numpy as np
from PIL import Image

def frame(place, aim):
    z = place - aim; z /= np.linalg.norm(z); x = np.cross(np.array([0.0, 1.0, 0.0]), z); x /= np.linalg.norm(x); y = np.cross(z, x); return np.stack([x, y, z], 1)   # columns: right, up, back

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--place', required=True); ap.add_argument('--from', dest='src', required=True); ap.add_argument('--to', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json'); a = ap.parse_args()
    im = np.asarray(Image.open(a.still).convert('RGB')).astype(np.float64); H, W = im.shape[:2]; place = np.array([float(v) for v in a.place.split(',')])
    f1 = [float(v) for v in a.src.split(':')]; f2 = [float(v) for v in a.to.split(':')]
    R1 = frame(place, np.array(f1[1:])); R2 = frame(place, np.array(f2[1:])); t1 = np.tan(np.radians(f1[0]) / 2.0); t2 = np.tan(np.radians(f2[0]) / 2.0); asp = W / H
    v, u = np.mgrid[0:H, 0:W]; nx = (u + 0.5) / W * 2.0 - 1.0; ny = 1.0 - (v + 0.5) / H * 2.0
    d = np.stack([nx * t1 * asp, ny * t1, -np.ones_like(nx)], -1).reshape(-1, 3) @ R1.T        # the rays in the world
    c = d @ R2                                                                                 # in the other camera
    ok = c[:, 2] < 0; X = c[:, 0] / -c[:, 2] / (t2 * asp); Y = c[:, 1] / -c[:, 2] / t2
    U = np.floor((X + 1.0) / 2.0 * W).astype(int); V = np.floor((1.0 - Y) / 2.0 * H).astype(int); ok &= (U >= 0) & (U < W) & (V >= 0) & (V < H)
    idx = (V * W + U)[ok]; n = np.bincount(idx, minlength=W * H).astype(np.float64); out = np.zeros((W * H, 3))
    for k in range(3): out[:, k] = np.bincount(idx, weights=im.reshape(-1, 3)[ok, k], minlength=W * H)
    cov = n > 0; out[cov] /= n[cov][:, None]; Image.fromarray(np.clip(np.round(out.reshape(H, W, 3)), 0, 255).astype(np.uint8)).save(a.out)
    ys, xs = np.nonzero(cov.reshape(H, W))
    told = {'tool': 'pipeline/look/bench/donnie_hair/tools/still_to_other_frame.py', 'still': a.still.split('/')[-1], 'stillSha256': hashlib.sha256(open(a.still, 'rb').read()).hexdigest(), 'placeM': place.tolist(), 'from_fov_aim': f1, 'to_fov_aim': f2,
            'pxOfTheStillThatFellInTheOtherFrame': int(ok.sum()), 'coveredPx': int(cov.sum()), 'coveredBox_x0_y0_x1_y1': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'pxFallingOnACoveredPx_mean_least': [round(float(n[cov].mean()), 2), int(n[cov].min())],
            'out': a.out.split('/')[-1], 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest()}
    if a.json: json.dump(told, open(a.json, 'w'), indent=1)
    print(json.dumps(told)[:700])

if __name__ == '__main__': main()
