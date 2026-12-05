"""Vince's faces: each face before and after one change, beside F2's own panel.

  python3 pipeline/heads/vince/face_pair.py <work folder> <keep folder of this commit> <first 8 of the commit before, or none> <copy of F2> <out folder> <shots folder>...

Writes <time>_<commit>_<face>_before_after_F2.png: the still from the commit before, the still from this commit, a copy of
F2's panel; same metres a pixel, eye lines on one row, nothing written on the picture. With "none" the picture is the still
and the panel only (<time>_<commit>_<face>_beside_F2.png). Each gets a .record.json naming both commits.
The sheet is read from a COPY (never from references/approved).
"""
import datetime, hashlib, json, os, shutil, subprocess, sys
from PIL import Image

WORK, KEEP, BEFORE, F2, OUT = sys.argv[1:6]
SHOTS = sys.argv[6:]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
os.makedirs(OUT, exist_ok=True)
GEO = json.load(open(os.path.join(WORK, "geometry.json")))
FITJ = json.load(open(os.path.join(WORK, "fit.json")))
VJ = json.load(open(os.path.join(HERE, "vince.json")))
FP = json.load(open(os.path.join(HERE, "fit_points.json")))
PRE = json.load(open(os.path.join(HERE, "presets.json")))
GREY = (128, 128, 128)
shift = GEO["record"]["originShiftM"]
BOX = (150, 50, 770, 800)                                  # the head and collar, cut from each 920 x 920 still


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


COMMIT = git("rev-parse", "HEAD")
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
NOW = datetime.datetime.now(datetime.timezone.utc)
STEM = NOW.strftime("%H%Mutc") + "_" + COMMIT[:8]
PANELS = dict(PRE["panels"]); PANELS.update(PRE.get("morePanels", {}))
f2 = Image.open(F2).convert("RGB")
ec = VJ["fit"]["eyeCorners"]
for folder in SHOTS:
    SH = json.load(open(os.path.join(folder, "shots.json")))
    mpp = SH["metresPerPixel"]
    for name, v in SH["views"].items():
        face = name[len("preset_"):]
        still = Image.open(os.path.join(folder, name + ".png")).convert("RGB")
        shutil.copy(os.path.join(folder, name + ".png"), os.path.join(KEEP, name + ".png"))
        json.dump({"commit": COMMIT, "changes": CHANGES, "samples": v["samples"], "weights": v["weights"]}, open(os.path.join(KEEP, name + ".json"), "w"))
        S = v["size"]
        eye_row = S[1] / 2 + (v["centreM"][2] + shift[2]) / mpp
        pts = FP["sheetFaces"][PANELS[face]]["points"]
        pm = [sum(pts[i][0] for i in ec) / 4, sum(pts[i][1] for i in ec) / 4]
        pan = f2.crop(tuple(FP["panels"][PANELS[face]]))
        k = FITJ["front"]["metresPerPixel"] / mpp
        big = pan.resize((round(pan.size[0] * k), round(pan.size[1] * k)), Image.LANCZOS)
        ref = Image.new("RGB", tuple(S), GREY)
        ref.paste(big, (round(S[0] / 2 - pm[0] * k), round(eye_row - pm[1] * k)))
        cells = [still.crop(BOX), ref.crop(BOX)]
        rec = {"made": NOW.strftime("%b %-d, %Y, %H:%M UTC"), "agent": "vince_head_builder", "commit": COMMIT, "changes": f"+{CHANGES} changes" if CHANGES else "0",
               "face": face, "weights": v["weights"], "samples": v["samples"], "engine": "Cycles, CPU", "metresPerPixel": mpp, "eyeLineRow": eye_row,
               "panel": PANELS[face], "panelNote": PRE.get("morePanelNotes", {}).get(face),
               "light": "one soft area light from his upper left front, a dim even fill from all round, plain mid-grey behind"}
        if BEFORE != "none":
            bp = os.path.join(WORK, "pair", BEFORE, name + ".png")
            bj = json.load(open(os.path.join(WORK, "pair", BEFORE, name + ".json")))
            cells.insert(0, Image.open(bp).convert("RGB").crop(BOX))
            rec["what"] = "left: the film head on his body with this face, from the commit before. middle: the same from this commit. right: a copy of F2's panel. Same metres a pixel, eye lines on one row"
            rec["before"] = {"commit": bj["commit"], "changes": f"+{bj['changes']} changes" if bj["changes"] else "0", "samples": bj["samples"], "weights": bj["weights"], "sha256": hashlib.sha256(open(bp, "rb").read()).hexdigest()}
            fn = f"{STEM}_{face}_before_after_F2.png"
        else:
            rec["what"] = "left: the film head on his body with this face. right: a copy of F2's panel. Same metres a pixel, eye lines on one row"
            fn = f"{STEM}_{face}_beside_F2.png"
        cw, ch = BOX[2] - BOX[0], BOX[3] - BOX[1]
        can = Image.new("RGB", (len(cells) * cw + (len(cells) - 1) * 16, ch), GREY)
        for i, c in enumerate(cells):
            can.paste(c, (i * (cw + 16), 0))
        p = os.path.join(OUT, fn)
        can.save(p)
        rec["sha256"] = hashlib.sha256(open(p, "rb").read()).hexdigest()
        json.dump(rec, open(p + ".record.json", "w"), indent=1)
        print(p)
