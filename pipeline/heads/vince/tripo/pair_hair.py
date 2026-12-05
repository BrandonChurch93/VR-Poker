"""The hair's piece against the hair's shell (lead's B1018): the trial's pictures, numbers and records of one commit.

  python3 pipeline/heads/vince/tripo/pair_hair.py <work folder of hair_trial.sh> <folder with copies of F2, P2, V1> <out folder>

Writes, as JPEG at quality 90, nothing written on any picture (the title is the file's name):
  <commit 8>_hair_trial_from_the_seat_x3_<tier>_rows_rest_to_sal_to_player_left_shell_right_piece.jpg   (rough, film)
  <commit 8>_hair_trial_piece_front_proof_camera_left_film_right_F2_rest_panel.jpg
  <commit 8>_hair_trial_piece_side_proof_camera_left_film_right_P2_profile.jpg
  <commit 8>_hair_trial_numbers.json
The sheets are read from COPIES, never from references/approved. Each picture gets a .record.json naming the commit.

The numbers. The hair in a seat picture: the pixels where the head's hair part (_PART 6) is the surface drawn in front
(holes.mjs's parts picture). The strands' relief: the mean step of luma (0..255) between neighbouring pixels, across
and down, both pixels inside the hair shrunk by 2 px. Skin through the hair and the room through the hair: pixels of
the head's skin part, and pixels that are not the head, inside the largest patch of hair closed over proof.hair.closePx
and its holes filled: their count and the largest patch's smaller side in px. The room through the head: holes.mjs's
count of pixels whose first hit is a triangle's back with nothing of the head behind. V1's Vince: the same mean step in
a box wholly on his hair (proof.hair.v1Box), and the trial's pictures brought to V1's size (proof.hair.v1Scale, by eye
from brow to chin) for a like reading.
"""
import datetime, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

WORK, SHEETS, OUT = sys.argv[1:4]
STILLS = os.path.join(WORK, "stills"); F2, P2, V1 = (os.path.join(SHEETS, n + ".png") for n in ("F2", "P2", "V1"))
BUILT = os.path.join(WORK, "piece")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
T = json.load(open(os.path.join(HERE, "tripo.json")))
VJ = json.load(open(os.path.join(HERE, "..", "vince.json")))
FP = json.load(open(os.path.join(HERE, "..", "fit_points.json")))
PRF = T["proof"]
GREY = (128, 128, 128)
os.makedirs(OUT, exist_ok=True)


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


COMMIT = git("rev-parse", "HEAD")
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
FILM, ROUGH = (os.path.join(BUILT, f"vince-head.{t}.glb") for t in ("film", "rough"))
BUILD = json.load(open(os.path.join(BUILT, "fit_head.json")))
SHELL = {t: json.load(open(os.path.join(WORK, "shell", "fit_head.json")))["tiers"][t]["written"] for t in ("film", "rough")}


def record(name, what, extra=None):
    r = {"made": datetime.datetime.now(datetime.timezone.utc).strftime("%b %-d, %Y, %H:%M UTC"), "agent": "vince_head_builder", "commit": COMMIT,
         "changes": f"+{CHANGES} changes" if CHANGES else "0", "what": what,
         "sourceFile": {"name": T["file"], "sha256": T["sha256"], "note": "Brandon's Tripo head, outside git (lead's B971)"},
         "filmSha256": sha(FILM), "roughSha256": sha(ROUGH), "filesNote": "filmSha256, roughSha256 and tiers are the head with the hair builder's piece; shell is the head with its own hair shell; neither is committed (built by hair_trial.sh from this commit, his file and the piece)", "tiers": {t: BUILD["tiers"][t]["written"] for t in ("film", "rough")}, "shell": SHELL,
         "headMirrored": False, "bodyMirrored": False, "jpegQuality": 90, "sha256": sha(os.path.join(OUT, name))}
    r.update(extra or {})
    json.dump(r, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)


def sheet_at(img, mpp_sheet, at_px, mpp, at_out, size):
    k = mpp_sheet / mpp
    big = img.resize((round(img.size[0] * k), round(img.size[1] * k)), Image.LANCZOS)
    can = Image.new("RGB", size, GREY)
    can.paste(big, (round(at_out[0] - at_px[0] * k), round(at_out[1] - at_px[1] * k)))
    return can


def side_by_side(a, b, gap=16):
    can = Image.new("RGB", (a.size[0] + b.size[0] + gap, max(a.size[1], b.size[1])), GREY)
    can.paste(a, (0, 0)); can.paste(b, (a.size[0] + gap, 0))
    return can


