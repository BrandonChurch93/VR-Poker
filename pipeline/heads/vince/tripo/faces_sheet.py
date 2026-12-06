"""The laugh's peak and the scowl from the seat at 3x beside the sheet's panels (lead's B1254 (2)): rows the laugh's
peak and the scowl; columns a copy of F2's panel | the film tier from the seat | the rough tier from the seat | the film
tier with the head bone turned toward the seat | the rough tier the same. A label over each column and beside each row
and nothing else written. The sheet is read from a COPY, never from references/approved. Beside it a .record.json naming
the commit.

  python3 faces_sheet.py <work folder: seat/film, seat/rough of holes.mjs, game.json> <folder with a copy of F2 as F2.png> <out folder> <the faces' json>
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, "rest_sheet.json")))
T = json.load(open(os.path.join(HERE, "tripo.json"))); K = T["lidsProof"]; PRF = T["proof"]; PN = K["panel"]
WORK, SHEETS, OUT, FACES = sys.argv[1:5]; FACES = json.loads(FACES)
assert "references/approved" not in os.path.abspath(SHEETS)


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


COMMIT = git("rev-parse", "HEAD")
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
cols = [("F2", None, "the sheet's panel (F2)"), ("film", "", "film tier from the seat"), ("rough", "", "rough tier from the seat"),
        ("film", "_turned", "film tier, head turned to the seat"), ("rough", "_turned", "rough tier, head turned to the seat")]
rows = [("laugh", "laugh's\npeak"), ("scowl", "scowl")]
w = h = 960; lab, side = S["labelHeightPx"], 130
f2 = Image.open(os.path.join(SHEETS, "F2.png")).convert("RGB"); w2, h2 = f2.size[0] // 2, f2.size[1] // 2


def panel(name):
    """F2's panel at the seat picture's size of head: a square of the cell's size about the point under its eyes' middle; white where the panel ends"""
    FP = PRF["f2Panels"][name]; pan = f2.crop((FP["at"][0] * w2, FP["at"][1] * h2, FP["at"][0] * w2 + w2, FP["at"][1] * h2 + h2))
    k = PRF["frontMetresAPixel"] / PN["seatMetresAPixel"]; half = w / k / 2; cx, cy = FP["eyeMidPx"][0], FP["eyeMidPx"][1] + PN["belowEyeMidM"] / PRF["frontMetresAPixel"]
    return pan.transform((w, h), Image.Transform.EXTENT, (cx - half, cy - half, cx + half, cy + half), resample=Image.Resampling.BICUBIC, fillcolor=(255, 255, 255)), k


sheet = Image.new("RGB", (side + w * len(cols), lab + h * len(rows)), (255, 255, 255))
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30); small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 22)
d = ImageDraw.Draw(sheet); times = None
for c, (k, _, tx) in enumerate(cols):
    tw = d.textlength(tx, font=font); d.text((side + c * w + (w - tw) / 2, (lab - 30) / 2 - 3), tx, fill=(0, 0, 0), font=font)
for r, (f, tx) in enumerate(rows):
    d.multiline_text((12, lab + r * h + h / 2 - 26), tx, fill=(0, 0, 0), font=small)
    for c, (k, suf, _) in enumerate(cols):
        if k == "F2":
            im, times = panel(f)
        else:
            im = Image.open(os.path.join(WORK, "seat", k, f"{k}.{f}{suf}.seat3x.lit.png")).convert("RGB")
        assert im.size == (w, h); sheet.paste(im, (side + c * w, lab + r * h))
name = f"{COMMIT[:8]}_laughs_peak_and_scowl_from_the_seat_x3_in_the_games_room_columns_F2s_panel_film_tier_rough_tier_and_both_with_the_head_turned_to_the_seat.jpg"
os.makedirs(OUT, exist_ok=True)
sheet.save(os.path.join(OUT, name), quality=90)
G = json.load(open(os.path.join(WORK, "game.json")))
shots = {t: {x["face"]: {"turnedDeg": round(x.get("turnedDeg") or 0, 2), "placeM": x["placeM"], "aimM": x["aimM"], "fovDeg": x["fovDeg"]} for x in json.load(open(os.path.join(WORK, "seat", t, f"{t}.seat3x.rows.json"))) if x["place"] == "seat3x" and x["face"] in ("laugh", "scowl", "laugh_turned", "scowl_turned")} for t in ("film", "rough")}
rec = {"commit": COMMIT, "changes": CHANGES, "picture": name, "sha256": sha(os.path.join(OUT, name)), "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
       "what": "Vince's head on his body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x), each frame %d by %d px; rows: the laugh's peak and the scowl at the weights of tripo.json lidsProof.faces (see its note: the weights sent to the faces' owner, his to take or change; the look straight, the balls not turned; given whole under 'faces'); columns: a copy of F2's panel of that face, drawn %.3f times its own size (a head of the seat picture's size), a square about the point %s m under the middle of its eye corners; the film tier and the rough tier as he sits; the film tier and the rough tier with the head bone alone turned about the room's upright toward the seat (by 'shots'.turnedDeg degrees; nothing else of the body moved, so the neck's join is not as the game would draw a turn)" % (w, h, times, PN["belowEyeMidM"]),
       "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
       "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's. The sheet's panel is under its own light",
       "sheet": {"which": "F2", "copySha256": sha(os.path.join(SHEETS, "F2.png")), "note": "read from a copy outside the tree"},
       "game": G, "faces": {f: FACES[f] for f in ("laugh", "scowl", "laugh_turned", "scowl_turned")}, "shots": shots,
       "tiers": {t: {"file": f"vince-head.{t}.glb", "sha256": sha(os.path.join(WORK, "shell", f"vince-head.{t}.glb")), "bytes": os.path.getsize(os.path.join(WORK, "shell", f"vince-head.{t}.glb"))} for t in ("film", "rough")}}
json.dump(rec, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
print(name)
