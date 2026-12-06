"""One sheet of the crown under a grey hair, per view: his file, then each named head, each cut to the same box at --zoom px a px and shown --gain times lighter (clipped), with the px over --off off his file written under each.

  python3 -B bake_sheet.py --dir DIR --names bound,b1,b2n --counts name=reckon.json,... --box x0,y0,x1,y1 [--views rest,toPlayer] [--gain 2.0] [--zoom 1] --title words --sheet out.jpg

DIR holds NAME.rough.VIEW.png and his.rough.VIEW.png with their records (game_three_views.mjs). The counts are read from hair_gain_reckon.py's json (crownAndSides.over_asDrawn and smoothed.over_asDrawn); none is reckoned here."""
import os, json, argparse
import numpy as np
from PIL import Image, ImageDraw
ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--names', required=True); ap.add_argument('--counts', default=''); ap.add_argument('--box', required=True); ap.add_argument('--views', default='rest,toPlayer')
ap.add_argument('--gain', type=float, default=2.0); ap.add_argument('--zoom', type=int, default=1); ap.add_argument('--title', default=''); ap.add_argument('--sheet', required=True)
a = ap.parse_args(); names = a.names.split(','); bx = [int(v) for v in a.box.split(',')]; cnt = {k: json.load(open(p)) for k, p in (c.split('=') for c in a.counts.split(',') if c)}
rows = []
for v in a.views.split(','):
    line = []
    for n in ['his'] + names:
        p = f'{a.dir}/{n}.rough.{v}.png'; im = np.asarray(Image.open(p).convert('RGB')).astype(float)[bx[1]:bx[3], bx[0]:bx[2]]; rec = json.load(open(p + '.record.json'))
        c = Image.fromarray(np.clip(im * a.gain, 0, 255).astype(np.uint8)); c = c.resize((c.width * a.zoom, c.height * a.zoom), Image.NEAREST); t = f"{v}: {n}"
        if n in cnt: o = cnt[n]['views'][v]; t += f", over {cnt[n]['off'] if 'off' in cnt[n] else 30}: {o['crownAndSides']['over_asDrawn']:,} px; 12 mm averaged: {o['smoothed']['over_asDrawn']:,} px"
        line.append((t, c, rec['camera']['fovDeg']))
    rows.append(line)
fov = sorted({f for r in rows for _, _, f in r}); Wd = max(sum(c.width + 6 for _, c, _ in r) for r in rows); H = sum(max(c.height for _, c, _ in r) + 18 for r in rows) + 34
sh = Image.new('RGB', (Wd, H), (30, 30, 30)); d = ImageDraw.Draw(sh); d.text((4, 4), a.title, fill=(255, 230, 0))
d.text((4, 18), f"From the seat, angle of view {fov[0]:g} degrees. Box {a.box} of the 1920 by 1080 still at {a.zoom} px a px, shown {a.gain:g} times lighter (clipped at white). Counts: crown and sides, px over 30 off his file.", fill=(255, 230, 0)); y = 34
for r in rows:
    x = 0
    for t, c, _ in r: d.text((x + 4, y + 3), t, fill=(255, 255, 255)); sh.paste(c, (x, y + 18)); x += c.width + 6
    y += max(c.height for _, c, _ in r) + 18
sh.save(a.sheet, quality=90); print(json.dumps({'sheet': os.path.basename(a.sheet), 'size': sh.size, 'fovDeg': fov, 'box': bx, 'gain': a.gain}))
