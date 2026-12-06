"""The lower row at the laugh (lower_row_proof.sh). One sheet per tier, the mouth from the seat at 6x with the head turned
toward the seat: top row the laugh's peak as the heads' merge holds it, bottom row the same face with mouthLowerDownLeft
at lowerRowProof.withLowerDownLeft; left the pair before, right this commit's build. Nothing is written on the pictures.
Beside each a .record.json naming the commit, with what stands in the mouth's opening by the head's parts on both pairs
(mouth_parts.py), the lower row against the lower lip's rim (lower_row.py), both tiers' bytes and sha256 on both pairs,
the torn edges and jawOpen's largest move, the faces' owner's rows for Vince on both pairs and the head's own test.

  python3 pair_lower_row.py <work folder of lower_row_proof.sh> <out folder> <the full commit of the pair before>
"""
import hashlib, json, os, re, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True
WORK, OUT, BEFORE = sys.argv[1:4]
T = json.load(open(os.path.join(HERE, "tripo.json"))); M = T["openingProof"]; L = T["lowerRowProof"]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


def parts(b, t, f):
    p = os.path.join(WORK, b, f"mouth_parts.{t}.{f}.json")
    try:
        j = json.load(open(p))
    except Exception:
        return {"notRead": open(p[:-5] + ".err").read()[-300:] if os.path.exists(p[:-5] + ".err") else "no file"}
    return {"lowerRowAsAStrip": j["lowerRowAsAStrip"], "pxOfEachPartInTheOpening": {k: v["px"] for k, v in j["parts"].items()},
            "lowerTeethAcrossTheFaceMm": j["parts"]["lowerTeeth"]["acrossTheFaceMm"], "camera": j["camera"]}


def row(b, t, f):
    j = json.loads(open(os.path.join(WORK, b, f"lower_row.{t}.{f}.json")).read().splitlines()[0])
    return [{k: c[k] for k in ("xMm", "rowsGapMm", "rowsTopOverTheRimMm", "backTeethOverTheFrontTopsMm")} for c in j["columns"]]


