"""The pale grey px at the dent (B1977 (7), Vince), told beside row LP: row LP asks for px lighter than the skin beside them; a lump that is pale and grey yet
darker than a lit brow is not counted by it. This reading counts the px of the box that are PALE AND GREY whatever the skin beside reads. No bar is named here.

  python3 -B dent_grey_px.py --his his.png --stills 'name=still.png[,...]' --box x0,y0,x1,y1 --json out.json [--pale 105] [--chroma 30] [--skinLum 105] [--skinRed 150]

Lum = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values. PALE AND GREY: lum over --pale and red minus blue under --chroma (row LP's own line between a
grey px and skin). Told per still: their count, the lightest lum among them, their largest body (8 neighbours) with its box and mean colour; the lightest lum among
the px that rows GD and LP's first rule call not skin (lum over --skinLum and red over --skinRed is skin); the middle lum of the box's skin px.
"""
import os, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--pale', type=float, default=105); ap.add_argument('--chroma', type=float, default=30); ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150)
    a = ap.parse_args(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
    def read(p):
        im = np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]; Y = im @ [0.299, 0.587, 0.114]; skin = (Y > a.skinLum) & (im[..., 0] > a.skinRed); grey = (Y > a.pale) & (im[..., 0] - im[..., 2] < a.chroma)
        lab, n = nd.label(grey, structure=np.ones((3, 3))); big = None
        if n:
            sizes = nd.sum(grey, lab, range(1, n + 1)); i = int(np.argmax(sizes)) + 1; yy, xx = np.where(lab == i); big = {'px': int(sizes[i - 1]), 'box': [int(xx.min()) + x0, int(yy.min()) + y0, int(xx.max()) + x0 + 1, int(yy.max()) + y0 + 1], 'meanRgb': [round(float(v), 1) for v in im[lab == i].mean(0)]}
        r = p + '.record.json'; j = json.load(open(r)) if os.path.exists(r) else {}
        return {'still': os.path.basename(p), 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'head': (j.get('head') or {}).get('file'), 'headSha256': (j.get('head') or {}).get('sha256'), 'paleGreyPx': int(grey.sum()), 'lightestPaleGreyLum': round(float(Y[grey].max()), 1) if grey.any() else None, 'largestBody': big,
                'lightestLumNotSkinByTheFirstRule': round(float(Y[~skin].max()), 1) if (~skin).any() else None, 'middleLumOfTheSkinPx': round(float(np.median(Y[skin])), 1) if skin.any() else None}
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/dent_grey_px.py', 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'rule': 'pale and grey: lum over %g and red minus blue under %g' % (a.pale, a.chroma), 'his': read(a.his), 'kinds': {}}
    print('his', {k: v for k, v in out['his'].items() if k not in ('still', 'stillSha256', 'head')})
    for s in a.stills.split(','):
        n, p = s.split('=', 1); out['kinds'][n] = read(p); print(n, {k: v for k, v in out['kinds'][n].items() if k not in ('still', 'stillSha256', 'head')})
    json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
