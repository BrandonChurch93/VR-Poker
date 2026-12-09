"""One face of the faces' player on two builds of the fitted head: the pictures, numbers and records of one commit.

  python3 pipeline/heads/vince/tripo/pair_eyes.py <work folder of eyes_proof.sh> <folder with a copy of F2> <out folder> <pick> <the full commit of the earlier build in <work>/before>

Writes, as JPEG at quality 90, nothing written on any picture (the title is the file's name):
  <commit 8>_<pick>_proof_camera_film_front_left_<earlier 8>_middle_<commit 8>_right_F2_<panel>_panel.jpg
  <commit 8>_<pick>_proof_camera_film_front_the_eyes_x2_rows_<earlier 8>_<commit 8>_F2_<panel>_panel.jpg
  <commit 8>_<pick>_from_the_seat_x3_head_pitched_rows_film_rough_left_<earlier 8>_right_<commit 8>.jpg
  <commit 8>_<pick>_proof_camera_film_each_ear_x3_rows_his_left_his_right_left_<earlier 8>_right_<commit 8>.jpg
  <commit 8>_<pick>_from_the_seat_x3_head_pitched_the_ear_the_seat_sees_rows_film_rough_left_<earlier 8>_right_<commit 8>.jpg
  <commit 8>_<pick>_from_the_seat_x3_head_pitched_the_lids_rows_film_rough_left_<earlier 8>_right_<commit 8>.jpg
The sheet is read from a COPY, never from references/approved. Each picture gets a .record.json naming the commit.

The numbers. The lids' gap at the ball's middle: rays from the front (along -z of the head) through the eyeball's middle
x, every 0.05 mm of height; the gap is the longest run of rays that meet the eyeball (radius fit.eyeballRadiusM about its
node's place) before any skin (_PART 0) of the head; its top and bottom are heights from the ball's middle. Read on the
film file at rest and with the tick's shapes summed as the page sums them (a ball's own turn does not enter this reading). The lower lid's
share: the rise of the gap's bottom over the gap's closing. The iris's width: the x extent of the left eyeball's iris
draw (film tier; the rough tier's ball is one draw). Skin inside the ball: skin points nearer the ball's middle
than its radius.
"""
import datetime, hashlib, json, os, re, struct, subprocess, sys
import numpy as np
from PIL import Image

WORK, SHEETS, OUT, PICK, BEFORE = sys.argv[1:6]
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import eye_turn  # noqa: E402
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
T = json.load(open(os.path.join(HERE, "tripo.json"))); PRF = T["proof"]; R = T["fit"]["eyeballRadiusM"]
GREY = (128, 128, 128)
os.makedirs(OUT, exist_ok=True)
NAMES = {"laughPeak": "laughs_peak", "smile": "smile", "blink": "blink", "eyeLookDownAt1": "eyeLookDown_at_1"}
ONLY_STILLS = os.environ.get("ONLY_STILLS") == "1"            # the proof camera's two pictures and no seat
DIRS = {"before": os.path.join(WORK, "before"), "now": os.path.join(WORK, "shell")}


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


