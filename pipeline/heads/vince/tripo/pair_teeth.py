"""The smile of presets.json from the seat at 3x, rows the film tier and the rough tier, left an earlier build and right
this commit's: once whole and once at the mouth (the same crop of each, drawn mouthTimes as large). Nothing is written
on the pictures. Beside each a .record.json naming the commit, with the count of tests/faces.head.vince.test.ts's own
rule (points of the teeth or the tongue met an odd number of times by the flesh along the front's line and one of two
slanted lines; of those deeper than 0.2 mm; the deepest) on this build before and after fit_head.py's tuck_teeth.

  python3 pair_teeth.py <work folder: before/, shell/ each with game_smile/<tier>, game.json> <out folder> <the earlier build's commit> <the faces as given to holes.mjs>
"""
import hashlib, json, os, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
WORK, OUT, BEFORE, FACES = sys.argv[1:5]
MOUTH = (520, 500, 920, 760); TIMES = 2


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


COMMIT = git("rev-parse", "HEAD"); P8 = COMMIT[:8]; B8 = BEFORE[:8]
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
G = json.load(open(os.path.join(WORK, "game.json"))); NEW = json.load(open(os.path.join(WORK, "shell", "fit_head.json"))); OLD = json.load(open(os.path.join(WORK, "before", "fit_head.json")))
pic = lambda b, t: Image.open(os.path.join(WORK, b, "game_smile", t, f"{t}.smile.seat3x.lit.png")).convert("RGB")


def sheet(f):
    ims = [[f(pic(b, t)) for b in ("before", "shell")] for t in ("film", "rough")]; w, h = ims[0][0].size
    s = Image.new("RGB", (w * 2, h * 2), (255, 255, 255))
    for r in range(2):
        for c in range(2):
            s.paste(ims[r][c], (c * w, r * h))
    return s


os.makedirs(OUT, exist_ok=True)
for name, f, what in ((f"{P8}_smile_from_the_seat_x3_rows_film_rough_left_{B8}_right_{P8}.jpg", lambda im: im, "whole"),
                      (f"{P8}_smile_from_the_seat_x3_the_mouth_rows_film_rough_left_{B8}_right_{P8}.jpg", lambda im: im.crop(MOUTH).resize(((MOUTH[2] - MOUTH[0]) * TIMES, (MOUTH[3] - MOUTH[1]) * TIMES), Image.LANCZOS), f"the pixels {list(MOUTH)} of each picture, drawn {TIMES} times as large")):
    sheet(f).save(os.path.join(OUT, name), quality=90)
    rec = {"commit": COMMIT, "changes": CHANGES, "picture": name, "sha256": sha(os.path.join(OUT, name)), "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
           "what": f"the fitted head standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x), wearing the smile of pipeline/heads/vince/presets.json (more.smile); the head bone at rest. rows: the film tier, the rough tier. left: the build of the commit {BEFORE}. right: the build of this commit. {what}. The files stood in for public/assets/men/vince-head.*.glb in a scratch worktree only.",
           "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
           "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's",
           "game": G, "face": json.loads(FACES),
           "leftBuild": {"commit": BEFORE, "tiers": {t: OLD["tiers"][t]["written"] for t in ("film", "rough")}},
           "rightBuild": {"commit": COMMIT, "tiers": {t: NEW["tiers"][t]["written"] for t in ("film", "rough")}},
           "teethAndTongueInTheFleshByTheTestsRuleOnTheRightBuild": {t: NEW["tiers"][t]["drawn"]["teethTuck"] for t in ("film", "rough")},
           "shapesTornEdgesOfTheRightBuild": {t: NEW["tiers"][t]["laid"]["shapes"]["tornEdgesOfAllShapes"] for t in ("film", "rough")}}
    json.dump(rec, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
    print(name)
