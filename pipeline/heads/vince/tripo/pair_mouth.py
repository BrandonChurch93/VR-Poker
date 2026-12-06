"""The mouth from the seat at 6x (mouth_proof.sh). One sheet a tier at the laugh's peak: rows the head as the bone leaves
it and the head turned toward the seat; columns F2's laughing mouth (a copy of the approved sheet, upper row only: it is
one picture, seen from the front), the pair before, this commit's build. One sheet of the smile: rows film and rough,
left the pair before, right this commit's build. Nothing is written on the pictures. Beside each a .record.json naming
the commit, with mouth_read.py's numbers on both builds, fit_head.json's record of the lift and the head's own test.

  python3 pair_mouth.py <work folder of mouth_proof.sh> <folder with a copy of F2> <out folder> <the full commit of the pair before>
"""
import hashlib, json, os, re, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
WORK, SHEETS, OUT, BEFORE = sys.argv[1:5]
T = json.load(open(os.path.join(HERE, "tripo.json"))); M = T["mouthProof"]; FP = T["proof"]["f2Panels"][M["f2Panel"]]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


COMMIT = git("rev-parse", "HEAD"); P8 = COMMIT[:8]; B8 = BEFORE[:8]
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
G = json.load(open(os.path.join(WORK, "game.json"))); FACES = json.load(open(os.path.join(WORK, "faces.json")))
NEW = json.load(open(os.path.join(WORK, "shell", "fit_head.json"))); OLD = json.load(open(os.path.join(WORK, "before", "fit_head.json")))
READ = {b: {t: json.load(open(os.path.join(WORK, b, f"mouth_read.{t}.json"))) for t in ("film", "rough")} for b in ("before", "shell")}
TEST = open(os.path.join(WORK, "test.log")).read(); TEST = re.sub(r"\x1b\[[0-9;]*m", "", TEST)
tests = {k: (int(m.group(1)) if m else 0) for k, m in (("passed", re.search(r"Tests\s.*?(\d+) passed", TEST)), ("failed", re.search(r"Tests\s.*?(\d+) failed", TEST)))}
c = M["cropPx"]; pic = lambda b, t, f: Image.open(os.path.join(WORK, b, "mouth", t, f"{t}.{f}.mouth6x.lit.png")).convert("RGB").crop(c)
f2 = Image.open(os.path.join(SHEETS, "F2.png")).convert("RGB"); w2, h2 = f2.size[0] // 2, f2.size[1] // 2; q = M["f2Px"]
f2 = f2.crop((FP["at"][0] * w2 + q[0], FP["at"][1] * h2 + q[1], FP["at"][0] * w2 + q[2], FP["at"][1] * h2 + q[3]))
f2 = f2.resize(((q[2] - q[0]) * M["f2Times"], (q[3] - q[1]) * M["f2Times"]), Image.LANCZOS)
w, h = c[2] - c[0], c[3] - c[1]
PX = lambda b, t, f: json.load(open(os.path.join(WORK, b, f"fold_px.{t}.{f}.json")))
px = lambda b, t, f: {k: PX(b, t, f)[k] for k in ("columnsBetweenTheCanines", "pxOfAFoldBetweenTheLipsEdgeAndTheRowsTop", "pxOfTheHollowThere", "pxOfTheGumsThere", "mostInOneColumn", "unlit")}
past = lambda b, t, f: {k: READ[b][t]["faces"][f][k] for k in ("upperFoldPastTheEdge", "lowerFoldPastTheEdge")}
base = {"commit": COMMIT, "changes": CHANGES, "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
        "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
        "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's",
        "camera": {"placeM": G["placeM"], "aimedAtTheHeadsOwnPlaceM": M["aimHeadM"], "fovDeg": M["fovDeg"], "pixelsLaid": c, "note": "6x: the seat's own picture has a field of view of 50 degrees"},
        "game": G, "leftBuild": {"commit": BEFORE, "tiers": {t: OLD["tiers"][t]["written"] for t in ("film", "rough")}},
        "rightBuild": {"commit": COMMIT, "tiers": {t: NEW["tiers"][t]["written"] for t in ("film", "rough")}},
        "theLiftOnTheRightBuild": {t: NEW["tiers"][t]["drawn"]["lipFold"] for t in ("film", "rough")},
        "tornEdgesOnTheRightBuild": {t: {"ofAllShapesAsLaid": NEW["tiers"][t]["laid"]["shapes"]["tornEdgesOfAllShapes"], "byAllTheLifts": sum(NEW["tiers"][t]["drawn"]["lipFold"]["readLast"]["edgesTornByAllTheLifts"].values()),
                                         "byTheTeethsTuck": NEW["tiers"][t]["drawn"]["teethTuck"].get("edgesTheTuckPartedTheirMostMmAndThoseWithAShowingEnd")} for t in ("film", "rough")},
        "teethAndTongueInTheFleshByTheTestsRuleOnTheRightBuild": {t: NEW["tiers"][t]["drawn"]["teethTuck"].get("pointsThroughOver0.2MmAndDeepestMmAfter") for t in ("film", "rough")},
        "headsOwnTestOnTheRightBuild": dict(tests, file="tests/faces.head.vince.test.ts"),
        "pxReadersNote": "fold_px.py: in each px column between the canines, the px from the upper lip's lowest showing px down to the upper row's top px, by the kind of the head's nearest triangle there (a triangle with a corner in a fold counts as fold, so the lip's own turn-in at its rim is counted with it); unlit by the reader's own rule, which is written in each count",
        "readersNote": "mouth_read.py: the folds are the skin behind the lips; past the edge is how far a fold point lies under the upper lip's showing edge (over the lower lip's) at its place across the face"}
