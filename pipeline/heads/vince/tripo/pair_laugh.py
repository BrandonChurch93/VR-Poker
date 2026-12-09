"""A face from the faces' player on the fitted head: the pictures, numbers and records of one commit.

  python3 pipeline/heads/vince/tripo/pair_laugh.py <work folder of laugh_proof.sh> <folder with a copy of F2> <out folder> <pick> [the full commit of the earlier build in <work>/before]

Writes, as JPEG at quality 90, nothing written on any picture (the title is the file's name):
  <commit 8>_<pick>_proof_camera_left_film_front_middle_F2_<panel>_panel_right_film_side.jpg
  <commit 8>_<pick>_from_the_seat_x3_left_film_right_rough.jpg
  with an earlier build: <commit 8>_jaw_open_at_1_from_the_seat_x3_rows_film_rough_left_<earlier commit 8>_right_<commit 8>.jpg
The sheet is read from a COPY, never from references/approved. Each picture gets a .record.json naming the commit.

The numbers. The face: the shapes of one tick of laugh_faces.ts's run of the faces' player, set on the head as given
(the head's pitch and turn of that tick are written in the record and NOT applied). Edges parted in jawOpen: over the
head's own triangles (the node "head"), the edges whose two ends' moves in the shape jawOpen differ by over
proof.tornOverM: their count and the largest, read from each file; the same on the old head's file for a like reading.
"""
import datetime, hashlib, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image

WORK, SHEETS, OUT, PICK = sys.argv[1:5]; BEFORE = sys.argv[5] if len(sys.argv) > 5 else ""
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
T = json.load(open(os.path.join(HERE, "tripo.json"))); PRF = T["proof"]
GREY = (128, 128, 128)
os.makedirs(OUT, exist_ok=True)
BUILT = os.path.join(WORK, "shell")
NAMES = {"laughPeak": "laughs_peak", "smile": "smile", "blink": "blink"}


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


COMMIT = git("rev-parse", "HEAD"); P8 = COMMIT[:8]
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
FILM, ROUGH = (os.path.join(BUILT, f"vince-head.{t}.glb") for t in ("film", "rough"))
BUILD = json.load(open(os.path.join(BUILT, "fit_head.json")))
LAUGH = json.load(open(os.path.join(WORK, "laugh.json"))); PK = LAUGH["picks"][PICK]
G = json.load(open(os.path.join(WORK, "game.json")))
FACE = {"row": LAUGH["row"], "rowSeconds": LAUGH["rowSeconds"], "seed": LAUGH["seed"], "pick": PICK, "rule": LAUGH["note"], "tick": PK["tick"], "secondsAfterTheRowBegan": PK["offsetSeconds"], "shapes": PK["shapes"],
        "headPitchDegOfThatTickNotApplied": PK["headPitchDeg"], "headYawDegOfThatTickNotApplied": PK["headYawDeg"], "playersBlink": PK["blink"],
        "facesPlayer": "src/faces faceAt of the scratch worktree at " + G["scratchWorktreeCommit"]}


def record(name, what, extra=None):
    r = {"made": datetime.datetime.now(datetime.timezone.utc).strftime("%b %-d, %Y, %H:%M UTC"), "agent": "vince_head_builder", "commit": COMMIT,
         "changes": f"+{CHANGES} changes" if CHANGES else "0", "what": what,
         "sourceFile": {"name": T["file"], "sha256": T["sha256"], "note": "Brandon's Tripo head, outside git (lead's B971)"},
         "filmSha256": sha(FILM), "roughSha256": sha(ROUGH), "filesNote": "the fitted head with its own hair shell, built by laugh_proof.sh from this commit and his file; not committed",
         "tiers": {t: BUILD["tiers"][t]["written"] for t in ("film", "rough")}, "shapesOfTheBuild": {t: BUILD["tiers"][t]["laid"]["shapes"] for t in ("film", "rough")},
         "headMirrored": False, "bodyMirrored": False, "jpegQuality": 90, "sha256": sha(os.path.join(OUT, name))}
    r.update(extra or {})
    json.dump(r, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)


def sheet_at(img, mpp_sheet, at_px, mpp, at_out, size):
    k = mpp_sheet / mpp
    big = img.resize((round(img.size[0] * k), round(img.size[1] * k)), Image.LANCZOS)
    can = Image.new("RGB", size, GREY)
    can.paste(big, (round(at_out[0] - at_px[0] * k), round(at_out[1] - at_px[1] * k)))
    return can


