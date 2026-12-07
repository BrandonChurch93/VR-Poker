"""Row PL, the pleats (B1916 (4), Donnie): strand lines that run straight and turn at sharp corners, corner under corner, read from a still against Brandon's
file's still of the same camera and pose. A reading; nothing is made.

  python3 -B pleats_row.py --his his.png --stills 'name=still.png[,name=still.png...]' --box x0,y0,x1,y1 --json out.json
        [--hairLum 90] [--inset 3] [--grad 1.0] [--tensor 2.0] [--coh 0.5] [--energy 4.0] [--step 6] [--turn 20] [--pile 12] [--marks out.jpg]

Lum = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values. HAIR PX of the box: lum under --hairLum, the mask drawn in by --inset px (off the outline).
THE LINES' DIRECTION at a px: the lum's slopes by a Gaussian of --grad px; their products smoothed by a Gaussian of --tensor px (the structure tensor); the
direction is the one square to the strongest slope, an angle modulo 180 degrees. A LINED PX: a hair px whose tensor's coherence is --coh or more and whose mean
squared slope is --energy (lum a px, squared) or more: a px where lines are seen at all.
THE TURN at a lined px: the angle between the lines' directions --step px ahead and --step px behind along its own direction (both lined px), 0 to 90 degrees.
A CORNER PX: a turn of --turn degrees or more. (A line bending evenly on a circle of 60 px turns 11 degrees over 12 px; a pleat of 30 degrees turns 30.)
PL1: the corner px in 100 lined px with a turn read: no more than his file's.
PL2: corner under corner: the corner px lying in joined bodies (8 neighbours) that reach --pile px or more up and down, in 100 lined px with a turn read:
     no more than his file's.
Told beside, no bar: lined px, px with a turn read, the mean and the 90th hundredth of the turn, the count of piled bodies and the tallest.
--marks: every still's box at twice the size, his first: corner px magenta, piled yellow.
"""
import os, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--marks')
    ap.add_argument('--hairLum', type=float, default=90); ap.add_argument('--inset', type=int, default=3); ap.add_argument('--grad', type=float, default=1.0); ap.add_argument('--tensor', type=float, default=2.0); ap.add_argument('--coh', type=float, default=0.5)
    ap.add_argument('--energy', type=float, default=4.0); ap.add_argument('--step', type=int, default=6); ap.add_argument('--turn', type=float, default=20); ap.add_argument('--pile', type=int, default=12)
    a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; pad = 16
    def read(png):
        full = np.asarray(Image.open(png).convert('RGB')).astype(float); im = full[y0 - pad:y1 + pad, x0 - pad:x1 + pad]; L = im @ [0.299, 0.587, 0.114]
        hair = nd.binary_erosion(L < a.hairLum, structure=np.ones((3, 3), bool), iterations=a.inset) if a.inset else (L < a.hairLum)
        gx = nd.gaussian_filter(L, a.grad, order=(0, 1)); gy = nd.gaussian_filter(L, a.grad, order=(1, 0)); Jxx = nd.gaussian_filter(gx * gx, a.tensor); Jyy = nd.gaussian_filter(gy * gy, a.tensor); Jxy = nd.gaussian_filter(gx * gy, a.tensor)
        coh = np.sqrt((Jxx - Jyy) ** 2 + 4 * Jxy ** 2) / np.maximum(Jxx + Jyy, 1e-9); th = 0.5 * np.arctan2(2 * Jxy, Jxx - Jyy) + np.pi / 2   # the lines' direction, modulo pi
        lined = hair & (coh >= a.coh) & ((Jxx + Jyy) / 2 >= a.energy); H, W = L.shape; ys, xs = np.nonzero(lined); ux = np.cos(th[ys, xs]); uy = np.sin(th[ys, xs])
        ax = np.rint(xs + a.step * ux).astype(int); ay = np.rint(ys + a.step * uy).astype(int); bx = np.rint(xs - a.step * ux).astype(int); by = np.rint(ys - a.step * uy).astype(int)
        ok = (ax >= 0) & (ax < W) & (ay >= 0) & (ay < H) & (bx >= 0) & (bx < W) & (by >= 0) & (by < H); ok[ok] &= lined[ay[ok], ax[ok]] & lined[by[ok], bx[ok]]
        inbox = (xs >= pad) & (xs < W - pad) & (ys >= pad) & (ys < H - pad); ok &= inbox; d = np.abs(th[ay[ok], ax[ok]] - th[by[ok], bx[ok]]) % np.pi; d = np.degrees(np.minimum(d, np.pi - d))
        turn = np.full(L.shape, np.nan); turn[ys[ok], xs[ok]] = d; corner = np.nan_to_num(turn, nan=0) >= a.turn; lab, n = nd.label(corner, structure=np.ones((3, 3), bool)); piled = np.zeros_like(corner); tall = []
        for k, sl in enumerate(nd.find_objects(lab)):
            h = sl[0].stop - sl[0].start
            if h >= a.pile: piled |= lab == k + 1; tall.append(h)
        nt = int(ok.sum()); rec = png + '.record.json'; r = json.load(open(rec)) if os.path.exists(rec) else {}
        e = {'still': os.path.basename(png), 'stillSha256': hashlib.sha256(open(png, 'rb').read()).hexdigest(), 'head': {q: r['head'][q] for q in ('file', 'sha256', 'bytes') if q in r.get('head', {})}, 'camera': r.get('camera'), 'view': r.get('view'), 'forward': r.get('asDrawn', {}).get('headsForwardInTheRoom'), 'checkout': r.get('checkout'),
             'hairPxInTheBox': int(hair[pad:-pad, pad:-pad].sum()), 'linedPx': int((lined[pad:-pad, pad:-pad]).sum()), 'pxWithATurnRead': nt, 'cornerPx': int(corner.sum()), 'cornerPxIn100': round(100.0 * corner.sum() / max(nt, 1), 2), 'piledCornerPx': int(piled.sum()), 'piledCornerPxIn100': round(100.0 * piled.sum() / max(nt, 1), 2),
             'meanTurnDeg': round(float(d.mean()), 2) if nt else None, 'turn90thHundredthDeg': round(float(np.percentile(d, 90)), 2) if nt else None, 'piledBodies': len(tall), 'tallestPiledBodyPx': int(max(tall)) if tall else 0}
        return e, im[pad:-pad, pad:-pad], corner[pad:-pad, pad:-pad], piled[pad:-pad, pad:-pad]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/pleats_row.py', 'box': box, 'hairLumUnder': a.hairLum, 'insetPx': a.inset, 'gradSigmaPx': a.grad, 'tensorSigmaPx': a.tensor, 'coherenceAtLeast': a.coh, 'energyAtLeast': a.energy, 'stepPx': a.step, 'turnDeg': a.turn, 'pilePx': a.pile, 'stills': {}}
    his, him, hc, hp = read(a.his); out['his'] = his; cells = [('his file', him, hc, hp)]
    for s in a.stills.split(','):
        name, png = s.split('=', 1); e, im, c, p = read(png)
        e['PL1'] = {'asks': 'corner px in 100 lined px with a turn read: no more than his file\'s', 'this': e['cornerPxIn100'], 'his': his['cornerPxIn100'], 'met': bool(e['cornerPxIn100'] <= his['cornerPxIn100'])}
        e['PL2'] = {'asks': 'piled corner px in 100: no more than his file\'s', 'this': e['piledCornerPxIn100'], 'his': his['piledCornerPxIn100'], 'met': bool(e['piledCornerPxIn100'] <= his['piledCornerPxIn100'])}; e['met'] = bool(e['PL1']['met'] and e['PL2']['met']); out['stills'][name] = e; cells.append((name, im, c, p))
    if a.marks:
        w, h = (x1 - x0) * 2, (y1 - y0) * 2; S = Image.new('RGB', (w * len(cells) + 6 * (len(cells) - 1), h * 2 + 44), (30, 30, 30)); d = ImageDraw.Draw(S)
        for i, (name, im, c, p) in enumerate(cells):
            m = im.astype(np.uint8).copy(); S.paste(Image.fromarray(m).resize((w, h), Image.LANCZOS), (i * (w + 6), 20)); m[c] = (255, 0, 255); m[p] = (255, 255, 0); S.paste(Image.fromarray(m).resize((w, h), Image.NEAREST), (i * (w + 6), h + 40)); d.text((i * (w + 6) + 4, 4), name, fill=(255, 255, 255)); d.text((i * (w + 6) + 4, h + 24), name + ': corner px magenta, piled yellow', fill=(255, 255, 255))
        S.save(a.marks, quality=90)
    json.dump(out, open(a.json, 'w'), indent=1); keys = ('linedPx', 'pxWithATurnRead', 'cornerPxIn100', 'piledCornerPxIn100', 'meanTurnDeg', 'turn90thHundredthDeg', 'piledBodies', 'tallestPiledBodyPx')
    print(json.dumps({'his': {k: his[k] for k in keys}, **{n: {**{k: s[k] for k in keys}, 'PL1': s['PL1']['met'], 'PL2': s['PL2']['met']} for n, s in out['stills'].items()}}, indent=0))

if __name__ == '__main__': main()
