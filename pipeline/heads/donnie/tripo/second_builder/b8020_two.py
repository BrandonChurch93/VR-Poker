# B8020 4 (iii): one head's stills beside another's (before | after), a tier a sheet: close and from the seat, rest and laugh.
# With APPROVED=<references/approved> a cut of a COPY stands third in each group (for my own eye, in scratch: not for a commit).
# usage: python3 -B b8020_two.py A=<dir of before stills> B=<dir of after stills> OUT=<dir> NAME=<file word> [TA=before] [TB=after] [APPROVED=]
import sys, os, glob
from PIL import Image, ImageDraw
arg = dict(a.split("=", 1) for a in sys.argv[1:]); H = 440; os.makedirs(arg["OUT"], exist_ok=True); AP = arg.get("APPROVED")
def cut(p, box):
    im = Image.open(p).convert("RGB").crop(box); return im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
ap = lambda k: glob.glob(os.path.join(AP, f"VR Poker - R4 {k} - *.png"))[0]
for tier, T in (("film", "F"), ("rough", "R")):
    groups = []
    for R, box, cp in ((f"C{T}", (620, 150, 1220, 820), ("F3", (300, 30, 920, 900))), (f"C{T}L", (620, 150, 1220, 820), ("F3", (1520, 30, 2140, 900))), (f"S{T}", (820, 330, 1120, 640), ("P3", (970, 37, 1350, 526))), (f"S{T}L", (820, 330, 1120, 640), ("P3", (970, 37, 1350, 526)))):
        cells = [(f"{tag}; {tier}; {'close' if R[0] == 'C' else 'from the seat'}, {'laugh' if R.endswith('L') else 'rest'}", cut(glob.glob(os.path.join(d, f"{R}.{R}.{tier}.*.png"))[0], box)) for tag, d in ((arg.get("TA", "before"), arg["A"]), (arg.get("TB", "after"), arg["B"]))]
        if AP: cells.append((f"a COPY of {cp[0]}", cut(ap(cp[0]), cp[1])))
        groups.append(cells)
    wd = lambda gr: sum(c[1].width + 8 for c in gr); W = max(wd(groups[0]) + wd(groups[1]), wd(groups[2]) + wd(groups[3])) + 24; sh = Image.new("RGB", (W, 2 * (H + 30) + 8), (34, 34, 34)); d = ImageDraw.Draw(sh)
    for j, pair in enumerate(((groups[0], groups[1]), (groups[2], groups[3]))):
        x = 8
        for gr in pair:
            for t, im in gr: d.text((x, 6 + j * (H + 30)), t, fill=(235, 235, 235)); sh.paste(im, (x, 22 + j * (H + 30))); x += im.width + 8
            x += 8
    out = os.path.join(arg["OUT"], f"{arg['NAME']}.{tier}.png"); sh.save(out); print(out, sh.size)
