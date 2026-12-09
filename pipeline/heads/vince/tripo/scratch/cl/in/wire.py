import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A
from PIL import Image, ImageDraw
pair, tier, lit, out = sys.argv[1:5]; S = 8; box = (575, 470, 715, 540)
w = json.load(open('/dev/shm/vh/w.far.json')); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g)
cam = ",".join(str(v) for v in w["eye"] + w["aim"] + [13.3]); px = A.proj(A.lay(g, w["shapes"]), w["world"], cam)
im = Image.open(lit).convert('RGB').crop(box).resize(((box[2] - box[0]) * S, (box[3] - box[1]) * S), Image.NEAREST); d = ImageDraw.Draw(im)
tri = g["tri"]; part = g["part"]; N = g.get("N")
f = lambda i: ((px[i, 0] - box[0]) * S, (px[i, 1] - box[1]) * S)
# front-facing skin triangles only
for a, b, c in tri[(part[tri] == 0).all(1)]:
    cr = (px[b, 0] - px[a, 0]) * (px[c, 1] - px[a, 1]) - (px[b, 1] - px[a, 1]) * (px[c, 0] - px[a, 0])
    if min(px[a, 0], px[b, 0], px[c, 0]) > box[2] or max(px[a, 0], px[b, 0], px[c, 0]) < box[0] or min(px[a, 1], px[b, 1], px[c, 1]) > box[3] or max(px[a, 1], px[b, 1], px[c, 1]) < box[1]: continue
    col = (0, 255, 0) if cr < 0 else (90, 90, 90)
    if cr < 0 or True: d.line([f(a), f(b), f(c), f(a)], fill=col, width=1)
for i in np.nonzero(part == 0)[0]:
    x, y = f(i)
    if 0 <= x < im.size[0] and 0 <= y < im.size[1]:
        col = (255, 255, 0) if pt["upLine"][i] else (255, 0, 255) if pt["loLine"][i] else (0, 128, 255) if pt["sb"][i] else (255, 255, 255)
        d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=col)
im.save(out)
