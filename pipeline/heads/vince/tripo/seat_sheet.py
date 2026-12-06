"""The sheet of lead's B1185 (3) from the seat: his file as it came | the film tier | the rough tier, at rest, standing
on Vince's body in the game's own room, drawn by the game's page from the seat at 3x; a label over each column and
nothing else written. Beside it a .record.json naming the commit.

  python3 seat_sheet.py <work folder: seat/his, seat/film, seat/rough of holes.mjs, game.json> <out folder>
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, "rest_sheet.json")))
T = json.load(open(os.path.join(HERE, "tripo.json")))
WORK, OUT = sys.argv[1:3]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


COMMIT = git("rev-parse", "HEAD")
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
cols = [("his", "film"), ("film", "film"), ("rough", "rough")]; lab = S["labelHeightPx"]
ims = [Image.open(os.path.join(WORK, "seat", k, f"{t}.rest.seat3x.lit.png")).convert("RGB") for k, t in cols]
w, h = ims[0].size
sheet = Image.new("RGB", (w * 3, lab + h), (255, 255, 255))
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30)
d = ImageDraw.Draw(sheet)
for c, (k, t) in enumerate(cols):
    tx = S["labels"][k]; tw = d.textlength(tx, font=font)
    d.text((c * w + (w - tw) / 2, (lab - 30) / 2 - 3), tx, fill=(0, 0, 0), font=font)
    assert ims[c].size == (w, h)
    sheet.paste(ims[c], (c * w, lab))
name = f"{COMMIT[:8]}_at_rest_from_the_seat_x3_in_the_games_room_his_file_as_it_came_film_tier_rough_tier.jpg"
os.makedirs(OUT, exist_ok=True)
sheet.save(os.path.join(OUT, name), quality=90)
G = json.load(open(os.path.join(WORK, "game.json")))
rows = {k: [x for x in json.load(open(os.path.join(WORK, "seat", k, f"{t}.seat3x.rows.json"))) if x["face"] == "rest"][0] for k, t in cols}
rec = {"commit": COMMIT, "changes": CHANGES, "picture": name, "sha256": sha(os.path.join(OUT, name)), "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
       "what": "three heads at rest standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x); columns: his file as it came, the film tier, the rough tier; each frame %d by %d px; no shape worn, no bone turned, the eyeballs not turned" % (w, h),
       "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
       "light": "the game's own light at the scratch worktree's commit, the same for all three; skin, eye white and hair colour from the seat are the light's",
       "game": G,
       "hisFile": {"how": "loaded by the page's own glTF loader as it came, with its own one material and three pictures; nothing in it changed; the OBJECT is scaled by tripo.json frame.metresAUnit and stepped so its origin lies between the eyes (the frame the tiers' points are in), hung under the built head's own node in place of the built head, which is hidden; it casts and takes shadows as the built head does; drawn on the film tier's page",
                   "sha256": T["sha256"], "asThePageLoadedIt": json.load(open(os.path.join(WORK, "seat", "his", "raw.json")))},
       "tiers": {t: {"file": f"vince-head.{t}.glb", "sha256": sha(os.path.join(WORK, "shell", f"vince-head.{t}.glb")), "bytes": os.path.getsize(os.path.join(WORK, "shell", f"vince-head.{t}.glb"))} for t in ("film", "rough")},
       "shots": {k: {"headPixels": r["headPixels"], "placeM": r["placeM"], "aimM": r["aimM"], "fovDeg": r["fovDeg"]} for k, r in rows.items()}}
json.dump(rec, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
print(name)
