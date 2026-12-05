"""Vince's head: a pack for a blind review. Pairs at one size, the sheet's tile on the left, the render on the right.

  python3 pipeline/heads/vince/blind_pack.py frames <work folder>
      prints the frame:... arguments for export_head.py render, one shot a line (each framed as its tile is framed)
  python3 pipeline/heads/vince/blind_pack.py pack <work folder> <copy of F2> <copy of P2> <out folder> <shots folder>...
      writes A.png ... E.png, F.jpg and key.json into the out folder; a shot whose still is not in the shots folders is left
      out; G.jpg is the eyes of A.png and J.jpg the mouth of C.png, each enlarged three times, the tile above, the render below

Nothing is written on a picture and no file name says what it is; key.json says it. The left half of every pair is a
copy of the tile it claims to be: the pack is not written unless each left half, read back from the written file, equals
that tile cut afresh from the copy of the sheet, pixel for pixel, and the copy's sha256 is the one in the approved MANIFEST.
The sheets are read from COPIES (never from references/approved).
"""
import datetime, hashlib, json, os, subprocess, sys
from PIL import Image, ImageChops

MODE, WORK = sys.argv[1:3]
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
GEO = json.load(open(os.path.join(WORK, "geometry.json")))
FITJ = json.load(open(os.path.join(WORK, "fit.json")))
VJ = json.load(open(os.path.join(HERE, "vince.json")))
FP = json.load(open(os.path.join(HERE, "fit_points.json")))
PRE = json.load(open(os.path.join(HERE, "presets.json")))
shift = GEO["record"]["originShiftM"]
ec = VJ["fit"]["eyeCorners"]
W, Hh = 1200, 896                                          # an F2 panel's own size: every half of every pair
P2BOX = VJ["proofs"]["p2ProfileBox"]
P2K = W / (P2BOX[2] - P2BOX[0])                            # P2's tile is brought to that size (x2)
SHOTS = [("A", "rest", "front"), ("B", "rest", "side"), ("C", "laugh", "front"), ("D", "scowl", "front"), ("E", "sideEye", "front"), ("F", "rest", "threequarter")]


def frame(face, view):
    """the middle of the frame (metres, the head's own frame) and its height, so the render is framed as the tile is."""
    if view == "front":
        mpp = FITJ["front"]["metresPerPixel"]
        pts = FP["sheetFaces"][PRE["panels"][face]]["points"]
        pm = [sum(pts[i][0] for i in ec) / 4, sum(pts[i][1] for i in ec) / 4]
        return ((W / 2 - pm[0]) * mpp - shift[0], -0.045, (pm[1] - Hh / 2) * mpp - shift[2]), Hh * mpp, mpp
    if view == "side":
        mpp = FITJ["profile"]["metresPerPixel"] / P2K
        pr = VJ["fit"]["profile"]
        zero_col, eye_row = (pr["yZeroCol"] - P2BOX[0]) * P2K, (pr["eyeRow"] - P2BOX[1]) * P2K
        return (0.0, (W / 2 - zero_col) * mpp - shift[1], (eye_row - Hh / 2) * mpp - shift[2]), Hh * mpp, mpp
    mpp = FITJ["front"]["metresPerPixel"]
    return (0.0, 0.02, -0.045), Hh * mpp, mpp


if MODE == "frames":
    for code, face, view in SHOTS:
        c, h, _ = frame(face, view)
        ws = ",".join("%s=%s" % kv for kv in PRE["faces"][face].items())
        print("frame:%s:%s:%dx%d:%.6f,%.6f,%.6f:%.6f:%s" % (code, view, W, Hh, c[0], c[1], c[2], h, ws))
    sys.exit(0)

F2, P2, OUT = sys.argv[3:6]
os.makedirs(OUT, exist_ok=True)


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()


MAN = {}
for line in open(os.path.join(ROOT, "references", "approved", "MANIFEST.sha256")):
    h, n = line.rstrip("\n").split(None, 1)
    MAN[n.lstrip("*")] = h
SHEET = {"F2": (F2, "VR Poker - R4 F2 - 2400x1792.png"), "P2": (P2, "VR Poker - R4 P2 - 2400x1792.png")}
for k, (copy, name) in SHEET.items():
    if sha(copy) != MAN[name]:
        raise SystemExit("the copy of %s is not the approved file" % k)


def tile(face, view):
    """the tile cut afresh from the copy of its sheet."""
    if view == "front":
        return Image.open(F2).convert("RGB").crop(tuple(FP["panels"][PRE["panels"][face]])), "F2", PRE["panels"][face], FP["panels"][PRE["panels"][face]], 1.0
    if view == "side":
        t = Image.open(P2).convert("RGB").crop(tuple(P2BOX))
        return t.resize((W, Hh), Image.LANCZOS), "P2", "left profile, head and shoulders", P2BOX, P2K
    return None, None, None, None, None


