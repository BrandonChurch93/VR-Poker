"""The neck's sheets (lead's B1296 (2)), one a tier: from the seat at 3x in the game's room; rows: his file as it came,
the pair before, this commit's build; columns: at rest, the head turned by the game's own bone turn to his left and to
his right. A label over each row and column and nothing else written. Beside each a .record.json naming the commit,
with neck_read.py's counts on the tiers' frames and the mean colour of the neck's boxes.

  python3 neck_sheet.py <work folder: neck/his, neck/before/<tier>, neck/now/<tier> of holes.mjs, game.json> <out folder> <the commit before>
"""
import hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, "tripo.json"))); NP = T["neckProof"]
WORK, OUT, BEFORE = sys.argv[1:4]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


COMMIT = git("rev-parse", "HEAD"); BEFORE = git("rev-parse", BEFORE)
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
FACES = ["rest", "toHisLeft", "toHisRight"]
PITCH = ["chinUp", "chinDown"]
COLS = ["at rest", "turned %g degrees to his left" % NP["turnDeg"], "turned %g degrees to his right" % NP["turnDeg"]]
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 24); lab = 40
G = json.load(open(os.path.join(WORK, "game.json")))
x0, y0, x1, y1 = NP["cropPx"]; w, h = x1 - x0, y1 - y0
os.makedirs(OUT, exist_ok=True)


def box_mean(im, b):
    a = np.asarray(im, dtype=np.float64)[b[1]:b[3], b[0]:b[2], :3].reshape(-1, 3); return [round(float(v), 1) for v in a.mean(0)]


def read(k, t, f):
    d = json.load(open(os.path.join(WORK, "neck", k, t, f"{t}.{f}.read.json")))
    return {"columnEndsUnderTheCollarsTopMm": {"least": d["endsUnderTopMM"]["least"], "most": d["endsUnderTopMM"]["most"], "sectorsWithNoColumn": d["endsUnderTopMM"]["sectorsWithoutAHit"]},
            "pointsOutsideTheCollar": d["outside"], "trianglesThroughTheCollar": d["through"], "pixelsSeen": d["seenPx"]}