def row_of(tiles, gap=16):
    can = Image.new("RGB", (sum(x.size[0] for x in tiles) + gap * (len(tiles) - 1), max(x.size[1] for x in tiles)), GREY); x0 = 0
    for x in tiles:
        can.paste(x, (x0, 0)); x0 += x.size[0] + gap
    return can


def col_of(tiles, gap=16):
    can = Image.new("RGB", (max(x.size[0] for x in tiles), sum(x.size[1] for x in tiles) + gap * (len(tiles) - 1)), GREY); y = 0
    for x in tiles:
        can.paste(x, (0, y)); y += x.size[1] + gap
    return can


CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def parted(path, name="jawOpen"):
    b = open(path, "rb").read(); jl = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + jl]); bin_ = b[20 + jl + 8:]

    def acc(i):
        a = j["accessors"][i]; n = NC[a["type"]]; dt = CT[a["componentType"]]
        if "bufferView" in a:
            bv = j["bufferViews"][a["bufferView"]]; off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
            arr = np.frombuffer(bin_, dt, a["count"] * n, off).reshape(a["count"], n).copy()
        else:
            arr = np.zeros((a["count"], n), dt)
        if "sparse" in a:
            sp = a["sparse"]; bi = j["bufferViews"][sp["indices"]["bufferView"]]
            idx = np.frombuffer(bin_, CT[sp["indices"]["componentType"]], sp["count"], bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0))
            bv = j["bufferViews"][sp["values"]["bufferView"]]
            arr[idx] = np.frombuffer(bin_, dt, sp["count"] * n, bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(sp["count"], n)
        return arr
    node = [n for n in j["nodes"] if n.get("name") == "head"][0]; m = j["meshes"][node["mesh"]]; k = m["extras"]["targetNames"].index(name)
    count = 0; most = 0.0; move = 0.0
    for p in m["primitives"]:
        d = acc(p["targets"][k]["POSITION"]).astype(np.float64); tri = acc(p["indices"]).reshape(-1, 3).astype(np.int64)
        e = np.unique(np.sort(np.r_[tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]], axis=1), axis=0)
        g = np.linalg.norm(d[e[:, 0]] - d[e[:, 1]], axis=1); bad = g > PRF["tornOverM"]
        count += int(bad.sum()); most = max(most, float(g.max())); move = max(move, float(np.linalg.norm(d, axis=1).max()))
    return {"edgesPartedOverMm": PRF["tornOverM"] * 1e3, "edges": count, "largestPartingMm": round(most * 1e3, 2), "largestMoveMm": round(move * 1e3, 2)}


NM = NAMES[PICK]; PANEL = PRF["picks"][PICK]; FP = PRF["f2Panels"][PANEL]
SH = json.load(open(os.path.join(WORK, f"stills_{PICK}", "film_shots.json")))
mpp = SH["metresPerPixel"]; S = PRF["size"]; shift = PRF["oldOriginShiftM"]
LIGHT = "Cycles, CPU; the old head's proof lamp and even sky (pipeline/heads/vince/vince.json proofs.lamp), one wide lamp from his upper left front; in the view from the side it burns at proofs.lampSide.wattsShare. The head alone, no body: nothing in the picture is mirrored."
c = PRF["views"]["front"][0]
eye_row = S[1] / 2 + (c[2] + shift[2]) / mpp; eye_col = S[0] / 2
f2 = Image.open(os.path.join(SHEETS, "F2.png")).convert("RGB"); w2, h2 = f2.size[0] // 2, f2.size[1] // 2
panel = f2.crop((FP["at"][0] * w2, FP["at"][1] * h2, FP["at"][0] * w2 + w2, FP["at"][1] * h2 + h2))
ref = sheet_at(panel, PRF["frontMetresAPixel"], FP["eyeMidPx"], mpp, (eye_col, eye_row), tuple(S))
n = f"{P8}_{NM}_proof_camera_left_film_front_middle_F2_{PANEL}_panel_right_film_side.jpg"
row_of([Image.open(os.path.join(WORK, f"stills_{PICK}", "film_front.png")).convert("RGB"), ref, Image.open(os.path.join(WORK, f"stills_{PICK}", "film_side.png")).convert("RGB")]).save(os.path.join(OUT, n), quality=90)
record(n, f"left: the film tier of the fitted head (the old head's points laid onto his file's surface, his colour and a normal picture, eyeballs, the mouth's inside, the toothpick) wearing the shapes of the pick '{PICK}' of the faces' player, alone, from the front through the old head's proof camera. middle: a copy of F2's {PANEL} panel at the same metres a pixel, the middle of its four eye corners on the row and column where the old head's fitted eye line stood. right: the same head and shapes, his left profile through the old head's proof camera",
       {"engine": "Cycles, CPU", "light": LIGHT, "metresPerPixel": mpp, "sheetEyeLineRow": eye_row, "samples": SH["samples"], "views": SH["views"], "shapesWorn": SH["shapesWorn"], "shapesAskedAndNotInTheFile": SH["shapesAskedAndNotInTheFile"], "face": FACE})