SH = json.load(open(os.path.join(STILLS, "film_shots.json")))
mpp = SH["metresPerPixel"]; S = PRF["size"]; shift = PRF["oldOriginShiftM"]
LIGHT = "Cycles, CPU; the old head's proof lamp and even sky (pipeline/heads/vince/vince.json proofs.lamp), one wide lamp from his upper left front; in the view from the side it burns at proofs.lampSide.wattsShare. The head alone, no body: nothing in the picture is mirrored."
P8 = COMMIT[:8]
# front beside F2's rest panel
c = PRF["views"]["front"][0]
eye_row = S[1] / 2 + (c[2] + shift[2]) / mpp; eye_col = S[0] / 2
f2 = Image.open(F2).convert("RGB")
panel = f2.crop((0, 0, f2.size[0] // 2, f2.size[1] // 2))
sp = FP["front"]["sheet"]; ec = VJ["fit"]["eyeCorners"]
mid = [sum(sp[i][0] for i in ec) / 4, sum(sp[i][1] for i in ec) / 4]
ref = sheet_at(panel, PRF["frontMetresAPixel"], mid, mpp, (eye_col, eye_row), tuple(S))
n = f"{P8}_hair_trial_piece_front_proof_camera_left_film_right_F2_rest_panel.jpg"
side_by_side(Image.open(os.path.join(STILLS, "film_front.png")).convert("RGB"), ref).save(os.path.join(OUT, n), quality=90)
record(n, "left: the film tier of the fitted head at rest with the hair builder's piece in the place of the hair shell (the old head's points laid onto his file's surface, his colour and a normal picture drawn by nearest places, eyeballs that turn, the mouth's inside, the toothpick; no shape set), alone, from the front through the old head's proof camera. right: a copy of F2's top-left (rest) panel. Same metres a pixel; the panel's eye line (the middle of its four eye corners) on the row where the old head's fitted eye line stood",
       {"engine": "Cycles, CPU", "light": LIGHT, "metresPerPixel": mpp, "sheetEyeLineRow": eye_row, "samples": SH["samples"], "view": SH["views"]["front"]})
# his left profile beside P2
c = PRF["views"]["side"][0]
eye_row = S[1] / 2 + (c[2] + shift[2]) / mpp
zero_col = S[0] / 2 - (c[1] + shift[1]) / mpp
p2 = Image.open(P2).convert("RGB"); PR = VJ["fit"]["profile"]
ref = sheet_at(p2, PRF["profileMetresAPixel"], (PR["yZeroCol"], PR["eyeRow"]), mpp, (zero_col, eye_row), tuple(S))
n = f"{P8}_hair_trial_piece_side_proof_camera_left_film_right_P2_profile.jpg"
side_by_side(Image.open(os.path.join(STILLS, "film_side.png")).convert("RGB"), ref).save(os.path.join(OUT, n), quality=90)
record(n, "left: the film tier of the fitted head at rest with the hair builder's piece in the place of the hair shell (the old head's points laid onto his file's surface, his colour and a normal picture drawn by nearest places, eyeballs that turn, the mouth's inside, the toothpick; no shape set), alone, his left profile through the old head's proof camera. right: a copy of P2's profile. Same metres a pixel; P2's eye line and its eyeball's middle column where the old head's pairs laid them",
       {"engine": "Cycles, CPU", "light": LIGHT, "metresPerPixel": mpp, "sheetEyeLineRow": eye_row, "sheetZeroCol": zero_col, "samples": SH["samples"], "view": SH["views"]["side"]})
# the game's scene from the seat at 3x: rows rest, turned to Sal, turned to the player; left the shell, right the piece
G = json.load(open(os.path.join(WORK, "game.json"))); HK = PRF["hair"]
LUMA = np.array([0.2126, 0.7152, 0.0722])


def steps(L, m):
    a = np.abs(L[:, 1:] - L[:, :-1])[m[:, 1:] & m[:, :-1]]; b = np.abs(L[1:] - L[:-1])[m[1:] & m[:-1]]
    return float(np.r_[a, b].mean()) if len(a) + len(b) else None


def hair_of(folder, t, f):
    lit = np.asarray(Image.open(os.path.join(folder, t, f"{t}.{f}.seat3x.lit.png")).convert("RGB")).astype(np.float64)
    mk = np.asarray(Image.open(os.path.join(folder, t, f"{t}.{f}.seat3x.mask.png")).convert("RGB")).astype(int)
    pt = np.asarray(Image.open(os.path.join(folder, t, f"{t}.{f}.seat3x.parts.png")).convert("RGB")).astype(int)
    grey = (np.abs(pt[:, :, 0] - pt[:, :, 1]) <= 1) & (np.abs(pt[:, :, 1] - pt[:, :, 2]) <= 1)
    room = (mk[:, :, 0] == 40) & (mk[:, :, 1] == 40) & (mk[:, :, 2] == 40)
    hair = grey & (np.abs(pt[:, :, 0] - 140) <= 2) & ~room            # the head's part 6 drawn in front
    skin = grey & (np.abs(pt[:, :, 0] - 20) <= 2) & ~room             # the head's part 0 drawn in front
    L = lit @ LUMA
    lab, n = ndimage.label(hair)
    if not n:
        return None
    big = lab == (1 + int(np.argmax(ndimage.sum(hair, lab, range(1, n + 1)))))
    full = ndimage.binary_fill_holes(ndimage.binary_closing(big, iterations=HK["closePx"]))
    inner = ndimage.binary_erosion(hair, iterations=2)
    out = {"hairPixels": int(hair.sum()), "meanStepOfLuma": round(steps(L, inner), 3)}
    for name, m in (("skinInsideTheHair", skin & full), ("roomInsideTheHair", room & full)):
        sl, sn = ndimage.label(m); worst = 0
        for o in ndimage.find_objects(sl):
            worst = max(worst, min(o[0].stop - o[0].start, o[1].stop - o[1].start))
        out[name + "Pixels"] = int(m.sum()); out[name + "LargestPatchSmallerSidePx"] = int(worst)
    k = HK["v1Scale"]; w = round(lit.shape[1] * k); h = round(lit.shape[0] * k)
    small = np.asarray(Image.fromarray(lit.astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(np.float64) @ LUMA
    sm = np.asarray(Image.fromarray((inner * 255).astype(np.uint8)).resize((w, h), Image.BOX)) > 242
    out["meanStepOfLumaAtV1sSize"] = round(steps(small, sm), 3) if sm.sum() > 50 else None
    return out


NUM = {"note": __doc__.split("The numbers.")[1].strip(), "v1": {}, "seat": {}, "files": {"shell": SHELL, "piece": {t: BUILD["tiers"][t]["written"] for t in ("film", "rough")}, "pieceBuild": {t: BUILD["tiers"][t]["drawn"]["hairPiece"] for t in ("film", "rough")}}}
v1 = np.asarray(Image.open(V1).convert("RGB")).astype(np.float64) @ LUMA; x0, y0, x1, y1 = HK["v1Box"]
bx = v1[y0:y1, x0:x1]; NUM["v1"] = {"box": HK["v1Box"], "meanStepOfLuma": round(steps(bx, np.ones(bx.shape, dtype=bool)), 3), "scaleOfTheTrialsPicturesToV1": HK["v1Scale"]}
FACES = ("rest", "toSal", "toPlayer")
for t in ("rough", "film"):
    NUM["seat"][t] = {}
    rows = {v: {r["face"]: r for r in json.load(open(os.path.join(WORK, v, "game", t, f"{t}.seat3x.rows.json")))} for v in ("shell", "piece")}
    tiles = []
    for f in FACES:
        NUM["seat"][t][f] = {}
        for v in ("shell", "piece"):
            r = rows[v][f]
            NUM["seat"][t][f][v] = {"headTurnedDeg": round(r.get("turnedDeg") or 0.0, 1), "headPixels": r["headPixels"], "backFirstPixels": r["backFirst"], "ofThoseTheRoomShowsThrough": r["nothingOfTheHeadBehind"]} | (hair_of(os.path.join(WORK, v, "game"), t, f) or {})
        tiles.append(side_by_side(*(Image.open(os.path.join(WORK, v, "game", t, f"{t}.{f}.seat3x.lit.png")).convert("RGB") for v in ("shell", "piece"))))
    can = Image.new("RGB", (tiles[0].size[0], sum(x.size[1] for x in tiles) + 16 * (len(tiles) - 1)), GREY); y = 0
    for x in tiles:
        can.paste(x, (0, y)); y += x.size[1] + 16
    n = f"{P8}_hair_trial_from_the_seat_x3_{t}_rows_rest_to_sal_to_player_left_shell_right_piece.jpg"
    can.save(os.path.join(OUT, n), quality=90)
    record(n, f"the {t} tier standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x), no shape set. rows: at rest; the head bone turned about the room's upright toward Sal's head; toward the seat. left: the fitted head with its own hair shell. right: the same head with the hair builder's piece in the shell's place. Both carry a roughness picture ({T['fit']['hairRoughness']} where a texel lies on his hair, {T['roughness']} elsewhere). The head's two files stood in for public/assets/men/vince-head.*.glb in a scratch worktree only; the repo's own two files are the old head's, untouched",
           {"engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree", "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's", "game": G, "tier": t, "numbers": NUM["seat"][t]})
n = f"{P8}_hair_trial_numbers.json"
NUM["commit"] = COMMIT; NUM["changes"] = f"+{CHANGES} changes" if CHANGES else "0"
json.dump(NUM, open(os.path.join(OUT, n), "w"), indent=1)
print(json.dumps(NUM["seat"], indent=1)); print(json.dumps(NUM["v1"]))
print("pictures written:", sorted(x for x in os.listdir(OUT) if x.startswith(P8)))
