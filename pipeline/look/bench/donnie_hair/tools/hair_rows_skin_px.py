"""Row W as re-worded (B1866 (3), Vince): px of skin colour between the dark hair and the head's own edge. A reading; nothing is made.

  python3 -B hair_rows_skin_px.py --stills 'name=still.png:head.glb[,name=still.png:head.glb...]' --box x0,y0,x1,y1 --json out.json
        [--hair 6] [--skinLum 105] [--skinRed 150] [--marks out.jpg]

Each still is one of tools/game_three_views.mjs (its .record.json: camera, the head's forward, the centre's place) and is read with the head file it was drawn from.
The head's rows are stood as tools/still_rows.py stands them and the nearest front-facing row of every px of --box is kept. AN ALL-HAIR ROW: its three points
are _PART --hair. THE HEAD'S EDGE is the border of the px of all-hair rows; the hair-and-skin rows beyond it are not counted. A SKIN PX: lum over --skinLum
and red over --skinRed on the still's own 8-bit values (lum = 0.299 r + 0.587 g + 0.114 b; the reader mo2's rule, as tools/skin_top_rows.py).
THE ROW: 0 skin px among the px of all-hair rows. Told beside: the same count leaving out the px that touch a px of another kind of row (one px inside the
edge, where the still's own smoothing mixes hair and skin), the px of all-hair rows in the box, their dark px (lum under 12), and the skin px by column. And the texels under the counted px: the colour picture read at each px's own place in its row (their mean colour, how many are skin by the same rule, how many are dark under lum 40): a px that is pale in the still over a dark texel is light on the hair (a glint), not skin colour in the picture.
--marks: the first still's box at three times the size, the px of all-hair rows' border green, the counted skin px magenta.
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import still_rows as sr

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--hair', type=int, default=6)
    ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150); ap.add_argument('--marks')
    a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_rows_skin_px.py', 'box': box, 'skinPx': 'lum over %g and red over %g' % (a.skinLum, a.skinRed), 'stills': {}}
    for k, s in enumerate(a.stills.split(',')):
        name, rest = s.split('=', 1); png, glb = rest.rsplit(':', 1); rec = json.load(open(png + '.record.json')); J, B = g.load(glb); M = g.read_mesh(J, B, 'head'); T = M['T']; allh = (M['part'].ravel()[T] == a.hair).all(1)
        ids = sr.raster(sr.stand(M, rec), T, box); hairpx = (ids >= 0) & allh[np.clip(ids, 0, None)]; im = np.asarray(Image.open(png).convert('RGB')).astype(float)[y0:y1, x0:x1]; lum = im @ [0.299, 0.587, 0.114]
        skin = (lum > a.skinLum) & (im[..., 0] > a.skinRed); inside = nd.binary_erosion(hairpx, structure=np.ones((3, 3), bool)); hit = hairpx & skin
        out['stills'][name] = {'still': os.path.basename(png), 'stillSha256': hashlib.sha256(open(png, 'rb').read()).hexdigest(), 'head': os.path.basename(glb), 'headSha256': hashlib.sha256(open(glb, 'rb').read()).hexdigest(), 'forward': rec['asDrawn']['headsForwardInTheRoom'], 'fovDeg': rec['camera']['fovDeg'],
                               'pxOfAllHairRows': int(hairpx.sum()), 'ofThemDark_lumUnder12': int((hairpx & (lum < 12)).sum()), 'THE_ROW_skinPxOnAllHairRows': int(hit.sum()), 'rowMet': bool(hit.sum() == 0), 'skinPxOnAllHairRows_onePxInsideTheEdge': int((inside & skin).sum()),
                               'columnsWithSuchPx': int(hit.any(0).sum()), 'mostInOneColumn': int(hit.sum(0).max()), 'theirColumns_first_last': [int(x0 + np.where(hit.any(0))[0].min()), int(x0 + np.where(hit.any(0))[0].max())] if hit.any() else None, 'theirRows_first_last': [int(y0 + np.where(hit.any(1))[0].min()), int(y0 + np.where(hit.any(1))[0].max())] if hit.any() else None}
        # the texels under the counted px: the colour picture read at each px's own place in its row (weights taken in the still's plane, nearest texel)
        if hit.any():
            mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]; v = J['bufferViews'][J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]; o = v.get('byteOffset', 0); col = np.asarray(Image.open(io.BytesIO(bytes(B[o:o + v['byteLength']]))).convert('RGB')).astype(float); Sd = col.shape[0]
            S2 = sr.stand(M, rec); ys, xs = np.where(hit); r = ids[ys, xs]; p = S2[T[r]][:, :, :2]; X = xs + x0 + 0.5; Y = ys + y0 + 0.5; d = (p[:, 1, 0] - p[:, 0, 0]) * (p[:, 2, 1] - p[:, 0, 1]) - (p[:, 2, 0] - p[:, 0, 0]) * (p[:, 1, 1] - p[:, 0, 1])
            w1 = ((X - p[:, 0, 0]) * (p[:, 2, 1] - p[:, 0, 1]) - (p[:, 2, 0] - p[:, 0, 0]) * (Y - p[:, 0, 1])) / d; w2 = ((p[:, 1, 0] - p[:, 0, 0]) * (Y - p[:, 0, 1]) - (X - p[:, 0, 0]) * (p[:, 1, 1] - p[:, 0, 1])) / d; w = np.stack([1 - w1 - w2, w1, w2], -1)
            uv = (M['UV'].astype(float)[T[r]] * w[:, :, None]).sum(1) * Sd; tx = col[np.clip(uv[:, 1].astype(int), 0, Sd - 1), np.clip(uv[:, 0].astype(int), 0, Sd - 1)]; tl = tx @ [0.299, 0.587, 0.114]; e = out['stills'][name]
            e['theCountedPx_meanColourInTheStill'] = [round(float(c), 1) for c in im[ys, xs].mean(0)]; e['theTexelsUnderThem_meanColour'] = [round(float(c), 1) for c in tx.mean(0)]; e['theTexelsUnderThem_thatAreSkinByTheSameRule'] = int(((tl > a.skinLum) & (tx[:, 0] > a.skinRed)).sum()); e['theTexelsUnderThem_darkUnderLum40'] = int((tl < 40).sum())
            e['byThirdsOfTheBoxAcross_countedPx_texelsSkin_texelsDark'] = [[int(m.sum()), int(((tl > a.skinLum) & (tx[:, 0] > a.skinRed))[m].sum()), int((tl < 40)[m].sum())] for m in [(xs >= i * (x1 - x0) // 3) & (xs < (i + 1) * (x1 - x0) // 3) for i in range(3)]]
        if a.marks and k == 0:
            m = im.astype(np.uint8).copy(); edge = hairpx & ~inside; m[edge] = (0, 220, 0); m[hit & inside] = (255, 0, 255); m[hit & ~inside] = (255, 160, 255); Image.fromarray(m).resize(((x1 - x0) * 3, (y1 - y0) * 3), Image.NEAREST).save(a.marks, quality=90)
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({n: {k: v for k, v in s.items() if k not in ('stillSha256', 'headSha256', 'forward')} for n, s in out['stills'].items()}, indent=0))

if __name__ == '__main__': main()
