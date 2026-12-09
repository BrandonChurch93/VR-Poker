"""The upper lip's arc at the laugh (arc_proof.sh). One sheet per tier, the laugh's peak from the seat with the head turned
toward the seat: top row at 3x (the whole picture), bottom row at 6x at the mouth; left the pair before, middle this
commit's build, right F2's laughing face (top) and its mouth (bottom), cut from a copy of the approved sheet. Nothing is
written on the pictures. Beside each a .record.json naming the commit, with the upper lip's rim across the face on both
pairs (upper_rim.py), what stands in the mouth's opening by the head's parts (mouth_parts.py), the lower row against the
lower lip's rim (lower_row.py), both tiers' bytes and sha256 on both pairs, the torn edges and jawOpen's largest move,
the faces' owner's rows for Vince on both pairs and the head's own test.

  python3 pair_arc.py <work folder of arc_proof.sh> <out folder> <the full commit of the pair before> <a copy of F2 outside the tree>
"""
import hashlib, json, os, re, subprocess, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True
WORK, OUT, BEFORE, F2 = sys.argv[1:5]
assert "references/approved" not in os.path.abspath(F2), "F2 is read from a copy outside the tree"
T = json.load(open(os.path.join(HERE, "tripo.json"))); M = T["openingProof"]; L = T["lowerRowProof"]; A = T["arcProof"]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


def parts(b, t):
    p = os.path.join(WORK, b, f"mouth_parts.{t}.laugh.json")
    try:
        j = json.load(open(p))
    except Exception:
        return {"notRead": open(p[:-5] + ".err").read()[-300:] if os.path.exists(p[:-5] + ".err") else "no file"}
    return {"lowerRowAsAStrip": j["lowerRowAsAStrip"], "pxOfEachPartInTheOpening": {k: v["px"] for k, v in j["parts"].items()}, "camera": j["camera"]}


def row(b, t):
    j = json.loads(open(os.path.join(WORK, b, f"lower_row.{t}.laugh.json")).read().splitlines()[0])
    return [{k: c[k] for k in ("xMm", "rowsGapMm", "rowsTopOverTheRimMm", "backTeethOverTheFrontTopsMm")} for c in j["columns"]]


def rim(b, t):
    return json.loads(open(os.path.join(WORK, b, f"upper_rim.{t}.laugh.json")).read().splitlines()[0])


def ride(b, t):
    """What the bench tool did with the toothpick in that build's pictures: holes.mjs lays the file's ride (rest + the sum of
    weight x extras.rideM) only when src/faces/names.ts of the scratch worktree names Vince's toothpick in OWN_THING, as the
    page itself would; else the stick stands at its rest place, as in the game."""
    f = os.path.join(WORK, b, "mouth", t, f"{t}.seat3x.rows.json")
    rows = json.load(open(f)) if os.path.exists(f) else []
    return [dict(r.get("theToothpicksRide") or {}, face=r.get("face"), place=r.get("place")) for r in rows]


