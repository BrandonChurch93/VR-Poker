# A print for the lead: each sleeve's body as read (px off the cloth's body blacked out, so no man and no table is in
# it), beside it the folds' light and shade (luma smoothed at W/50 less luma smoothed at W/7, over the latter; grey =
# none, white = +21 %, black = -21 %), and the numbers. All cuts px for px, nothing scaled.
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/tmp/wp/folds'); import fold_way
rows = json.load(open(sys.argv[1])); out = sys.argv[2]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20); fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
cells, table = [], []
for label, arg in rows:
    r = fold_way.read(arg); table.append((label, r))
    def tight(a):
        ys, xs = np.where(r['cut'].any(2)); return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    c, m = tight(r['cut']), tight(r['fmap']); pair = np.hstack([c, np.zeros((c.shape[0], 12, 3), np.uint8), m])
    cap = ['%s' % label, 'W %.0f px; folds %.1f deg off the arm' % (r['W'], r['way']), 'light and shade %.1f %% rms; share along the arm %.2f' % (r['rms'], r['along'])]
    w = max(pair.shape[1], 560); im = Image.new('RGB', (w, pair.shape[0] + 84), (24, 24, 24)); im.paste(Image.fromarray(pair), (0, 0)); d = ImageDraw.Draw(im)
    for i, t in enumerate(cap): d.text((4, pair.shape[0] + 4 + 26 * i), t, fill=(255, 255, 255), font=fb if i == 0 else font)
    cells.append(im)
per = int(sys.argv[3]) if len(sys.argv) > 3 else 4; lines = [cells[i:i + per] for i in range(0, len(cells), per)]
Wd = max(sum(c.width for c in l) + 16 * (len(l) + 1) for l in lines); Ht = sum(max(c.height for c in l) + 16 for l in lines) + 16
sheet = Image.new('RGB', (Wd, Ht), (24, 24, 24)); y = 16
for l in lines:
    x = 16
    for c in l: sheet.paste(c, (x, y)); x += c.width + 16
    y += max(c.height for c in l) + 16
sheet.save(out); print(sheet.size)
for label, r in table: print('%s | W %.0f | %.1f deg | %.1f %% | %.2f | one way %.2f' % (label, r['W'], r['way'], r['rms'], r['along'], r['coh']))