os.makedirs(OUT, exist_ok=True)


def save(name, s, rec):
    s.save(os.path.join(OUT, name), quality=90)
    json.dump(dict(base, picture=name, sha256=sha(os.path.join(OUT, name)), **rec), open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
    print(name)


for t in ("film", "rough"):
    s = Image.new("RGB", (f2.size[0] + 2 * w, 2 * h), (255, 255, 255)); s.paste(f2, (0, (h - f2.size[1]) // 2))
    for r, f in enumerate(("laughPeak", "laughPeakTurnedToTheSeat")):
        for k, b in enumerate(("before", "shell")):
            s.paste(pic(b, t, f), (f2.size[0] + k * w, r * h))
    save(f"{P8}_{t}_mouth_at_the_laughs_peak_from_the_seat_x6_rows_as_the_bone_leaves_it_turned_to_the_seat_columns_F2_{B8}_{P8}.jpg", s,
         {"what": f"the {t} tier of the fitted head on Vince's body in the game's own scene, drawn by the game's page from the seat at 6x at the mouth, wearing the laugh's peak as the faces' player holds it (laugh_faces.ts, the pick laughPeak). upper row: the head as the bone leaves it. lower row: the head turned {abs(M['turnDeg'])} degrees toward the seat by the game's own bone turn. left: F2's laughing panel's mouth (a copy of the approved sheet; the panel's pixels {q}, drawn {M['f2Times']} times as large; one picture, seen from the front, so the lower row has none). middle: the build of the commit {BEFORE}. right: the build of this commit. The files stood in for public/assets/men/vince-head.*.glb in a scratch worktree only.",
          "faces": {f: FACES[f] for f in ("laughPeak", "laughPeakTurnedToTheSeat")},
          "foldsPastTheirEdgesAtTheLaughsPeak": {"middleBuild": past("before", t, "laughPeak"), "rightBuild": past("shell", t, "laughPeak")},
          "pxBetweenTheUpperLipsEdgeAndTheUpperRowsTopBetweenTheCanines": {r_: {"middleBuild": px("before", t, f_), "rightBuild": px("shell", t, f_)} for r_, f_ in (("upperRow", "laughPeak"), ("lowerRow", "laughPeakTurnedToTheSeat"))},
          "slicesAtTheLaughsPeakOnTheRightBuild": READ["shell"][t]["faces"]["laughPeak"]["slices"]})
s = Image.new("RGB", (2 * w, 2 * h), (255, 255, 255))
for r, t in enumerate(("film", "rough")):
    for k, b in enumerate(("before", "shell")):
        s.paste(pic(b, t, "smile"), (k * w, r * h))
same = {t: {n: OLD_ == NEW_ for n, OLD_, NEW_ in ((f, past("before", t, f), past("shell", t, f)) for f in ("smile", "rest"))} for t in ("film", "rough")}
save(f"{P8}_mouth_in_the_smile_from_the_seat_x6_rows_film_rough_left_{B8}_right_{P8}.jpg", s,
     {"what": f"the fitted head on Vince's body in the game's own scene, drawn by the game's page from the seat at 6x at the mouth, wearing the smile of pipeline/heads/vince/presets.json (more.smile), the head as the bone leaves it. rows: the film tier, the rough tier. left: the build of the commit {BEFORE}. right: the build of this commit. The files stood in for public/assets/men/vince-head.*.glb in a scratch worktree only.",
      "faces": {"smile": FACES["smile"]}, "foldsPastTheirEdgesInTheSmile": {t: {"leftBuild": past("before", t, "smile"), "rightBuild": past("shell", t, "smile")} for t in ("film", "rough")},
      "pxBetweenTheUpperLipsEdgeAndTheUpperRowsTopBetweenTheCanines": {t: {"leftBuild": px("before", t, "smile"), "rightBuild": px("shell", t, "smile")} for t in ("film", "rough")},
      "theReadersNumbersTheSameOnBothBuilds": same})
