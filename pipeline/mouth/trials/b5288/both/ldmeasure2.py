#!/usr/bin/env python3
"""ldmeasure2.py: B5508 (1), the ONE measure on Vince's head's builder's SECOND line dark trial pair (film blob 8f4a8fd1 at dccf8e67,
pipeline/heads/vince/tripo/scratch/line_dark_pair2/), scratch only: one refit of VT90R's recipe over his trial film file, one carry of the carried film
file's piece (e681627e) onto that refit, one close draw of the laugh's peak (film, seat 1's eye, 13.3 degrees, 1280 x 720, C6.21, hand.before-draw, the
scratch tree unpatched). ldmeasure.py's read, word for word, with the second pair's files: the made file against the carried one, and the bright
orange-red px by rq3's rule (R over 180 and R over G over 1.9) in the close cell (still px = cell px + (235, 195)), counted in all and by place, on the
still in hand of the carried file (before) and on the new still (after). The places are ldmeasure.py's.
READINGS, written at 5:24 PM MT while the refit ran, before the still stood: the file check must show that the made file differs from the carried one
in stored colour alone and on skin rows alone; if it shows more, the px counts are not a measure of his trial and are named so. No forecast was made
for the second pair. The first pair's counts stand in ldmeasure.out (325 in all; 215, 74, 22, 14 by place; before 461; 363, 5, 93, 0); the first pair's
still is not in hand (the scratch was emptied), so the second is set beside the first by those printed counts and not px by px. No bar is set here:
the counts go to him and the lead as they are."""
import sys, numpy as np
from PIL import Image
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
BX0, BY0, BX1, BY1 = 235, 195, 955, 645
def prim(g): return g["json"]["meshes"][g["head"]["node"]["mesh"]]["primitives"][0]
def col(g):
    c = g["acc"](prim(g)["attributes"]["COLOR_0"])[:, :3].astype(float); return c * (255 if c.max() <= 1.0 else 255 / 65535 if c.max() > 255 else 1)
ga, gb = M.load("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"), M.load("/dev/shm/mi/ld2/ldcarried.film.glb"); ha, hb = ga["head"], gb["head"]
print(f"THE FILES. carried: {len(ha['P'])} rows; made on his trial: {len(hb['P'])} rows; bytes {len(open('/dev/shm/mi/v79/VT90Rp/vince-head.film.glb', 'rb').read())} / {len(open('/dev/shm/mi/ld2/ldcarried.film.glb', 'rb').read())}")
if ha["P"].shape == hb["P"].shape and ha["T"].shape == hb["T"].shape:
    Ca, Cb = col(ga), col(gb); dc = np.abs(Ca - Cb).max(1) >= 1; na, nb_ = prim(ga)["attributes"], prim(gb)["attributes"]
    print(f"   rest places differ by at most {np.abs(ha['P'] - hb['P']).max() * 1000:.6f} mm; triangles the same {bool((ha['T'] == hb['T']).all())}; parts the same {bool((ha['part'] == hb['part']).all())}; normals differ by at most {np.abs(ga['acc'](na['NORMAL']).astype(float) - gb['acc'](nb_['NORMAL']).astype(float)).max():.6f}; uv by at most {np.abs(ga['acc'](na['TEXCOORD_0']).astype(float) - gb['acc'](nb_['TEXCOORD_0']).astype(float)).max():.6f}")
    names = ga["json"]["meshes"][ha["node"]["mesh"]]["extras"]["targetNames"]; namesb = gb["json"]["meshes"][hb["node"]["mesh"]]["extras"]["targetNames"]; ta, tb = prim(ga)["targets"], prim(gb)["targets"]
    ds = max(np.abs(ga["acc"](ta[i]["POSITION"]).astype(float) - gb["acc"](tb[i]["POSITION"]).astype(float)).max() for i in range(len(names))) * 1000 if names == namesb else float("nan")
    print(f"   shapes' names the same {names == namesb} ({len(names)}); the greatest difference of any shape's step {ds:.6f} mm")
    print(f"   rows whose stored colour differs: {int(dc.sum())}, by part: " + ", ".join(f"part {int(p)}: {int((dc & (ha['part'] == p)).sum())}" for p in np.unique(ha["part"][dc])) + f"; new over old, middle {np.median(Cb[dc] / np.maximum(Ca[dc], 1)):.2f}")
    for o in np.unique(Ca[dc], axis=0): m = dc & (Ca == o).all(1); print(f"      stored ({', '.join(str(int(v)) for v in o)}) -> ({', '.join(str(int(v)) for v in np.median(Cb[m], 0))}) on {int(m.sum())} rows")
