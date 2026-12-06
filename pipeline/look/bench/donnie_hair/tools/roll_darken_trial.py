"""A trial copy of a rough head whose colour texels under the ROLL's own hair rows alone are made darker by one factor (B1812 (3) / B1840 (1)). Bound nowhere.

  python3 -B roll_darken_trial.py --head head.glb --stills 'rest.png:x0,y0,x1,y1[;toPlayer.png:x0,y0,x1,y1]' --factor 0.98 --out trial.glb --json out.json [--hair 6]

The roll's rows: the all-hair rows (_PART --hair on their three points) that are the nearest front-facing row of at least one px of a named box of a named still,
RECKONED from each still's .record.json as tools/still_rows.py does (the stills must be of a head with the same points and rows as --head). Each colour texel under one
of those rows (its three-cornered place in TEXCOORD_0, edge included) and under no row that is not hair is multiplied by --factor and rounded. Nothing else is changed:
no normal texel, no roughness texel, no point, no row, no picture's size.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import still_rows as sr

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--factor', type=float, required=True); ap.add_argument('--out', required=True); ap.add_argument('--json'); ap.add_argument('--hair', type=int, default=6)
    a = ap.parse_args(); J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); T = M['T']; part = M['part'].ravel(); UV = M['UV'].astype(float); V = J['bufferViews']; allh = (part[T] == a.hair).all(1)
    rows = set(); said = []
    for s in a.stills.split(';'):
        p, b = s.split(':'); box = [int(v) for v in b.split(',')]; rec = json.load(open(p + '.record.json')); ids = sr.raster(sr.stand(M, rec), T, box); t = np.unique(ids[ids >= 0]); t = t[allh[t]]; rows |= set(int(v) for v in t)
        said.append({'still': os.path.basename(p), 'box': box, 'forward': rec['asDrawn']['headsForwardInTheRoom'], 'allHairRowsSeen': int(len(t)), 'pxOfTheBoxOnThem': int(np.isin(ids, t).sum()), 'pxOfTheBox': int(ids.size)})
    rows = np.array(sorted(rows)); raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]; mat = J['materials'][pr['material']]; img = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bi = img['bufferView']
    pic = np.asarray(Image.open(io.BytesIO(raws[bi])).convert('RGB')).copy(); h, w = pic.shape[:2]; mk = Image.new('L', (w, h), 0); d = ImageDraw.Draw(mk); other = Image.new('L', (w, h), 0); d2 = ImageDraw.Draw(other); inroll = np.zeros(len(T), bool); inroll[rows] = True
    for t in range(len(T)):
        if inroll[t] or not allh[t]:
            (d if inroll[t] else d2).polygon([(float(UV[i, 0] * w - 0.5), float(UV[i, 1] * h - 0.5)) for i in T[t]], fill=255, outline=255)
    own = (np.asarray(mk) > 0) & ~(np.asarray(other) > 0); was = pic.copy(); pic[own] = np.clip(np.round(pic[own].astype(float) * a.factor), 0, 255).astype(np.uint8); bio = io.BytesIO(); Image.fromarray(pic).save(bio, 'PNG', optimize=True)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/roll_darken_trial.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'factor': a.factor, 'stills': said, 'rollRows': int(len(rows)), 'allHairRowsOfTheHead': int(allh.sum()),
           'texelsSet': int(own.sum()), 'texelsChanged': int((pic != was).any(-1).sum()), 'texelsChangedOutsideThem': int(((pic != was).any(-1) & ~own).sum()), 'theirMeanRgb_was_now': [[round(float(v), 2) for v in was[own].mean(0)], [round(float(v), 2) for v in pic[own].mean(0)]],
           'pictureBytesWas': len(raws[bi]), 'pictureBytesNow': len(bio.getvalue()), 'aTrialCopy_boundNowhere': True}
    raws[bi] = bio.getvalue(); B2 = bytearray()
    for v, raw in zip(V, raws):
        B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
    g.save(a.out, J, B2); out.update({'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out)}); print(json.dumps(out))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
