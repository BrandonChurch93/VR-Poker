"""Count, for stills of tools/game_three_views.mjs, the px more than --off away from Brandon's file drawn the same way.

  python3 -B three_views_count.py --dir DIR --tier rough --names bound,a5 [--views rest,toPlayer,toSal] [--off 30] [--json out.json] [--sheet out.jpg]

For each view: px where any channel of NAME's still is more than --off from his still, over the whole frame and inside the window
(the box of the px where the first two names differ from each other by more than --off, grown by --grow px), and the same for a
dark rule (r+g+b under 60). The second name is "nearer" in a view when its whole-frame count is the smaller. The sheet has no words:
rows his / names..., columns the views, each cell the window's crop."""
import sys, json, argparse, numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--tier', default='rough'); ap.add_argument('--names', default='bound,a5'); ap.add_argument('--views', default='rest,toPlayer,toSal')
ap.add_argument('--off', type=int, default=30); ap.add_argument('--grow', type=int, default=40); ap.add_argument('--json'); ap.add_argument('--sheet'); ap.add_argument('--shrink', type=int, default=1); a = ap.parse_args()
names = a.names.split(','); out = {'off': a.off, 'views': {}}; cells = []
rd = lambda n, v: np.asarray(Image.open('%s/%s.%s.%s.png' % (a.dir, n, a.tier, v)).convert('RGB')).astype(int)
for v in a.views.split(','):
    H = rd('his', v); S = {n: rd(n, v) for n in names}; d2 = np.abs(S[names[0]] - S[names[1]]).max(2) > a.off; ys, xs = np.where(d2)
    box = [max(int(xs.min()) - a.grow, 0), max(int(ys.min()) - a.grow, 0), min(int(xs.max()) + a.grow, H.shape[1]), min(int(ys.max()) + a.grow, H.shape[0])] if len(xs) else [0, 0, H.shape[1], H.shape[0]]
    row = {'px': int(H.shape[0] * H.shape[1]), 'namesDifferFromEachOther': int(d2.sum()), 'window': box, 'windowPx': (box[2] - box[0]) * (box[3] - box[1])}
    for n in names:
        d = np.abs(S[n] - H).max(2); w = d[box[1]:box[3], box[0]:box[2]]
        row[n] = {'offWholeFrame': int((d > a.off).sum()), 'offInTheWindow': int((w > a.off).sum()), 'meanOffInTheWindow': round(float(w.mean()), 3),
                  'hisDarkNotHere': int(((H.sum(2) < 60) & ~(S[n].sum(2) < 60)).sum()), 'darkHereNotHis': int((~(H.sum(2) < 60) & (S[n].sum(2) < 60)).sum())}
    b, t = row[names[0]]['offWholeFrame'], row[names[1]]['offWholeFrame']; row['secondAgainstFirstPercent'] = round(100.0 * (t - b) / b, 3); row['secondNearer'] = t < b
    out['views'][v] = row; cells.append((box, [H] + [S[n] for n in names]))
    print(v, json.dumps(row))
nearer = sum(1 for r in out['views'].values() if r['secondNearer']); worst = max(r['secondAgainstFirstPercent'] for r in out['views'].values())
out['secondNearerInViews'] = nearer; out['worstPercentFurther'] = worst; out['ruleB1466_6'] = bool(nearer >= 2 and worst <= 3.0); print('nearer in', nearer, 'views; worst', worst, 'percent; rule met:', out['ruleB1466_6'])
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
if a.sheet:
    # every cell the same size: the largest window's, about each view's own window's middle, held inside the frame
    ww = max(b[2] - b[0] for b, _ in cells); hh = max(b[3] - b[1] for b, _ in cells); g = 8; nr = len(names) + 1; O = Image.new('RGB', (len(cells) * ww + g * (len(cells) - 1), nr * hh + (nr - 1) * g), (46, 46, 46)); out['sheetCells'] = {}
    for i, (b, ims) in enumerate(cells):
        Hh, Wd = ims[0].shape[:2]; x0 = min(max((b[0] + b[2] - ww) // 2, 0), Wd - ww); y0 = min(max((b[1] + b[3] - hh) // 2, 0), Hh - hh); out['sheetCells'][a.views.split(',')[i]] = [int(x0), int(y0), int(x0 + ww), int(y0 + hh)]
        for j, im in enumerate(ims): O.paste(Image.fromarray(im[y0:y0 + hh, x0:x0 + ww].astype(np.uint8)), (i * (ww + g), j * (hh + g)))
    if a.shrink > 1: O = O.resize((O.width // a.shrink, O.height // a.shrink), Image.LANCZOS)
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    O.save(a.sheet, quality=90); print(a.sheet, O.size)
