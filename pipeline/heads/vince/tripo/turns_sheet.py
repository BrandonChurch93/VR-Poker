"""The rough tier from the seat at 3x at rest and in both of the game's turns, beside the same three views of the heads'
branch's merge named in tripo.json earsProof.turns (lead's B1272 (2)). Drawn by the game's page in the game's room.
Columns: at rest, turned toward the seat, turned toward Sal. Rows: the merge's head, this commit's head. A label over
each column and at each row's left and nothing else written. Beside it a .record.json naming the commit.

  python3 turns_sheet.py <work folder: seat/rough and beside/seat of holes.mjs, shell, game.json> <out folder>
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "tripo.json"))); K = T["earsProof"]["turns"]
WORK, OUT = sys.argv[1:3]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


COMMIT = git("rev-parse", "HEAD")
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
views = list(K["views"]); rows = [("beside/seat", "head of " + K["besideCommit"][:8]), ("seat/rough", "head of " + COMMIT[:8])]
lab, side = 56, 56
ims = [[Image.open(os.path.join(WORK, r, f"rough.{v}.seat3x.lit.png")).convert("RGB") for v in views] for r, _ in rows]
w, h = ims[0][0].size
sheet = Image.new("RGB", (side + w * len(views), lab + h * len(rows)), (255, 255, 255))
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30)
d = ImageDraw.Draw(sheet)
for c, v in enumerate(views):
    tx = K["views"][v]["label"]; tw = d.textlength(tx, font=font)
    d.text((side + c * w + (w - tw) / 2, (lab - 30) / 2 - 3), tx, fill=(0, 0, 0), font=font)
for r, (_, tx) in enumerate(rows):
    tw = int(d.textlength(tx, font=font)) + 8
    t = Image.new("RGB", (tw, side), (255, 255, 255)); ImageDraw.Draw(t).text((4, (side - 30) / 2 - 3), tx, fill=(0, 0, 0), font=font)
    t = t.rotate(90, expand=True); sheet.paste(t, (0, lab + r * h + (h - tw) // 2))
    for c in range(len(views)):
        assert ims[r][c].size == (w, h); sheet.paste(ims[r][c], (side + c * w, lab + r * h))
name = f"{COMMIT[:8]}_rough_tier_from_the_seat_x3_in_the_games_room_columns_at_rest_turned_toward_the_seat_turned_toward_sal_rows_head_of_{K['besideCommit'][:8]}_this_commits_head.jpg"
os.makedirs(OUT, exist_ok=True)
sheet.save(os.path.join(OUT, name), quality=90)
G = json.load(open(os.path.join(WORK, "game.json")))
shots = {}
for r, _ in rows:
    for x in json.load(open(os.path.join(WORK, r, "rough.seat3x.rows.json"))):
        if x["face"] in views and x["place"] == "seat3x":
            shots.setdefault(r, {})[x["face"]] = {"placeM": x["placeM"], "aimM": x["aimM"], "fovDeg": x["fovDeg"], "turnedDeg": x.get("turnedDeg", 0)}
rec = {"commit": COMMIT, "changes": CHANGES, "picture": name, "sha256": sha(os.path.join(OUT, name)), "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
       "what": "the rough tier standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x); columns: at rest, the head turned toward the seat, the head turned toward Sal; rows: the head file of the commit named in the row's label, this commit's build",
       "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
       "light": "the game's own light at the scratch worktree's commit, the same in every cell; skin, eye white and hair colour from the seat are the light's",
       "turns": {v: {k: K["views"][v][k] for k in K["views"][v] if k != "label"} for v in views},
       "howTurned": "holes.mjs turnTo: the head bone alone about the room's upright toward the seat or toward Sal's head, no further than mostDeg, the head tipped down by downDeg first; turnedDeg in shots is the angle the page turned it",
       "game": G,
       "beside": {"commit": K["besideCommit"], "file": K["besideFile"], "sha256": sha(os.path.join(WORK, "beside", "vince-head.rough.glb"))},
       "tier": {"file": "vince-head.rough.glb", "sha256": sha(os.path.join(WORK, "shell", "vince-head.rough.glb")), "bytes": os.path.getsize(os.path.join(WORK, "shell", "vince-head.rough.glb"))},
       "shots": shots}
json.dump(rec, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
print(name)
