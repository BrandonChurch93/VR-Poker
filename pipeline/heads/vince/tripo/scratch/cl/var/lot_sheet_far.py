"""lot_sheet_far.py <copy of F2's laugh> <out jpg, or png where the lead asks one> <out record json> <out key json> then, for each pair: <folder with the pair> <work folder of lip_crest_lit.sh> <work folder of far_frame.sh>

A sheet by lot for blind readers (lead's B3023): a copy of F2's laughing mouth at the left; four rows, each one tier in one
frame, one cell a pair: the laugh's still (lip_crest_lit.sh's lit still) and the far frame (far_frame.sh's lit still at 13.3
degrees), film and rough. The rows' order and each row's sides are by lot. Each cell is the still's own px, 480 by 360: the
laugh's still x 400 to 880, y 330 to 690; the far frame x 400 to 880, y 360 to 720.
Cell names 1a, 1b, ... stand under each cell and nothing else is written on the picture. The key goes to its own file.
No still is drawn here: each was drawn by its own tool from a commit with nothing changed, as its own record says.
Where LOT_SHEET_SAYS names a JSON file, what it holds is written into the record under "says" and nowhere on the
picture (lead's B3504 (2): what the page lays in a still that the page's own source does not lay)."""
import sys, os, json, hashlib, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
f2, out, recp, keyp = sys.argv[1:5]; rest = sys.argv[5:]; assert len(rest) % 3 == 0 and len(rest) >= 6; N = len(rest) // 3
folders = rest[0::3]; lits = rest[1::3]; fars = rest[2::3]; names = [f"p{i + 1}" for i in range(N)]; HERE = os.path.dirname(os.path.abspath(__file__))
git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
CUT = {"laugh": (400, 330, 880, 690), "far": (400, 360, 880, 720)}
still = lambda i, t, k: os.path.join(lits[i], "lit", f"vince_{t}_cam_laugh.png") if k == "laugh" else os.path.join(fars[i], "lit", f"vince_{t}_cam13.3.png")
kinds = [(t, k) for k in ("laugh", "far") for t in ("film", "rough")]
rng = np.random.default_rng(int.from_bytes(os.urandom(8), "little")); order = [kinds[i] for i in rng.permutation(4)]; flips = [[int(i) for i in rng.permutation(N)] for _ in range(4)]
font = next((ImageFont.truetype(f, 18) for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"] if os.path.exists(f)), ImageFont.load_default())
F = Image.open(f2).convert("RGB"); CW, CHh, G, LAB = 480, 360, 8, 26; H = 4 * (CHh + LAB) + 3 * G; fw = min(F.width * H // F.height, 2 * CW); Fh = F.height * fw // F.width
F = F.resize((fw, Fh), Image.LANCZOS); S = Image.new("RGB", (fw + N * (CW + G), H), (128, 128, 128)); S.paste(F, (0, (H - Fh) // 2)); dr = ImageDraw.Draw(S); key = {}
for r, ((t, k), flip) in enumerate(zip(order, flips)):
    for c in range(N):
        i = flip[c]; im = Image.open(still(i, t, k)).convert("RGB"); assert im.size == (1280, 720), im.size; im = im.crop(CUT[k])
        x = fw + G + c * (CW + G); y = r * (CHh + LAB + G); S.paste(im, (x, y)); name = f"{r + 1}{'abcdefgh'[c]}"; dr.text((x + 4, y + CHh + 2), name, fill=(255, 255, 255), font=font)
        key[name] = {"pair": names[i], "tier": t, "frame": "the laugh's still" if k == "laugh" else "the far frame", "uprightDeg": 13.3}
S.save(out, quality=90)
blob = lambda p: subprocess.run(["git", "hash-object", p], capture_output=True, text=True).stdout.strip()
pairs = {n: {t: {"blob": blob(os.path.join(f, f"vince-head.{t}.glb")), "bytes": os.path.getsize(os.path.join(f, f"vince-head.{t}.glb"))} for t in ("film", "rough")} for n, f in zip(names, folders)}
ch = len([l for l in git("status", "--porcelain").splitlines() if l.strip()])
rec = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if ch == 0 else f"{ch} +changes", "headMirrored": False,
       "frames": {"theLaughsStill": "Vince, line C6.21, face laugh, preset hand.before-draw, the seat's eye, 13.3 degrees upright, 1280 by 720; the laugh starts at tick 1,200 and the still stands 60 ticks on; whether a blink stands in it: UNKNOWN",
                  "theFarFrame": "the page's night.open, seed 2, tick 3,998, line D5.08, the seat's eye, 13.3 degrees upright, 1280 by 720; blink UNKNOWN"},
       "cells": {"names": sorted(key), "theLaughsStill": "the still's own px, x 400 to 880, y 330 to 690", "theFarFrame": "the still's own px, x 400 to 880, y 360 to 720"},
       "stills": {n: {t: {k: hashlib.sha256(open(still(i, t, k), "rb").read()).hexdigest() for k in ("laugh", "far")} for t in ("film", "rough")} for i, n in enumerate(names)},
       **({"says": json.load(open(os.environ["LOT_SHEET_SAYS"]))} if os.environ.get("LOT_SHEET_SAYS") else {}), "pairs": pairs, "copyOfF2": {"sha256": hashlib.sha256(open(f2, "rb").read()).hexdigest(), "px": list(Image.open(f2).size)}, "picture": {"file": os.path.basename(out), "bytes": os.path.getsize(out), "px": list(S.size), **({"png": "written without loss"} if out.lower().endswith(".png") else {"jpegQuality": 90})}}
json.dump(rec, open(recp, "w"), indent=1); json.dump({"picture": os.path.basename(out), "pairs": dict(zip(names, folders)), "cells": key}, open(keyp, "w"), indent=1)
print("lot_sheet_far:", os.path.basename(out), S.size)
