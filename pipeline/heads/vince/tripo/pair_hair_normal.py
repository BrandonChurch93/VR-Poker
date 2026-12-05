"""The hair's second trial (lead's B1054 (5)): the pictures, numbers and records of one commit.

  python3 pipeline/heads/vince/tripo/pair_hair_normal.py <work folder of hair_normal_trial.sh> <folder with a copy of V1> <out folder>

Writes, as JPEG at quality 90, nothing written on any picture (the title is the file's name):
  <commit 8>_hair_strands_from_the_seat_x3_<tier>_rows_rest_to_player_left_without_right_with_the_strands_normal_picture.jpg   (rough, film)
  <commit 8>_from_the_seat_x3_film_to_player_x4_where_the_room_lies_inside_the_hairs_closed_outline_left_picture_right_mask.jpg
  <commit 8>_hair_strands_numbers.json
V1 is read from a COPY, never from references/approved. Each picture gets a .record.json naming the commit.

The numbers. The hair in a seat picture: the pixels where the head's hair part (_PART 6) is the surface drawn in front
(holes.mjs's parts picture). The mean step: of luma (0..255) between neighbouring pixels, across and down, both pixels
inside the mask. Two masks: each picture's own hair shrunk by 2 px; and the pixels that are hair in BOTH pictures of a
pair shrunk by proof.hair.commonInPx (the reading the lead takes, B1054 (1)). Skin through the hair and the room inside
the hair: pixels of the head's skin part, and pixels that are not the head, inside the largest patch of hair closed over
proof.hair.closePx and its holes filled: their count and the largest patch's smaller side in px. V1's Vince: the same
mean step in a box wholly on his hair (proof.hair.v1Box). The x4 crop: the plain head on film turned to the player,
160 px square about the largest patch of room pixels inside the hair's closed outline, each pixel drawn 4 x 4; beside
it the same crop of holes.mjs's mask picture (the room is the flat dark grey there).
"""
import datetime, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

WORK, SHEETS, OUT = sys.argv[1:4]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
T = json.load(open(os.path.join(HERE, "tripo.json"))); PRF = T["proof"]; HK = PRF["hair"]
GREY = (128, 128, 128); LUMA = np.array([0.2126, 0.7152, 0.0722]); VAR = ("shell", "strands"); FACES = ("rest", "toPlayer")
os.makedirs(OUT, exist_ok=True)


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


COMMIT = git("rev-parse", "HEAD"); P8 = COMMIT[:8]
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
BUILD = {v: json.load(open(os.path.join(WORK, v, "fit_head.json"))) for v in VAR}
G = json.load(open(os.path.join(WORK, "game.json")))
FILES = {v: {t: BUILD[v]["tiers"][t]["written"] | {"hairNormal": BUILD[v]["tiers"][t]["drawn"]["hairNormal"], "normalBytes": BUILD[v]["tiers"][t]["drawn"]["normalBytes"], "roughnessBytes": BUILD[v]["tiers"][t]["drawn"]["roughnessBytes"]} for t in ("film", "rough")} for v in VAR}


def record(name, what, extra=None):
    r = {"made": datetime.datetime.now(datetime.timezone.utc).strftime("%b %-d, %Y, %H:%M UTC"), "agent": "vince_head_builder", "commit": COMMIT,
         "changes": f"+{CHANGES} changes" if CHANGES else "0", "what": what,
         "sourceFile": {"name": T["file"], "sha256": T["sha256"], "note": "Brandon's Tripo head, outside git (lead's B971)"},
         "files": FILES, "filesNote": "shell: the fitted head as this commit builds it; strands: the same with the hair builder's normal picture laid over the hair's texels (fit.hairNormal, outside git). Neither is committed",
         "headMirrored": False, "bodyMirrored": False, "jpegQuality": 90, "sha256": sha(os.path.join(OUT, name)),
         "engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree", "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's", "game": G}
    r.update(extra or {})
    json.dump(r, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)


def side_by_side(a, b, gap=16):
    can = Image.new("RGB", (a.size[0] + b.size[0] + gap, max(a.size[1], b.size[1])), GREY)
    can.paste(a, (0, 0)); can.paste(b, (a.size[0] + gap, 0))
    return can


def steps(L, m):
    a = np.abs(L[:, 1:] - L[:, :-1])[m[:, 1:] & m[:, :-1]]; b = np.abs(L[1:] - L[:-1])[m[1:] & m[:-1]]
    return round(float(np.r_[a, b].mean()), 3) if len(a) + len(b) else None


def read(v, t, f):
    d = os.path.join(WORK, v, "game_hair", t)
    lit = np.asarray(Image.open(os.path.join(d, f"{t}.{f}.seat3x.lit.png")).convert("RGB")).astype(np.float64)
    mk = np.asarray(Image.open(os.path.join(d, f"{t}.{f}.seat3x.mask.png")).convert("RGB")).astype(int)
    pt = np.asarray(Image.open(os.path.join(d, f"{t}.{f}.seat3x.parts.png")).convert("RGB")).astype(int)
    grey = (np.abs(pt[:, :, 0] - pt[:, :, 1]) <= 1) & (np.abs(pt[:, :, 1] - pt[:, :, 2]) <= 1)
    room = (mk[:, :, 0] == 40) & (mk[:, :, 1] == 40) & (mk[:, :, 2] == 40)
    hair = grey & (np.abs(pt[:, :, 0] - 140) <= 2) & ~room
    skin = grey & (np.abs(pt[:, :, 0] - 20) <= 2) & ~room
    lab, n = ndimage.label(hair)
    big = lab == (1 + int(np.argmax(ndimage.sum(hair, lab, range(1, n + 1)))))
    full = ndimage.binary_fill_holes(ndimage.binary_closing(big, iterations=HK["closePx"]))
    return {"lit": lit, "L": lit @ LUMA, "hair": hair, "skin": skin & full, "room": room & full, "mask": mk}


