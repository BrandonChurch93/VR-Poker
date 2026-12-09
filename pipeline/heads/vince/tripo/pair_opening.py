"""Both eyes from the seat at 6x (opening_proof.sh). One sheet a tier: over all, F2's laughing eyes (a copy of the
approved sheet: it is one picture, seen from the front); under it three rows, the laugh's peak with the head as the bone
leaves it, the laugh's peak with the head turned toward the seat, the smile; left the pair before, right this commit's
build. Nothing is written on the pictures. Beside each a .record.json naming the commit, with the faces' owner's own
rows for Vince read on both pairs (faces_rows.sh), the triangles of the head's skin near each eye that lie turned over
in each pose on both pairs, fit_head.json's record of the stage and the head's own test.

  python3 pair_opening.py <work folder of opening_proof.sh> <folder with a copy of F2> <out folder> <the full commit of the pair before>
"""
import hashlib, json, os, re, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True; sys.path.insert(0, HERE)
import mouth_read as mr

WORK, SHEETS, OUT, BEFORE = sys.argv[1:5]
T = json.load(open(os.path.join(HERE, "tripo.json"))); M = T["openingProof"]; FP = T["proof"]["f2Panels"][M["f2Panel"]]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


def got(p, key):                                                       # a reading tool's own print, or what it said in place of one
    try:
        d = json.load(open(p)); return d if key is None else d[key]
    except Exception as e:
        return {"notRead": str(e)[:200]}


def turned(glb, faces):
    """the triangles of the head's skin in front of each eyeball's middle and within M.turnedWithinM of it across the face whose facing in the pose is against their facing
    at rest, and those of them whose middle is not inside the eyeball in the pose (a triangle inside it is drawn behind the ball)"""
    g = mr.load(glb); h = g["head"]; P = h["P"]; Tr = h["T"]; names = h["names"]
    D = lambda nm: g["acc"](h["targets"][names.index(nm)]["POSITION"]).astype(np.float64)
    nrm = lambda Q: np.cross(Q[Tr[:, 1]] - Q[Tr[:, 0]], Q[Tr[:, 2]] - Q[Tr[:, 0]])
    n0 = nrm(P); skin = (h["part"][Tr] == 0).all(1); cen = P[Tr].mean(1); out = {}
    for f, w in faces.items():
        Q = P.copy()
        for nm, v in w.items():
            if nm in names and v:
                Q += v * D(nm)
        n1 = nrm(Q); out[f] = {}
        for s, side in (("L", "left"), ("R", "right")):
            c = np.array(g["eyeball_" + s]["node"].get("translation", [0, 0, 0]), np.float64); rad = np.linalg.norm(g["eyeball_" + s]["P"], axis=1).max()
            near = skin & (np.linalg.norm((cen - c)[:, :2], axis=1) < M["turnedWithinM"]) & (cen[:, 2] > c[2]) & (np.linalg.norm(n0, axis=1) > 1e-12)
            over = near & ((n0 * n1).sum(1) < 0)
            inside = np.linalg.norm(Q[Tr].mean(1) - c, axis=1) < rad            # its middle lies inside the eyeball in the pose: the ball is drawn in front of it
            out[f][side] = {"turnedOver": int(over.sum()), "ofThoseNotInsideTheEyeball": int((over & ~inside).sum()), "ofTriangles": int(near.sum())}
    return out


