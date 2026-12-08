# SCRATCH (B2783 (2a)): per drawn step of a take drawn with a painted head (upper teeth green, lower blue, the rest of the piece magenta), the upper
# row's width in px, the opening's corners (the painted px' leftmost and rightmost columns), and the outermost shown upper tooth's place against each corner.
import sys, json, glob, os, numpy as np
from PIL import Image
d = sys.argv[1]; out = []
for f in sorted(glob.glob(d + '/[0-9]*.png')):
    a = np.asarray(Image.open(f).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    up = (g > 60) & (g > 2 * r) & (g > 2 * b); lo = (b > 60) & (b > 2 * r) & (b > 2 * g); mg = (r > 50) & (b > 50) & (r > 2 * g) & (b > 2 * g)
    al = up | lo | mg; cu = np.where(up.any(0))[0]; ca = np.where(al.any(0))[0]; ra = np.where(al.any(1))[0]
    s = int(os.path.basename(f)[:-4])
    if len(cu) < 2 or len(ca) < 2: out.append(dict(step=s, row=0, open=int(len(ca)), left=None, right=None, tall=int(len(ra)), px=int(up.sum()))); continue
    out.append(dict(step=s, row=int(cu[-1] - cu[0] + 1), open=int(ca[-1] - ca[0] + 1), left=int(cu[0] - ca[0]), right=int(ca[-1] - cu[-1]), tall=int(ra[-1] - ra[0] + 1), px=int(up.sum()), x0=int(cu[0]), x1=int(cu[-1]), c0=int(ca[0]), c1=int(ca[-1])))
json.dump(out, open(d + '/row.json', 'w'))
sh = [o for o in out if o['row'] > 0]; w = np.array([o['row'] for o in sh]); st = [o['step'] for o in sh]
dn = [(abs(sh[i + 1]['row'] - sh[i]['row']), sh[i]['step'], sh[i + 1]['step'], sh[i]['row'], sh[i + 1]['row']) for i in range(len(sh) - 1) if sh[i + 1]['step'] - sh[i]['step'] == (int(sys.argv[2]) if len(sys.argv) > 2 else 1)]
m = max(dn) if dn else None
print(json.dumps(dict(dir=d, steps=len(out), shown=len(sh), rowMin=int(w.min()), rowMax=int(w.max()), across=int(w.max() - w.min()), atMin=st[int(w.argmin())], atMax=st[int(w.argmax())], neighbourMost=m,
  openMin=min(o['open'] for o in sh), openMax=max(o['open'] for o in sh), leftMin=min(o['left'] for o in sh), leftMax=max(o['left'] for o in sh), rightMin=min(o['right'] for o in sh), rightMax=max(o['right'] for o in sh),
  reachMin=round(min(o['row'] / o['open'] for o in sh), 2), reachMax=round(max(o['row'] / o['open'] for o in sh), 2))))