def patches(m):
    sl, sn = ndimage.label(m); worst = 0; where = None
    for o in ndimage.find_objects(sl):
        s_ = min(o[0].stop - o[0].start, o[1].stop - o[1].start)
        if s_ > worst:
            worst = s_; where = [(o[1].start + o[1].stop) // 2, (o[0].start + o[0].stop) // 2]
    return int(m.sum()), int(worst), where


NUM = {"note": __doc__.split("The numbers.")[1].strip(), "commit": COMMIT, "changes": f"+{CHANGES} changes" if CHANGES else "0", "files": FILES, "seat": {}}
v1 = np.asarray(Image.open(os.path.join(SHEETS, "V1.png")).convert("RGB")).astype(np.float64) @ LUMA; x0, y0, x1, y1 = HK["v1Box"]
bx = v1[y0:y1, x0:x1]; NUM["v1"] = {"box": HK["v1Box"], "meanStepOfLuma": steps(bx, np.ones(bx.shape, dtype=bool))}
crop = None
for t in ("rough", "film"):
    NUM["seat"][t] = {}; tiles = []
    for f in FACES:
        R = {v: read(v, t, f) for v in VAR}
        rows = {v: {r["face"]: r for r in json.load(open(os.path.join(WORK, v, "game_hair", t, f"{t}.seat3x.rows.json")))}[f] for v in VAR}
        both = ndimage.binary_erosion(R["shell"]["hair"] & R["strands"]["hair"], iterations=HK["commonInPx"])
        NUM["seat"][t][f] = {"pixelsThatAreHairInBothShrunk": int(both.sum())}
        for v in VAR:
            sk = patches(R[v]["skin"]); rm = patches(R[v]["room"])
            NUM["seat"][t][f][v] = {"headTurnedDeg": round(rows[v].get("turnedDeg") or 0.0, 1), "hairPixels": int(R[v]["hair"].sum()), "meanStepOfLumaOnThePixelsOfBoth": steps(R[v]["L"], both),
                                    "meanStepOfLumaOnItsOwnHair": steps(R[v]["L"], ndimage.binary_erosion(R[v]["hair"], iterations=2)),
                                    "skinInsideTheHairPixels": sk[0], "skinInsideTheHairLargestPatchSmallerSidePx": sk[1], "roomInsideTheHairPixels": rm[0], "roomInsideTheHairLargestPatchSmallerSidePx": rm[1],
                                    "backFirstPixels": rows[v]["backFirst"], "ofThoseTheRoomShowsThrough": rows[v]["nothingOfTheHeadBehind"]}
            if t == "film" and f == "toPlayer" and v == "shell" and rm[2]:
                h_, w_ = R[v]["L"].shape; cx = min(max(rm[2][0], 80), w_ - 80); cy = min(max(rm[2][1], 80), h_ - 80)
                a = Image.fromarray(R[v]["lit"][cy - 80:cy + 80, cx - 80:cx + 80].astype(np.uint8)).resize((640, 640), Image.NEAREST)
                b = Image.fromarray(R[v]["mask"][cy - 80:cy + 80, cx - 80:cx + 80].astype(np.uint8)).resize((640, 640), Image.NEAREST)
                crop = (side_by_side(a, b), {"cropMiddlePx": [cx, cy], "roomInsideTheHairPixels": rm[0], "largestPatchSmallerSidePx": rm[1]})
        tiles.append(side_by_side(*(Image.fromarray(R[v]["lit"].astype(np.uint8)) for v in VAR)))
    can = Image.new("RGB", (tiles[0].size[0], sum(x.size[1] for x in tiles) + 16 * (len(tiles) - 1)), GREY); y = 0
    for x in tiles:
        can.paste(x, (0, y)); y += x.size[1] + 16
    n = f"{P8}_hair_strands_from_the_seat_x3_{t}_rows_rest_to_player_left_without_right_with_the_strands_normal_picture.jpg"
    can.save(os.path.join(OUT, n), quality=90)
    record(n, f"the {t} tier standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x), no shape set. rows: at rest; the head bone turned about the room's upright toward the seat. left: the fitted head with its own hair shell and its own normal picture. right: the same head, the same points, with the hair builder's normal picture of the Tripo file's strands laid over the hair's texels of the normal picture. The head's two files stood in for public/assets/men/vince-head.*.glb in a scratch worktree only; the repo's own two files are the old head's, untouched",
           {"tier": t, "numbers": NUM["seat"][t], "v1": NUM["v1"]})
if crop:
    n = f"{P8}_from_the_seat_x3_film_to_player_x4_where_the_room_lies_inside_the_hairs_closed_outline_left_picture_right_mask.jpg"
    crop[0].save(os.path.join(OUT, n), quality=90)
    record(n, "left: 160 px square of the film tier's picture from the seat at 3x with the head turned to the player (the head with its own hair shell and normal picture), about the largest patch of pixels that are not the head and lie inside the hair's closed outline; each pixel drawn 4 x 4. right: the same square of holes.mjs's mask picture, where the room is the flat dark grey (40, 40, 40)", crop[1])
n = f"{P8}_hair_strands_numbers.json"
json.dump(NUM, open(os.path.join(OUT, n), "w"), indent=1)
print(json.dumps(NUM["seat"], indent=1)); print(json.dumps(NUM["v1"]))
print("pictures written:", sorted(x for x in os.listdir(OUT) if x.startswith(P8)))
