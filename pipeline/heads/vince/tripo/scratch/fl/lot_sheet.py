"""lot_sheet.py: lays lot_sheet.sh's eight stills by lot beside a copy of F2's laugh. Called by lot_sheet.sh.

Four rows, each one tier at one lens, two cells a row: the same still of the two pairs, left and right by lot; the
rows' order by lot too. The 13.3 degree cells are the still's own px cut around the mouth (480 by 360); the 70 degree
cells are 160 by 120 px of the still around the head, each px drawn 3 by 3 (nearest), so both kinds are 480 by 360.
Cell names 1a to 4b stand under each cell and nothing else is written on the picture. The key goes to its own file."""
import sys, os, json, hashlib, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont

work, one, two, f2, out, recp, keyp, now, ch, gamec, sha = sys.argv[1:12]
CUT = {"13.3": (400, 330, 880, 690, 1), "70": (560, 300, 720, 420, 3)}
kinds = [(t, d) for t in ("film", "rough") for d in ("13.3", "70")]
rng = np.random.default_rng(int.from_bytes(os.urandom(8), "little")); order = [kinds[i] for i in rng.permutation(4)]; flips = [bool(rng.integers(2)) for _ in range(4)]
font = next((ImageFont.truetype(f, 18) for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"] if os.path.exists(f)), ImageFont.load_default())
F = Image.open(f2).convert("RGB"); CW, CHh, G, LAB = 480, 360, 8, 26; H = 4 * (CHh + LAB) + 3 * G; fw = min(F.width * H // F.height, 2 * CW); Fh = F.height * fw // F.width
F = F.resize((fw, Fh), Image.LANCZOS); S = Image.new("RGB", (fw + G + 2 * CW + G, H), (128, 128, 128)); S.paste(F, (0, (H - Fh) // 2)); dr = ImageDraw.Draw(S)
key = {}; ticks = {}
for r, ((t, d), flip) in enumerate(zip(order, flips)):
    for c in range(2):
        p = ("two", "one")[c] if flip else ("one", "two")[c]; x0, y0, x1, y1, k = CUT[d]
        im = Image.open(os.path.join(work, f"{p}.{d}", f"vince_{t}_cam_laugh_t60.png")).convert("RGB").crop((x0, y0, x1, y1))
        if k != 1: im = im.resize((im.width * k, im.height * k), Image.NEAREST)
        x = fw + G + c * (CW + G); y = r * (CHh + LAB + G); S.paste(im, (x, y)); name = f"{r + 1}{'ab'[c]}"; dr.text((x + 4, y + CHh + 2), name, fill=(255, 255, 255), font=font)
        key[name] = {"pair": p, "tier": t, "uprightDeg": float(d)}
        tk = [json.loads(l) for l in open(os.path.join(work, f"{p}.{d}", "ticks.jsonl")) if f"vince_{t}_" in l]; ticks[f"{p}.{t}.{d}"] = tk[-1]["readBackTick"] if tk else None
S.save(out, quality=90)
blob = lambda p: subprocess.run(["git", "hash-object", p], capture_output=True, text=True).stdout.strip()
pairs = {n: {t: {"blob": blob(os.path.join(f, f"vince-head.{t}.glb")), "bytes": os.path.getsize(os.path.join(f, f"vince-head.{t}.glb"))} for t in ("film", "rough")} for n, f in (("one", one), ("two", two))}
rec = {"what": "a sheet by lot of Vince's laugh for blind readers: a copy of F2's laugh at the left; four rows of two cells, each row one tier at one lens, the two cells the same still of two pairs of head files; rows and sides by lot; the key is in no file of the tree",
       "commit": now, "changes": "zero +changes" if ch == "0" else f"{ch} +changes", "headMirrored": False, "gamesCommit": gamec, "drawer": {"file": "the mouth's builder's proofb29.mjs, not in this tree", "sha256": sha},
       "still": {"man": "Vince", "line": "C6.21", "face": "laugh", "preset": "hand.before-draw", "w": 1280, "h": 720, "from": [0, 1.25, 0.898], "aim": [-0.827, 1.26, 0], "uprightDeg": [13.3, 70],
                 "laughStartsAtTick": 1200, "ticksAfterItsStart": 60, "ticksReadBackFromThePage": sorted(set(v for v in ticks.values() if v is not None)), "stillsWithNoTickReadBack": sorted(k for k, v in ticks.items() if v is None), "blinkInIt": "UNKNOWN"},
       "cells": {"names": sorted(key), "13.3": "the still's own px, x 400 to 880, y 330 to 690", "70": "the still's px x 560 to 720, y 300 to 420, each drawn 3 by 3 (nearest)", "drawer": "every cell through the page's own material and light (the game's page), the same drawer"},
       "pairs": pairs, "copyOfF2": {"sha256": hashlib.sha256(open(f2, "rb").read()).hexdigest(), "px": list(Image.open(f2).size)}, "picture": {"file": os.path.basename(out), "bytes": os.path.getsize(out), "px": list(S.size), "jpegQuality": 90}}
json.dump(rec, open(recp, "w"), indent=1); json.dump({"picture": os.path.basename(out), "one": one, "two": two, "cells": key}, open(keyp, "w"), indent=1)
print("lot_sheet:", os.path.basename(out), S.size, "ticks read back", rec["still"]["ticksReadBackFromThePage"])