for t in ("film", "rough"):
    rows = [("his file as it came", os.path.join(WORK, "neck", "his"), "film"), (BEFORE[:8], os.path.join(WORK, "neck", "before", t), t), (COMMIT[:8], os.path.join(WORK, "neck", "now", t), t)]
    sheet = Image.new("RGB", (w * 3, (lab + h) * 3), (255, 255, 255)); d = ImageDraw.Draw(sheet); ims = {}
    for r, (tx, folder, tt) in enumerate(rows):
        for c, f in enumerate(FACES):
            im = Image.open(os.path.join(folder, f"{tt}.{f}.seat3x.lit.png")).convert("RGB"); ims[(r, f)] = im
            sheet.paste(im.crop((x0, y0, x1, y1)), (c * w, r * (lab + h) + lab))
            s = tx + ", " + COLS[c]; d.text((c * w + (w - d.textlength(s, font=font)) / 2, r * (lab + h) + 5), s, fill=(0, 0, 0), font=font)
    name = f"{COMMIT[:8]}_the_neck_from_the_seat_x3_{t}_tier_his_file_{BEFORE[:8]}_{COMMIT[:8]}_at_rest_and_turned_{NP['turnDeg']:g}_degrees_each_way_by_the_games_bone_turn.jpg"
    sheet.save(os.path.join(OUT, name), quality=90)
    B = NP["boxesPx"]
    rec = {"commit": COMMIT, "changes": CHANGES, "picture": name, "sha256": sha(os.path.join(OUT, name)), "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
           "what": "the head standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x); rows: his file as it came, the built pair of commit %s, this commit's build (%s tier); columns: at rest, and the head turned %g degrees to his left and to his right by the game's own bone turn (src/faces/body.ts applyBody: the neck bone takes %g of the turn, the head bone the rest); each cell is the frame's pixels x %d..%d, y %d..%d of 960 by 960; nothing drawn on the cells" % (BEFORE, t, NP["turnDeg"], NP["neckShare"], x0, x1, y0, y1),
           "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
           "light": "the game's own light at the scratch worktree's commit, the same in every cell; skin, eye white and hair colour from the seat are the light's",
           "game": G, "tier": t,
           "hisFile": {"sha256": T["sha256"], "how": "loaded by the page's own glTF loader as it came and hung under the head bone in the built head's place, so the game's turn turns it; his own collar and jacket's top are part of his file and stand where the body's collar stands"},
           "before": {"commit": BEFORE, "file": f"vince-head.{t}.glb", "sha256": sha(os.path.join(WORK, "before", f"vince-head.{t}.glb")), "bytes": os.path.getsize(os.path.join(WORK, "before", f"vince-head.{t}.glb"))},
           "now": {"file": f"vince-head.{t}.glb", "sha256": sha(os.path.join(WORK, "shell", f"vince-head.{t}.glb")), "bytes": os.path.getsize(os.path.join(WORK, "shell", f"vince-head.{t}.glb"))},
           "reader": {"tool": "pipeline/heads/vince/tripo/neck_read.py on the world places the page dumped with each picture", "before": {f: read("before", t, f) for f in FACES}, "now": {f: read("now", t, f) for f in FACES}},
           "boxes": {"note": NP["boxesNote"], "px": B,
                     "meanRgbAtRest": {k: {"hisFile": box_mean(ims[(0, "rest")], b), "before": box_mean(ims[(1, "rest")], b), "now": box_mean(ims[(2, "rest")], b)} for k, b in B.items()}}}
    rec["readerAtThePitchLimits"] = {"note": "lead's B1185 (6): the head pitched by the game's own bone turn to the game's limits (src/faces/body.ts headMaxDegrees), chin up %g and chin down %g degrees; the picture is the pitch sheet beside this one" % (NP["pitchUpDeg"], NP["pitchDownDeg"]),
                                     "before": {f: read("before", t, f) for f in PITCH}, "now": {f: read("now", t, f) for f in PITCH}}
    json.dump(rec, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
    print(name)

# the pitch limits: rows the pair before and this commit's build on each tier; columns chin up, chin down
rows = [(f"{k[:8]}, {t} tier", os.path.join(WORK, "neck", w_, t), t) for t in ("film", "rough") for k, w_ in ((BEFORE, "before"), (COMMIT, "now"))]
PC = ["chin up %g degrees" % NP["pitchUpDeg"], "chin down %g degrees" % NP["pitchDownDeg"]]
px0, py0, px1, py1 = NP["pitchCropPx"]; pw, ph = px1 - px0, py1 - py0
sheet = Image.new("RGB", (pw * 2, (lab + ph) * len(rows)), (255, 255, 255)); d = ImageDraw.Draw(sheet)
for r, (tx, folder, tt) in enumerate(rows):
    for c, f in enumerate(PITCH):
        sheet.paste(Image.open(os.path.join(folder, f"{tt}.{f}.seat3x.lit.png")).convert("RGB").crop((px0, py0, px1, py1)), (c * pw, r * (lab + ph) + lab))
        s = tx + ", " + PC[c]; d.text((c * pw + (pw - d.textlength(s, font=font)) / 2, r * (lab + ph) + 5), s, fill=(0, 0, 0), font=font)
name = f"{COMMIT[:8]}_the_neck_from_the_seat_x3_both_tiers_{BEFORE[:8]}_{COMMIT[:8]}_chin_up_{NP['pitchUpDeg']:g}_and_chin_down_{NP['pitchDownDeg']:g}_degrees_by_the_games_bone_turn.jpg"
sheet.save(os.path.join(OUT, name), quality=90)
json.dump({"commit": COMMIT, "changes": CHANGES, "picture": name, "sha256": sha(os.path.join(OUT, name)), "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
           "what": "lead's B1185 (6): the head on Vince's body in the game's own scene from the seat at 3x (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees), pitched by the game's own bone turn (the neck's share %g) to the game's limits; rows: the built pair of commit %s and this commit's build, film and rough; the reader's counts on these frames are in the two tier sheets' records under readerAtThePitchLimits" % (NP["neckShare"], BEFORE),
           "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree", "game": G,
           "light": "the game's own light at the scratch worktree's commit, the same in every cell"}, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
print(name)
