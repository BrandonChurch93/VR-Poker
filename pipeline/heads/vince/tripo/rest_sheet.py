"""The sheet of lead's B1178 (1): his file as it came | the film tier at rest | the rough tier at rest; rows front and
three-quarter; a label over each column and nothing else written. Beside it a .record.json naming the commit.

  python3 rest_sheet.py <folder of rest_stills.py's pictures: his_*, film_*, rough_*> <rest_far.py's json> <out folder> <the tiers' build commit>
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, "rest_sheet.json")))
WORK, FAR, OUT, BUILT = sys.argv[1:5]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], capture_output=True, text=True, cwd=HERE).stdout.strip()


COMMIT = git("rev-parse", "HEAD")
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
w, h = S["size"]; lab = S["labelHeightPx"]; cols = ["his", "film", "rough"]; rows = list(S["yawsDeg"])
sheet = Image.new("RGB", (w * 3, lab + h * len(rows)), (255, 255, 255))
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30)
d = ImageDraw.Draw(sheet)
for c, k in enumerate(cols):
    t = S["labels"][k]; tw = d.textlength(t, font=font)
    d.text((c * w + (w - tw) / 2, (lab - 30) / 2 - 3), t, fill=(0, 0, 0), font=font)
    for r, v in enumerate(rows):
        im = Image.open(os.path.join(WORK, f"{k}_{v}.png")).convert("RGB")
        assert im.size == (w, h)
        sheet.paste(im, (c * w, lab + r * h))
name = f"{COMMIT[:8]}_at_rest_his_file_as_it_came_film_tier_rough_tier_rows_front_three_quarter_one_camera_one_even_light_its_normal_picture_read_by_cycles_rule_not_the_pages.jpg"
os.makedirs(OUT, exist_ok=True)
sheet.save(os.path.join(OUT, name), quality=90)
far = json.load(open(FAR))
rec = {"commit": COMMIT, "changes": CHANGES, "picture": name, "sha256": sha(os.path.join(OUT, name)), "jpegQuality": 90, "headMirrored": False, "bodyMirrored": False,
       "what": "three heads at rest through one camera under one light; columns: his file as it came, the film tier, the rough tier; rows: front, three-quarter (the camera turned %d degrees toward his left about the head's middle); each frame %d by %d px" % (S["yawsDeg"][rows[1]], w, h),
       "light": "an even white sky from every side at strength %.2f and nothing else: no lamp, no neon; Cycles on the CPU; the ground the camera sees is the proofs' (vince.json proofs.groundRgb)" % S["skyStrength"],
       "camera": {k: S[k] for k in ("lensMm", "sensorMm", "heightM", "centreM", "yawsDeg", "size")},
       "hisFile": "loaded as it came with its own one material and three pictures; nothing in it changed; the object is scaled by tripo.json frame.metresAUnit and stepped so the origin lies between the eyes, the frame the tiers are built in",
       "tiers": {"builtByCommit": BUILT, "note": "fit_head.py and tripo.json of this commit are the build commit's, byte for byte (git diff of the two is empty); the files' sha256 are below", "theirRootStepLeftOff": True, "eyeballsTurned": False, "shapesWorn": {}},
       "shots": {k: json.load(open(os.path.join(WORK, f"{k}_shots.json"))) for k in cols},
       "howFar": far}
json.dump(rec, open(os.path.join(OUT, name[:-4] + ".record.json"), "w"), indent=1)
print(name)
