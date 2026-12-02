"""One head before and after, under the key picture: three rows of the four preset panels, same camera and light.

  python3 pipeline/blender/look/before_after_sheet.py <copy of F1.png> <before stills folder> <after stills folder> <out, no extension>

Top row: the four panels of the key picture (a COPY, e.g. out/work/look/ref/F1.png; never the file under
references/approved/). Middle row: preset_1..4.png of an earlier build. Bottom row: preset_1..4.png of the build now.
Writes <out>.png and <out>.jpg (at most 1568 pixels wide). Nothing is written on the sheet: no letters, no names.

The earlier build is made from its commit in a second worktree, for example the head as reviewed at `ac9e80f`:
  git worktree add /tmp/wt_before ac9e80f && ln -s "$PWD/.tools" /tmp/wt_before/.tools
  (cd /tmp/wt_before && .tools/blender/blender --background --factory-startup --python pipeline/blender/look/build_head.py -- \
     config/showcase.json Sal ict_facekit /tmp/before/ict_facekit --stills=presets)
"""
import os
import sys

from PIL import Image

ref_path, before, after, out = sys.argv[1:5]
ref = Image.open(ref_path).convert("RGB")
w, h = ref.size[0] // 2, ref.size[1] // 2
cw, ch, gap = 600, 448, 6
sheet = Image.new("RGB", (4 * cw + 3 * gap, 3 * ch + 2 * gap), (255, 255, 255))
for i, (x, y) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))):
    sheet.paste(ref.crop((x * w, y * h, (x + 1) * w, (y + 1) * h)).resize((cw, ch), Image.LANCZOS), (i * (cw + gap), 0))
    for row, folder in ((1, before), (2, after)):
        sheet.paste(Image.open(os.path.join(folder, f"preset_{i + 1}.png")).convert("RGB").resize((cw, ch), Image.LANCZOS), (i * (cw + gap), row * (ch + gap)))
os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
sheet.save(out + ".png")
small = sheet.copy()
small.thumbnail((1568, 4000), Image.LANCZOS)
small.save(out + ".jpg", quality=90)
print(sheet.size, small.size)
