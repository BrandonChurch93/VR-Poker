"""A part of a pair made by compose_pack.py at twice its size: the same box cut from both halves (the sheet's tile
left, the render right), each enlarged two times, a grey strip between. No word or mark in the picture.

    python3 pipeline/heads/donnie/pair_at_2x.py <pair.png> <out.png> x0,y0,x1,y1      (pixels of a 600 x 680 half)
"""
import sys
from PIL import Image

from compose_pack import GAP, GAP_GREY

im = Image.open(sys.argv[1]).convert("RGB")
x0, y0, x1, y1 = (int(t) for t in sys.argv[3].split(","))
W = im.width - 600                                   # where the right half starts
halves = [im.crop((off + x0, y0, off + x1, y1)).resize(((x1 - x0) * 2, (y1 - y0) * 2), Image.LANCZOS) for off in (0, W)]
out = Image.new("RGB", (halves[0].width * 2 + GAP, halves[0].height), GAP_GREY)
out.paste(halves[0], (0, 0)); out.paste(halves[1], (halves[0].width + GAP, 0))
out.save(sys.argv[2])