SEAT = {"engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree", "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's", "game": G}
num = {}
for t in ("film", "rough"):
    r = {x["face"]: x for x in json.load(open(os.path.join(BUILT, f"game_{PICK}", t, f"{t}.seat3x.rows.json")))}[PICK]
    num[t] = {"headPixels": r["headPixels"], "backFirstPixels": r["backFirst"], "ofThoseTheRoomShowsThrough": r["nothingOfTheHeadBehind"]}
n = f"{P8}_{NM}_from_the_seat_x3_left_film_right_rough.jpg"
row_of([Image.open(os.path.join(BUILT, f"game_{PICK}", t, f"{t}.{PICK}.seat3x.lit.png")).convert("RGB") for t in ("film", "rough")]).save(os.path.join(OUT, n), quality=90)
record(n, f"the fitted head standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x), wearing the shapes of the pick '{PICK}' of the faces' player; the head bone at rest. left: the film tier. right: the rough tier. The head's two files stood in for public/assets/men/vince-head.*.glb in a scratch worktree only; the repo's own two files are the old head's, untouched",
       SEAT | {"face": FACE, "numbers": num})
print(json.dumps({"pick": PICK, "seat": num, "shapesWorn": SH["shapesWorn"], "notInTheFile": SH["shapesAskedAndNotInTheFile"]}))
if BEFORE:
    B = os.path.join(WORK, "before"); BB = json.load(open(os.path.join(B, "fit_head.json"))); b8 = BEFORE[:8]
    jaw = {"oldHead": {t: parted(os.path.join(ROOT, "public", "assets", "men", f"vince-head.{t}.glb")) for t in ("film", "rough")},
           "left": {t: parted(os.path.join(B, f"vince-head.{t}.glb")) | {"sha256": sha(os.path.join(B, f"vince-head.{t}.glb"))} for t in ("film", "rough")},
           "right": {t: parted(os.path.join(BUILT, f"vince-head.{t}.glb")) | {"sha256": sha(os.path.join(BUILT, f"vince-head.{t}.glb")), "buildsOwnCount": BUILD["tiers"][t]["laid"]["shapes"]} for t in ("film", "rough")}}
    n = f"{P8}_jaw_open_at_1_from_the_seat_x3_rows_film_rough_left_{b8}_right_{P8}.jpg"
    col_of([row_of([Image.open(os.path.join(B, "game", t, f"{t}.jawOpen.seat3x.lit.png")).convert("RGB"), Image.open(os.path.join(BUILT, f"game_{PICK}", t, f"{t}.jawOpen.seat3x.lit.png")).convert("RGB")]) for t in ("film", "rough")]).save(os.path.join(OUT, n), quality=90)
    record(n, f"the fitted head standing on Vince's body in the game's own scene, drawn by the game's page from the seat at 3x with the one shape jawOpen at 1 and the head bone at rest. rows: the film tier, the rough tier. left: the build of the commit {BEFORE}. right: the build of this commit. The files stood in for public/assets/men/vince-head.*.glb in a scratch worktree only",
           SEAT | {"leftBuild": {"commit": BEFORE, "tiers": {t: BB["tiers"][t]["written"] for t in ("film", "rough")}}, "jawOpen": jaw, "note": __doc__.split("Edges parted in jawOpen:")[1].strip()})
    print(json.dumps(jaw))
print("pictures written:", sorted(x for x in os.listdir(OUT) if x.startswith(P8)))