COMMIT = git("rev-parse", "HEAD"); P8 = COMMIT[:8]; B8 = BEFORE[:8]
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
G = json.load(open(os.path.join(WORK, "game.json"))); FACES = json.load(open(os.path.join(WORK, "faces.json")))
NEW = json.load(open(os.path.join(WORK, "shell", "fit_head.json"))); OLD = json.load(open(os.path.join(WORK, "before", "fit_head.json")))
ROWS = {b: [l.rstrip() for l in open(os.path.join(WORK, b, "faces_rows.txt")).read().splitlines() if l.strip()] for b in ("before", "shell")}
TEST = re.sub(r"\x1b\[[0-9;]*m", "", open(os.path.join(WORK, "test.log")).read())
tests = {k: (int(m.group(1)) if m else 0) for k, m in (("passed", re.search(r"Tests\s.*?(\d+) passed", TEST)), ("failed", re.search(r"Tests\s.*?(\d+) failed", TEST)))}
c = L["cropPx"]; w = c[2] - c[0]; h = c[3] - c[1]; f2 = Image.open(F2).convert("RGB")
os.makedirs(OUT, exist_ok=True)
for t in ("film", "rough"):
    big = [Image.open(os.path.join(WORK, b, "mouth", t, f"{t}.laugh.seat3x.lit.png")).convert("RGB") for b in ("before", "shell")]
    H3 = big[0].height; fb = A["f2"]["faceBoxPx"]; face = f2.crop(fb); face = face.resize((round(face.width * H3 / face.height), H3), Image.LANCZOS)
    mouth = f2.crop(A["f2"]["mouthBoxPx"]).resize((w, h), Image.LANCZOS)
    W = big[0].width + big[1].width + face.width + 16
    s = Image.new("RGB", (W, H3 + h + 8), (255, 255, 255)); x = 0
    for k, im in enumerate(big + [face]):
        s.paste(im, (x, 0))
        low = mouth if k == 2 else Image.open(os.path.join(WORK, ("before", "shell")[k], "mouth", t, f"{t}.laugh.mouth6x.lit.png")).convert("RGB").crop(c)
        s.paste(low, (x + (im.width - w) // 2, H3 + 8)); x += im.width + 8
    name = f"{P8}_{t}_the_laugh_peak_from_the_seat_x3_over_x6_start_tick_0_no_blink_left_{B8}_middle_{P8}_right_F2s_laughing_face.jpg"
    s.save(os.path.join(OUT, name), quality=90)
    json.dump({"commit": COMMIT, "changes": CHANGES, "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False, "picture": name, "sha256": sha(os.path.join(OUT, name)), "tier": t,
               "what": "the fitted head on Vince's body in the game's own scene, drawn by the game's page from the seat with the head bone turned toward the seat by the game's own turn, wearing the laugh's peak as the heads' tip holds it. top row at 3x, bottom row at 6x at the mouth; left: the built pair of leftBuild.commit; middle: this commit's build; right: F2's laughing face and its mouth, cut from a copy of the approved sheet (a picture of another kind: drawn, straight on, its own light). Nothing is written on the picture.",
               "theLaugh": {"startTick": 0, "peakTick": 35, "aBlinkStandsInIt": False, "theEyesDart": 0, "weights": "set fixed on the head as faces.laugh.shapes; no tick runs"},
               "theToothpicksRide": {b: ride(b, t) for b in ("before", "shell")},
               "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
               "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's",
               "camera": {"placeM": G["placeM"], "at3x": {"aimM": A["aim3M"], "fovDeg": A["fov3Deg"], "note": "the whole picture"}, "at6x": {"aimedAtTheHeadsOwnPlaceM": L["aimHeadM"], "fovDeg": L["fovDeg"], "cropPx": c},
                          "headTurnDeg": M["turnDeg"], "neckShare": M["neckShare"], "note": "the seat's own picture has a field of view of 50 degrees"},
               "f2": {"file": A["f2"]["file"], "faceBoxPx": A["f2"]["faceBoxPx"], "mouthBoxPx": A["f2"]["mouthBoxPx"], "note": "read from a copy made outside the tree; the file in references/approved is not opened"},
               "game": G, "theHeadsCommitTheSheetIsDrawnOn": G["scratchWorktreeCommit"],
               "leftBuild": {"commit": BEFORE, **{u: {"bytes": os.path.getsize(os.path.join(WORK, "before", f"vince-head.{u}.glb")), "sha256": sha(os.path.join(WORK, "before", f"vince-head.{u}.glb"))} for u in ("film", "rough")}},
               "middleBuild": {"commit": COMMIT, **{u: {"bytes": os.path.getsize(os.path.join(WORK, "shell", f"vince-head.{u}.glb")), "sha256": sha(os.path.join(WORK, "shell", f"vince-head.{u}.glb"))} for u in ("film", "rough")}},
               "smileArcAsBuilt": NEW["tiers"][t]["laid"].get("smileArc"),
               "theUpperLipsRimAcrossTheFace": {"note": "upper_rim.py, in the head's own frame, columns 8 mm wide across the face (his left is +): the rim is the lowest point of the upper lip's showing skin before the upper row; the rim either side over its middle is the arc. F2's by this builder's own px on the sheet, not by this tool: the corners stand over the rim's middle by some 0.08 of the mouth's width.",
                                               "leftBuild": rim("before", t), "middleBuild": rim("shell", t)},
               "whatStandsInTheMouthsOpeningByTheHeadsParts": {"note": "mouth_parts.py: the head posed with the face's weights and drawn with no light from its own place 17 degrees to the seat's side of straight ahead of the mouth, not from the seat; F2's laughing face by the same tool on a copy: the lower row a strip 0.372 of the mouth's width by 0.102 of its height",
                                                               "leftBuild": parts("before", t), "middleBuild": parts("shell", t)},
               "theLowerRowAgainstTheLowerLipsRim": {"note": "lower_row.py, in the head's own frame, 8 mm columns across the face (his left is +)", "leftBuild": row("before", t), "middleBuild": row("shell", t)},
               "tornEdgesOfAllShapesAsLaid": {"leftBuild": {u: OLD["tiers"][u]["laid"]["shapes"]["tornEdgesOfAllShapes"] for u in ("film", "rough")}, "middleBuild": {u: NEW["tiers"][u]["laid"]["shapes"]["tornEdgesOfAllShapes"] for u in ("film", "rough")}},
               "jawOpenLargestMoveMmOldHeadAndBuild": {"leftBuild": {u: OLD["tiers"][u]["laid"]["shapes"]["jawOpenLargestMoveMmOldAndNew"] for u in ("film", "rough")}, "middleBuild": {u: NEW["tiers"][u]["laid"]["shapes"]["jawOpenLargestMoveMmOldAndNew"] for u in ("film", "rough")}},
               "theFacesOwnersRowsForVince": {"hisCommit": A["hisCommit"], "leftBuild": ROWS["before"], "middleBuild": ROWS["shell"]},
               "headsOwnTestOnTheMiddleBuild": dict(tests, file="tests/faces.head.vince.test.ts"), "faces": FACES}, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
    print(name)