stills = {}
for folder in sys.argv[6:]:
    sh = json.load(open(os.path.join(folder, "shots.json")))["views"]
    for nm, v in sh.items():
        stills[nm] = (os.path.join(folder, nm + ".png"), v)
COMMIT = git("rev-parse", "HEAD")
CHANGES = len([l for l in git("status", "--porcelain", "--untracked-files=no").splitlines() if l.strip()])
NOW = datetime.datetime.now(datetime.timezone.utc)
key = {"made": NOW.strftime("%b %-d, %Y, %H:%M UTC"), "agent": "vince_head_builder", "commit": COMMIT, "changes": f"+{CHANGES} changes" if CHANGES else "0",
       "engine": "Cycles, CPU", "ground": VJ["proofs"]["groundRgb"], "light": VJ["proofs"]["lightSaid"], "lamp": VJ["proofs"]["lamp"],
       "layout": "each pair: Target on the left (a copy of the sheet's tile), the render on the right, both %d x %d, nothing between them, nothing written on them" % (W, Hh),
       "filmSha256": sha(os.path.join(ROOT, "public", "assets", "men", "vince-head.film.glb")), "pictures": {}}
# parts of a pair enlarged: the eyes of the rest pair (lead's B563) and the mouth of the laugh pair (B826 (6)(i)). These and
# the render alone are JPEG at quality 90 (B906 (7)); the pairs stay PNG, since their left halves are read back from the
# written file and compared with the tile pixel for pixel.
CUTS = {"A": {"code": "G", "of": "A", "box": [410, 290, 800, 480], "times": 3, "what": "eyes"},
        "C": {"code": "J", "of": "C", "box": [460, 500, 760, 650], "times": 3, "what": "mouth"}}
for code, face, view in SHOTS:
    if code not in stills:                                  # a pack of fewer pairs: only the shots that were rendered
        continue
    path, v = stills[code]
    still = Image.open(path).convert("RGB")
    assert still.size == (W, Hh), still.size
    t, sheet, what, box, k = tile(face, view)
    c, h, mpp = frame(face, view)
    out = os.path.join(OUT, code + ".png")
    row = {"face": face, "view": view, "weights": v["weights"], "samples": v["samples"], "metresPerPixel": mpp}
    if t is None:
        out = os.path.join(OUT, code + ".jpg")
        still.save(out, quality=90)
        row.update({"target": "none", "what": "the render alone, three-quarter view"})
    else:
        can = Image.new("RGB", (2 * W, Hh))
        can.paste(t, (0, 0)); can.paste(still, (W, 0))
        can.save(out)
        back = Image.open(out).convert("RGB").crop((0, 0, W, Hh))                 # read back and compared with the tile cut afresh
        fresh, _, _, _, _ = tile(face, view)
        diff = ImageChops.difference(back, fresh).getextrema()
        worst = max(hi for lo, hi in diff)
        if worst != 0:
            raise SystemExit("%s: the left half differs from its tile by %d" % (code, worst))
        row.update({"target": sheet, "tile": what, "tileBoxOnSheet": box, "tileEnlargedBy": k, "sheetCopySha256": sha(SHEET[sheet][0]), "sheetCopyIsTheApprovedFile": True,
                    "leftHalfAgainstTheTile": {"largestDifferenceOf255": worst, "how": "the left half read back from the written file, less the tile cut afresh from the copy of the sheet"},
                    "what": "left: a copy of %s's tile (%s). right: the film head on his body with the face '%s', framed as the tile is framed: same metres a pixel, eye line on the tile's own eye row" % (sheet, what, face)})
    row["sha256"] = sha(out)
    key["pictures"][os.path.basename(out)] = row
    print(out)
    if code in CUTS:
        EYES = CUTS[code]
        bx, k = tuple(EYES["box"]), EYES["times"]
        w, h = (bx[2] - bx[0]) * k, (bx[3] - bx[1]) * k
        fresh, _, _, _, _ = tile(face, view)
        can = Image.new("RGB", (w, 2 * h + 8), (255, 255, 255))
        can.paste(fresh.crop(bx).resize((w, h), Image.LANCZOS), (0, 0)); can.paste(still.crop(bx).resize((w, h), Image.LANCZOS), (0, h + 8))
        out = os.path.join(OUT, EYES["code"] + ".jpg")
        can.save(out, quality=90)
        key["pictures"][EYES["code"] + ".jpg"] = {"face": face, "view": view, "weights": v["weights"], "samples": v["samples"], "metresPerPixel": mpp / k, "target": sheet, "tile": what,
            "boxInTheFrame": list(bx), "enlargedBy": k, "what": "the %s of %s.png, both halves cut by one box and enlarged %d times by one resampling: the sheet's tile above, the render below, a white strip of 8 pixels between; JPEG at quality 90" % (EYES["what"], code, k),
            "sha256": sha(out)}
        print(out)
json.dump(key, open(os.path.join(OUT, "key.json"), "w"), indent=1)
print(os.path.join(OUT, "key.json"))
