# The pot's sheet as ONE picture (the lead's B5086 (3), B5137; the first builder's order of 9:54:33 AM; B4714 (1), (2), (5)). Outside the tree.
# python3 /home/user/probes/potsheet.py <out png> <key print (stays on this machine; the key to the lead alone)>
# Two rows. Each row: at the left a cut TBOX of the /tmp copy of T (2720x1530, at its own px), then the two film seat stills (2720x1530)
# side by side, each cut by the same BOX at its drawn size, nothing scaled. Which still lies left by a lot of the row's own
# (python secrets.SystemRandom). B4714 (5): if both rows lay one kind at the same side, both lots are drawn again; every draw is written in the key.
# Marks in the grey ground only (none over a cut): "T", "left", "right" above the columns, "row 1", "row 2" at the rows' left.
import sys, os, hashlib, secrets
from PIL import Image, ImageDraw, ImageFont
out, key = sys.argv[1:3]
S = '/home/user/stills/potsheet/'; TCOPY = '/tmp/T.copy.png'
BOX = (1120, 640, 1600, 880); TBOX = (600, 640, 1000, 980)
W, H = BOX[2] - BOX[0], BOX[3] - BOX[1]; TW, TH = TBOX[2] - TBOX[0], TBOX[3] - TBOX[1]
GAP = 20; GREY = (96, 96, 96); INK = (235, 235, 235); LAB = 110; HEAD = 50; RH = max(H, TH)
TREE = {'LINE': '26d2d379', 'TRIAL': '3172ea94'}
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
rng = secrets.SystemRandom()
k = ["THE KEY of the pot's sheet (for the lead alone; never pushed). Which still lies left in each row by a lot of the row's own (python secrets.SystemRandom).",
     "command: python3 " + " ".join(sys.argv)]
draws = 0
while True:
    draws += 1
    rows = [rng.sample(['LINE', 'TRIAL'], 2) for _ in range(2)]
    same = rows[0] == rows[1]
    k.append(f"lot draw {draws}: row 1 left to right {rows[0]}; row 2 left to right {rows[1]} -> {'one kind at the same side in both rows: DRAWN AGAIN (B4714 (5))' if same else 'kept'}")
    if not same: break
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 26)
xT = GAP + LAB; xL = xT + TW + GAP; xR = xL + W + GAP
im = Image.new('RGB', (xR + W + GAP, HEAD + 2 * RH + 3 * GAP), GREY)
d = ImageDraw.Draw(im)
for text, x, w in (('T', xT, TW), ('left', xL, W), ('right', xR, W)):
    tw = d.textlength(text, font=font); d.text((x + (w - tw) / 2, 12), text, font=font, fill=INK)
t = Image.open(TCOPY).convert('RGB'); assert t.size == (2720, 1530), t.size
k.append(f"T: cut {TBOX} of {TCOPY} ({os.path.getsize(TCOPY)} bytes, sha256 {sha(TCOPY)}; a cp of references/approved/VR Poker - R4 T - 2720x1530.png), at its own px, the same cut in both rows")
for n, row in enumerate(rows):
    y = HEAD + GAP + n * (RH + GAP)
    d.text((GAP, y + RH / 2 - 16), f"row {n + 1}", font=font, fill=INK)
    im.paste(t.crop(TBOX), (xT, y)); k.append(f"row {n + 1} T laid at {(xT, y)} to {(xT + TW, y + TH)}")
    for side, x, kind in (('left', xL, row[0]), ('right', xR, row[1])):
        src = S + f"pot.s2.t4000.{TREE[kind]}.film.png"
        s = Image.open(src).convert('RGB'); assert s.size == (2720, 1530), s.size
        im.paste(s.crop(BOX), (x, y))
        k.append(f"row {n + 1} {side}: {kind} {TREE[kind]}, cut {BOX} of {src} ({os.path.getsize(src)} bytes, sha256 {sha(src)}), laid at {(x, y)} to {(x + W, y + H)}")
im.save(out, 'PNG')
k.append(f"the picture: {out}, {im.width}x{im.height} px, {os.path.getsize(out)} bytes, sha256 {sha(out)}; ground {GREY}, gaps {GAP} px; marks in the ground only: T, left, right, row 1, row 2 (DejaVuSans 26 px, {INK})")
k.append("Headset: UNKNOWN")
open(key, 'w').write("\n".join(k) + "\n"); print("\n".join(l[:330] for l in k))
