import sys, os, json, random
from PIL import Image, ImageDraw, ImageFont
# python3 kinds_sheet.py OUT.png KEY.json /tmp/COPY_OF_H5.png ROW ... : a sheet for blind readers, saved as PNG, every crop at its own
# full size. ROW is "name:kind=still.png,kind=still.png,...": two rows of the sheet come of it, the left sleeve's and the right
# sleeve's crop from the seat (0.24-0.46 and 0.54-0.76 by 0.80-1.0 of a 2720x1530 still). At each row's left stands the same sleeve
# of the copy of H5 (a window of the same size at the picture's foot, its left or right end); then the kinds, in an order drawn by
# lot afresh for every row, under the letters A, B, C. Nothing else is written on the sheet. The key goes to KEY.json, outside the repo.
out, keyf, h5 = sys.argv[1], sys.argv[2], Image.open(sys.argv[3]).convert('RGB')
rnd = random.Random(int.from_bytes(os.urandom(8), 'big')); f = ImageFont.load_default(size=36); rows = []; key = {}; PAD = 14; LEFT = 70; TOP = 50
for spec in sys.argv[4:]:
    name, kinds = spec.split(':', 1); kinds = [k.split('=') for k in kinds.split(',')]
    for side, (fx0, fx1) in (('left', (0.24, 0.46)), ('right', (0.54, 0.76))):
        order = kinds[:]; rnd.shuffle(order); cells = []
        for _, p in order:
            a = Image.open(p).convert('RGB'); w, h = a.size; cells.append(a.crop((int(fx0 * w), int(0.80 * h), int(fx1 * w), h)))
        cw, ch = cells[0].size; W5, H5 = h5.size
        ref = h5.crop((0, H5 - ch, cw, H5)) if side == 'left' else h5.crop((W5 - cw, H5 - ch, W5, H5))
        row = Image.new('RGB', (LEFT + (cw + PAD) * (len(cells) + 1) - PAD, ch), (255, 255, 255)); row.paste(ref, (LEFT, 0))
        for i, c in enumerate(cells): row.paste(c, (LEFT + (cw + PAD) * (i + 1), 0))
        ImageDraw.Draw(row).text((14, ch // 2 - 18), str(len(rows) + 1), fill=(0, 0, 0), font=f); rows.append(row)
        key[str(len(rows))] = {'row': f'{name}, {side} sleeve', **{'ABC'[i]: k for i, (k, _) in enumerate(order)}}
sheet = Image.new('RGB', (rows[0].size[0], TOP + sum(r.size[1] + PAD for r in rows) - PAD), (255, 255, 255)); d = ImageDraw.Draw(sheet); y = TOP
cw = (rows[0].size[0] - LEFT + PAD) // (len(kinds) + 1) - PAD
for i in range(len(kinds)): d.text((LEFT + (cw + PAD) * (i + 1) + cw // 2 - 12, 4), 'ABC'[i], fill=(0, 0, 0), font=f)
for r in rows: sheet.paste(r, (0, y)); y += r.size[1] + PAD
sheet.save(out, optimize=True); json.dump({'sheet': os.path.basename(out), 'rows': key}, open(keyf, 'w'), indent=1)
print(sheet.size, os.path.getsize(out))