COMMIT = git("rev-parse", "HEAD"); P8 = COMMIT[:8]; B8 = BEFORE[:8]
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
BUILD = {k: json.load(open(os.path.join(d, "fit_head.json"))) for k, d in DIRS.items()}
LAUGH = json.load(open(os.path.join(WORK, "laugh.json"))); PK = LAUGH["picks"][PICK]
G = None if ONLY_STILLS else json.load(open(os.path.join(WORK, "game.json")))
# a pick of tripo.json proof.ownPicks is no face of the player: it has no tick
OF = "of the faces' player" if PK["tick"] is not None else "which is not a face of the player (" + PK["line"] + ")"
FACE = {"row": LAUGH["row"], "rowSeconds": LAUGH["rowSeconds"], "seed": LAUGH["seed"], "pick": PICK, "rule": LAUGH["note"], "tick": PK["tick"], "secondsAfterTheRowBegan": PK["offsetSeconds"], "shapes": PK["shapes"],
        "headPitchDegOfThatTick": PK["headPitchDeg"], "headYawDegOfThatTickNotApplied": PK["headYawDeg"], "playersBlink": PK["blink"],
        "facesPlayer": ("src/faces faceAt of the scratch worktree at " + G["scratchWorktreeCommit"]) if G else None}
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def head(path):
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
    node = [n for n in j["nodes"] if n.get("name") == "head"][0]; m = j["meshes"][node["mesh"]]; names = m["extras"]["targetNames"]; p = m["primitives"][0]
    balls = {n["name"][-1]: np.array(n["translation"]) for n in j["nodes"] if n.get("name", "").startswith("eyeball_")}
    iris = [float(np.ptp(acc(q["attributes"]["POSITION"])[:, 0])) for n in j["nodes"] if n.get("name") == "eyeball_L" for q in j["meshes"][n["mesh"]]["primitives"] if "iris" in j["materials"][q["material"]]["name"]]
    return {"P": acc(p["attributes"]["POSITION"]).astype(np.float64), "tri": acc(p["indices"]).reshape(-1, 3).astype(np.int64), "part": acc(p["attributes"]["_PART"]).reshape(-1),
            "tg": {nm: acc(t["POSITION"]).astype(np.float64) for nm, t in zip(names, p["targets"])}, "balls": balls, "irisM": iris[0] if iris else None}


def opening(P, tri, part, c):
    ys = c[1] + np.arange(-0.022, 0.022, 0.00005)
    t = tri[(part[tri] == 0).all(1)]; a, b, cc = P[t[:, 0]], P[t[:, 1]], P[t[:, 2]]
    keep = (np.minimum(np.minimum(a[:, 0], b[:, 0]), cc[:, 0]) <= c[0]) & (np.maximum(np.maximum(a[:, 0], b[:, 0]), cc[:, 0]) >= c[0]) & (np.maximum(np.maximum(a[:, 2], b[:, 2]), cc[:, 2]) > c[2])
    a, b, cc = a[keep], b[keep], cc[keep]
    v0 = (b - a)[:, :2]; v1 = (cc - a)[:, :2]; den = v0[:, 0] * v1[:, 1] - v0[:, 1] * v1[:, 0]; den = np.where(den == 0, 1e-30, den)
    q = np.stack([np.full(len(ys), c[0]), ys], 1)[:, None, :] - a[None, :, :2]
    u = (q[:, :, 0] * v1[None, :, 1] - q[:, :, 1] * v1[None, :, 0]) / den; v = (v0[None, :, 0] * q[:, :, 1] - v0[None, :, 1] * q[:, :, 0]) / den
    z = np.where((u >= 0) & (v >= 0) & (u + v <= 1), a[None, :, 2] + u * (b[:, 2] - a[:, 2])[None] + v * (cc[:, 2] - a[:, 2])[None], -np.inf).max(1)
    rho2 = (ys - c[1]) ** 2; zb = np.where(rho2 < R * R, c[2] + np.sqrt(np.maximum(R * R - rho2, 0)), -np.inf)
    idx = np.where(zb > z)[0]
    if not len(idx):
        return None
    best = max(np.split(idx, np.where(np.diff(idx) > 1)[0] + 1), key=len)
    return float(ys[best[-1]] - c[1]), float(ys[best[0]] - c[1])


