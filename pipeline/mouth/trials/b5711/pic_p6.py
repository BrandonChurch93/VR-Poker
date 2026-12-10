#!/usr/bin/env python3
"""pic_p6.py: a picture for Report 318. The carried film VT101f's still at the widest speech close (v101B_f13), the two boxes of p6depth.py, each
enlarged 16 times, nearest neighbour, no other filter. No draw; reads one still in shared memory; writes one png to shared memory."""
from PIL import Image, ImageDraw
im = Image.open("/dev/shm/mi/lit/v101B_f13/vince_film_cam_aaWidest.png").convert("RGB"); Z = 16
boxes = (((577, 555, 590, 568), "left box x 577..590, y 555..568", (581, 559, 586, 564)), ((710, 562, 730, 576), "right box x 710..730, y 562..576", (714, 566, 726, 572)))
tiles = []
for (x0, y0, x1, y1), nm, (a, b, c, d) in boxes:
    t = im.crop((x0, y0, x1 + 1, y1 + 1)).resize(((x1 - x0 + 1) * Z, (y1 - y0 + 1) * Z), Image.NEAREST); dr = ImageDraw.Draw(t); dr.rectangle(((a - x0) * Z, (b - y0) * Z, (c - x0 + 1) * Z - 1, (d - y0 + 1) * Z - 1), outline=(255, 255, 0)); tiles.append((t, nm))
W = sum(t.width for t, _ in tiles) + 30; H = max(t.height for t, _ in tiles) + 78; out = Image.new("RGB", (W, H), (20, 20, 20)); dr = ImageDraw.Draw(out)
dr.text((10, 6), "VT101f 80d6a64d (carried), film, widest speech, close 13.3 deg, seat 1's eye.", fill=(255, 255, 255)); dr.text((10, 20), "Each box 16x, nearest neighbour, no other filter. Yellow: the span of the lay's px apart", fill=(255, 255, 255)); dr.text((10, 34), "from the row (17 px left, 21 px right). No draw: the still in hand.", fill=(255, 255, 255))
x = 10
for t, nm in tiles: out.paste(t, (x, 56)); dr.text((x, H - 18), nm, fill=(255, 255, 255)); x += t.width + 10
out.save("/dev/shm/mi/b5711/b5711_p6_boxes.png"); print(out.size)
