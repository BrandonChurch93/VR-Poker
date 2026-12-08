"""pair_eyes.py: two tiers, before and after, the same crop of the same view enlarged; nothing drawn on the picture.
    python3 pair_eyes.py --view blink_front --before-dir <dir with film.before, rough.before, film.after, rough.after> --crop -150,-55,150,55 --times 3 --out <png>
"""
import argparse, json, os
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--view'); ap.add_argument('--dir'); ap.add_argument('--crop', default='-150,-55,150,55'); ap.add_argument('--times', type=int, default=3); ap.add_argument('--out'); a = ap.parse_args()
c = [int(v) for v in a.crop.split(',')]; panels = []; rows = []
for t in ('film', 'rough'):
    row = []
    for side in ('before', 'after'):
        d = f'{a.dir}/{t}.{side}'; r = json.load(open(f'{d}/{a.view}.json')); im = Image.open(f'{d}/{a.view}.png').convert('RGB')
        x, y = int(round(r['midColumn'])), int(round(r['eyeRow'])); k = im.crop((x + c[0], y + c[1], x + c[2], y + c[3])); k = k.resize((k.width * a.times, k.height * a.times), Image.LANCZOS)
        row.append(k); panels.append(dict(tier=t, side=side, record=r, cropPxFromMidColumnAndEyeRow=c, enlarged=a.times))
    rows.append(row)
W = rows[0][0].width; H = rows[0][0].height; g = 6; out = Image.new('RGB', (2 * W + g, 2 * H + g), (46, 46, 46))
for i, row in enumerate(rows):
    for j, k in enumerate(row): out.paste(k, (j * (W + g), i * (H + g)))
out.save(a.out); json.dump(dict(picture=os.path.basename(a.out), layout='film above, rough below; before left, after right; nothing drawn on the pictures', panels=panels), open(a.out[:-4] + '.record.json', 'w'), indent=1)
print(a.out, out.size)
