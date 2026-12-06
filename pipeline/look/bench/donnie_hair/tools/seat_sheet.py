"""One sheet from the seat at two angles of view (his file, then the named heads), with the px over --off off his file: whole frame, on the rough's hair, on its fringe rows.

  python3 -B seat_sheet.py --wide DIR1 --near DIR3 --names bound,g4 --head bound=rough.glb,g4=trial.glb [--views rest,toPlayer] [--off 30] [--win -56,58,56,100] [--zmin -40] --json out.json --sheet out.jpg [--title words]

Each DIR holds NAME.rough.VIEW.png with its record and his.rough.VIEW.png (game_three_views.mjs). "On the hair" = px where a hair row (three points of _PART 6) of
that head is the nearest row to the camera, drawn with the still's record (tip_rows.cam); "on the fringe" = the same for hair rows with their middle in the window.
The sheet, per view: the wide frame whole (shrunk 3); the head in the wide frame at 4 px a px (his, then each name); the near frame shrunk 2 (his, then each name)."""
import sys, os, json, argparse
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
from tip_rows import cam, raster
ap = argparse.ArgumentParser(); ap.add_argument('--wide', required=True); ap.add_argument('--near', required=True); ap.add_argument('--names', required=True); ap.add_argument('--head', required=True); ap.add_argument('--views', default='rest,toPlayer')
ap.add_argument('--off', type=int, default=30); ap.add_argument('--win', default='-56,58,56,100'); ap.add_argument('--zmin', type=float, default=-40.0); ap.add_argument('--json'); ap.add_argument('--sheet'); ap.add_argument('--title', default='')
a = ap.parse_args(); names = a.names.split(','); heads = dict(h.split('=') for h in a.head.split(',')); x0, y0, x1, y1 = [float(v) for v in a.win.split(',')]
rd = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int)
out = {'off': a.off, 'window': a.win, 'views': {}}; rows = []
for v in a.views.split(','):
    out['views'][v] = {}; cells = {}
    for tag, D in (('wide', a.wide), ('near', a.near)):
        his = rd(f'{D}/his.rough.{v}.png'); o = {}; cells[tag] = [('his', his)]
        for n in names:
            st = f'{D}/{n}.rough.{v}.png'; im = rd(st); rec = json.load(open(st + '.record.json')); W, H, proj = cam(rec); off = np.abs(im - his).max(2) > a.off
            M = g.read_mesh(*g.load(heads[n]), 'head'); P = M['P'].astype(float); T = M['T']; part = M['part'].ravel(); hair = (part[T] == 6).all(1); mid = P[T].mean(1) * 1000
            fr = hair & (mid[:, 0] >= x0) & (mid[:, 0] <= x1) & (mid[:, 1] >= y0) & (mid[:, 1] <= y1) & (mid[:, 2] > a.zmin); who = raster(proj(P), T, W, H); on = who >= 0; mh = on & hair[np.clip(who, 0, None)]; mf = on & fr[np.clip(who, 0, None)]
            ys, xs = np.where(on); o[n] = {'fovDeg': rec['camera']['fovDeg'], 'headSha256': rec['head']['sha256'][:8], 'headPx': int(on.sum()), 'hairPx': int(mh.sum()), 'fringePx': int(mf.sum()), 'offWholeFrame': int(off.sum()), 'offOnTheHead': int((off & on).sum()),
                    'offOnTheHair': int((off & mh).sum()), 'offOnTheFringe': int((off & mf).sum()), 'headBox': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]}
            cells[tag].append((n, im))
        out['views'][v][tag] = o
    b = out['views'][v]['wide'][names[0]]['headBox']; pad = 12; bx = (max(b[0] - pad, 0), max(b[1] - pad, 0), min(b[2] + pad, 1919), min(b[3] + pad, 1079))
    whole = Image.fromarray(cells['wide'][1][1].astype(np.uint8)); d = ImageDraw.Draw(whole); d.rectangle(bx, outline=(255, 230, 0), width=3); whole = whole.resize((640, 360), Image.LANCZOS)
    line = [(f'{v}: wide, whole frame ({names[0]})', whole)]
    for n, im in cells['wide']: c = Image.fromarray(im.astype(np.uint8)).crop(bx); big = c.height * 4 > 480; line.append((f"{v}: wide, {n}, {'4 px to 3 px' if big else '4 px a px'}", c.resize((c.width * 4 // 3, c.height * 4 // 3), Image.NEAREST) if big else c.resize((c.width * 4, c.height * 4), Image.NEAREST)))
    rows.append(line); rows.append([(f'{v}: near, {n}, shrunk 2', Image.fromarray(im.astype(np.uint8)).resize((960, 540), Image.LANCZOS)) for n, im in cells['near']])
if a.sheet:
    hs = [max(c.height for _, c in r) + 18 for r in rows]; Wd = max(sum(c.width + 6 for _, c in r) for r in rows); fw = sorted({o[names[0]]['fovDeg'] for vv in out['views'].values() for t, o in vv.items() if t == 'wide'}); fn = sorted({o[names[0]]['fovDeg'] for vv in out['views'].values() for t, o in vv.items() if t == 'near'})
    head = f"{a.title + '. ' if a.title else ''}From the seat. wide = angle of view {fw[0]:g} degrees; near = {fn[0]:g} degrees."
    sh = Image.new('RGB', (Wd, sum(hs) + 20), (30, 30, 30)); d = ImageDraw.Draw(sh); d.text((4, 4), head, fill=(255, 230, 0)); y = 20
    for r, h in zip(rows, hs):
        x = 0
        for t, c in r: d.text((x + 4, y + 3), t, fill=(255, 255, 255)); sh.paste(c, (x, y + 18)); x += c.width + 6
        y += h
    sh.save(a.sheet, quality=88); out['sheet'] = [os.path.basename(a.sheet), sh.size]
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
