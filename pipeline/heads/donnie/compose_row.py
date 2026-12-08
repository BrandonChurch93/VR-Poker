"""One row of faces for a reader who has not seen the work: a sheet's tile, then the render(s) that stand beside it,
then the next tile and its render(s). Every piece is the same size with the eyes on the same line; no word is drawn
into the picture. The tiles are taken as the left halves of pairs that compose_pack.py wrote (so the pack's own check
of each tile holds for them); the renders are the files render_proofs.py wrote.

  python3 compose_row.py --out row.png  pairs/laugh.png  renders/preset_open_laugh.png  renders/smile_front.png  pairs/scowl.png  renders/preset_scowl.png

A file whose name sits in a `pairs` pack (it is two halves wide) gives its left half; any other file is used whole.
"""
import sys
from PIL import Image

HALF = (600, 680); GAP = 12


def main():
    a = sys.argv[1:]
    out = a[a.index("--out") + 1]
    files = [f for i, f in enumerate(a) if f != "--out" and (i == 0 or a[i - 1] != "--out")]
    parts = []
    for f in files:
        im = Image.open(f).convert("RGB")
        if im.width >= 2 * HALF[0]:
            im = im.crop((0, 0, HALF[0], HALF[1]))
        assert im.size == HALF, (f, im.size)
        parts.append(im)
    row = Image.new("RGB", (len(parts) * HALF[0] + (len(parts) - 1) * GAP, HALF[1]), (128, 128, 128))
    for i, im in enumerate(parts):
        row.paste(im, (i * (HALF[0] + GAP), 0))
    row.save(out)
    print(out, row.size, len(parts), "pieces")


if __name__ == "__main__":
    main()