COMMIT = git("rev-parse", "HEAD"); P8 = COMMIT[:8]; B8 = BEFORE[:8]
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
G = json.load(open(os.path.join(WORK, "game.json"))); FACES = json.load(open(os.path.join(WORK, "faces.json"))); WEIGHTS = json.load(open(os.path.join(WORK, "weights.json")))
NEW = json.load(open(os.path.join(WORK, "shell", "fit_head.json"))); OLD = json.load(open(os.path.join(WORK, "before", "fit_head.json")))
ROWS = {b: [l.rstrip() for l in open(os.path.join(WORK, b, "faces_rows.txt")).read().splitlines() if l.strip()] for b in ("before", "shell")}
TEST = open(os.path.join(WORK, "test.log")).read(); TEST = re.sub(r"\x1b\[[0-9;]*m", "", TEST)
tests = {k: (int(m.group(1)) if m else 0) for k, m in (("passed", re.search(r"Tests\s.*?(\d+) passed", TEST)), ("failed", re.search(r"Tests\s.*?(\d+) failed", TEST)))}
c = M["cropPx"]; pic = lambda b, t, f: Image.open(os.path.join(WORK, b, "eyes", t, f"{t}.{f}.eyes6x.lit.png")).convert("RGB").crop(c)
f2 = Image.open(os.path.join(SHEETS, "F2.png")).convert("RGB"); w2, h2 = f2.size[0] // 2, f2.size[1] // 2; q = M["f2Px"]
f2 = f2.crop((FP["at"][0] * w2 + q[0], FP["at"][1] * h2 + q[1], FP["at"][0] * w2 + q[2], FP["at"][1] * h2 + q[3]))
f2 = f2.resize(((q[2] - q[0]) * M["f2Times"], (q[3] - q[1]) * M["f2Times"]), Image.LANCZOS)
w, h = c[2] - c[0], c[3] - c[1]
TURNED = {b: {t: turned(os.path.join(WORK, b, f"vince-head.{t}.glb"), WEIGHTS) for t in ("film", "rough")} for b in ("before", "shell")}
base = {"commit": COMMIT, "changes": CHANGES, "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
        "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
        "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's",
        "camera": {"placeM": G["placeM"], "aimedAtTheHeadsOwnPlaceM": M["aimHeadM"], "fovDeg": M["fovDeg"], "pixelsLaid": c, "note": "6x: the seat's own picture has a field of view of 50 degrees"},
        "game": G, "leftBuild": {"commit": BEFORE, "tiers": {t: OLD["tiers"][t]["written"] for t in ("film", "rough")}},
        "rightBuild": {"commit": COMMIT, "tiers": {t: NEW["tiers"][t]["written"] for t in ("film", "rough")}},
        "theStageOnTheRightBuild": {t: NEW["tiers"][t]["laid"]["openingShape"] for t in ("film", "rough")},
        "tornEdgesOfAllShapesAsLaid": {"leftBuild": {t: OLD["tiers"][t]["laid"]["shapes"]["tornEdgesOfAllShapes"] for t in ("film", "rough")}, "rightBuild": {t: NEW["tiers"][t]["laid"]["shapes"]["tornEdgesOfAllShapes"] for t in ("film", "rough")}},
        "jawOpenLargestMoveMmOldHeadAndBuild": {"leftBuild": {t: OLD["tiers"][t]["laid"]["shapes"]["jawOpenLargestMoveMmOldAndNew"] for t in ("film", "rough")}, "rightBuild": {t: NEW["tiers"][t]["laid"]["shapes"]["jawOpenLargestMoveMmOldAndNew"] for t in ("film", "rough")}},
        "skinTrianglesNearEachEyeTurnedOverInThePose": {"leftBuild": TURNED["before"], "rightBuild": TURNED["shell"], "withinMOfTheEyeballsMiddle": M["turnedWithinM"]},
        "theFacesOwnersRowsForVince": {"hisCommit": M["hisCommit"], "note": "faces_rows.sh: his three test files that hold Vince's rows, run on copies in which it.fails reads it so that a row expected to fail prints what failed; every MEASURED line of Vince's, each test's pass or fail and each failure's first line, as printed",
                                       "leftBuild": ROWS["before"], "rightBuild": ROWS["shell"]},
        "lowerLidsEdgeOffTheBall": {"note": "lid_ball.py on each pair's own points, from straight in front of each eye: per column of the ball's px, how far the lid px under the ball's lowest px stands off the ball (lead's B1442 (3) (b), B1456 (3))",
                                    **{k: {t: json.load(open(os.path.join(WORK, b, f"lid_ball.{t}.json")))["eyes"] for t in ("film", "rough")} for k, b in (("leftBuild", "before"), ("rightBuild", "shell"))}},
        "whiteEitherSideOfTheIrisFromTheSeat": {"note": "white_px.py on the two faces turned to the seat with the eyes' dart at 0 (lead's B1460 (4): eyeLookInRight and eyeLookOutLeft at 0), as the page drew them at 6x: picture-left and picture-right of the disc (his right eye's picture-right is its nose side, his left eye's picture-left); lead's B1456 (2) reads whiteShareOfTheSlitsWidth",
                                                **{k: {t: {e: got(os.path.join(WORK, b, f"white.{t}.{e}.json"), "faces") for e in ("left", "right")} for t in ("film", "rough")} for k, b in (("leftBuild", "before"), ("rightBuild", "shell"))}},
        "whatStandsInTheMouthsOpeningFromTheSeat": {"note": "mouth_parts.py (lead's B1460 (3)): the laugh from the seat with the head as the page held it, each px named by the head's part; asTheWeightsHaveIt is mouthLowerDown 0.2, at0.5 what the lead ruled into the merge. lowerRowAsAStrip: the lower teeth's px, width over the opening's width and height over the opening's height; F2's own read is mouth_parts.py --f2 on a copy",
                                                    **{k: {t: {n: got(os.path.join(WORK, b, f"mouth_parts.{t}.{m}.json"), None) for n, m in (("asTheWeightsHaveIt", "-"), ("at0.5", "0.5"))} for t in ("film", "rough")} for k, b in (("leftBuild", "before"), ("rightBuild", "shell"))}},
        "lidOnBallOnTheRightBuild": {t: NEW["tiers"][t]["laid"].get("lidOnBall") for t in ("film", "rough")},
        "headsOwnTestOnTheRightBuild": dict(tests, file="tests/faces.head.vince.test.ts")}
os.makedirs(OUT, exist_ok=True)
for t in ("film", "rough"):
    s = Image.new("RGB", (2 * w, f2.size[1] + 3 * h), (255, 255, 255)); s.paste(f2, ((2 * w - f2.size[0]) // 2, 0))
    for r, f in enumerate(("laugh", "laughTurnedToTheSeat", "smile")):
        for k, b in enumerate(("before", "shell")):
            s.paste(pic(b, t, f), (k * w, f2.size[1] + r * h))
    name = f"{P8}_{t}_eyes_from_the_seat_x6_top_F2s_laugh_rows_laughs_peak_as_the_bone_leaves_it_laughs_peak_turned_to_the_seat_smile_left_{B8}_right_{P8}.jpg"
    s.save(os.path.join(OUT, name), quality=90)
    json.dump(dict(base, picture=name, sha256=sha(os.path.join(OUT, name)),
                   what=f"the {t} tier of the fitted head on Vince's body in the game's own scene, drawn by the game's page from the seat at 6x at the eyes. top: F2's laughing eyes, a copy of the approved sheet's panel (one picture, seen from the front), {M['f2Times']} times its pixels. rows under it: the laugh's peak by the faces' owner's weights with the head as the bone leaves it; the same with the head bone turned toward the seat by the game's own turn; the smile by his weights. left: the pair built at {BEFORE}. right: this commit's build.",
                   faces=FACES), open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
    print(name)
