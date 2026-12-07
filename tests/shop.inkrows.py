# tests/shop.inkrows.py: the ink of the typewriter's face's glyphs by height, as the drawer inks a struck price
# (Lekton-Bold with its outline of 0.065 of the type's size), for the row of tests/shop.print that asks how much
# of a struck figure's ink lies in the strike's band (the lead's B2343, 3). Reads src/shop/type/Lekton-Bold.ttf,
# draws each glyph 1,000 px high and prints the table INK_BY_HEIGHT of tests/shop.print.test.ts. Writes nothing.
#   python3 tests/shop.inkrows.py
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont
S = 1000
HERE = os.path.dirname(os.path.abspath(__file__))
TTF = os.path.join(HERE, "..", "src", "shop", "type", "Lekton-Bold.ttf")
font = ImageFont.truetype(TTF, S)
OUTLINE = 0.025 + 0.04   # the drawer's line about a struck figure, of the type's size (draw3d.ts, drawPrice)
SLICE, LOW, HIGH = 0.025, -0.30, 0.90   # slices of the type's size, from under the line the type stands on to over it
def profile(ch):
    im = Image.new("L", (2 * S, 3 * S), 0)
    ImageDraw.Draw(im).text((S // 2, 2 * S), ch, font=font, fill=255, anchor="ls", stroke_width=int(round(S * OUTLINE / 2)), stroke_fill=255)
    ink = np.asarray(im) > 127
    rows = ink.sum(axis=1).astype(float)
    n = int(round((HIGH - LOW) / SLICE))
    out = []
    for k in range(n):
        lo, hi = LOW + k * SLICE, LOW + (k + 1) * SLICE
        y0, y1 = int(round(2 * S - hi * S)), int(round(2 * S - lo * S))
        out.append(rows[y0:y1].sum())
    total = ink.sum()
    assert abs(sum(out) - total) < 1, (ch, sum(out), total)
    return total / S / S, [int(round(1000 * v / total)) for v in out]
if __name__ == "__main__":
    print(f"// slices of {SLICE} of the type's size from {LOW} to {HIGH} over the line the type stands on; each glyph's ink in sq of the type's size, and its share in each slice, in thousandths")
    for ch in "$123458":
        area, prof = profile(ch)
        print(f'  "{ch}": {{ ink: {area:.4f}, by: [{", ".join(str(v) for v in prof)}] }},')
