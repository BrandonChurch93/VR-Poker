"""Row LP, the pale lump at the dent of the hairline (B1967 (6), Vince): px inside the dent's box that are LIGHTER THAN THE SKIN BESIDE THEM and are not skin.
A reading; nothing is made.

  python3 -B dent_lighter_row.py --his his.png --stills 'name=still.png[,name=still.png...]' --box x0,y0,x1,y1 --json out.json
        [--skinLum 105] [--skinRed 150] [--chroma 30] [--near 8] [--marks out.jpg]

Lum = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values. SKIN (for this row): lum over --skinLum, red over --skinRed (the rule of rows W, S, TM, GD)
AND red minus blue of --chroma or more (a grey px, however pale, is not skin: row GD's rule calls the palest part of a grey lump skin, this one does not).
THE SKIN BESIDE a px: the mean lum of the skin px within --near px of it (a square window, read on a margin of --near px round the box too); where there is none,
the middle lum of the box's skin px.
LP: the px of the box that are not skin and whose lum is over the skin beside them: 0.
Told beside, no bar: the same count in his file's still; the bodies (8 neighbours) with box, px, lightest lum and mean colour; the px that are not skin and are
lighter than the skin beside LESS 20 lum (how near the edge of the rule the rest lies); the share of GD's skin px in the box that --chroma strikes.
--marks: his file's still and every still, the box 10 times the size, bare above and marked below (the counted px magenta).
"""
import os, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--marks')
    ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150); ap.add_argument('--chroma', type=float, default=30); ap.add_argument('--near', type=int, default=8); a = ap.parse_args()
    box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; k = a.near; S8 = np.ones((3, 3), bool)
    def read(png):
        full = np.asarray(Image.open(png).convert('RGB')).astype(float); im = full[y0 - k:y1 + k, x0 - k:x1 + k]; Y = im @ [0.299, 0.587, 0.114]; gd = (Y > a.skinLum) & (im[..., 0] > a.skinRed); skin = gd & (im[..., 0] - im[..., 2] >= a.chroma)
        cnt = nd.uniform_filter(skin.astype(float), 2 * k + 1, mode='constant') * (2 * k + 1) ** 2; tot = nd.uniform_filter(np.where(skin, Y, 0.0), 2 * k + 1, mode='constant') * (2 * k + 1) ** 2
        inner = (slice(k, -k), slice(k, -k)); mid = float(np.median(Y[inner][skin[inner]])) if skin[inner].any() else 255.0; beside = np.where(cnt > 0.5, tot / np.maximum(cnt, 1), mid)
        hit = (~skin & (Y > beside))[inner]; near = (~skin & (Y > beside - 20))[inner]; imi = im[inner]; Yi = Y[inner]; lab, n = nd.label(hit, structure=S8); bodies = []
        for i, sl in enumerate(nd.find_objects(lab)):
            m = lab[sl] == i + 1; bodies.append({'px': int(m.sum()), 'box': [x0 + sl[1].start, y0 + sl[0].start, x0 + sl[1].stop, y0 + sl[0].stop], 'lightestLum': round(float(Yi[sl][m].max()), 1), 'meanColour': [round(float(c), 1) for c in imi[sl][m].mean(0)]})
        bodies.sort(key=lambda b: -b['px']); rec = png + '.record.json'; r = json.load(open(rec)) if os.path.exists(rec) else {}
        e = {'still': os.path.basename(png), 'stillSha256': hashlib.sha256(open(png, 'rb').read()).hexdigest(), 'head': {q: r['head'][q] for q in ('file', 'sha256', 'bytes') if q in r.get('head', {})}, 'camera': r.get('camera'), 'view': r.get('view'), 'forward': r.get('asDrawn', {}).get('headsForwardInTheRoom'), 'checkout': r.get('checkout'),
             'pxNotSkinAndLighterThanTheSkinBeside': int(hit.sum()), 'bodies': bodies[:8], 'lightestLumOfThem': round(float(Yi[hit].max()), 1) if hit.any() else None, 'pxNotSkinAndLighterThanTheSkinBesideLess20': int(near.sum()),
             'skinPx': int(skin[inner].sum()), 'middleLumOfTheBoxSkin': round(mid, 1), 'shareOfGDsSkinPxStruckByChroma': round(float((gd[inner] & ~skin[inner]).sum() / max(1, gd[inner].sum())), 4)}
        return e, imi, hit
    his, him, hh = read(a.his); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/dent_lighter_row.py', 'box': box, 'skinLumOver': a.skinLum, 'skinRedOver': a.skinRed, 'redMinusBlueAtLeast': a.chroma, 'nearPx': k, 'his': his, 'stills': {}}; cells = [('his file', him, hh)]
    for s in a.stills.split(','):
        name, png = s.split('=', 1); e, im, h = read(png); e['LP'] = {'asks': 'px of the box that are not skin and lighter than the skin beside them: 0', 'this': e['pxNotSkinAndLighterThanTheSkinBeside'], 'his': his['pxNotSkinAndLighterThanTheSkinBeside'], 'met': bool(e['pxNotSkinAndLighterThanTheSkinBeside'] == 0)}; out['stills'][name] = e; cells.append((name, im, h))
    if a.marks:
        z = 10; w, h_ = (x1 - x0) * z, (y1 - y0) * z; Sh = Image.new('RGB', (w * len(cells) + 6 * (len(cells) - 1), h_ * 2 + 44), (30, 30, 30)); d = ImageDraw.Draw(Sh)
        for i, (name, im, h) in enumerate(cells):
            m = im.astype(np.uint8).copy(); Sh.paste(Image.fromarray(m).resize((w, h_), Image.NEAREST), (i * (w + 6), 20)); m[h] = (255, 0, 255); Sh.paste(Image.fromarray(m).resize((w, h_), Image.NEAREST), (i * (w + 6), h_ + 40)); d.text((i * (w + 6) + 4, 4), name, fill=(255, 255, 255)); d.text((i * (w + 6) + 4, h_ + 24), name + ': counted px magenta', fill=(255, 255, 255))
        Sh.save(a.marks, quality=92)
    json.dump(out, open(a.json, 'w'), indent=1); print('his file | LP', his['pxNotSkinAndLighterThanTheSkinBeside'], '| less 20:', his['pxNotSkinAndLighterThanTheSkinBesideLess20'], '| chroma strikes', his['shareOfGDsSkinPxStruckByChroma'])
    for n, e in out['stills'].items(): print(n, '| LP', e['pxNotSkinAndLighterThanTheSkinBeside'], 'met', e['LP']['met'], '| lightest', e['lightestLumOfThem'], '| less 20:', e['pxNotSkinAndLighterThanTheSkinBesideLess20'], '| chroma strikes', e['shareOfGDsSkinPxStruckByChroma'], '|', e['bodies'][:2])

if __name__ == '__main__': main()