def lids(path):
    H = head(path); out = {}
    Pf = H["P"].copy(); missing = []
    for k, w in PK["shapes"].items():
        if k in H["tg"]:
            Pf += w * H["tg"][k]
        else:
            missing.append(k)
    for s, c in sorted(H["balls"].items()):
        o0 = opening(H["P"], H["tri"], H["part"], c); o1 = opening(Pf, H["tri"], H["part"], c)
        g0 = o0[0] - o0[1]; g1 = (o1[0] - o1[1]) if o1 else 0.0
        inside = R - np.linalg.norm(Pf[H["part"] == 0] - c, axis=1)
        out["left" if s == "L" else "right"] = {"gapAtRestMm": round(g0 * 1e3, 2), "gapAtTheTickMm": round(g1 * 1e3, 2), "gapAtTheTickOverGapAtRest": round(g1 / g0, 3),
                                              "irisWidthMm": round(H["irisM"] * 1e3, 2) if H["irisM"] else None, "gapAtRestOverTheIrisWidth": round(g0 / H["irisM"], 3) if H["irisM"] else None, "gapAtTheTickOverTheIrisWidth": round(g1 / H["irisM"], 3) if H["irisM"] else None,
                                              "topAndBottomAtRestMm": [round(o0[0] * 1e3, 2), round(o0[1] * 1e3, 2)], "topAndBottomAtTheTickMm": [round(o1[0] * 1e3, 2), round(o1[1] * 1e3, 2)] if o1 else None,
                                              "lowerLidsShareOfTheClosing": round((o1[1] - o0[1]) / (g0 - g1), 3) if o1 else None,
                                              "skinPointsInsideTheBallAtTheTick": int((inside > 0).sum()), "deepestMm": round(float(max(inside.max(), 0)) * 1e3, 2)}
    out["shapesNotInTheFile"] = missing
    return out


LIDS = {k: lids(os.path.join(d, "vince-head.film.glb")) for k, d in DIRS.items()}
_m = re.search(r"eyeTurnDegrees:\s*\{([^}]*)\}", open(os.path.join(ROOT, "src", "faces", "live.ts")).read())
TURN = {k.strip(): float(v) for k, v in (x.split(":") for x in _m.group(1).split(","))} if _m else None
sh_ = PK["shapes"]
EYES = {"note": "where the irises point at the tick with the eyes' own turn: the tick's eyeLook weights times the degrees an eyeball turns at 1 (by the weights and the table named; each eyeball IS turned by its two angles in these pictures, by eye_turn.py, as the game's applyFace turns it)",
        "eyeLookWeights": {k: v for k, v in sh_.items() if k.startswith("eyeLook")}, "degreesAtOne": TURN, "degreesAtOneFrom": "src/faces/live.ts eyeTurnDegrees",
        "degrees": {k: round(v * TURN[next(d for d in ("in", "out", "up", "down") if k[7:].lower().startswith(d))], 2) for k, v in sh_.items() if k.startswith("eyeLook")} if TURN else None}


