"""The angle between two heads' shading normals, px by px, on stills of the game drawn with tools/game_three_views.mjs --part normals (B1977 (2)).

  python3 -B normals_still_angle.py --hisN his.normals.png --thisN this.normals.png --hisLit his.png --thisLit this.png --box x0,y0,x1,y1 --json out.json
        [--skinR 110] [--skinRB 30] [--skinG 90] [--shrink 2]

A normals still: each px's colour as the material wrote it is its shading normal in the camera's frame, n * 0.5 + 0.5 (x to the camera's right, y up, z to the
camera), no light in it. FOUND AT THE FIRST LOOK (the read normals were 0.87 long): the page's Sampler (src/core/sampler.ts) then lays its GRADE on every frame
(the tone curve of config/look.json, gain, lift, saturation, then the sRGB curve), so the still's 8-bit colour is grade(n * 0.5 + 0.5). THIS READER UNDOES IT: the
grade is written here as the Sampler writes it, with --look's numbers; 400,000 unit normals evenly over the sphere are sent through it, and each px takes the
normal whose graded colour is nearest its own (in 8-bit r, g, b). The distance left over is told (mean and 95th hundredth, in 8-bit steps) as the check: near 0
where the px is one surface's normal; large where the smoothing of edges mixed two, or where the undoing does not hold. A px left over by more than --far is
left out and counted. The lit stills are the same frame, same camera, same heads, drawn as the game lights them.
Px measured: the box's px that are hair in BOTH lit stills by row A's rule (tools/seat_hair_light.py: not (r over skinR and r - b over skinRB and g over skinG)),
shrunk by --shrink px: the same px row A's roll is read on.
For each measured px: the unit normal found as above on each still; the angle is that between the two. Told: the mean and the middle angle, the share over 20 and over 45 degrees,
the mean of each still's unit normals (three numbers, and the angle between the two means: which way this head's normals lean from his as a whole), the left-over
distance on each.
"""
import argparse, json, hashlib, os
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree

def grade(c, look):
    """src/core/sampler.ts gradeFragment, linear colour in, 8-bit sRGB out (float)."""
    c = np.maximum(c, 0.0)
    if look.get('toneCurve', 'aces') != 'none':
        IN = np.array([[0.59719, 0.07600, 0.02840], [0.35458, 0.90834, 0.13383], [0.04823, 0.01566, 0.83777]]).T; OUT = np.array([[1.60475, -0.10208, -0.00327], [-0.53108, 1.10813, -0.07276], [-0.07367, -0.00605, 1.07602]]).T
        v = (c * (look['exposure'] / 0.6)) @ IN.T; v = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081); c = np.clip(v @ OUT.T, 0, 1)
    else: c = np.clip(c * look['exposure'], 0, 1)
    g = look['grade']; c = c * np.array(g['gain']) + np.array(g['lift']); l = c @ [0.2126, 0.7152, 0.0722]; c = np.clip(l[:, None] + (c - l[:, None]) * g['saturation'], 0, 1)
    return np.where(c < 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255

def sphere(n):
    i = np.arange(n) + 0.5; z = 1 - 2 * i / n; r = np.sqrt(1 - z * z); t = np.pi * (1 + 5 ** 0.5) * i
    return np.stack([r * np.cos(t), r * np.sin(t), z], 1)

def main():
    ap = argparse.ArgumentParser()
    for k in ('hisN', 'thisN', 'hisLit', 'thisLit', 'box', 'json'): ap.add_argument('--' + k, required=True)
    ap.add_argument('--look', default='/tmp/join/config/look.json'); ap.add_argument('--far', type=float, default=12)
    ap.add_argument('--skinR', type=float, default=110); ap.add_argument('--skinRB', type=float, default=30); ap.add_argument('--skinG', type=float, default=90); ap.add_argument('--shrink', type=int, default=2)
    a = ap.parse_args(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
    def rd(p): return np.asarray(Image.open(p).convert('RGB')).astype(np.float64)[y0:y1, x0:x1]
    def hair(im): return ~((im[..., 0] > a.skinR) & (im[..., 0] - im[..., 2] > a.skinRB) & (im[..., 1] > a.skinG))
    def rec(p):
        r = p + '.record.json'; j = json.load(open(r)) if os.path.exists(r) else {}
        return {'still': os.path.basename(p), 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'head': (j.get('head') or {}).get('file'), 'headSha256': (j.get('head') or {}).get('sha256'), 'tree': j.get('tree') or j.get('gameTree'), 'forward': j.get('headForward') or j.get('forward'), 'lightPartPutOn': (j.get('lightPartPutOn') or {}).get('how')}
    m = hair(rd(a.hisLit)) & hair(rd(a.thisLit))
    if a.shrink: m = ndimage.binary_erosion(m, iterations=a.shrink)
    look = json.load(open(a.look)); N = sphere(400000); tree = cKDTree(grade(N * 0.5 + 0.5, look))
    def undo(p): im = rd(p); d, i = tree.query(im.reshape(-1, 3)); return N[i].reshape(im.shape), d.reshape(im.shape[:2])
    nh, lh = undo(a.hisN); nt, lt = undo(a.thisN)
    short = m & ((lh > a.far) | (lt > a.far)); m = m & ~short
    uh = nh[m]; ut = nt[m]; ang = np.degrees(np.arccos(np.clip((uh * ut).sum(1), -1, 1)))
    mh = uh.mean(0); mt = ut.mean(0); between = float(np.degrees(np.arccos(np.clip(mh @ mt / np.linalg.norm(mh) / np.linalg.norm(mt), -1, 1))))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/normals_still_angle.py', 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'hairPx': 'hair in both lit stills: not (r over %g and r - b over %g and g over %g), shrunk %d px' % (a.skinR, a.skinRB, a.skinG, a.shrink),
           'frame': 'the camera frame: x right, y up, z to the camera', 'hisNormals': rec(a.hisN), 'thisNormals': rec(a.thisN), 'hisLit': rec(a.hisLit), 'thisLit': rec(a.thisLit),
           'pxMeasured': int(m.sum()), 'pxLeftOut_leftOverMoreThan%g' % a.far: int(short.sum()), 'look': {'file': a.look, 'sha256': hashlib.sha256(open(a.look, 'rb').read()).hexdigest(), 'toneCurve': look.get('toneCurve'), 'exposure': look.get('exposure'), 'grade': look.get('grade')},
           'meanAngleDeg': round(float(ang.mean()), 2), 'middleAngleDeg': round(float(np.median(ang)), 2), 'shareOver20Deg': round(float((ang > 20).mean()), 4), 'shareOver45Deg': round(float((ang > 45).mean()), 4),
           'hisMeanUnitNormal_xyz': [round(float(v), 4) for v in mh], 'thisMeanUnitNormal_xyz': [round(float(v), 4) for v in mt], 'angleBetweenTheTwoMeansDeg': round(between, 2),
           'hisLeftOver_mean_p95': [round(float(lh[m].mean()), 2), round(float(np.percentile(lh[m], 95)), 2)], 'thisLeftOver_mean_p95': [round(float(lt[m].mean()), 2), round(float(np.percentile(lt[m], 95)), 2)],
           'hisSpread_meanLengthOfTheMeanNormal': round(float(np.linalg.norm(mh)), 4), 'thisSpread_meanLengthOfTheMeanNormal': round(float(np.linalg.norm(mt)), 4)}
    json.dump(out, open(a.json, 'w'), indent=1); print({k: out[k] for k in out if not isinstance(out[k], dict)})

if __name__ == '__main__': main()
