"""Vince's head: two quick stills for the lead between passes.

  python3 pipeline/heads/vince/wip_stills.py <work folder> <shots folder a> <shots folder b> <copy of F2> <copy of P2> <out folder>

Writes <time>_<commit>_front_beside_F2.png and <time>_<commit>_side_beside_P2.png: the still on the left, the sheet's own panel
on the right, same metres a pixel, eye lines on one row, nothing written on the picture. Each gets a .record.json.
The sheets are read from COPIES (never from references/approved).
"""
import datetime, hashlib, json, os, subprocess, sys
from PIL import Image

WORK, SA, SB, F2, P2, OUT = sys.argv[1:7]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
os.makedirs(OUT, exist_ok=True)
GEO = json.load(open(os.path.join(WORK, "geometry.json")))
FITJ = json.load(open(os.path.join(WORK, "fit.json")))
VJ = json.load(open(os.path.join(HERE, "vince.json")))
FP = json.load(open(os.path.join(HERE, "fit_points.json")))
GREY = (128, 128, 128)
shift = GEO["record"]["originShiftM"]


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


COMMIT = git("rev-parse", "HEAD")
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
NOW = datetime.datetime.now(datetime.timezone.utc)
STEM = NOW.strftime("%H%Mutc") + "_" + COMMIT[:8]


def sheet_at(img, mpp_sheet, at_px, mpp, at_out, size):
    k = mpp_sheet / mpp
    big = img.resize((round(img.size[0] * k), round(img.size[1] * k)), Image.LANCZOS)
    can = Image.new("RGB", size, GREY)
    can.paste(big, (round(at_out[0] - at_px[0] * k), round(at_out[1] - at_px[1] * k)))
    return can


def save(name, still, ref, what, v, mpp, eye_row):
    can = Image.new("RGB", (still.size[0] + ref.size[0] + 16, still.size[1]), GREY)
    can.paste(still, (0, 0)); can.paste(ref, (still.size[0] + 16, 0))
    p = os.path.join(OUT, name)
    can.save(p)
    json.dump({"made": NOW.strftime("%b %-d, %Y, %H:%M UTC"), "agent": "vince_head_builder", "commit": COMMIT, "changes": f"+{CHANGES} changes" if CHANGES else "0",
               "what": what, "engine": "Cycles, CPU", "samples": v["samples"], "weights": v["weights"], "metresPerPixel": mpp, "eyeLineRow": eye_row,
               "light": "one soft area light from his upper left front, a dim even fill from all round, plain mid-grey behind",
               "sha256": hashlib.sha256(open(p, "rb").read()).hexdigest()}, open(p + ".record.json", "w"), indent=1)
    print(p)


SH = json.load(open(os.path.join(SA, "shots.json")))
mpp = SH["metresPerPixel"]; v = SH["views"]["front"]; S = v["size"]
eye_row = S[1] / 2 + (v["centreM"][2] + shift[2]) / mpp
f2 = Image.open(F2).convert("RGB")
panel = f2.crop((0, 0, f2.size[0] // 2, f2.size[1] // 2))
sp = FP["front"]["sheet"]; ec = VJ["fit"]["eyeCorners"]
mid = [sum(sp[i][0] for i in ec) / 4, sum(sp[i][1] for i in ec) / 4]
ref = sheet_at(panel, FITJ["front"]["metresPerPixel"], mid, mpp, (S[0] / 2, eye_row), tuple(S))
save(STEM + "_front_beside_F2.png", Image.open(os.path.join(SA, "front.png")).convert("RGB"), ref,
     "left: the film head at rest on his body, from the front, a quick still. right: a copy of F2's top-left panel. Same metres a pixel, eye lines on one row", v, mpp, eye_row)
SH = json.load(open(os.path.join(SB, "shots.json")))
mpp = SH["metresPerPixel"]; v = SH["views"]["side"]; S = v["size"]
eye_row = S[1] / 2 + (v["centreM"][2] + shift[2]) / mpp
zero_col = S[0] / 2 - (v["centreM"][1] + shift[1]) / mpp
PR = VJ["fit"]["profile"]
ref = sheet_at(Image.open(P2).convert("RGB"), FITJ["profile"]["metresPerPixel"], (PR["yZeroCol"], PR["eyeRow"]), mpp, (zero_col, eye_row), tuple(S))
save(STEM + "_side_beside_P2.png", Image.open(os.path.join(SB, "side.png")).convert("RGB"), ref,
     "left: the film head at rest on his body, his left profile, a quick still. right: a copy of P2's profile. Same metres a pixel, eye lines on one row", v, mpp, eye_row)