else: print("   the two files do not have the same rows or triangles: the px counts below are NOT a measure of his trial alone")
A = np.asarray(Image.open("/dev/shm/mi/lit/vt94c_twin/vince_film_cam_laugh.png").convert("RGB")).astype(float); Bn = np.asarray(Image.open("/dev/shm/mi/probe/ldm2/vince_film_cam_laugh.png").convert("RGB")).astype(float)
d = np.abs(A - Bn).max(2); print(f"THE STILLS. the whole still: {int((d > 0).sum())} px differ at all, {int((d > 1).sum())} by more than one level, greatest {int(d.max())}; outside the close cell {int((d[np.ix_(np.r_[0:BY0, BY1:720], np.arange(1280))] > 1).sum()) + int((d[BY0:BY1, np.r_[0:BX0, BX1:1280]] > 1).sum())} by more than one level")
a, b = A[BY0:BY1, BX0:BX1], Bn[BY0:BY1, BX0:BX1]; dcell = d[BY0:BY1, BX0:BX1]
def rule(x): return (x[..., 0] > 180) & (x[..., 0] / np.maximum(x[..., 1], 1) > 1.9)
oa, ob = rule(a), rule(b); yy, xx = np.mgrid[0:450, 0:720]; line = (yy >= 268) & (yy <= 278) & (xx >= 336) & (xx <= 399)
places = (("ALL the cell", np.ones(oa.shape, bool)), ("the left corner (cell x under 320)", (xx < 320) & ~line), ("the right corner (cell x 440 and over)", (xx >= 440) & ~line), ("the line under the middle lower teeth (cell x 336..399, y 268..278)", line), ("elsewhere", (xx >= 320) & (xx < 440) & ~line),
          ("the readers' left place alone (cell x 180..235, y 172..228)", (xx >= 180) & (xx <= 235) & (yy >= 172) & (yy <= 228)), ("the readers' right place alone (cell x 500..525, y 162..192)", (xx >= 500) & (xx <= 525) & (yy >= 162) & (yy <= 192)))
part = np.load("/dev/shm/mi/gap/both.part.npy")
for nm, m in places:
    x0 = oa & m; x1 = ob & m; line_ = f"   {nm}: BEFORE {int(x0.sum())} px, AFTER {int(x1.sum())} px; of the before's px still by the rule {int((x0 & ob).sum())}, gone {int((x0 & ~ob).sum())}; new px by the rule {int((x1 & ~oa).sum())}"
    if x0.any(): line_ += f"; on the before's px: R middle {np.median(a[x0][:, 0]):.0f} -> {np.median(b[x0][:, 0]):.0f}, R over G middle {np.median(a[x0][:, 0] / np.maximum(a[x0][:, 1], 1)):.2f} -> {np.median(b[x0][:, 0] / np.maximum(b[x0][:, 1], 1)):.2f}, colour middle ({', '.join(str(int(v)) for v in np.median(a[x0], 0))}) -> ({', '.join(str(int(v)) for v in np.median(b[x0], 0))})"
    if x1.any(): ys, xs = np.nonzero(x1); line_ += f"; the after's px lie cell x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}, on skin {int((part[x1] == 0).sum())}"
    print(line_)
print("   why a before's px left the rule: R at 180 or under " + str(int((oa & ~(b[..., 0] > 180)).sum())) + ", R over G at 1.9 or under " + str(int((oa & ~(b[..., 0] / np.maximum(b[..., 1], 1) > 1.9)).sum())) + " (a px may be in both)")
NAMES = {-1: "nothing of the head", 0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining"}
print("   px of the cell that move by more than one level, by part: " + ", ".join(f"{NAMES[p]} {int(((part == p) & (dcell > 1)).sum())} of {int((part == p).sum())}" for p in range(-1, 6)) + f"; greatest {int(dcell.max())}")
# the picture: the cell's mouth, before above, after below, natural size cut and the left corner ENLARGED 4x, nearest
from PIL import ImageDraw
k = 4; cx0, cx1, cy0, cy1 = 150, 330, 150, 300; W1 = 620; im = Image.new("RGB", (W1 + (cx1 - cx0) * k + 30, 2 * ((cy1 - cy0) * k + 22) + 26), (24, 24, 24)); dr = ImageDraw.Draw(im)
for i, (lab, x) in enumerate((("BEFORE: the carried film file e681627e", a), ("AFTER: its piece carried onto the SECOND line dark trial's refit (scratch)", b))):
    y = 18 + i * ((cy1 - cy0) * k + 22); im.paste(Image.fromarray(x[90:420, 50:670].astype(np.uint8)), (10, y)); dr.text((10, y - 14), lab + ". Left: cell x 50..669, y 90..419, natural size. Right: the left corner, cell x 150..329, y 150..299, ENLARGED 4x, nearest.", fill=(235, 235, 235))
    im.paste(Image.fromarray(x[cy0:cy1, cx0:cx1].astype(np.uint8)).resize(((cx1 - cx0) * k, (cy1 - cy0) * k), Image.NEAREST), (W1 + 20, y)); dr.rectangle((10 + cx0 - 50, y + cy0 - 90, 10 + cx1 - 50, y + cy1 - 90), outline=(0, 255, 255))
dr.text((10, im.size[1] - 16), "B5508 (1). Close laugh still (film, 13.3 deg). Cyan box on the left cut = the part enlarged on the right. Scratch only; nothing named or placed.", fill=(235, 235, 235))
im.save("/dev/shm/mi/probe/b5508_linedark2.png"); print("picture", im.size)
