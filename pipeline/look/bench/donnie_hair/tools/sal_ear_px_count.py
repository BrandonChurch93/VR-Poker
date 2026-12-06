"""Count Sal's ear px and the temple's hair px on the four pictures of tools/game_sal_ear_px.mjs (B1469 (7)).

  python3 -B sal_ear_px_count.py --dir DIR --tiers rough,film [--json out.json] [--sheet out.jpg]

classes picture: a px belongs to the class whose paint it is nearest (within 60 a channel): ear piece at his right (red), at his left
(green), the head's other rows (blue), the head file's other draws (magenta), the body (cyan), nothing (black). The paints as the page
puts them out are read from the picture itself (the most frequent colour near each pure paint). For each ear (his right stands at the
picture's left when he faces the seat):
  seen       px of the ear piece's rows in the classes picture
  whole      px of the ear piece's rows when they are drawn last over everything (earsOnTop): what the rows cover with nothing before them
  covered    whole and not seen, split by the class that stands there in the classes picture; and how many of them are hair in the hair picture
  seenBox    the box of the seen px; beside: px of the seen ear that stand outside the head's other rows' own outline column by column
             ("beyondTheHead": seen ear px left of the leftmost / right of the rightmost px of the head's other rows in their row)
hair picture: white = the head mesh draws a dark hair texel there. The temple's patch of a side = the white px joined to one another
(8 neighbours, pieces of 20 px and more) whose piece reaches into the rows from 130 px above the ear's top to 40 px under it and whose
middle lies within 45 px of the seen ear's inner edge (the brow's piece lies further in); px and box given, the pieces listed.
For the seen ear and for the patch: the mean colour in the shader still and the px there with red + green + blue under 200."""
import sys, json, argparse, numpy as np
from PIL import Image
from scipy import ndimage as nd
ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--tiers', default='rough,film'); ap.add_argument('--json'); ap.add_argument('--sheet'); a = ap.parse_args()
PURE = dict(nothing=(0, 0, 0), earHisRight=(255, 0, 0), earHisLeft=(0, 255, 0), headOther=(0, 0, 255), headFilesOtherDraws=(255, 0, 255), body=(0, 255, 255))
def classes(im):
    px = im.reshape(-1, 3); u, k = np.unique(px, axis=0, return_counts=True); paint = {}
    for n, p in PURE.items():      # the paint as put out: the most frequent colour that has the pure paint's channels on the same side of 128... the page lifts some channels, so: nearest by hue pattern among the 40 most frequent
        top = np.argsort(-k)[:40]; best = None
        for i in top:
            c = u[i].astype(int); pat = tuple(int(v) for v in (c > 110)); want = tuple(int(v > 0) for v in p)
            if n == 'earHisLeft': ok = c[1] > 180 and c[2] < 140          # green, whatever the page does to its red
            elif n == 'body': ok = c[1] > 180 and c[2] > 180 and c[0] < 200
            else: ok = pat == want
            if ok: best = c; break
        paint[n] = best
    names = [n for n in PURE if paint[n] is not None]; P = np.array([paint[n] for n in names]); d = np.abs(im[:, :, None, :].astype(int) - P[None, None]).max(3); lab = d.argmin(2); lab[d.min(2) > 60] = -1
    return names, lab, {n: [int(v) for v in paint[n]] for n in names}
