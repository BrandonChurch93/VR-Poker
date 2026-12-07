"""Row GD, the glint at the dent of the hairline (B1934 (2), Vince): a pale or grey body of px in the hair at the hairline, where Brandon's file's still shows
dark hair down to the skin. A reading; nothing is made.

  python3 -B dent_glint_row.py --his his.png --stills 'name=still.png[,name=still.png...]' --box x0,y0,x1,y1 --json out.json
        [--dark 40] [--skinLum 105] [--skinRed 150] [--marks out.jpg]

Lum = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values. DARK HAIR: lum under --dark. SKIN: lum over --skinLum and red over --skinRed (the rule of
rows W, S and TM). A BETWEEN PX: a px of the box that is neither. At a hairline drawn without fault the between px are the single mixed px along the border.
THEIR BODIES: between px joined by their 8 neighbours.
GD1: the largest body of between px: no more px than the largest body in his file's still.
GD2: the between px of the box: no more than in his file's still.
Told beside, no bar: every body of 4 px or more with its box, px and mean colour; the skin px that lie closed in by a body (holes of a body that the rule
calls skin: the palest part of a glint); the dark and the skin px of the box.
--shares ref.png:x0,y0,x1,y1 with --hairSkinBox x0,y0,x1,y1 (B2318 (3)): the lum bounds are not the constants but stand, on each still read, at the constants' SHARES
between hair's and skin's lum (tools/lum_bounds_share.py: the shares from ref.png in its box, hair and skin of each still from --hairSkinBox of that still). Without it the tool does what it did.
--marks: his file's still and every still, the box 10 times the size, bare above and marked below (between px cyan, the largest body yellow).
"""
import os, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lum_bounds_share as lbs

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--marks')
    ap.add_argument('--dark', type=float, default=40); ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150); ap.add_argument('--shares'); ap.add_argument('--hairSkinBox'); a = ap.parse_args(); on, sharesTold = lbs.from_args(a.shares, a.hairSkinBox, (a.dark, a.skinLum)) if a.shares else (None, None); box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; S8 = np.ones((3, 3), bool)
    def read(png):
        im = np.asarray(Image.open(png).convert('RGB')).astype(float)[y0:y1, x0:x1]; Y = im @ [0.299, 0.587, 0.114]; bd, bt = on(png) if on else ({a.dark: a.dark, a.skinLum: a.skinLum}, None); skin = (Y > bd[a.skinLum]) & (im[..., 0] > a.skinRed); dark = Y < bd[a.dark]; btw = ~skin & ~dark; lab, n = nd.label(btw, structure=S8)
        sizes = nd.sum(btw, lab, range(1, n + 1)).astype(int) if n else np.array([], int); big = int(sizes.argmax()) + 1 if n else 0; bodies = []
        for k, sl in enumerate(nd.find_objects(lab)):
            if sizes[k] >= 4: m = lab[sl] == k + 1; bodies.append({'px': int(sizes[k]), 'box': [x0 + sl[1].start, y0 + sl[0].start, x0 + sl[1].stop, y0 + sl[0].stop], 'meanColour': [round(float(c), 1) for c in im[sl][m].mean(0)]})
        every = sorted([[int(sizes[k]), x0 + sl[1].start, y0 + sl[0].start, x0 + sl[1].stop, y0 + sl[0].stop] for k, sl in enumerate(nd.find_objects(lab))], key=lambda q: q[1])   # added for B1977 (6): every body, left to right: px, x0, y0, x1, y1
        bodies.sort(key=lambda b: -b['px']); holes = 0
        if n: filled = nd.binary_fill_holes(lab == big); holes = int((filled & skin).sum())
        rec = png + '.record.json'; r = json.load(open(rec)) if os.path.exists(rec) else {}
        e = {'lumBounds': bt, 'skinByLumAloneNotByRedPx': int(((Y > bd[a.skinLum]) & ~(im[..., 0] > a.skinRed)).sum()), 'still': os.path.basename(png), 'stillSha256': hashlib.sha256(open(png, 'rb').read()).hexdigest(), 'head': {q: r['head'][q] for q in ('file', 'sha256', 'bytes') if q in r.get('head', {})}, 'camera': r.get('camera'), 'view': r.get('view'), 'forward': r.get('asDrawn', {}).get('headsForwardInTheRoom'), 'checkout': r.get('checkout'),
             'betweenPx': int(btw.sum()), 'bodies': int(n), 'largestBodyPx': int(sizes.max()) if n else 0, 'skinPxClosedInByTheLargestBody': holes, 'bodiesOf4PxOrMore': bodies, 'everyBody_px_x0_y0_x1_y1': every, 'betweenPxSpan_x': [min(q[1] for q in every), max(q[3] for q in every)] if every else None, 'darkPx': int(dark.sum()), 'skinPx': int(skin.sum())}
        return e, im, btw, (lab == big) if n else np.zeros_like(btw)
    his, him, hb, hl = read(a.his); out = {'boundsAsShares': sharesTold, 'tool': 'pipeline/look/bench/donnie_hair/tools/dent_glint_row.py', 'box': box, 'darkLumUnder': a.dark, 'skinLumOver': a.skinLum, 'skinRedOver': a.skinRed, 'his': his, 'stills': {}}; cells = [('his file', him, hb, hl)]
    for s in a.stills.split(','):
        name, png = s.split('=', 1); e, im, b, l = read(png)
        e['GD1'] = {'asks': 'the largest body of between px: no more than his file\'s', 'this': e['largestBodyPx'], 'his': his['largestBodyPx'], 'met': bool(e['largestBodyPx'] <= his['largestBodyPx'])}
        e['GD2'] = {'asks': 'the between px of the box: no more than his file\'s', 'this': e['betweenPx'], 'his': his['betweenPx'], 'met': bool(e['betweenPx'] <= his['betweenPx'])}; e['met'] = bool(e['GD1']['met'] and e['GD2']['met']); out['stills'][name] = e; cells.append((name, im, b, l))
    if a.marks:
        k = 10; w, h = (x1 - x0) * k, (y1 - y0) * k; Sh = Image.new('RGB', (w * len(cells) + 6 * (len(cells) - 1), h * 2 + 44), (30, 30, 30)); d = ImageDraw.Draw(Sh)
        for i, (name, im, b, l) in enumerate(cells):
            m = im.astype(np.uint8).copy(); Sh.paste(Image.fromarray(m).resize((w, h), Image.NEAREST), (i * (w + 6), 20)); m[b] = (0, 255, 255); m[l] = (255, 255, 0); Sh.paste(Image.fromarray(m).resize((w, h), Image.NEAREST), (i * (w + 6), h + 40)); d.text((i * (w + 6) + 4, 4), name, fill=(255, 255, 255)); d.text((i * (w + 6) + 4, h + 24), name + ': between px cyan, the largest body yellow', fill=(255, 255, 255))
        Sh.save(a.marks, quality=92)
    json.dump(out, open(a.json, 'w'), indent=1); print('his', his['betweenPx'], his['largestBodyPx'])
    for n, e in out['stills'].items(): print(n, '| between', e['betweenPx'], '| largest body', e['largestBodyPx'], '| skin closed in', e['skinPxClosedInByTheLargestBody'], '| GD1', e['GD1']['met'], 'GD2', e['GD2']['met'], '|', e['bodiesOf4PxOrMore'][:2])

if __name__ == '__main__': main()
