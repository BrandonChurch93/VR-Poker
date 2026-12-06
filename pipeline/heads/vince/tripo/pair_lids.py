"""The eye the seat sees, read near (lead's B1230 (5)): the game's page from the seat with the field of view halved
again (6x), columns his file as it came | the film tier | the rough tier; rows: rest with the balls held at the file's own rest
turn (holes.mjs face.eyesAtRest: his file stands still, the game's gaze turns the balls a little at the still), the
same without their point of light (face.eyesMatte; his file has no ball of its own and is the same picture), rest as
the game's gaze holds the balls, the smile, the laugh's peak, both eyeBlinks at 1 (his file carries no shapes: those cells are left white). A label over each
column and beside each row and nothing else written. Beside it a .record.json naming the commit.

  python3 pair_lids.py <work folder: seat/his, seat/film, seat/rough of holes.mjs with eye6x, game.json> <out folder> <the faces' json>
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, "rest_sheet.json")))
T = json.load(open(os.path.join(HERE, "tripo.json"))); K = T["lidsProof"]
WORK, OUT, FACES = sys.argv[1:4]; FACES = json.loads(FACES)


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


COMMIT = git("rev-parse", "HEAD")
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
cols = [("his", "film"), ("film", "film"), ("rough", "rough")]
rows = [("rest_held", "rest, the balls at\nthe file's rest turn"), ("rest_held_no_point", "the same, without\nthe point of light"), ("rest", "rest, the balls as\nthe game's gaze\nholds them"), ("smile", "smile"), ("laugh", "laugh's peak"), ("blink", "both eyeBlinks at 1")]
HIS_ROWS = ("rest_held", "rest_held_no_point", "rest")
box = K["cellBoxPx"]; w, h = box[2] - box[0], box[3] - box[1]; lab, side = S["labelHeightPx"], 250
sheet = Image.new("RGB", (side + w * 3, lab + h * len(rows)), (255, 255, 255))
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30); small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 22)
d = ImageDraw.Draw(sheet)
for c, (k, t) in enumerate(cols):
    tx = S["labels"][k]; tw = d.textlength(tx, font=font)
    d.text((side + c * w + (w - tw) / 2, (lab - 30) / 2 - 3), tx, fill=(0, 0, 0), font=font)
for r, (f, tx) in enumerate(rows):
    d.multiline_text((12, lab + r * h + h / 2 - 26), tx, fill=(0, 0, 0), font=small)
    for c, (k, t) in enumerate(cols):
        p = os.path.join(WORK, "seat", k, f"{t}.{'rest' if k == 'his' else f}.eye6x.lit.png")
        if k == "his" and f not in HIS_ROWS:
            continue
        sheet.paste(Image.open(p).convert("RGB").crop(tuple(box)), (side + c * w, lab + r * h))
name = f"{COMMIT[:8]}_the_eye_from_the_seat_x6_in_the_games_room_columns_his_file_as_it_came_film_tier_rough_tier_rows_rest_balls_at_the_files_rest_turn_same_without_point_of_light_rest_at_the_games_gaze_smile_laughs_peak_blink.jpg"
os.makedirs(OUT, exist_ok=True)
sheet.save(os.path.join(OUT, name), quality=90)


def ball_pixels(t, f):
    """pixels of the cell at which an eyeball is the first thing seen (holes.mjs face.eyesFlat draws the balls in 255, 0, 255), and their box in the cell"""
    import numpy as np
    a = np.asarray(Image.open(os.path.join(WORK, "seat", t, f"{t}.{f}.eye6x.lit.png")).convert("RGB").crop(tuple(box))).astype(int)
    m = (a[..., 0] > 250) & (a[..., 1] < 5) & (a[..., 2] > 250); ys, xs = np.where(m)
    return {"pixels": int(m.sum()), "widthPx": int(xs.max() - xs.min() + 1) if m.any() else 0, "heightPx": int(ys.max() - ys.min() + 1) if m.any() else 0,
            "tallestColumnPx": int(m.sum(0).max()), "boxInTheCell": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if m.any() else None}


G = json.load(open(os.path.join(WORK, "game.json")))
sys.path.insert(0, HERE)
import eye_read
cell = lambda k, t, f: os.path.join(WORK, "seat", k, f"{t}.{f}.eye6x.lit.png")
HIS_EYE = eye_read.read(cell("his", "film", "rest"))
ROWS_JSON = {t: {r["face"]: r for r in json.load(open(os.path.join(WORK, "seat", t, f"{t}.seat3x.rows.json"))) if r["place"] == "eye6x"} for t in ("film", "rough")}
EYE = {"how": eye_read.__doc__.split("\n  python3")[0], "hisFile": HIS_EYE,
       **{t: {f: {"read": (o := eye_read.read(cell(t, t, f))), "besideHis": eye_read.beside(HIS_EYE, o), "ballsHeldAtTheFilesRestTurn": ROWS_JSON[t][f]["eyesAtRest"], "ballsFromTheFilesRestDegAsTheGameHeldThem": ROWS_JSON[t][f]["ballsFromTheFilesRestDegAsTheGameHeldThem"]}
              for f in ("rest_held_no_point", "rest_held", "rest_no_point", "rest")} for t in ("film", "rough")}}
rec = {"commit": COMMIT, "changes": CHANGES, "picture": name, "sha256": sha(os.path.join(OUT, name)), "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
       "what": "the eye the seat sees on three heads standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at %s, field of view %s degrees: 6x, a picture of its own and not the 3x picture enlarged); each cell is the box %s of the 960 by 960 frame, pixel for pixel; columns: his file as it came, the film tier, the rough tier; rows: rest with the eyeballs held at the turn the head's file gives them at rest (his file stands still, and the game's gaze turns the balls a little at this still: see eyeRead ... ballsFromTheFilesRestDegAsTheGameHeldThem); the same with the eyeballs' materials drawn with roughness 1, no clear coat and no specular for that picture only (the files are not changed; his file has no ball of its own, so his cell is the same picture in the first three rows); rest with the balls as the game's gaze holds them; the smile and the laugh's peak at the weights of tripo.json lidsProof.faces (see its note: the weights sent to the faces' owner, his to take or change; the look straight, the balls not turned; given whole under 'faces'); both eyeBlinks at 1. His file carries no shapes: its cells in the last three rows are left white." % (K["eyeAimM"], K["eyeFovDeg"], box),
       "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
       "light": "the game's own light at the scratch worktree's commit, the same for all three; skin, eye white and hair colour from the seat are the light's",
       "ballSeenFromTheSeat": {"how": "the same camera and cell, the eyeballs drawn in one flat unlit colour and the pixels of that colour counted; the far eye lies outside the cell", **{t: {f: ball_pixels(t, f + "_flat") for f in ("rest", "smile", "laugh", "scowl", "blink")} for t in ("film", "rough")}},
       "eyeRead": EYE,
       "game": G, "faces": FACES,
       "hisFile": {"sha256": T["sha256"], "asThePageLoadedIt": json.load(open(os.path.join(WORK, "seat", "his", "raw.json")))},
       "tiers": {t: {"file": f"vince-head.{t}.glb", "sha256": sha(os.path.join(WORK, "shell", f"vince-head.{t}.glb")), "bytes": os.path.getsize(os.path.join(WORK, "shell", f"vince-head.{t}.glb"))} for t in ("film", "rough")}}
json.dump(rec, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
print(name)