out = {}; cells = []
for t in a.tiers.split(','):
    rd = lambda n: np.asarray(Image.open('%s/sal.%s.%s.png' % (a.dir, t, n)).convert('RGB'))
    S, C, Hh, E = rd('shader'), rd('classes'), rd('hair'), rd('earsOnTop'); names, lab, paint = classes(C); _, labE, _ = classes(E); ix = {n: i for i, n in enumerate(names)}
    o = dict(paints=paint, px=int(lab.size), unclassedPx=int((lab < 0).sum()), classPx={n: int((lab == ix[n]).sum()) for n in names}); head = lab == ix['headOther']
    ys, xs = np.where(head); hx0, hx1 = int(xs.min()), int(xs.max()); rows = np.arange(lab.shape[0]); left = np.where(head.any(1), head.argmax(1), 10 ** 6); right = np.where(head.any(1), head.shape[1] - 1 - head[:, ::-1].argmax(1), -1)
    X = np.broadcast_to(np.arange(lab.shape[1]), lab.shape)
    hairPic = Hh.min(2) > 128
    for ear in ('earHisRight', 'earHisLeft'):
        seen = lab == ix[ear]; whole = labE == ix[ear]; cov = whole & ~seen; ys, xs = np.where(seen)
        beyond = seen & ((X < left[:, None]) | (X > right[:, None]))
        o[ear] = dict(side='picture left' if xs.mean() < (hx0 + hx1) / 2 else 'picture right', seen=int(seen.sum()), whole=int(whole.sum()), covered=int(cov.sum()), coveredWhereTheHairPictureHasHair=int((cov & hairPic).sum()), coveredBy={n: int((cov & (lab == ix[n])).sum()) for n in names if (cov & (lab == ix[n])).sum()},
                      meanColourInTheShaderStill=[int(v) for v in S[seen].mean(0)], darkInTheShaderStillPx=int((S[seen].astype(int).sum(1) < 200).sum()), seenBox=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], seenWidestRowPx=int(seen.sum(1).max()), beyondTheHead=int(beyond.sum()), beyondWidestRowPx=int(beyond.sum(1).max()))
    white = Hh.min(2) > 128; L, n = nd.label(white, structure=np.ones((3, 3))); o['hairPxAll'] = int(white.sum()); third = (hx1 - hx0) / 3
    for ear, key in (('earHisRight', 'templeHairHisRight'), ('earHisLeft', 'templeHairHisLeft')):
        b = o[ear]['seenBox']; top = b[1]; pieces = []
        for i in range(1, n + 1):
            ys, xs = np.where(L == i)
            if len(ys) < 20: continue
            if ys.max() < top - 130 or ys.min() > top + 40: continue
            inner = b[2] if o[ear]['side'] == 'picture left' else b[0]
            if abs(xs.mean() - inner) <= 45: pieces.append(dict(px=int(len(ys)), box=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], id=i))
        m = np.isin(L, [p['id'] for p in pieces]); ys, xs = np.where(m)
        o[key] = dict(px=int(m.sum()), box=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(ys) else None, pieces=[{k: v for k, v in p.items() if k != 'id'} for p in sorted(pieces, key=lambda p: -p['px'])],
                      meanColourInTheShaderStill=[int(v) for v in S[m].mean(0)] if m.any() else None, darkInTheShaderStillPx=int((S[m].astype(int).sum(1) < 200).sum()) if m.any() else 0)
        o[key]['mask'] = m
    out[t] = o; cells.append((t, S, C, Hh, E, o))
    print(t, json.dumps({k: ({kk: vv for kk, vv in v.items() if kk != 'mask'} if isinstance(v, dict) else v) for k, v in o.items()}))
if a.sheet:      # no words: a row a tier; the shader still, the classes, the hair with the temple's pieces kept white and the rest grey, the ears on top; each cell the same crop about the head
    x0 = min(c[5]['earHisRight']['seenBox'][0] for c in cells) - 60; x1 = max(c[5]['earHisLeft']['seenBox'][2] for c in cells) + 60; y0 = min(min(c[5][k]['box'][1] for k in ('templeHairHisRight', 'templeHairHisLeft') if c[5][k]['box']) for c in cells) - 60; y1 = max(c[5]['earHisRight']['seenBox'][3] for c in cells) + 60
    x0 = max(x0, 0); y0 = max(y0, 0); w, h = x1 - x0, y1 - y0; O = Image.new('RGB', (4 * w + 24, len(cells) * h + 8 * (len(cells) - 1)), (46, 46, 46))
    for j, (t, S, C, Hh, E, o) in enumerate(cells):
        Hm = (Hh.min(2) > 128)[..., None] * np.array([110, 110, 110], np.uint8); keep = o['templeHairHisRight']['mask'] | o['templeHairHisLeft']['mask']; Hm[keep] = (255, 255, 255)
        for i, im in enumerate((S, C, Hm.astype(np.uint8), E)): O.paste(Image.fromarray(im[y0:y1, x0:x1]), (i * (w + 8), j * (h + 8)))
        o['sheetCrop'] = [int(x0), int(y0), int(x1), int(y1)]
    O.save(a.sheet, quality=90); print(a.sheet, O.size)
for o in out.values():
    for k in ('templeHairHisRight', 'templeHairHisLeft'): o[k].pop('mask', None)
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
