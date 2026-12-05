"""Vince's head: the proof pictures and the numbers beside them.

  python3 pipeline/heads/vince/proofs.py <work folder> <shots folder> <copy of F2> <copy of P2> <film.glb> <rough.glb> <out folder>

Each picture pairs a still with the sheet's own panel at the same scale, eye lines level; nothing is written on a picture.
The sheets are read from COPIES (never from references/approved). Each picture gets a .record.json naming the commit.
"""
import datetime, hashlib, json, os, subprocess, sys
from PIL import Image

WORK, SHOTS, F2, P2, FILM, ROUGH, OUT = sys.argv[1:8]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
os.makedirs(OUT, exist_ok=True)
GEO = json.load(open(os.path.join(WORK, "geometry.json")))
FITJ = json.load(open(os.path.join(WORK, "fit.json")))
EXP = json.load(open(os.path.join(WORK, "export.json")))
SH = json.load(open(os.path.join(SHOTS, "shots.json")))
VJ = json.load(open(os.path.join(HERE, "vince.json")))
FP = json.load(open(os.path.join(HERE, "fit_points.json")))
GREY = (128, 128, 128)
shift = GEO["record"]["originShiftM"]          # the fit's frame (eye line at z 0) seen from the head's own origin


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


COMMIT = git("rev-parse", "HEAD")
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])


def record(name, what, extra=None):
    r = {"made": datetime.datetime.now(datetime.timezone.utc).strftime("%b %-d, %Y, %H:%M UTC"), "agent": "vince_head_builder", "commit": COMMIT,
         "changes": f"+{CHANGES} changes" if CHANGES else "0", "what": what, "engine": "Cycles, CPU", "light": "one soft area light from his upper left front (the side F2 is lit from), a dim even fill from all round (world 0.35), plain mid-grey behind",
         "filmSha256": sha(FILM), "roughSha256": sha(ROUGH), "sha256": sha(os.path.join(OUT, name))}
    r.update(extra or {})
    json.dump(r, open(os.path.join(OUT, name + ".record.json"), "w"), indent=1)


def shot(n):
    return Image.open(os.path.join(SHOTS, n + ".png")).convert("RGB")


def sheet_at(img, mpp_sheet, at_px, mpp, at_out, size):
    """the sheet resampled to mpp metres a pixel, with its pixel at_px landing on at_out of a canvas of size."""
    k = mpp_sheet / mpp
    big = img.resize((round(img.size[0] * k), round(img.size[1] * k)), Image.LANCZOS)
    can = Image.new("RGB", size, GREY)
    can.paste(big, (round(at_out[0] - at_px[0] * k), round(at_out[1] - at_px[1] * k)))
    return can


def side_by_side(a, b, gap=16):
    can = Image.new("RGB", (a.size[0] + b.size[0] + gap, max(a.size[1], b.size[1])), GREY)
    can.paste(a, (0, 0)); can.paste(b, (a.size[0] + gap, 0))
    return can