def record(name, what, extra=None):
    r = {"made": datetime.datetime.now(datetime.timezone.utc).strftime("%b %-d, %Y, %H:%M UTC"), "agent": "vince_head_builder", "commit": COMMIT,
         "changes": f"+{CHANGES} changes" if CHANGES else "0", "what": what,
         "sourceFile": {"name": T["file"], "sha256": T["sha256"], "note": "Brandon's Tripo head, outside git (lead's B971)"},
         "builds": {k: {"commit": BEFORE if k == "before" else COMMIT, "tiers": {t: BUILD[k]["tiers"][t]["written"] for t in ("film", "rough")}, "shapes": {t: BUILD[k]["tiers"][t]["laid"]["shapes"] for t in ("film", "rough")},
                        "showingTrianglesTurnedOver": {t: BUILD[k]["tiers"][t]["laid"]["showingTrianglesTurnedOver"] for t in ("film", "rough")},
                        "filmSha256": sha(os.path.join(DIRS[k], "vince-head.film.glb")), "roughSha256": sha(os.path.join(DIRS[k], "vince-head.rough.glb"))} for k in DIRS},
         "filesNote": "the fitted head with its own hair shell, each build made by fit_head.py at its commit from his file; not committed",
         "lidsOnTheFilmFile": LIDS, "lidsNote": __doc__.split("The numbers.")[1].strip(), "eyes": EYES, "face": FACE,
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


NM = NAMES[PICK]; PANEL = PRF["picks"][PICK]; FP = PRF["f2Panels"][PANEL]
SH = {k: json.load(open(os.path.join(d, f"stills_{PICK}", "film_shots.json"))) for k, d in (("before", DIRS["before"]), ("now", WORK))}
mpp = SH["now"]["metresPerPixel"]; S = PRF["size"]; shift = PRF["oldOriginShiftM"]
LIGHT = "Cycles, CPU; the old head's proof lamp and even sky (pipeline/heads/vince/vince.json proofs.lamp), one wide lamp from his upper left front. The head alone, no body: nothing in the picture is mirrored."
c = PRF["views"]["front"][0]
eye_row = S[1] / 2 + (c[2] + shift[2]) / mpp; eye_col = S[0] / 2
f2 = Image.open(os.path.join(SHEETS, "F2.png")).convert("RGB"); w2, h2 = f2.size[0] // 2, f2.size[1] // 2
panel = f2.crop((FP["at"][0] * w2, FP["at"][1] * h2, FP["at"][0] * w2 + w2, FP["at"][1] * h2 + h2))
ref = sheet_at(panel, PRF["frontMetresAPixel"], FP["eyeMidPx"], mpp, (eye_col, eye_row), tuple(S))
fronts = [Image.open(os.path.join(DIRS["before"], f"stills_{PICK}", "film_front.png")).convert("RGB"), Image.open(os.path.join(WORK, f"stills_{PICK}", "film_front.png")).convert("RGB"), ref]
STILL = {"engine": "Cycles, CPU", "light": LIGHT, "metresPerPixel": mpp, "sheetEyeLineRow": eye_row, "samples": SH["now"]["samples"], "views": SH["now"]["views"], "shapesWorn": SH["now"]["shapesWorn"], "shapesAskedAndNotInTheFile": SH["now"]["shapesAskedAndNotInTheFile"]}
WHAT = f"the film tier of the fitted head wearing the shapes of the pick '{PICK}' {OF}, alone, from the front through the old head's proof camera (the head not pitched; each eyeball turned by the two angles its eyeLook weights stand for), "
n = f"{P8}_{NM}_proof_camera_film_front_left_{B8}_middle_{P8}_right_F2_{PANEL}_panel.jpg"
row_of(fronts).save(os.path.join(OUT, n), quality=90)
record(n, WHAT + f"left: the build of the commit {BEFORE}. middle: the build of this commit. right: a copy of F2's {PANEL} panel at the same scale with its eye line on the same row.", STILL)
# the eyes: a band about the eye line, twice the size
half = round(0.035 / mpp); wide = round(0.095 / mpp)
box = (round(eye_col - wide), round(eye_row - half), round(eye_col + wide), round(eye_row + half))
n = f"{P8}_{NM}_proof_camera_film_front_the_eyes_x2_rows_{B8}_{P8}_F2_{PANEL}_panel.jpg"
col_of([x.crop(box).resize(((box[2] - box[0]) * 2, (box[3] - box[1]) * 2), Image.LANCZOS) for x in fronts]).save(os.path.join(OUT, n), quality=90)
record(n, WHAT + f"a band of 190 by 70 mm about the eye line at twice the size. rows from the top: the build of the commit {BEFORE}; the build of this commit; a copy of F2's {PANEL} panel at the same scale.", STILL | {"bandPx": list(box)})
num = {}
if not ONLY_STILLS:
    SEAT = {"engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree", "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's", "game": G,
            "headBoneBackDeg": -PK["headPitchDeg"], "eyeballsTurnedDeg": eye_turn.turns(PK["shapes"]), "notApplied": "the tick's turn of the head (yaw), the body's action of the tick"}
    num = {}
    for k, d in DIRS.items():
        num[k] = {}
        for t in ("film", "rough"):
            r = {x["face"]: x for x in json.load(open(os.path.join(d, f"game_{PICK}", t, f"{t}.seat3x.rows.json")))}[PICK]
            num[k][t] = {"headPixels": r["headPixels"], "backFirstPixels": r["backFirst"], "ofThoseTheRoomShowsThrough": r["nothingOfTheHeadBehind"]}
    n = f"{P8}_{NM}_from_the_seat_x3_head_pitched_rows_film_rough_left_{B8}_right_{P8}.jpg"
    col_of([row_of([Image.open(os.path.join(DIRS[k], f"game_{PICK}", t, f"{t}.{PICK}.seat3x.lit.png")).convert("RGB") for k in ("before", "now")]) for t in ("film", "rough")]).save(os.path.join(OUT, n), quality=90)
    record(n, f"the fitted head standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x), wearing the shapes of the pick '{PICK}' {OF}, the head bone pitched by the tick's pitch. rows: the film tier, the rough tier. left: the build of the commit {BEFORE}. right: the build of this commit. The files stood in for public/assets/men/vince-head.*.glb in the scratch worktree only.",
           SEAT | {"numbers": num})
# each ear and the lids at three times the size, the earlier build beside this one (lead's B1163 (2))
EARS = PRF["ears"]; x3 = lambda im, b: (lambda c_: c_.resize((c_.size[0] * 3, c_.size[1] * 3), Image.LANCZOS))(im.crop(tuple(b)))
sides = {v: [os.path.join(d, f"stills_{PICK}", f"film_{v}.png") for d in (DIRS["before"], WORK)] for v in EARS["studioBoxPx"]}
if all(os.path.exists(f) for fs in sides.values() for f in fs):
    n = f"{P8}_{NM}_proof_camera_film_each_ear_x3_rows_his_left_his_right_left_{B8}_right_{P8}.jpg"
    col_of([row_of([x3(Image.open(f).convert("RGB"), EARS["studioBoxPx"][v]) for f in fs]) for v, fs in sides.items()]).save(os.path.join(OUT, n), quality=90)
    record(n, f"the film tier of the fitted head wearing the shapes of the pick '{PICK}' {OF}, alone, from each side through the old head's proof camera (the head not pitched), each ear's box of the still at three times the size. rows: his left ear (the camera on his left), his right ear (the camera on his right, the lamp on his other side). left: the build of the commit {BEFORE}. right: the build of this commit.",
           STILL | {"boxesPx": EARS["studioBoxPx"]})
if not ONLY_STILLS:
    lit = lambda k, t: Image.open(os.path.join(DIRS[k], f"game_{PICK}", t, f"{t}.{PICK}.seat3x.lit.png")).convert("RGB")
    for what_, key, words in (("the_ear_the_seat_sees", "seatEarBoxPx", "the box about the one ear the seat sees (the other ear is behind the head from the seat)"), ("the_lids", "seatLidsBoxPx", "the box about the eye the seat sees")):
        n = f"{P8}_{NM}_from_the_seat_x3_head_pitched_{what_}_rows_film_rough_left_{B8}_right_{P8}.jpg"
        col_of([row_of([(lambda c_: c_.resize((c_.size[0] * EARS["seatTimes"], c_.size[1] * EARS["seatTimes"]), Image.LANCZOS))(lit(k, t).crop(tuple(EARS[key]))) for k in ("before", "now")]) for t in ("film", "rough")]).save(os.path.join(OUT, n), quality=90)
        record(n, f"the fitted head standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x), wearing the shapes of the pick '{PICK}' {OF}, the head bone pitched by the tick's pitch: {words}, each of the picture's pixels drawn {EARS['seatTimes']} across so the 3x picture's own pixels can be read. rows: the film tier, the rough tier. left: the build of the commit {BEFORE}. right: the build of this commit.",
               SEAT | {"boxPx": EARS[key], "pixelsDrawnAcross": EARS["seatTimes"]})
print(json.dumps({"pick": PICK, "lids": LIDS, "seat": num, "eyes": EYES}))
print("pictures written:", sorted(x for x in os.listdir(OUT) if x.startswith(P8)))
