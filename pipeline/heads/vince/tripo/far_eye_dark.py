#!/usr/bin/env python3
"""far_eye_dark.py <work folder with pair/<tier>.cards.{png,json} and his/rough.cards.{png,json}> <folder with the pair> <his file> <out json> <commit> <changes> <the game's commit> <tick>

The far eye's dark share at his cards (lead's B2502 (4)); far_eye_dark.json says what is read and holds the bar.
far_eye_dark.sh draws the stills and calls this. Exit 0 met, 1 not met."""
import hashlib, json, os, struct, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage
here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "far_eye_dark.json")))
work, folder, src, out, commit, changes, gamec, tick = sys.argv[1:9]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


def blob(p):
    return subprocess.check_output(["git", "hash-object", p]).decode().strip()


def balls(j):
    b = j["balls"]
    return b if isinstance(b, dict) else json.loads(b)


def rot(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def rest(path):
    raw = open(path, "rb").read(); n0 = struct.unpack("<I", raw[12:16])[0]; j = json.loads(raw[20:20 + n0])
    return {n["name"]: n.get("rotation", [0, 0, 0, 1]) for n in j["nodes"] if n.get("name") in ("eyeball_L", "eyeball_R")}


def dark(png, mid):
    im = np.asarray(Image.open(png).convert("RGB"), float); lum = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
    hx, hy = C["boxHalfPx"]; x0, x1 = max(int(round(mid[0] - hx)), 0), int(round(mid[0] + hx)); y0, y1 = max(int(round(mid[1] - hy)), 0), int(round(mid[1] + hy))
    c = im[y0:y1, x0:x1]; dk = (lum[y0:y1, x0:x1] < C["lumaUnder"]) & ((c[..., 0] - c[..., 2]) < C["redLessBlueUnder"]); lab, n = ndimage.label(dk)
    if n == 0:
        return {"px": 0, "allDarkPxInTheBox": 0, "widePx": 0, "highPx": 0, "boxPx": [x0, y0, x1, y1]}
    sz = ndimage.sum(dk, lab, range(1, n + 1)); k = 1 + int(np.argmax(sz)); ys, xs = np.where(lab == k)
    return {"px": int(sz.max()), "allDarkPxInTheBox": int(dk.sum()), "widePx": int(xs.max() - xs.min() + 1), "highPx": int(ys.max() - ys.min() + 1), "middlePx": [round(float(xs.mean()) + x0, 1), round(float(ys.mean()) + y0, 1)], "boxPx": [x0, y0, x1, y1]}


rows = {}; bad = []; hj = json.load(open(f"{work}/his/rough.cards.json")); blink = None
for tier in ("film", "rough"):
    j = json.load(open(f"{work}/pair/{tier}.cards.json")); b = balls(j); far = min(("left", "right"), key=lambda s: b[s]["px"]["asDrawn"]["ballsPx"])
    u = b[far]["px"]["withTheHeadsOtherPartsUndrawn"]; a = b[far]["px"]["asDrawn"]; mid = u["discsMiddlePx"]
    mine = dark(f"{work}/pair/{tier}.cards.png", mid); his = dark(f"{work}/his/rough.cards.png", mid)
    q0 = rest(os.path.join(folder, f"vince-head.{tier}.glb"))["eyeball_L" if far == "left" else "eyeball_R"]; f = rot(q0).T @ rot(b[far]["turnInItsParent"]) @ np.array([0.0, 0.0, 1.0])
    sh = mine["px"] / his["px"] if his["px"] else None; met = bool(sh is not None and sh >= C["bar"]["shareAtLeast"])
    bl = max(j["shapes"].get("eyeBlinkLeft", 0), j["shapes"].get("eyeBlinkRight", 0)); blink = bl if blink is None else max(blink, bl)
    rows[tier] = {"farEye": "his " + far, "thePairsDark": mine, "hisFilesDark": his, "share": None if sh is None else round(sh, 3), "bar": C["bar"]["shareAtLeast"], "met": met,
                  "beside": {"cardsCellsOwnCountOfTheFarBallsDarkPx": a["darkDiscsPx"], "theFarBallsPxAsDrawn": a["ballsPx"], "theFarDiscsDarkPxWithTheHeadsOtherPartsUndrawn": u["darkDiscsPx"],
                             "shareOfTheDiscBehindOtherPartsOfTheHead": b[far]["px"].get("shareOfTheDiscBehindOtherPartsOfTheHead"),
                             "theFarBallStandsTurnedFromTheFilesRestTurnDeg": {"whole": round(float(np.degrees(np.arccos(np.clip(f[2], -1, 1)))), 2), "toHisLeft": round(float(np.degrees(np.arctan2(f[0], f[2]))), 2), "down": round(float(np.degrees(np.arcsin(np.clip(-f[1], -1, 1)))), 2)},
                             "shapesOnTheSkin": j["shapes"], "hisLook": j["vince"]},
                  "file": {"path": os.path.join(folder, f"vince-head.{tier}.glb"), "blob": blob(os.path.join(folder, f"vince-head.{tier}.glb")), "bytes": os.path.getsize(os.path.join(folder, f"vince-head.{tier}.glb"))}}
    if not met:
        bad.append(f"{tier}: {rows[tier]['farEye']} eye shows {mine['px']} dark px ({mine['widePx']} wide) against his file's {his['px']} ({his['widePx']} wide), share {rows[tier]['share']}, bar {C['bar']['shareAtLeast']}")
    print(f"{tier:5s} far eye {rows[tier]['farEye']}: dark {mine['px']} px ({mine['widePx']} by {mine['highPx']}) against his file's {his['px']} ({his['widePx']} by {his['highPx']}): share {rows[tier]['share']} (bar at least {C['bar']['shareAtLeast']}); the ball turned {rows[tier]['beside']['theFarBallStandsTurnedFromTheFilesRestTurnDeg']['whole']} degrees from rest; {rows[tier]['beside']['shareOfTheDiscBehindOtherPartsOfTheHead']} of its disc behind other parts")
R = {"what": C["what"], "bar": C["bar"], "beside": C["beside"], "commit": commit, "changes": "zero +changes" if changes == "0" else f"{changes} +changes", "headMirrored": False,
     "theHeadsCommitDrawnOn": gamec, "preset": "hand.deal", "seed": 2, "tick": int(tick), "uprightDeg": 13.3, "pxOfAStill": hj["px"], "lens": {"placeM": hj["place"], "aimInHeadM": hj["aimHead"]},
     "blinkStandsInIt": bool(blink is not None and blink > 0.1), "mostEyeBlinkOnTheSkin": blink,
     "hisFile": {"sha256": sha(src), "inTheTree": False}, "theOldHead": {"heldAt": "public/assets/men/", **{f"public/assets/men/vince-head.{t}.glb": blob(f"public/assets/men/vince-head.{t}.glb") for t in ("film", "rough")}},
     "rows": rows, "met": not bad, "notMet": bad}
json.dump(R, open(out, "w"), indent=1); open(out, "a").write("\n")
print("all met" if not bad else "NOT MET: " + " | ".join(bad)); sys.exit(0 if not bad else 1)
