import glob, hashlib, json, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
work, out, now, ch, before, gamec, game, keyfile, sheetname, src = sys.argv[1:11]
C = json.load(open("pipeline/heads/vince/tripo/lid_cards_px.json")); L = C["lidCardsLot"]; W, H = L["cellPx"]; G = 12
def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()
def blob(p): return subprocess.check_output(["git", "hash-object", p]).decode().strip()
def still(folder, tier, face, name, ballsOf=None):
    # his file has no balls of its own: his cell is cut by the built head's balls' middles in the same row's view (ballsOf)
    rows = json.load(open(glob.glob(f"{ballsOf[0] if ballsOf else folder}/*.rows.json")[0])); r = [x for x in rows if x["face"] == (ballsOf[1] if ballsOf else face) and x["place"] == name][0]
    (a, b) = r["ballsMiddlesAtPxLeftThenRight"]; gap = ((a["x"] - b["x"]) ** 2 + (a["y"] - b["y"]) ** 2) ** 0.5; cx, cy = (a["x"] + b["x"]) / 2, (a["y"] + b["y"]) / 2
    hw, hh = L["boxInBallGaps"][0] * gap / 2, L["boxInBallGaps"][0] * gap / 2 * H / W
    im = Image.open(f"{folder}/{tier}.{face}.{name}.lit.png").convert("RGB")
    return im.crop((round(cx - hw), round(cy - hh), round(cx + hw), round(cy + hh))).resize((W, H), Image.LANCZOS), round(gap, 1)
rng = random.SystemRandom(); what = {"before": f"the pair of {before}", "after": f"the pair of {now}"}
rowsOf = [(t, f, n) for t in ("film", "rough") for f in ("d018", "d045") for n in ("at26p3", "at13p3")]
sheet = Image.new("RGB", (3 * W + 2 * G, len(rowsOf) * H + (len(rowsOf) - 1) * G), (255, 255, 255)); d = ImageDraw.Draw(sheet); key = {}; told = []
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
except Exception: font = ImageFont.load_default()
i = 0
for r, (tier, face, name) in enumerate(rowsOf):
    order = list(what); rng.shuffle(order); y = r * (H + G); ang = 26.3 if name == "at26p3" else 13.3
    for c, b in enumerate(["his"] + order):
        if b == "his": im, gap = still(f"{work}/his", "rough", "rest", name, (f"{work}/after/{tier}", face)); mark = chr(ord("A") + r)
        else: i += 1; im, gap = still(f"{work}/{b}/{tier}", tier, face, name); mark = str(i); key[mark] = {"tier": tier, "lookDown": 0.18 if face == "d018" else 0.45, "uprightDeg": ang, "file": what[b]}
        x = c * (W + G); sheet.paste(im, (x, y)); d.rectangle((x + 8, y + 8, x + 86, y + 60), fill=(255, 255, 255)); d.text((x + 16, y + 10), mark, fill=(0, 0, 0), font=font)
    told.append({"row": r + 1, "hisFilesCell": chr(ord("A") + r), "theTwoByLot": [str(i - 1), str(i)], "tier": tier, "lookDownOfBothLids": 0.18 if face == "d018" else 0.45, "uprightDeg": ang})
name = f"{out}/{sheetname}.jpg"; sheet.save(name, quality=90)
json.dump({"picture": name, "commit": now, "cells": key}, open(keyfile, "w"), indent=1)
def git(*a): return subprocess.run(["git", *a], cwd=game, capture_output=True, text=True).stdout.strip()
B = "pipeline/heads/vince/tripo/built/"
rec = {"picture": name, "commit": now, "changes": "zero +changes" if int(ch) == 0 else f"+{int(ch)} changes", "headMirrored": False,
       "cells": "each row: the lettered cell is his file as it came, at rest (his file has no shapes), standing where the built head stands in the same room, light, place and box (holes.mjs --raw); the two numbered cells are the two pairs below in an order drawn by lot for that row, in the face the row names; the key is with the lead alone and in no file of the tree",
       "rows": told, "hisFile": {"sha256": sha(src), "inTheTree": False},
       "theTwoPairsByLot": [{"commit": before, B + "vince-head.film.glb": blob(f"{work}/before/vince-head.film.glb"), B + "vince-head.rough.glb": blob(f"{work}/before/vince-head.rough.glb")},
                            {"commit": now, B + "vince-head.film.glb": blob(f"{work}/after/vince-head.film.glb"), B + "vince-head.rough.glb": blob(f"{work}/after/vince-head.rough.glb")}],
       "faces": {k: {q: v for q, v in C["faces"][k].items() if q != "probeDepth"} for k in ("d018", "d045", "rest")}, "noTickRuns": True, "blinkStandsInIt": False,
       "camera": {"placeM": C["place"], "aimInHeadM": C["aimHead"], "follows": "the 13.3 stills follow aimInHeadM; the 26.3 stills look at the room's point where it stands at this turn of the head, lidCardsLot.aimHeadInTheRoomM", "aimHeadInTheRoomM": L["aimHeadInTheRoomM"], "uprightDegOfTheStills": [26.3, 13.3], "pxOfAStill": C["px"],
                  "box": "boxInBallGaps %s times the px between the two balls' middles wide, about the point midway between them, %d by %d px a cell; the 26.3 cells are enlarged about twice (Lanczos) to fill the same cell" % (L["boxInBallGaps"][0], W, H)},
       "theHeadsCommitDrawnOn": gamec, "game": {"scratchWorktreeCommit": gamec, "scratchWorktreeChanged": git("status", "--porcelain", "--untracked-files=no").splitlines()}}
json.dump(rec, open(name.replace(".jpg", ".record.json"), "w"), indent=1); open(name.replace(".jpg", ".record.json"), "a").write("\n")
print(name, sheet.size, rec["changes"])
