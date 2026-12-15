# B8020 4 (i): one before and after picture for the offer: the head on the join (before) beside the placed head (after),
# from the seat and close, one tier. usage: python3 -B b8020_before_after.py BEFORE_SEAT= BEFORE_CLOSE= AFTER_SEAT= AFTER_CLOSE= OUT= TITLE=
import sys
from PIL import Image, ImageDraw
a = dict(x.split("=", 1) for x in sys.argv[1:]); H = 520
def cut(p, box):
    im = Image.open(p).convert("RGB").crop(box); return im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
SEAT = (760, 300, 1240, 760); CLOSE = (520, 0, 1320, 900)
cells = [("BEFORE (07307998), from the seat", cut(a["BEFORE_SEAT"], SEAT)), ("AFTER (M placed), from the seat", cut(a["AFTER_SEAT"], SEAT)), ("BEFORE, close", cut(a["BEFORE_CLOSE"], CLOSE)), ("AFTER, close", cut(a["AFTER_CLOSE"], CLOSE))]
W = sum(c[1].width + 8 for c in cells) + 8; s = Image.new("RGB", (W, H + 56), (34, 34, 34)); d = ImageDraw.Draw(s); d.text((8, 6), a["TITLE"], fill=(255, 255, 255)); x = 8
for t, im in cells: d.text((x, 26), t, fill=(235, 235, 235)); s.paste(im, (x, 44)); x += im.width + 8
s.save(a["OUT"]); print(a["OUT"], s.size)
