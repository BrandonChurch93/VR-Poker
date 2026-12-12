#!/usr/bin/env python3
"""B6769: the cut for a status, by file, from the four stills pushed on stills/mouth1 at 174c58fe9.

No page, no draw. It reads the four stills as blobs of that commit (never a file of references/approved), finds by
itself the px where each camera's two stills differ, and writes ONE png:

  two rows (c2, c3), three cells a row:
    1  the box around the px in the plain still
    2  the same box in the still drawn less the named triangle(s)
    3  the same box of the plain in grey, the px that differ filled magenta and framed

Each px of a still is drawn SCALE x SCALE in the cut, nearest neighbour, which is no filter. Cells 1 and 2 carry no
mark. It then reads its own png back and counts, for cells 1 and 2, the px of the box whose SCALE x SCALE block holds
the still's bytes and no other.

Run:  python3 -B pipeline/mouth/trials/b6769/cut_b6769.py OUTDIR
Prints lines "cut_b6769.py | OK|NOT | ..." and ends 1 if any line is NOT.
"""
import hashlib
import io
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

ME = "cut_b6769.py"
COMMIT = "174c58fe9"
DIR = "stills/mouth1/"
BOX = 48
SCALE = 12
CELL = BOX * SCALE
MARGIN = 24
GAP = 24
TITLE_H = 92
LABEL_H = 92
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
MAGENTA = (255, 0, 255)

ROWS = [
    {
        "cam": "c2",
        "eye": "the seat's eye moved 0.20 m to the right",
        "plain": "b6754k_c2_plain.png",
        "less": "b6754k_c2_less_triangle.png",
        "sha_plain": "f9b7afe88e933da6",
        "sha_less": "fe0650ecd909d0e0",
        "lessWords": "less triangle 9462",
        "expect": [(504, 545)],
    },
    {
        "cam": "c3",
        "eye": "the seat's eye moved 0.20 m to the left",
        "plain": "b6754k_c3_plain.png",
        "less": "b6754k_c3_less_triangles.png",
        "sha_plain": "f36f01080fceefe5",
        "sha_less": "c748dc37a05ca297",
        "lessWords": "less triangles 8765, 8772 and 11358",
        "expect": [(497, 527), (502, 562), (528, 556)],
    },
]

bad = 0


def say(ok, text):
    global bad
    if ok is None:
        print(f"{ME} |     | {text}")
        return
    if not ok:
        bad += 1
    print(f"{ME} | {'OK ' if ok else 'NOT'} | {text}")


def blob(name):
    return subprocess.run(["git", "cat-file", "blob", f"{COMMIT}:{DIR}{name}"], check=True,
                          capture_output=True).stdout


