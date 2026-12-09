"""Rough's flat patches (facets_proof.sh). One sheet, the rough tier from the seat with the head turned toward the seat:
four rows, the laugh at the mouth's corner at 6x, the smile there, the laugh at the eyes at 6x, the whole head at rest at
3x; left the pair before, right this commit's build. Nothing is written on the pictures. Beside it a .record.json naming
the commit, with the count of sharp px in each crop on both, the head primitive's attributes in both pairs' files, both
tiers' bytes and sha256 on both pairs, the faces' owner's rows for Vince on this build and the head's own test.

  python3 pair_facets.py <work folder of facets_proof.sh> <out folder> <the full commit of the pair before>
"""
import hashlib, json, os, re, struct, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True
WORK, OUT, BEFORE = sys.argv[1:4]
T = json.load(open(os.path.join(HERE, "tripo.json"))); M = T["openingProof"]; F = T["facetsProof"]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


def head_of(p):
    """the head primitive of a file: its attributes, its targets' attributes, and whether its material reads a normal picture"""
    b = open(p, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n])
    nd = [x for x in j["nodes"] if x.get("name") == "head"][0]; pr = j["meshes"][nd["mesh"]]["primitives"]
    return {"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "headPrimitives": len(pr), "attributes": sorted(pr[0]["attributes"]), "targetsAttributes": sorted({k for t in pr[0].get("targets", []) for k in t}),
            "points": j["accessors"][pr[0]["attributes"]["POSITION"]]["count"], "materialsNormalPicture": "normalTexture" in j["materials"][pr[0]["material"]]}


def sharp(im):
    a = np.asarray(im).astype(float).max(2)
    return int((np.abs(a - ndimage.median_filter(a, 5)) > F["sharpOver"]).sum())


COMMIT = git("rev-parse", "HEAD"); P8 = COMMIT[:8]; B8 = BEFORE[:8]
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
G = json.load(open(os.path.join(WORK, "game.json"))); FACES = json.load(open(os.path.join(WORK, "faces_corner.json")))
NEW = json.load(open(os.path.join(WORK, "shell", "fit_head.json"))); OLD = json.load(open(os.path.join(WORK, "before", "fit_head.json")))
ROWS = [l.rstrip() for l in open(os.path.join(WORK, "shell", "faces_rows.txt")).read().splitlines() if l.strip()]
TEST = re.sub(r"\x1b\[[0-9;]*m", "", open(os.path.join(WORK, "test.log")).read())
tests = {k: (int(m.group(1)) if m else 0) for k, m in (("passed", re.search(r"Tests\s.*?(\d+) passed", TEST)), ("failed", re.search(r"Tests\s.*?(\d+) failed", TEST)))}
CELLS = (("laugh", "corner", "corner6x", F["cornerCropPx"], 1.0), ("smile", "corner", "corner6x", F["cornerCropPx"], 1.0), ("laugh", "eyes", "eyes6x", F["eyesCropPx"], None), ("rest", "corner", "seat3x", F["headCropPx"], None))
pic = lambda b, f, run, place, c: Image.open(os.path.join(WORK, b, run, f"rough.{f}.{place}.lit.png")).convert("RGB").crop(c)
W = 2 * (F["cornerCropPx"][2] - F["cornerCropPx"][0]); rows = []; counts = []
for f, run, place, c, _ in CELLS:
    a, b = pic("before", f, run, place, c), pic("shell", f, run, place, c)
    counts.append({"face": f, "place": place, "cropPx": c, "pxOfTheCrop": a.size[0] * a.size[1], "sharpPx": {"leftBuild": sharp(a), "rightBuild": sharp(b)}})
    k = W / a.size[0]; a = a.resize((W, round(a.size[1] * k)), Image.LANCZOS); b = b.resize(a.size, Image.LANCZOS)
    r = Image.new("RGB", (2 * W + 8, a.size[1]), (255, 255, 255)); r.paste(a, (0, 0)); r.paste(b, (W + 8, 0)); rows.append(r)
s = Image.new("RGB", (2 * W + 8, sum(r.size[1] + 8 for r in rows) - 8), (255, 255, 255)); y = 0
for r in rows:
    s.paste(r, (0, y)); y += r.size[1] + 8
os.makedirs(OUT, exist_ok=True)
name = f"{P8}_rough_from_the_seat_rows_laugh_at_the_mouths_corner_x6_smile_there_laugh_at_the_eyes_x6_rest_whole_x3_left_{B8}_right_{P8}.jpg"
s.save(os.path.join(OUT, name), quality=90)
json.dump({"commit": COMMIT, "changes": CHANGES, "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False, "picture": name, "sha256": sha(os.path.join(OUT, name)),
           "what": "the rough tier of the fitted head on Vince's body in the game's own scene, drawn by the game's page from the seat with the head bone turned toward the seat by the game's own turn. rows: the laugh at the mouth's corner at the picture's left at 6x; the smile there; the laugh at the eyes at 6x; the whole head at rest at 3x. left the pair before, right this commit's build. Each cell is the page's own px laid 2 times (the corner's rows) or less; nothing is written on the picture. The stills wear fixed weights (faces); no tick runs, and no blink of the game's stands in them (the laugh's own eyeBlink weight is in faces).",
           "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree",
           "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's",
           "camera": {"placeM": G["placeM"], "cornerAimedAtTheHeadsOwnPlaceM": F["cornerAimHeadM"], "eyesAimedAtTheHeadsOwnPlaceM": M["aimHeadM"], "fovDeg6x": F["fovDeg"], "fovDeg3x": 16.67, "note": "the seat's own picture has a field of view of 50 degrees"},
           "game": G, "theHeadsMergeTheSheetIsDrawnOn": G["scratchWorktreeCommit"],
           "leftBuild": {"commit": BEFORE, "film": head_of(os.path.join(WORK, "before", "vince-head.film.glb")), "rough": head_of(os.path.join(WORK, "before", "vince-head.rough.glb"))},
           "rightBuild": {"commit": COMMIT, "film": head_of(os.path.join(WORK, "shell", "vince-head.film.glb")), "rough": head_of(os.path.join(WORK, "shell", "vince-head.rough.glb"))},
           "sharpPxOfEachCell": {"note": "a px is sharp where its largest channel stands further than sharpOver of 255 from the middle of the 5 by 5 px round it; the teeth and the lashes' edges are counted with the skin's", "sharpOver": F["sharpOver"], "cells": counts},
           "tornEdgesOfAllShapesAsLaid": {"leftBuild": {t: OLD["tiers"][t]["laid"]["shapes"]["tornEdgesOfAllShapes"] for t in ("film", "rough")}, "rightBuild": {t: NEW["tiers"][t]["laid"]["shapes"]["tornEdgesOfAllShapes"] for t in ("film", "rough")}},
           "jawOpenLargestMoveMmOldHeadAndBuild": {"leftBuild": {t: OLD["tiers"][t]["laid"]["shapes"]["jawOpenLargestMoveMmOldAndNew"] for t in ("film", "rough")}, "rightBuild": {t: NEW["tiers"][t]["laid"]["shapes"]["jawOpenLargestMoveMmOldAndNew"] for t in ("film", "rough")}},
           "theFacesOwnersRowsForVinceOnTheRightBuild": {"hisCommit": M["hisCommit"], "rows": ROWS},
           "headsOwnTestOnTheRightBuild": dict(tests, file="tests/faces.head.vince.test.ts"), "faces": FACES}, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
print(name)
