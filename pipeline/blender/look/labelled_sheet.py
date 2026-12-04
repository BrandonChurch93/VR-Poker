"""Labelled sheets for reviewers who are not told which built head is the newer one.

  python3 pipeline/blender/look/labelled_sheet.py presets <copy of F1.png> <stills of head 1> <stills of head 2> <out folder> <tag> [--note="..."]
  python3 pipeline/blender/look/labelled_sheet.py fringe  <copy of F1.png> <stills of head 1> <stills of head 2> <out folder> <tag> [--note="..."]

presets: three rows of four panels (rest, laugh, scowl, side look). Top row: the four faces of the key picture (a COPY,
  e.g. out/work/look/ref/F1.png; never the file under references/approved/). The other two rows: preset_1..4.png of the two
  built heads (build_head.py --stills=presets).
fringe:  top row: the key picture's rest face and a closer cut of its left side. The other two rows: rest_player.png and
  rest_left.png of the two built heads (pose_stills.py "rest:sal_cigarClench=1" --views=player,left --height=0.44 --size=720),
  each with a closer cut of the hair.
Every panel carries its label on the picture. It writes TWO JPEGs (at most 1568 pixels wide) with names that tell nothing:
in <tag>_1.jpg head 1 is the middle row and head 2 the bottom row; in <tag>_2.jpg the two built rows are swapped. The rows
are named by their place only (MIDDLE, BOTTOM). <tag>_key.txt says which is which and is not for the reviewers.
It reads no file under references/approved/ and writes only into the out folder.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
NOTE = next((a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--note=")), "")
mode, ref_path, one, two, out, tag = ARGS[:6]
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
GAP, BAR = 6, 30


def panel(im, label, size):
    """one picture at `size` with its label on a white bar under it"""
    p = Image.new("RGB", (size[0], size[1] + BAR), (255, 255, 255))
    p.paste(im.convert("RGB").resize(size, Image.LANCZOS), (0, 0))
    ImageDraw.Draw(p).text((8, size[1] + 2), label, fill=(0, 0, 0), font=FONT)
    return p


def sheet(rows):
    w = max(sum(p.size[0] for p in r) + GAP * (len(r) - 1) for r in rows)
    h = sum(r[0].size[1] for r in rows) + GAP * (len(rows) - 1)
    s = Image.new("RGB", (w, h), (255, 255, 255))
    y = 0
    for r in rows:
        x = 0
        for p in r:
            s.paste(p, (x, y))
            x += p.size[0] + GAP
        y += r[0].size[1] + GAP
    return s


ref = Image.open(ref_path).convert("RGB")
rw, rh = ref.size[0] // 2, ref.size[1] // 2
faces = [ref.crop((x * rw, y * rh, (x + 1) * rw, (y + 1) * rh)) for x, y in ((0, 0), (1, 0), (0, 1), (1, 1))]
POSE = ("rest", "laugh", "scowl", "side look")
if mode == "presets":
    size = (600, 448)
    top = [panel(f, "TOP: key picture (copy), " + POSE[i], size) for i, f in enumerate(faces)]

    def built(folder, where):
        return [panel(Image.open(os.path.join(folder, f"preset_{i + 1}.png")), f"{where}: built head, {POSE[i]}", size) for i in range(4)]
elif mode == "fringe":
    size = (600, 600)
    f = faces[0]
    # the key picture's rest face: its head, and a closer cut of the hair at his left (the picture's right)
    head = f.crop((int(rw * 0.24), int(rh * 0.06), int(rw * 0.24) + int(rh * 0.68), int(rh * 0.74)))
    near = f.crop((int(rw * 0.58), int(rh * 0.18), int(rw * 0.58) + int(rh * 0.26), int(rh * 0.18) + int(rh * 0.26)))
    nearr = f.crop((int(rw * 0.24), int(rh * 0.18), int(rw * 0.24) + int(rh * 0.26), int(rh * 0.18) + int(rh * 0.26)))
    top = [panel(head, "TOP: key picture (copy), rest", size), panel(near, "TOP: key picture, hair at his left", size),
           panel(nearr, "TOP: key picture, hair at his right", size)]

    def built(folder, where):
        a, b = Image.open(os.path.join(folder, "rest_player.png")), Image.open(os.path.join(folder, "rest_left.png"))
        n = a.size[0]
        return [panel(a.crop((int(n * 0.03), 0, int(n * 0.03) + int(n * 0.72), int(n * 0.72))), f"{where}: built head, player's eye", size),
                panel(b.crop((int(n * 0.28), 0, n, int(n * 0.72))), f"{where}: built head, from his left", size),
                panel(b.crop((int(n * 0.52), int(n * 0.07), int(n * 0.52) + int(n * 0.44), int(n * 0.07) + int(n * 0.44))), f"{where}: from his left, closer", size)]
else:
    raise SystemExit("mode: presets or fringe")
os.makedirs(out, exist_ok=True)
for n, (mid, bot) in ((1, (one, two)), (2, (two, one))):
    s = sheet([top, built(mid, "MIDDLE"), built(bot, "BOTTOM")])
    s.thumbnail((1568, 6000), Image.LANCZOS)
    s.save(os.path.join(out, f"{tag}_{n}.jpg"), quality=90)
    print(os.path.join(out, f"{tag}_{n}.jpg"), s.size)
with open(os.path.join(out, f"{tag}_key.txt"), "w") as k:
    k.write(f"KEY (not for the reviewers). Sheet {tag}, kind: {mode}.\n"
            f"{tag}_1.jpg: MIDDLE row = head 1, BOTTOM row = head 2.\n{tag}_2.jpg: MIDDLE row = head 2, BOTTOM row = head 1.\n"
            f"head 1 = {one}\nhead 2 = {two}\nTOP row in both: a copy of the key picture F1 ({ref_path}).\n{NOTE}\n")