def main():
    if len(sys.argv) != 2:
        print(f"{ME} | NOT | one argument: the folder the cut is written to")
        return 1
    outdir = sys.argv[1]
    os.makedirs(outdir, exist_ok=True)
    font = ImageFont.truetype(FONT, 17)
    small = ImageFont.truetype(FONT, 15)

    width = MARGIN * 2 + CELL * 3 + GAP * 2
    height = TITLE_H + len(ROWS) * (CELL + LABEL_H) + MARGIN
    sheet = Image.new("RGB", (width, height), (255, 255, 255))
    draw = ImageDraw.Draw(sheet)
    draw.text((MARGIN, 14), "VR Poker. Vince, the rough head, frame 46 of line C6.21, preset night.first. "
              "Cut by file from four stills (1080 x 1080) on stills/mouth1 at 174c58fe9.",
              font=font, fill=(0, 0, 0))
    draw.text((MARGIN, 40), f"Each px of a still is drawn {SCALE} x {SCALE} here, with no filter; each cell is a box of "
              f"{BOX} x {BOX} px. Cells 1 and 2 carry no mark. Neither camera is the seat's own eye.",
              font=font, fill=(0, 0, 0))
    draw.text((MARGIN, 66), "Cell 3 is cell 1 in grey; the px where cell 1 and cell 2 do not hold the same bytes are "
              "filled magenta, with a magenta frame around each.", font=font, fill=(0, 0, 0))

    kept = []
    for r, row in enumerate(ROWS):
        raw_p, raw_l = blob(row["plain"]), blob(row["less"])
        for raw, key, name in ((raw_p, "sha_plain", row["plain"]), (raw_l, "sha_less", row["less"])):
            h = hashlib.sha256(raw).hexdigest()[:16]
            say(h == row[key], f"{name} at {COMMIT}: {len(raw):,} bytes, sha256 {h} (the pushed paper's {row[key]})")
        plain = Image.open(io.BytesIO(raw_p)).convert("RGB")
        less = Image.open(io.BytesIO(raw_l)).convert("RGB")
        say(plain.size == (1080, 1080) and less.size == (1080, 1080),
            f"{row['cam']}: the two stills are {plain.size[0]} x {plain.size[1]} and {less.size[0]} x {less.size[1]}")
        pp, pl = plain.load(), less.load()
        differ = [(x, y) for y in range(plain.size[1]) for x in range(plain.size[0]) if pp[x, y] != pl[x, y]]
        say(sorted(differ) == sorted(row["expect"]),
            f"{row['cam']}: px of the whole still where the two differ: {len(differ)}: "
            f"{', '.join(f'({x}, {y})' for x, y in differ)} (read K's: {len(row['expect'])})")
        if not differ:
            differ = list(row["expect"])
        xs, ys = [p[0] for p in differ], [p[1] for p in differ]
        x0 = (min(xs) + max(xs) + 1) // 2 - BOX // 2
        y0 = (min(ys) + max(ys) + 1) // 2 - BOX // 2
        inside = [p for p in differ if x0 <= p[0] < x0 + BOX and y0 <= p[1] < y0 + BOX]
        say(len(inside) == len(differ),
            f"{row['cam']}: the box is x {x0} to {x0 + BOX - 1}, y {y0} to {y0 + BOX - 1}; "
            f"px that differ inside it: {len(inside)} of {len(differ)}")

        top = TITLE_H + r * (CELL + LABEL_H)
        lefts = [MARGIN + c * (CELL + GAP) for c in range(3)]
        crop_p = plain.crop((x0, y0, x0 + BOX, y0 + BOX))
        crop_l = less.crop((x0, y0, x0 + BOX, y0 + BOX))
        sheet.paste(crop_p.resize((CELL, CELL), Image.NEAREST), (lefts[0], top))
        sheet.paste(crop_l.resize((CELL, CELL), Image.NEAREST), (lefts[1], top))
        grey = crop_p.convert("L").point(lambda v: 96 + (v * 5) // 8).convert("RGB")
        sheet.paste(grey.resize((CELL, CELL), Image.NEAREST), (lefts[2], top))
        for (x, y) in inside:
            cx, cy = lefts[2] + (x - x0) * SCALE, top + (y - y0) * SCALE
            draw.rectangle((cx, cy, cx + SCALE - 1, cy + SCALE - 1), fill=MAGENTA)
            draw.rectangle((cx - 2 * SCALE, cy - 2 * SCALE, cx + 3 * SCALE - 1, cy + 3 * SCALE - 1),
                           outline=MAGENTA, width=3)
        for left in lefts:
            draw.rectangle((left - 1, top - 1, left + CELL, top + CELL), outline=(0, 0, 0), width=1)

        where = f"x {x0} to {x0 + BOX - 1}, y {y0} to {y0 + BOX - 1}"
        px_words = ", ".join(f"({x}, {y})" for x, y in inside)
        labels = [
            [f"{row['cam']}, cell 1: the plain still", f"{row['eye']}", where],
            [f"{row['cam']}, cell 2: the same box, the head drawn", f"{row['lessWords']}", where],
            [f"{row['cam']}, cell 3: where cells 1 and 2 differ: {len(inside)} px",
             f"{px_words}", "magenta, framed; the rest is cell 1 in grey"],
        ]
        for left, lines in zip(lefts, labels):
            for i, line in enumerate(lines):
                draw.text((left, top + CELL + 10 + i * 22), line, font=font if i == 0 else small, fill=(0, 0, 0))
        kept.append((row, x0, y0, top, lefts, pp, pl))

    out = os.path.join(outdir, "b6769_cut_c2_c3_x12.png")
    sheet.save(out, format="PNG")
    raw = open(out, "rb").read()
    back = Image.open(io.BytesIO(raw)).convert("RGB")
    pb = back.load()
    for row, x0, y0, top, lefts, pp, pl in kept:
        for c, (src, name) in enumerate(((pp, "cell 1"), (pl, "cell 2"))):
            held = 0
            for by in range(BOX):
                for bx in range(BOX):
                    want = src[x0 + bx, y0 + by]
                    ox, oy = lefts[c] + bx * SCALE, top + by * SCALE
                    if all(pb[ox + i, oy + j] == want for j in range(SCALE) for i in range(SCALE)):
                        held += 1
            say(held == BOX * BOX, f"{row['cam']} {name}, read back from the cut: px of the box whose "
                f"{SCALE} x {SCALE} block holds the still's bytes and no other: {held:,} of {BOX * BOX:,}")
    say(None, f"scale {SCALE}, nearest neighbour (no filter); box {BOX} x {BOX} px; cell {CELL} x {CELL} px")
    say(len(raw) < 10 * 1024 * 1024,
        f"the cut: {out}: {back.size[0]} x {back.size[1]} px, {len(raw):,} bytes, sha256 {hashlib.sha256(raw).hexdigest()}")
    say(None, f"lines that are NOT: {bad}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
