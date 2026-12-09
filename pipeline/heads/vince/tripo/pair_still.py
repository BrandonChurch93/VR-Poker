"""Brandon's head of Vince, still: the proof pictures of one commit and their records.

  python3 pipeline/heads/vince/tripo/pair_still.py <built folder> <proof stills folder> <game stills folder> <copy of F2> <copy of P2> <out folder>

Writes, as JPEG at quality 90, nothing written on any picture (the title is the file's name):
  <commit 8>_tripo_still_front_proof_camera_left_film_right_F2_rest_panel.jpg
  <commit 8>_tripo_still_side_proof_camera_left_film_right_P2_profile.jpg
  <commit 8>_tripo_still_in_the_games_scene_from_the_seat_x3_rest_top_rough_bottom_film.jpg
Each sheet's panel is laid as the old head's pairs laid it (tripo.json proof): same metres a pixel as the still, the
sheet's eye line on the row where the old head's fitted eye line stood. The sheets are read from COPIES, never from
references/approved. Each picture gets a .record.json naming the commit.
"""
import datetime, hashlib, json, os, subprocess, sys
from PIL import Image

BUILT, STILLS, GAME, F2, P2, OUT = sys.argv[1:7]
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
FILM, ROUGH = (os.path.join(BUILT, f"vince-tripo-still.{t}.glb") for t in ("film", "rough"))
BUILD = json.load(open(os.path.join(BUILT, "still_head.json")))


def record(name, what, extra=None):
    r = {"made": datetime.datetime.now(datetime.timezone.utc).strftime("%b %-d, %Y, %H:%M UTC"), "agent": "vince_head_builder", "commit": COMMIT,
         "changes": f"+{CHANGES} changes" if CHANGES else "0", "what": what,
         "sourceFile": {"name": T["file"], "sha256": T["sha256"], "note": "Brandon's Tripo head, outside git (lead's B971)"},
         "filmSha256": sha(FILM), "roughSha256": sha(ROUGH), "tiers": BUILD["tiers"],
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
LIGHT = "Cycles, CPU; the old head's proof lamp and even sky (pipeline/heads/vince/vince.json proofs.lamp), one wide lamp from his upper left front; in the view from the side it burns at proofs.lampSide.wattsShare. The head alone, no body, no eyeballs: nothing in the picture is mirrored."
P8 = COMMIT[:8]
# front beside F2's rest panel
c = PRF["views"]["front"][0]
eye_row = S[1] / 2 + (c[2] + shift[2]) / mpp; eye_col = S[0] / 2
f2 = Image.open(F2).convert("RGB")
panel = f2.crop((0, 0, f2.size[0] // 2, f2.size[1] // 2))
sp = FP["front"]["sheet"]; ec = VJ["fit"]["eyeCorners"]
mid = [sum(sp[i][0] for i in ec) / 4, sum(sp[i][1] for i in ec) / 4]
ref = sheet_at(panel, PRF["frontMetresAPixel"], mid, mpp, (eye_col, eye_row), tuple(S))
n = f"{P8}_tripo_still_front_proof_camera_left_film_right_F2_rest_panel.jpg"
side_by_side(Image.open(os.path.join(STILLS, "film_front.png")).convert("RGB"), ref).save(os.path.join(OUT, n), quality=90)
record(n, "left: the film tier of the still head (his file cut at the collar's upper edge, thinned, his colour; a plain neck under the cut), alone, from the front through the old head's proof camera. right: a copy of F2's top-left (rest) panel. Same metres a pixel; the panel's eye line (the middle of its four eye corners) on the row where the old head's fitted eye line stood",
       {"engine": "Cycles, CPU", "light": LIGHT, "metresPerPixel": mpp, "sheetEyeLineRow": eye_row, "samples": SH["samples"], "view": SH["views"]["front"]})
# his left profile beside P2
c = PRF["views"]["side"][0]
eye_row = S[1] / 2 + (c[2] + shift[2]) / mpp
zero_col = S[0] / 2 - (c[1] + shift[1]) / mpp
p2 = Image.open(P2).convert("RGB"); PR = VJ["fit"]["profile"]
ref = sheet_at(p2, PRF["profileMetresAPixel"], (PR["yZeroCol"], PR["eyeRow"]), mpp, (zero_col, eye_row), tuple(S))
n = f"{P8}_tripo_still_side_proof_camera_left_film_right_P2_profile.jpg"
side_by_side(Image.open(os.path.join(STILLS, "film_side.png")).convert("RGB"), ref).save(os.path.join(OUT, n), quality=90)
record(n, "left: the film tier of the still head, alone, his left profile through the old head's proof camera. right: a copy of P2's profile. Same metres a pixel; P2's eye line and its eyeball's middle column where the old head's pairs laid them",
       {"engine": "Cycles, CPU", "light": LIGHT, "metresPerPixel": mpp, "sheetEyeLineRow": eye_row, "sheetZeroCol": zero_col, "samples": SH["samples"], "view": SH["views"]["side"]})
# the game's scene from the seat at 3x: rough over film
G = json.load(open(os.path.join(GAME, "game.json")))
a = Image.open(os.path.join(GAME, "rough", "rough.rest.seat3x.lit.png")).convert("RGB"); b = Image.open(os.path.join(GAME, "film", "film.rest.seat3x.lit.png")).convert("RGB")
can = Image.new("RGB", (max(a.size[0], b.size[0]), a.size[1] + b.size[1] + 16), GREY); can.paste(a, (0, 0)); can.paste(b, (0, a.size[1] + 16))
n = f"{P8}_tripo_still_in_the_games_scene_from_the_seat_x3_rest_top_rough_bottom_film.jpg"
can.save(os.path.join(OUT, n), quality=90)
record(n, "the still head standing on Vince's body in the game's own scene, drawn by the game's page from the seat (camera at 0, 1.2, 0.9 looking at -0.83, 1.285, 0.0, field of view 16.67 degrees: 3x). top: the rough tier. bottom: the film tier. No shape is set (the file carries the 68 names with nothing in them). The still head's two files stood in for public/assets/men/vince-head.*.glb in a scratch worktree only; the repo's own two files are the old head's, untouched",
       {"engine": "the game's page (three.js) in headless Chromium, src/world/bench/holes.mjs of the scratch worktree", "light": "the game's own light at the scratch worktree's commit; skin, eye white and hair colour from the seat are the light's", "game": G})
print("pictures written:", sorted(x for x in os.listdir(OUT) if x.startswith(P8)))
