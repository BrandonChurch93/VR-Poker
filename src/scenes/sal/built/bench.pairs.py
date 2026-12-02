"""Two heads side by side for reviewers who are not told which is which.

  python3 src/scenes/sal/built/bench.pairs.py <folder A> <folder B> <out folder> --a "<what A is>" --b "<what B is>"

Each folder is one made by bench.shots.mjs with the sets d179 and d179rest. For every frame it writes
<frame>X.jpg (A on the left) and <frame>Y.jpg (A on the right), the same for the rest face, each at most
1568 px wide, with the frame's number and nothing else on it; and KEY.lead.md, which says which is which
and what was measured. No picture is cropped or enlarged (factor 1): the head view already holds the head
and the shoulders. Nothing here says how a picture looks.
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont
import numpy as np

a_dir, b_dir, out = sys.argv[1:4]
opt = {sys.argv[i][2:]: sys.argv[i + 1] for i in range(4, len(sys.argv) - 1, 2)}
os.makedirs(out, exist_ok=True)
font = ImageFont.load_default()
ja, jb = (json.load(open(os.path.join(d, "shots.json"))) for d in (a_dir, b_dir))
rows = []

def sheet(left, right, words, name):
    w = left.width + right.width
    s = Image.new("RGB", (w, left.height + 26), (255, 255, 255))
    s.paste(left, (0, 0)); s.paste(right, (left.width, 0))
    d = ImageDraw.Draw(s)
    d.text((8, left.height + 7), f"{words}   left", fill=(0, 0, 0), font=font)
    d.text((left.width + 8, left.height + 7), f"{words}   right", fill=(0, 0, 0), font=font)
    if w > 1568:
        s = s.resize((1568, round(s.height * 1568 / w)), Image.LANCZOS)
    s.save(os.path.join(out, name), quality=88)
    return s.size

def pair(set_name, i, words, stem):
    ra, rb = ja["sets"][set_name][i], jb["sets"][set_name][i]
    assert ra["name"] == rb["name"], (ra["name"], rb["name"])
    A = Image.open(os.path.join(a_dir, ra["picture"])).convert("RGB")
    B = Image.open(os.path.join(b_dir, rb["picture"])).convert("RGB")
    assert A.size == B.size
    differ = int((np.asarray(ImageChops.difference(A, B)).max(axis=2) > 8).sum())
    size = sheet(A, B, words, f"{stem}X.jpg"); sheet(B, A, words, f"{stem}Y.jpg")
    rows.append((stem, ra, rb, differ, A.size, size))

for i, r in enumerate(ja["sets"]["d179"]):
    frame = r["asked"]["frame"]
    pair("d179", i, f"D1.79 frame {frame}", f"{frame:03d}")
pair("d179rest", 0, "rest face, no line", "rest")

n = lambda v: "" if v is None else (f"{v:.3f}" if isinstance(v, float) else str(v))
tip = lambda r: (r["numbers"].get("cigarTipPx") or [None, None])
with open(os.path.join(out, "KEY.lead.md"), "w") as f:
    f.write("# Key, for the lead alone\n\n")
    f.write(f"- A: {opt.get('a', a_dir)} (files: {ja['files']})\n- B: {opt.get('b', b_dir)} (files: {jb['files']})\n")
    f.write("- In every file whose name ends X, A is on the LEFT and B on the right. In every file whose name ends Y, A is on the RIGHT and B on the left.\n")
    f.write("- Same page, camera, lights and body for both; the two full pictures side by side, not cropped, not enlarged (factor 1).\n")
    f.write("- MEASURED below: jawOpen the face player gave at that frame on each head; the cigar tip's pixel on each; the pixels of the picture that differ between the two heads by more than 8 of 255 in any channel.\n\n")
    f.write("| Sheet | jawOpen A | jawOpen B | Cigar tip pixel A | Cigar tip pixel B | Pixels that differ, of one picture | One picture | Sheet |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n")
    for stem, ra, rb, differ, one, size in rows:
        ta, tb = tip(ra), tip(rb)
        f.write(f"| {stem}X, {stem}Y | {n(ra['numbers'].get('jawOpen'))} | {n(rb['numbers'].get('jawOpen'))} | {n(ta[0])}, {n(ta[1])} | {n(tb[0])}, {n(tb[1])} | {differ} of {one[0] * one[1]} | {one[0]} x {one[1]} | {size[0]} x {size[1]} |\n")
print(f"bench.pairs: {2 * len(rows)} sheets and KEY.lead.md in {out}")
