"""Row RS, the reddish streaks on the skin under the hairline (B1977 (6), Vince): thin darker streaks ON THE SKIN that hang from the hair's edge, which stand in the
built head's stills and not in Brandon's file's. A reading; nothing is made.

  python3 -B skin_streak_row.py --his his.png --stills 'name=still.png[,...]' --box x0,y0,x1,y1 --json out.json
        [--drop 10] [--win 6] [--reach 3] [--skinLum 105] [--skinRed 150] [--marks out.jpg] [--maskOut dir]

Lum = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values. SKIN: lum over --skinLum and red over --skinRed (the rule of rows W, S, TM, GD, LP).
A STREAK PX: a skin px whose lum is lower by --drop or more than the middle lum of the skin px around it (a square of 2 * --win + 1 px; at least 20 skin px in it).
(A wrinkle of the brow is such px too: his file's still is read by the same rule and the row is the count against his.)
BODIES: streak px joined by their 8 neighbours. A body HANGS FROM THE LINE when one of its px lies within --reach px of a px that is not skin.
RS1: streak px in bodies that hang from the line: no more than in his file's still.
RS2: the longest such body (the longer side of its box, px): no longer than his.
Told beside, no bar: all streak px; the hanging bodies of 4 px or more with box, px, mean colour, and the mean colour of the skin around (how much redder: r - g
of the streak against r - g of the skin around).
--shares ref.png:x0,y0,x1,y1 with --hairSkinBox x0,y0,x1,y1 (B2318 (3)): the lum bounds are not the constants but stand, on each still read, at the constants' SHARES
between hair's and skin's lum (tools/lum_bounds_share.py: the shares from ref.png in its box, hair and skin of each still from --hairSkinBox of that still). Without it the tool does what it did.
--maskOut: per still, name.npy: the hanging bodies' px as a picture of the box (for tools/dent_px_whose.py --pxNpy).
"""
import os, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lum_bounds_share as lbs

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--marks'); ap.add_argument('--maskOut')
    ap.add_argument('--drop', type=float, default=10); ap.add_argument('--win', type=int, default=6); ap.add_argument('--reach', type=int, default=3); ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150)
    ap.add_argument('--shares'); ap.add_argument('--hairSkinBox'); a = ap.parse_args(); on, sharesTold = lbs.from_args(a.shares, a.hairSkinBox, (a.skinLum,)) if a.shares else (None, None); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; pad = a.win + a.reach
    def read(p):
        full = np.asarray(Image.open(p).convert('RGB')).astype(float); im = full[y0 - pad:y1 + pad, x0 - pad:x1 + pad]; Y = im @ [0.299, 0.587, 0.114]; bd, bt = on(p) if on else ({a.skinLum: a.skinLum}, None); skin = (Y > bd[a.skinLum]) & (im[..., 0] > a.skinRed)
        Ys = np.where(skin, Y, np.nan); k = 2 * a.win + 1
        med = nd.generic_filter(Ys, lambda v: np.nanmedian(v) if np.isfinite(v).sum() >= 20 else np.nan, size=k, mode='constant', cval=np.nan)
        streak = skin & np.isfinite(med) & (Y <= med - a.drop); near = nd.binary_dilation(~skin, iterations=a.reach)
        inner = np.zeros_like(streak); inner[pad:-pad, pad:-pad] = True; streak &= inner
        lab, n = nd.label(streak, structure=np.ones((3, 3))); hang = np.zeros_like(streak); bodies = []; longest = 0
        for i in range(1, n + 1):
            b = lab == i
            if not (b & near).any(): continue
            hang |= b; yy, xx = np.where(b); side = int(max(yy.max() - yy.min(), xx.max() - xx.min()) + 1); longest = max(longest, side)
            if b.sum() >= 4:
                ring = nd.binary_dilation(b, iterations=3) & skin & ~streak; c = im[b].mean(0); s = im[ring].mean(0) if ring.any() else c
                bodies.append({'px': int(b.sum()), 'box': [int(xx.min()) + x0 - pad, int(yy.min()) + y0 - pad, int(xx.max()) + x0 - pad + 1, int(yy.max()) + y0 - pad + 1], 'longerSidePx': side, 'meanRgb': [round(float(v), 1) for v in c], 'skinAroundMeanRgb': [round(float(v), 1) for v in s], 'redderThanTheSkinAround_rMinusG': round(float((c[0] - c[1]) - (s[0] - s[1])), 1), 'darkerThanTheSkinAround_lum': round(float((s - c) @ [0.299, 0.587, 0.114]), 1)})
        r = p + '.record.json'; j = json.load(open(r)) if os.path.exists(r) else {}
        out = {'lumBounds': bt, 'still': os.path.basename(p), 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'head': (j.get('head') or {}).get('file'), 'headSha256': (j.get('head') or {}).get('sha256'),
               'skinPx': int(skin[pad:-pad, pad:-pad].sum()), 'streakPx': int(streak.sum()), 'RS1_streakPxHangingFromTheLine': int(hang.sum()), 'RS2_longestHangingBodyPx': longest, 'hangingBodiesOf4PxOrMore': sorted(bodies, key=lambda q: -q['px'])}
        return out, im[pad:-pad, pad:-pad], hang[pad:-pad, pad:-pad]
    his, hi, hm = read(a.his); out = {'boundsAsShares': sharesTold, 'tool': 'pipeline/look/bench/donnie_hair/tools/skin_streak_row.py', 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'rule': {'skin': 'lum over %g and red over %g' % (a.skinLum, a.skinRed), 'streakPx': 'skin px with lum lower by %g or more than the middle lum of the skin px in a square of %d px' % (a.drop, 2 * a.win + 1), 'hangs': 'a body with a px within %d px of a px that is not skin' % a.reach}, 'his': his, 'kinds': {}}
    cells = [('his', hi, hm)]
    for s in a.stills.split(','):
        n, p = s.split('=', 1); k, im, m = read(p); k['RS1_met'] = bool(k['RS1_streakPxHangingFromTheLine'] <= his['RS1_streakPxHangingFromTheLine']); k['RS2_met'] = bool(k['RS2_longestHangingBodyPx'] <= his['RS2_longestHangingBodyPx']); out['kinds'][n] = k; cells.append((n, im, m))
        if a.maskOut: os.makedirs(a.maskOut, exist_ok=True); np.save(os.path.join(a.maskOut, n + '.npy'), m)
        print(n, {q: k[q] for q in k if not isinstance(k[q], (list, dict)) and q not in ('still', 'stillSha256', 'head')})
    print('his', {q: his[q] for q in his if not isinstance(his[q], (list, dict)) and q not in ('still', 'stillSha256', 'head')})
    json.dump(out, open(a.json, 'w'), indent=1)
    if a.marks:
        z = 6; w, h = (x1 - x0) * z, (y1 - y0) * z; sheet = Image.new('RGB', (w * len(cells), h * 2))
        for i, (n, im, m) in enumerate(cells):
            bare = Image.fromarray(im.astype(np.uint8)).resize((w, h), Image.NEAREST); mk = im.copy(); mk[m] = [0, 255, 255]; sheet.paste(bare, (w * i, 0)); sheet.paste(Image.fromarray(mk.astype(np.uint8)).resize((w, h), Image.NEAREST), (w * i, h))
        sheet.save(a.marks, quality=88)

if __name__ == '__main__': main()
