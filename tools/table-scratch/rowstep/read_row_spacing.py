#!/usr/bin/env python3
"""Reads the spacing of the player's five cards on a COPY of the approved table picture T.

Use: cp "references/approved/VR Poker - R4 T - 2720x1530.png" /tmp/T.copy.png
     python3 read_row_spacing.py /tmp/T.copy.png
Never hand it the file inside references/approved/. It opens the copy for reading only and writes nothing.

The read (the lead's B6039 (2)): along one line of pixels across the five card shapes (y = 1020), each card is
drawn as a light shape with a dark line about it and felt beside it. The middle of each dark line is taken as
the weighted middle of the pixels darker than the felt by more than 25 of 255. A card's width is from the
middle of its left line to the middle of its right line; its middle is half way between; the spacing is from
middle to middle. The same is read down one card (x = 707) for its height. Millimetres come from the card's own
size in the same picture, so no camera and no scale of the room is used.
"""
import sys
from PIL import Image

CARD_W_MM, CARD_H_MM = 60.5, 87.0  # the card as the table builds it (src/scenes/table, kind "card")
ROW_Y, COL_X = 1020, 707


def dips(values, start, felt):
    out, cur = [], []
    for i, v in enumerate(values):
        if v < felt - 25:
            cur.append((start + i, felt - v))
        elif cur:
            out.append(sum((a + 0.5) * w for a, w in cur) / sum(w for _, w in cur))
            cur = []
    return out


def main(path):
    im = Image.open(path).convert("L")
    px = im.load()
    felt = px[727, ROW_Y]
    d = dips([px[x, ROW_Y] for x in range(680, 900)], 680, felt)
    assert len(d) == 10, f"expected the two lines of five cards, read {len(d)}"
    widths = [d[i + 1] - d[i] for i in range(0, 10, 2)]
    middles = [(d[i + 1] + d[i]) / 2 for i in range(0, 10, 2)]
    gaps = [middles[i + 1] - middles[i] for i in range(4)]
    between = [d[i + 1] - d[i] for i in range(1, 9, 2)]
    felt_between = [min(abs(px[x, ROW_Y] - felt) for x in range(int(d[i]) + 2, int(d[i + 1]) - 1)) for i in range(1, 9, 2)]
    v = dips([px[COL_X, y] for y in range(1000, 1075)], 1000, felt)
    assert len(v) == 2, f"expected the top and bottom line of one card, read {len(v)}"
    height = v[1] - v[0]
    w = sum(widths) / 5
    g = sum(gaps) / 4
    print(f"picture {im.size[0]} x {im.size[1]}, felt level {felt} of 255 at (727, {ROW_Y})")
    print("card middles, px: " + ", ".join(f"{m:.2f}" for m in middles))
    print("middle to middle, px: " + ", ".join(f"{x:.2f}" for x in gaps) + f"; mean {g:.3f}")
    print("card widths, line middle to line middle, px: " + ", ".join(f"{x:.2f}" for x in widths) + f"; mean {w:.3f}")
    print("between neighbours, line middle to line middle, px: " + ", ".join(f"{x:.2f}" for x in between))
    print("nearest pixel to the felt's level between neighbours, of 255: " + ", ".join(str(x) for x in felt_between))
    print(f"one card's height at x {COL_X}, px: {height:.2f}; height over width {height / w:.3f} (as built {CARD_H_MM / CARD_W_MM:.3f})")
    print(f"spacing in card widths: {g / w:.4f}")
    print(f"spacing by the card's width of {CARD_W_MM} mm: {g / w * CARD_W_MM:.1f} mm ({CARD_W_MM / w:.4f} mm a pixel)")
    print(f"spacing by the card's height of {CARD_H_MM} mm: {g / height * CARD_H_MM:.1f} mm ({CARD_H_MM / height:.4f} mm a pixel)")
    print(f"24 mm from card to card would be {24 / CARD_W_MM:.4f} card widths, {24 / CARD_W_MM * w:.1f} px, neighbours overlapping {w - 24 / CARD_W_MM * w:.1f} px")


if __name__ == "__main__":
    main(sys.argv[1])
