"""The points of ear pieces to Brandon's own surface, a side: mean, 95th, most, mm (the strip's points counted).

    python3 -B ear_dist.py --his <folder with P.npy, I.npy> --frames f.json --key sal.film [--json out.json] <piece.npz> [<piece.npz> ...]

The bar of B1184: mean at most 0.2 mm, 95th at most 0.6 mm.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_surf
a = sys.argv[1:]; arg = {}; files = []
while a:
    if a[0].startswith('--'): arg[a[0]] = a[1]; a = a[2:]
    else: files.append(a[0]); a = a[1:]
fr = ear_surf.frame(arg['--key'], arg['--frames']); HP = ear_surf.to_head_mm(np.load(arg['--his'] + '/P.npy').astype(np.float64), fr); HI = np.load(arg['--his'] + '/I.npy').astype(np.int64).reshape(-1, 3); res = {}
for f in files:
    E = np.load(f, allow_pickle=True); co = E['co'].astype(np.float64) * 1000.0; box = (HP[:, 1] > co[:, 1].min() - 15) & (HP[:, 1] < co[:, 1].max() + 15) & (HP[:, 2] > co[:, 2].min() - 15) & (HP[:, 2] < co[:, 2].max() + 15)
    reg = box[HI].any(1); us, iv = np.unique(HI[reg], return_inverse=True); S = ear_surf.Surf(HP[us], iv.reshape(-1, 3)); d = S.closest(co)[0]; out = {}
    for s, nm in ((0, 'hisLeft'), (1, 'hisRight')):
        m = (E['side'] == s); x = d[m]; out[nm] = dict(points=int(m.sum()), triangles=int((E['side'][E['tri'][:, 0]] == s).sum()), mean=round(float(x.mean()), 3), p95=round(float(np.percentile(x, 95)), 3), most=round(float(x.max()), 3), mostAtPoint=int(np.nonzero(m)[0][np.argmax(x)]))
    res[os.path.basename(f)] = out
said = dict(tool='ear_dist.py', key=arg['--key'], barMm=dict(mean=0.2, p95=0.6), pieces=res); print(json.dumps(said))
if '--json' in arg: json.dump(said, open(arg['--json'], 'w'), indent=1)
