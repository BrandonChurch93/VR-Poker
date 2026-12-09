"""The ear the seat sees, read near (lead's B1254 (4): 'the ear's 6x pair on both tiers and the bytes'): the game's page
from the seat with the field of view of the 6x eye picture, aimed at the middle of the ear piece on the seat's side
(tripo.json earsProof); columns his file as it came | the pair of earsProof.before at rest | this commit's build at rest
| this commit's build at the laugh's peak (tripo.json lidsProof.faces.laugh); rows the film tier and the rough tier. A
label over each column and beside each row and nothing else written. Beside it a .record.json naming the commit, with
the bytes, the counts and fit_head.py's own record of the ears.

  python3 pair_ears.py <work folder: seat/his, seat/film, seat/rough, before/seat/film, before/seat/rough of holes.mjs with ear6x, game.json, shell/> <out folder> <the ear pieces folder>
"""
import hashlib, json, os, struct, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, "rest_sheet.json")))
T = json.load(open(os.path.join(HERE, "tripo.json"))); K = T["earsProof"]
WORK, OUT, EARS = sys.argv[1:4]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


def counts(p):
    """points, triangles and draws of a head file, from its own accessors"""
    b = open(p, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); A = j["accessors"]
    pr = [q for m in j["meshes"] for q in m["primitives"]]
    return {"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "points": sum(A[q["attributes"]["POSITION"]]["count"] for q in pr), "triangles": sum(A[q["indices"]]["count"] // 3 for q in pr), "draws": len(pr),
            "shapes": max(len(q.get("targets", [])) for q in pr), "colourBitsAChannelOfTheHeadsPoints": {5121: 8, 5123: 16, 5126: 32}[A[[q for q in pr if "_PART" in q["attributes"]][0]["attributes"]["COLOR_0"]]["componentType"]]}


COMMIT = git("rev-parse", "HEAD"); B8 = K["before"][:8]
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
cols = [("his file as it came", lambda t: os.path.join(WORK, "seat", "his", "film.rest.ear6x.lit.png")),
        (f"head of {B8}, rest", lambda t: os.path.join(WORK, "before", "seat", t, f"{t}.rest.ear6x.lit.png")),
        (f"head of {COMMIT[:8]}, rest", lambda t: os.path.join(WORK, "seat", t, f"{t}.rest.ear6x.lit.png")),
        (f"head of {COMMIT[:8]}, laugh's peak", lambda t: os.path.join(WORK, "seat", t, f"{t}.laugh.ear6x.lit.png"))]
rows = [("film", "film tier"), ("rough", "rough tier")]
box = K["cellBoxPx"]; w, h = box[2] - box[0], box[3] - box[1]; lab, side = S["labelHeightPx"], 160
sheet = Image.new("RGB", (side + w * len(cols), lab + h * len(rows)), (255, 255, 255))
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 28); small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 22)
d = ImageDraw.Draw(sheet)
for c, (tx, _) in enumerate(cols):
    tw = d.textlength(tx, font=font); assert tw < w - 8, tx
    d.text((side + c * w + (w - tw) / 2, (lab - 28) / 2 - 3), tx, fill=(0, 0, 0), font=font)
for r, (t, tx) in enumerate(rows):
    d.text((12, lab + r * h + h / 2 - 12), tx, fill=(0, 0, 0), font=small)
    for c, (_, p) in enumerate(cols):
        sheet.paste(Image.open(p(t)).convert("RGB").crop(tuple(box)), (side + c * w, lab + r * h))
name = f"{COMMIT[:8]}_the_ear_from_the_seat_x6_in_the_games_room_columns_his_file_as_it_came_head_of_{B8}_at_rest_this_commits_head_at_rest_and_at_the_laughs_peak_rows_film_tier_rough_tier.jpg"
os.makedirs(OUT, exist_ok=True)
sheet.save(os.path.join(OUT, name), quality=90)
G = json.load(open(os.path.join(WORK, "game.json"))); FIT = json.load(open(os.path.join(WORK, "shell", "fit_head.json")))
shot = [x for x in json.load(open(os.path.join(WORK, "seat", "film", "film.seat3x.rows.json"))) if x["place"] == "ear6x" and x["face"] == "rest"][0]
rec = {"commit": COMMIT, "changes": CHANGES, "picture": name, "sha256": sha(os.path.join(OUT, name)), "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
       "what": "the ear the seat sees (his right) on heads standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at the point %s of the head file's own frame, in the room %s, field of view %s degrees: 6x, a picture of its own and not the 3x picture enlarged); each cell is the box %s of the 960 by 960 frame, pixel for pixel; columns: his file as it came (it carries no shapes), the pair of %s at rest, this commit's build at rest, this commit's build at the laugh's peak (tripo.json lidsProof.faces.laugh); rows: the film tier, the rough tier (his file is one picture, shown in both rows)" % (K["earAimInTheHeadsFrameM"], [round(x, 4) for x in shot["aimM"]], K["earFovDeg"], box, K["before"]),
       "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
       "light": "the game's own light at the scratch worktree's commit, the same for all; skin, eye white and hair colour from the seat are the light's",
       "game": G,
       "hisFile": {"sha256": T["sha256"], "asThePageLoadedIt": json.load(open(os.path.join(WORK, "seat", "his", "raw.json")))},
       "earPieces": {t: {"file": T["fit"]["ears"][t]["file"], "sha256": sha(os.path.join(EARS, T["fit"]["ears"][t]["file"])), "from": "the hair's builder (agent/head-donnie-hair), cut from Brandon's own surface; never in git"} for t in ("film", "rough")},
       "before": {t: counts(os.path.join(WORK, "before", f"vince-head.{t}.glb")) for t in ("film", "rough")},
       "now": {t: counts(os.path.join(WORK, "shell", f"vince-head.{t}.glb")) for t in ("film", "rough")},
       "bounds": {"filmBytes": 10000000, "filmPoints": 30000, "roughPoints": 8000, "roughTriangles": 14000, "roughDraws": 4},
       "earsAsLaid": {t: FIT["tiers"][t]["drawn"].get("ears") for t in ("film", "rough")},
       "written": {t: FIT["tiers"][t].get("written") for t in ("film", "rough")}}
json.dump(rec, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
print(name)