COMMIT = git("rev-parse", "HEAD"); P8 = COMMIT[:8]; B8 = BEFORE[:8]
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
G = json.load(open(os.path.join(WORK, "game.json"))); FACES = json.load(open(os.path.join(WORK, "faces.json")))
NEW = json.load(open(os.path.join(WORK, "shell", "fit_head.json"))); OLD = json.load(open(os.path.join(WORK, "before", "fit_head.json")))
ROWS = {b: [l.rstrip() for l in open(os.path.join(WORK, b, "faces_rows.txt")).read().splitlines() if l.strip()] for b in ("before", "shell")}
TEST = re.sub(r"\x1b\[[0-9;]*m", "", open(os.path.join(WORK, "test.log")).read())
tests = {k: (int(m.group(1)) if m else 0) for k, m in (("passed", re.search(r"Tests\s.*?(\d+) passed", TEST)), ("failed", re.search(r"Tests\s.*?(\d+) failed", TEST)))}
FS = ("laugh", "laughWithLowerDownLeft"); c = L["cropPx"]; w = c[2] - c[0]; h = c[3] - c[1]
os.makedirs(OUT, exist_ok=True)
for t in ("film", "rough"):
    s = Image.new("RGB", (2 * w + 8, 2 * h + 8), (255, 255, 255))
    for r, f in enumerate(FS):
        for k, b in enumerate(("before", "shell")):
            s.paste(Image.open(os.path.join(WORK, b, "mouth", t, f"{t}.{f}.mouth6x.lit.png")).convert("RGB").crop(c), (k * (w + 8), r * (h + 8)))
    name = f"{P8}_{t}_the_mouth_from_the_seat_x6_laugh_peak_start_tick_0_no_blink_rows_as_the_merge_holds_it_and_with_mouthLowerDownLeft_1_left_{B8}_right_{P8}.jpg"
    s.save(os.path.join(OUT, name), quality=90)
    json.dump({"commit": COMMIT, "changes": CHANGES, "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False, "picture": name, "sha256": sha(os.path.join(OUT, name)), "tier": t,
               "what": "the fitted head on Vince's body in the game's own scene, drawn by the game's page from the seat with the head bone turned toward the seat by the game's own turn, at 6x at the mouth. top row: the laugh's peak as the heads' merge holds it; bottom row: the same face with mouthLowerDownLeft at withLowerDownLeft, which is not the game's face. left the pair before, right this commit's build. Each cell is cropPx of a 960 px picture, not resized.",
               "theLaugh": {"startTick": 0, "peakTick": 35, "aBlinkStandsInIt": False, "theEyesDart": 0, "weights": "set fixed on the head as faces.laugh.shapes; no tick runs", "withLowerDownLeft": L["withLowerDownLeft"]},
               "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
               "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's",
               "camera": {"placeM": G["placeM"], "aimedAtTheHeadsOwnPlaceM": L["aimHeadM"], "fovDeg": L["fovDeg"], "cropPx": c, "headTurnDeg": M["turnDeg"], "neckShare": M["neckShare"], "note": "the seat's own picture has a field of view of 50 degrees"},
               "game": G, "theHeadsMergeTheSheetIsDrawnOn": G["scratchWorktreeCommit"],
               "leftBuild": {"commit": BEFORE, **{u: {"bytes": os.path.getsize(os.path.join(WORK, "before", f"vince-head.{u}.glb")), "sha256": sha(os.path.join(WORK, "before", f"vince-head.{u}.glb"))} for u in ("film", "rough")}},
               "rightBuild": {"commit": COMMIT, **{u: {"bytes": os.path.getsize(os.path.join(WORK, "shell", f"vince-head.{u}.glb")), "sha256": sha(os.path.join(WORK, "shell", f"vince-head.{u}.glb"))} for u in ("film", "rough")}},
               "lowerRowLevelAsBuilt": NEW["tiers"][t]["drawn"].get("lowerRowLevel"),
               "whatStandsInTheMouthsOpeningByTheHeadsParts": {"note": "mouth_parts.py: the head posed with the face's weights and drawn with no light from its own place 17 degrees to the seat's side of straight ahead of the mouth, not from the seat; F2's laughing face by the same tool on a copy: the lower row a strip 0.372 of the opening's width and 0.102 of its height",
                                                               **{f: {"leftBuild": parts("before", t, f), "rightBuild": parts("shell", t, f)} for f in FS}},
               "theLowerRowAgainstTheLowerLipsRim": {"note": "lower_row.py, in the head's own frame, 8 mm columns across the face (his left is +): the gap between the rows, the lower row's front tops over the lip's rim (under 0: the lip hides them from straight ahead), the row's back teeth over its front tops in that column",
                                                    **{f: {"leftBuild": row("before", t, f), "rightBuild": row("shell", t, f)} for f in FS}},
               "tornEdgesOfAllShapesAsLaid": {"leftBuild": {u: OLD["tiers"][u]["laid"]["shapes"]["tornEdgesOfAllShapes"] for u in ("film", "rough")}, "rightBuild": {u: NEW["tiers"][u]["laid"]["shapes"]["tornEdgesOfAllShapes"] for u in ("film", "rough")}},
               "jawOpenLargestMoveMmOldHeadAndBuild": {"leftBuild": {u: OLD["tiers"][u]["laid"]["shapes"]["jawOpenLargestMoveMmOldAndNew"] for u in ("film", "rough")}, "rightBuild": {u: NEW["tiers"][u]["laid"]["shapes"]["jawOpenLargestMoveMmOldAndNew"] for u in ("film", "rough")}},
               "theFacesOwnersRowsForVince": {"hisCommit": L["hisCommit"], "leftBuild": ROWS["before"], "rightBuild": ROWS["shell"]},
               "headsOwnTestOnTheRightBuild": dict(tests, file="tests/faces.head.vince.test.ts"), "faces": FACES}, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
    print(name)
