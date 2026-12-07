# B2118 (3): the sheet's cell of frame 2280 beside the new film still, with the plate's box in px said above each.
# No paint goes on either picture; the words sit on the dark ground between them.
import sys, hashlib
from PIL import Image, ImageDraw, ImageFont
L = 'VR-Poker/out/work/b2032/film/f2280.on.png'
R = 'VR-Poker/out/work/b2118/f2280.film.merged.png'
out = sys.argv[1]
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 24)
fs = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 21)
M = 20; W = 1280; H = 720
top = 150; lab = 76; crop_h = 260
cw = M * 3 + W * 2
ch = top + lab + H + lab + crop_h + M
c = Image.new('RGB', (cw, ch), (24, 24, 24))
d = ImageDraw.Draw(c)
d.text((M, 16), 'Frame 2280 of hand.whole, seed 1987, view room.v1, film tier, 1280 by 720, 16 samples. Left: the cell of the by-lot sheet, as it was drawn at 8:23 PM.', font=f, fill=(235, 235, 235))
d.text((M, 52), 'Right: drawn anew on a scratch merge of e56c7ea0d onto 5502fde7 (merge 156ca034, on the packer\'s machine only).', font=f, fill=(235, 235, 235))
d.text((M, 88), 'Px are counted from the top left corner of a picture, first to last pixel of the plate. Nothing is painted on either picture.', font=f, fill=(235, 235, 235))
a = Image.open(L).convert('RGB'); b = Image.open(R).convert('RGB')
x1 = M; x2 = M * 2 + W; y = top
d.text((x1, y + 4), 'The sheet\'s cell: tree ac150967 with the two files of 6f1d242e', font=f, fill=(255, 255, 255))
d.text((x1, y + 38), 'plate\'s box  x 0 to 475, y 643 to 719  (by its rim; right edge 475 at the top, 469 at the bottom)', font=fs, fill=(200, 200, 200))
d.text((x2, y + 4), 'New still: 5502fde7 with e56c7ea0d merged', font=f, fill=(255, 255, 255))
d.text((x2, y + 38), 'plate\'s box  x 482 to 773, y 107 to 184  (pixels that differ from 5502fde7\'s own still)', font=fs, fill=(200, 200, 200))
y += lab
c.paste(a, (x1, y)); c.paste(b, (x2, y))
y += H
d.text((x1, y + 22), 'the same picture, x 0 to 639, y 590 to 719, each pixel repeated 2 by 2', font=fs, fill=(200, 200, 200))
d.text((x2, y + 22), 'the same picture, x 308 to 947, y 80 to 209, each pixel repeated 2 by 2', font=fs, fill=(200, 200, 200))
y += lab
c.paste(a.crop((0, 590, 640, 720)).resize((1280, 260), Image.NEAREST), (x1, y))
c.paste(b.crop((308, 80, 948, 210)).resize((1280, 260), Image.NEAREST), (x2, y))
c.save(out)
print(out, c.size, hashlib.sha256(open(out, 'rb').read()).hexdigest())