mpp = SH["metresPerPixel"]
# ---- front beside F2's top-left panel
v = SH["views"]["front"]
S = v["size"]
eye_row = S[1] / 2 + (v["centreM"][2] - (-shift[2])) / mpp          # the row of the fit's eye line
eye_col = S[0] / 2
f2 = Image.open(F2).convert("RGB")
panel = f2.crop((0, 0, f2.size[0] // 2, f2.size[1] // 2))
sp = FP["front"]["sheet"]
ec = VJ["fit"]["eyeCorners"]
mid = [sum(sp[i][0] for i in ec) / 4, sum(sp[i][1] for i in ec) / 4]
ref = sheet_at(panel, FITJ["front"]["metresPerPixel"], mid, mpp, (eye_col, eye_row), tuple(S))
side_by_side(shot("front"), ref).save(os.path.join(OUT, "front_vs_F2.png"))
record("front_vs_F2.png", "left: the film head at rest on his body, from the front. right: a copy of F2's top-left panel. Same metres a pixel, eye lines on one row",
       {"metresPerPixel": mpp, "eyeLineRow": eye_row, "weights": v["weights"], "samples": v["samples"]})
# ---- left profile beside P2's profile
v = SH["views"]["side"]
eye_row = S[1] / 2 + (v["centreM"][2] + shift[2]) / mpp
zero_col = S[0] / 2 - (v["centreM"][1] + shift[1]) / mpp               # the column of the fit's y = 0 (image right is his back)
p2 = Image.open(P2).convert("RGB")
PR = VJ["fit"]["profile"]
ref = sheet_at(p2, FITJ["profile"]["metresPerPixel"], (PR["yZeroCol"], PR["eyeRow"]), mpp, (zero_col, eye_row), tuple(S))
side_by_side(shot("side"), ref).save(os.path.join(OUT, "side_vs_P2.png"))
record("side_vs_P2.png", "left: the film head at rest on his body, his left profile. right: a copy of P2's profile, head and shoulders. Same metres a pixel, eye lines on one row",
       {"metresPerPixel": mpp, "eyeLineRow": eye_row, "weights": v["weights"], "samples": v["samples"]})
# ---- three-quarter, alone
shot("threequarter").save(os.path.join(OUT, "threequarter.png"))
record("threequarter.png", "the film head at rest on his body, three-quarter view", {"samples": SH["views"]["threequarter"]["samples"]})
# ---- the jaw open, the lids shut
a = side_by_side(shot("jawOpen"), shot("jawOpen_tq")); b = side_by_side(shot("blink"), shot("blink_side"))
can = Image.new("RGB", (a.size[0], a.size[1] + b.size[1] + 16), GREY)
can.paste(a, (0, 0)); can.paste(b, (0, a.size[1] + 16))
can.save(os.path.join(OUT, "open_and_blink.png"))
record("open_and_blink.png", "top: jawOpen at 1, front and three-quarter. bottom: eyeBlinkLeft and eyeBlinkRight at 1, front and left profile",
       {"weights": [SH["views"]["jawOpen"]["weights"], SH["views"]["blink"]["weights"]], "samples": SH["views"]["jawOpen"]["samples"]})

# ---- the four faces of F2: each render over its own panel, same scale, eye lines level
PRE = json.load(open(os.path.join(HERE, "presets.json")))
if all(os.path.exists(os.path.join(SHOTS, "preset_" + n + ".png")) for n in PRE["faces"]):
    box = (150, 50, 770, 800)                       # the head and collar, cut from each 920 x 920 still
    cw, ch = box[2] - box[0], box[3] - box[1]
    can = Image.new("RGB", (4 * cw + 3 * 16, 2 * ch + 16), GREY)
    used = {}
    for k, (n, mix) in enumerate(PRE["faces"].items()):
        v = SH["views"]["preset_" + n]
        eye_row = S[1] / 2 + (v["centreM"][2] - (-shift[2])) / mpp
        px = FP["panels"][PRE["panels"][n]]
        pts = FP["sheetFaces"][PRE["panels"][n]]["points"]            # pixels of the panel's own crop
        pm = [sum(pts[i][0] for i in ec) / 4, sum(pts[i][1] for i in ec) / 4]
        pan = f2.crop(tuple(px))
        ref = sheet_at(pan, FITJ["front"]["metresPerPixel"], pm, mpp, (S[0] / 2, eye_row), tuple(S))
        can.paste(shot("preset_" + n).crop(box), (k * (cw + 16), 0)); can.paste(ref.crop(box), (k * (cw + 16), ch + 16))
        used[n] = mix
    can.save(os.path.join(OUT, "presets_vs_F2.png"))
    record("presets_vs_F2.png", "top row: the film head on his body with each of the four mixes of presets.json, from the front. bottom row: copies of F2's four panels in the same order. Same metres a pixel, eye lines on one row",
           {"metresPerPixel": mpp, "order": list(used), "weights": used, "samples": SH["views"]["preset_" + list(used)[0]]["samples"]})

# ---- the numbers
R = GEO["record"]
through = EXP["throughFilm"]
M = {
    "commit": COMMIT, "changes": f"+{CHANGES} changes" if CHANGES else "0",
    "files": {"film": {k: EXP["film"][k] for k in ("file", "bytes", "mb", "points", "points_all")}, "rough": {k: EXP["rough"][k] for k in ("file", "bytes", "mb", "points", "points_all")}},
    "limits": {"filmPoints": 30000, "roughPoints": 8000, "fileMb": 10},
    "shapes": {"wanted": 68, "film_found": EXP["film"]["shapes_in_file"], "film_missing": EXP["film"]["missing"], "rough_found": EXP["rough"]["shapes_in_file"], "rough_missing": EXP["rough"]["missing"]},
    "partsFilm": R["points"],
    "fit": {"warp": FITJ["warp"], "constraints": FITJ["constraints"], "front": FITJ["front"], "prescale": FITJ["prescale"]},
    "eyes": R["eyes"], "restMix": {k: R["restMix"][k] for k in ("aimOpenHeightM", "sheetOpenHeightM", "blinkAtRest")}, "blink": R["blink"], "lids": R["lids"],
    "toothpick": R["toothpick"], "neckMiddleM": R["neckMiddleM"], "mountStepM": R["mountStepM"], "mountStepNote": R["mountStepNote"], "teethRoots": R["teethRoots"], "hair": R["hair"], "ears": R["ears"],
    "stretch": {"note": "per shape at 1, skin triangles that move: the largest and 99th-percentile longest stretch, the smallest shortest stretch; 1 = no change. Film head.",
                "worst": sorted([r for r in R["stretch"] if r.get("triangles_moved")], key=lambda r: -r["stretch_p99"])[:8], "all": R["stretch"]},
    "through": {"note": "film head. teethTongue: points of teeth or tongue that sit inside the flesh of a lip or cheek (a ray to the front crosses skin or mouth lining an odd number of times), each shape alone at 1, the rest's own count taken off. eyeball: skin points inside an eyeball.",
                "teethTongueAtRest": through[0], "teethTongueShapesWithCases": len([r for r in through[1:] if r["points"]]), "teethTongueShapesTried": len(through) - 1,
                "teethTongueWorst": sorted(through[1:], key=lambda r: -r["points"])[:8], "teethTongue": through[1:], "eyeball": R["eyeballThroughLid"]},
    "throughRough": {"note": "the same count on the rough head", "teethTongueAtRest": EXP["throughRough"][0], "teethTongueShapesWithCases": len([r for r in EXP["throughRough"][1:] if r["points"]]),
                     "teethTongueShapesTried": len(EXP["throughRough"]) - 1, "teethTongueWorst": sorted(EXP["throughRough"][1:], key=lambda r: -r["points"])[:8]},
    "tucked": {"note": "export_head.py tuck(): per shape, teeth and tongue points found through a lip or cheek are drawn back inside in that shape only. shapes: points through before the tuck; left: after it. Point-based: a triangle between two safe points is not tested.",
               "film": EXP["tuckedFilm"], "rough": EXP["tuckedRough"]},
    "nostrils": R.get("nostrils"), "lobes": R.get("lobes"), "finer": R.get("finer"), "neck": R.get("neck"), "neckNote": R.get("neckNote"), "tongue": R.get("tongue"),
    "notes": R["notes"],
}
json.dump(M, open(os.path.join(OUT, "metrics.json"), "w"), indent=1)
print(json.dumps({k: M[k] for k in ("commit", "changes", "files", "shapes")}))
