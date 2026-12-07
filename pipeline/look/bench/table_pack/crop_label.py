# B2375 (3): cuts one crop out of a whole still, as drawn (no px enlarged or changed), and sets around it a
# margin with ticks at a box's edges and under it a label. The ticks and the label lie outside the crop's px.
#   python3 crop_label.py whole.png out.png x0,y0,w,h bx0,by0,bx1,by1 "line" ["line" ...]
import sys
from PIL import Image, ImageDraw, ImageFont
src, dst, crop, box, lines = sys.argv[1], sys.argv[2], [int(n) for n in sys.argv[3].split(",")], [int(n) for n in sys.argv[4].split(",")], sys.argv[5:]
x0, y0, w, h = crop
im = Image.open(src).convert("RGB").crop((x0, y0, x0 + w, y0 + h))
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
M, LH = 26, 17
probe = ImageDraw.Draw(Image.new("RGB", (8, 8)))
wrapped = []
for line in lines:
    words, cur = line.split(" "), ""
    for word in words:
        t = (cur + " " + word).strip()
        if probe.textlength(t, font=font) <= w + 2 * M - 16: cur = t
        else: wrapped.append(cur); cur = word
    wrapped.append(cur)
W, H = w + 2 * M, h + 2 * M + LH * len(wrapped) + 10
out = Image.new("RGB", (W, H), (255, 255, 255))
out.paste(im, (M, M))
d = ImageDraw.Draw(out)
bx0, by0, bx1, by1 = box[0] - x0, box[1] - y0, box[2] - x0 + 1, box[3] - y0 + 1  # edges, in the crop's px
for x in (bx0, bx1):
    d.line([(M + x, 4), (M + x, M - 3)], fill=(200, 0, 0), width=1); d.line([(M + x, M + h + 2), (M + x, M + h + M - 5)], fill=(200, 0, 0), width=1)
for y in (by0, by1):
    d.line([(4, M + y), (M - 3, M + y)], fill=(200, 0, 0), width=1); d.line([(M + w + 2, M + y), (W - 5, M + y)], fill=(200, 0, 0), width=1)
for i, t in enumerate(wrapped): d.text((8, h + 2 * M + 2 + i * LH), t, fill=(0, 0, 0), font=font)
out.save(dst)
print(dst, out.size)
