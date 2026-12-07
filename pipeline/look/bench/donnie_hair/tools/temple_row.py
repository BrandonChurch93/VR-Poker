"""Row TM, the temple (B1916 (2), B1923 (1), Vince): the pale or red-brown strip beside the hair's edge at the temple, a head's still against Brandon's file's still
of the same camera and pose. A reading; nothing is made.

  python3 -B temple_row.py --his his.png --plate pairStill.png:pair.glb --stills 'name=still.png[:head.glb][,...]' --box x0,y0,x1,y1 --json out.json
        [--rows 5800,4991,...] [--dark 40] [--skinLum 105] [--skinRed 150] [--near 8] [--run 5] [--marks out.jpg]

Every still is one of tools/game_three_views.mjs with its .record.json beside it. Lum = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values.
THE BACKGROUND: the plate is the pair's own still; it KNOWS the background at the px of --box on which no row of the pair's head stands (the rows stood as
tools/still_rows.py stands them). A px of any still is BACKGROUND when the plate knows it and the still's r, g and b are each within --near levels of the plate's.
Every still, his file's too, is read by this one rule (his file has no rows cheap to stand: 3.5 million triangles).
--fill (THE SECOND WORDING, after the first read): where the plate does not know the background (the pair's head stands there) it takes the colour of the nearest
px where it does, so that background seen in a still where the pair's head stands (his file's wedge of wall between the hair and the neck) is taken out too.
--plate plate.png with no head file (THE THIRD WORDING, after the second read): the plate is a still of the same camera and pose with NO head drawn
(game_three_views.mjs --his a file of one triangle a thousandth of a mm long, the built head's draws hidden), so it knows the background at every px; --near 2 with it.
DARK HAIR: lum under --dark. SKIN: lum over --skinLum and red over --skinRed (the reader mo2's rule, as tools/skin_top_rows.py).
A STRIP PX: a px of the box that is not background, not dark hair and not skin.
TM1: the strip px no more than his file's.
TM2: the strip px standing in upright runs of --run px or more (the streaks) no more than his file's.
Told beside, no bar: the strip px by halves of the box across and down, their mean colour, the dark px that stand apart from the largest dark body, and, for a still
given with its head file and --rows, the px drawn from those rows and how many of them are strip px.
--marks: every still's box at four times the size side by side, his first: strip px magenta (in runs: yellow), background px untouched.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import still_rows as sr

def sha(f): return hashlib.sha256(open(f, 'rb').read()).hexdigest()

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--plate', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--rows', default=''); ap.add_argument('--dark', type=float, default=40); ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150); ap.add_argument('--near', type=float, default=8); ap.add_argument('--run', type=int, default=5); ap.add_argument('--marks'); ap.add_argument('--fill', action='store_true')
    a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; named = [int(v) for v in a.rows.split(',') if v]
    def cut(png): return np.asarray(Image.open(png).convert('RGB')).astype(float)[y0:y1, x0:x1]
    def ids_of(png, glb):
        rec = json.load(open(png + '.record.json')); J, B = g.load(glb); M = g.read_mesh(J, B, 'head'); return sr.raster(sr.stand(M, rec), M['T'], box)
    if a.plate.endswith('.glb'): ppng, pglb = a.plate.rsplit(':', 1); plate = cut(ppng); knows = ids_of(ppng, pglb) < 0
    else: ppng, pglb = a.plate, None; plate = cut(ppng); knows = np.ones(plate.shape[:2], bool)   # third wording: a still of the same camera with no head drawn knows the background everywhere
    if a.fill:   # second wording: where the plate does not know the background, it takes the colour of the nearest px where it does
        iy, ix = nd.distance_transform_edt(~knows, return_distances=False, return_indices=True); plate = plate[iy, ix]; known0 = knows; knows = np.ones_like(knows)
    def read(png, glb=None):
        im = cut(png); lum = im @ [0.299, 0.587, 0.114]; bg = knows & (np.abs(im - plate).max(2) <= a.near); dark = lum < a.dark; skin = (lum > a.skinLum) & (im[..., 0] > a.skinRed); strip = ~bg & ~dark & ~skin
        lab, n = nd.label(strip, structure=[[0, 1, 0], [0, 0, 0], [0, 1, 0]]); ht = nd.sum(strip, lab, np.arange(1, n + 1)) if n else np.zeros(0); inrun = strip & (np.concatenate([[0], ht])[lab] >= a.run)
        dl, dn = nd.label(dark); ds = nd.sum(dark, dl, np.arange(1, dn + 1)) if dn else np.zeros(0); apart = int(ds.sum() - ds.max()) if dn else 0
        h, w = strip.shape; rec = json.load(open(png + '.record.json'))
        e = {'still': os.path.basename(png), 'stillSha256': sha(png), 'forward': rec['asDrawn']['headsForwardInTheRoom'], 'fovDeg': rec['camera']['fovDeg'], 'pxOfTheBox': int(h * w), 'backgroundPx': int(bg.sum()), 'darkHairPx': int((dark & ~bg).sum()), 'skinPx': int((skin & ~bg).sum()),
             'stripPx': int(strip.sum()), 'stripPxInUprightRuns': int(inrun.sum()), 'longestUprightRunPx': int(ht.max()) if n else 0, 'stripPx_leftHalf_rightHalf': [int(strip[:, :w // 2].sum()), int(strip[:, w // 2:].sum())], 'stripPx_upperHalf_lowerHalf': [int(strip[:h // 2].sum()), int(strip[h // 2:].sum())],
             'stripPx_meanColour': [round(float(c), 1) for c in im[strip].mean(0)] if strip.any() else None, 'darkPxApartFromTheLargestDarkBody': apart}
        if glb:
            ids = ids_of(png, glb); e['head'] = os.path.basename(glb); e['headSha256'] = sha(glb)
            if named:
                on = np.isin(ids, named); e['theNamedRows'] = {'rows': named, 'pxDrawnFromThem': int(on.sum()), 'ofThemStripPx': int((on & strip).sum()), 'ofThemDark': int((on & dark).sum()), 'ofThemSkin': int((on & skin).sum()), 'stripPxNotOnThem': int((strip & ~on).sum())}
        return e, im, strip, inrun
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/temple_row.py', 'box': box, 'darkUnderLum': a.dark, 'skinPx': 'lum over %g and red over %g' % (a.skinLum, a.skinRed), 'nearLevels': a.near, 'fill': bool(a.fill), 'runPx': a.run,
           'plate': {'still': os.path.basename(ppng), 'stillSha256': sha(ppng), 'head': os.path.basename(pglb) if pglb else None, 'headSha256': sha(pglb) if pglb else None, 'pxWhereItKnowsTheBackground': int(knows.sum())}, 'stills': {}}
    his, him, hs, hr = read(a.his); out['his'] = his; cells = [('his file', him, hs, hr)]
    for s in a.stills.split(','):
        name, rest = s.split('=', 1); png, glb = (rest.rsplit(':', 1) + [None])[:2] if rest.endswith('.glb') else (rest, None)
        e, im, st, rn = read(png, glb); e['TM1'] = {'asks': 'strip px no more than his file\'s', 'this': e['stripPx'], 'his': his['stripPx'], 'met': bool(e['stripPx'] <= his['stripPx'])}
        e['TM2'] = {'asks': 'strip px in upright runs of %d px or more no more than his file\'s' % a.run, 'this': e['stripPxInUprightRuns'], 'his': his['stripPxInUprightRuns'], 'met': bool(e['stripPxInUprightRuns'] <= his['stripPxInUprightRuns'])}; e['met'] = bool(e['TM1']['met'] and e['TM2']['met'])
        out['stills'][name] = e; cells.append((name, im, st, rn))
    if a.marks:
        w, h = (x1 - x0) * 4, (y1 - y0) * 4; S = Image.new('RGB', (w * len(cells) + 6 * (len(cells) - 1), h * 2 + 44), (30, 30, 30)); d = ImageDraw.Draw(S)
        for i, (name, im, st, rn) in enumerate(cells):
            m = im.astype(np.uint8).copy(); S.paste(Image.fromarray(m).resize((w, h), Image.NEAREST), (i * (w + 6), 20)); m[st] = (255, 0, 255); m[rn] = (255, 255, 0); S.paste(Image.fromarray(m).resize((w, h), Image.NEAREST), (i * (w + 6), h + 40)); d.text((i * (w + 6) + 4, 4), name, fill=(255, 255, 255)); d.text((i * (w + 6) + 4, h + 24), name + ': strip px magenta, in upright runs yellow', fill=(255, 255, 255))
        S.save(a.marks, quality=90)
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({'his': {k: his[k] for k in ('stripPx', 'stripPxInUprightRuns', 'longestUprightRunPx', 'backgroundPx', 'darkHairPx', 'skinPx')}, **{n: {k: v for k, v in s.items() if k not in ('stillSha256', 'headSha256', 'forward', 'still', 'head')} for n, s in out['stills'].items()}}, indent=0))

if __name__ == '__main__': main()
