#!/usr/bin/env python3
"""no_look.py <work folder with look/, nolook/, his/> <folder with the pair> <his file> <out json> <commit> <changes> <the game's commit> <sheet's folder> <sheet's name or ''> <key file or ''>

The eyes with no look and no shape (lead's B2548 (4)); no_look.json says what is read. no_look.sh draws the stills and
calls this. A reading: it ends 0."""
import hashlib, json, os, random, struct, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "no_look.json"))); D = json.load(open(os.path.join(here, "far_eye_dark.json"))); L = json.load(open(os.path.join(here, "disc_lot.json")))
work, folder, src, out, commit, changes, gamec, sout, sheetname, keyfile = sys.argv[1:11]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    return h.hexdigest()


def blob(p):
    return subprocess.check_output(["git", "hash-object", p]).decode().strip()


def show(spec):
    return subprocess.run(["git", "rev-parse", spec], capture_output=True, text=True).stdout.strip()


def rot(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def rest(path):
    raw = open(path, "rb").read(); n0 = struct.unpack("<I", raw[12:16])[0]; j = json.loads(raw[20:20 + n0])
    return {n["name"]: n.get("rotation", [0, 0, 0, 1]) for n in j["nodes"] if n.get("name") in ("eyeball_L", "eyeball_R")}


def dark(png, mid, k):
    im = np.asarray(Image.open(png).convert("RGB"), float); lum = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
    hx, hy = D["boxHalfPx"][0] * k, D["boxHalfPx"][1] * k; x0, x1 = max(int(round(mid[0] - hx)), 0), int(round(mid[0] + hx)); y0, y1 = max(int(round(mid[1] - hy)), 0), int(round(mid[1] + hy))
    c = im[y0:y1, x0:x1]; dk = (lum[y0:y1, x0:x1] < D["lumaUnder"]) & ((c[..., 0] - c[..., 2]) < D["redLessBlueUnder"]); lab, n = ndimage.label(dk)
    if n == 0:
        return {"px": 0, "allDarkPxInTheBox": 0, "widePx": 0, "highPx": 0, "middlePx": None, "boxPx": [x0, y0, x1, y1]}
    sz = ndimage.sum(dk, lab, range(1, n + 1)); i = 1 + int(np.argmax(sz)); ys, xs = np.where(lab == i)
    return {"px": int(sz.max()), "allDarkPxInTheBox": int(dk.sum()), "widePx": int(xs.max() - xs.min() + 1), "highPx": int(ys.max() - ys.min() + 1), "middlePx": [round(float(xs.mean()) + x0, 1), round(float(ys.mean()) + y0, 1)], "boxPx": [x0, y0, x1, y1]}


def showing(kind, tier, n, side, his_px):
    """The painted disc's px that show, whatever light the page lays on them: cards_cells.mjs's own unlit picture of the
    ball as drawn (--keepreads: the ball with its own painted picture, all else plain blue), a px of the ball with the
    painted picture under paintedDiscUnder of 255; and how the page's still draws those very px."""
    rp = f"{work}/{kind}/{tier}.{n}.read.{side}.asDrawn.png"
    if not os.path.exists(rp):
        return None
    rd = np.asarray(Image.open(rp).convert("RGB"), float); st = np.asarray(Image.open(f"{work}/{kind}/{tier}.{n}.png").convert("RGB"), float)
    ball = ~((rd[..., 0] < 8) & (rd[..., 1] < 8) & (rd[..., 2] > 247)); pl = 0.2126 * rd[..., 0] + 0.7152 * rd[..., 1] + 0.0722 * rd[..., 2]; sl = 0.2126 * st[..., 0] + 0.7152 * st[..., 1] + 0.0722 * st[..., 2]
    disc = ball & (pl < C["paintedDiscUnder"]); dk = disc & (sl < D["lumaUnder"]) & ((st[..., 0] - st[..., 2]) < D["redLessBlueUnder"]); pale = disc & ~dk & (sl > C["paleOver"])
    return {"px": int(disc.sum()), "overHisFilesDark": round(float(disc.sum()) / his_px, 3) if his_px else None, "ofThemPaintedUnderTheDarksLuma": int((disc & (pl < D["lumaUnder"])).sum()),
            "drawnDarkByThePage": int(dk.sum()), "drawnPaleByThePage": int(pale.sum()), "drawnBetweenByThePage": int((disc & ~dk & ~pale).sum())}


def one(kind, tier, n, side, k):
    j = json.load(open(f"{work}/{kind}/{tier}.{n}.json")); b = j["balls"][side]; u = b["px"]["withTheHeadsOtherPartsUndrawn"]; a = b["px"]["asDrawn"]
    mine = dark(f"{work}/{kind}/{tier}.{n}.png", u["discsMiddlePx"], k); his = dark(f"{work}/his/rough.{n}.png", u["discsMiddlePx"], k)
    f = rot(RT[tier]["eyeball_L" if side == "left" else "eyeball_R"]).T @ rot(b["turnInItsParent"]) @ np.array([0.0, 0.0, 1.0])
    off = None if not (mine["middlePx"] and his["middlePx"]) else [round(mine["middlePx"][0] - his["middlePx"][0], 1), round(mine["middlePx"][1] - his["middlePx"][1], 1)]
    shown = showing(kind, tier, n, side, his["px"])
    return {"thePairsDark": mine, "hisFilesDark": his, "theShowingPaintedDisc": shown, "share": round(mine["px"] / his["px"], 3) if his["px"] else None, "thePairsDarksMiddleFromHisPx": off,
            "cardsCellsOwnCounts": {"ballsPxAsDrawn": a["ballsPx"], "darkPxAsDrawn": a["darkDiscsPx"], "darkPxWithTheHeadsOtherPartsUndrawn": u["darkDiscsPx"], "shareOfTheDiscBehindOtherPartsOfTheHead": b["px"].get("shareOfTheDiscBehindOtherPartsOfTheHead")},
            "theBallStandsTurnedFromTheFilesRestTurnDeg": {"whole": round(float(np.degrees(np.arccos(np.clip(f[2], -1, 1)))), 2), "toHisLeft": round(float(np.degrees(np.arctan2(f[0], f[2]))), 2), "down": round(float(np.degrees(np.arcsin(np.clip(-f[1], -1, 1)))), 2)}}


RT = {t: rest(os.path.join(folder, f"vince-head.{t}.glb")) for t in ("film", "rough")}; rows = {}; bad = []; wants = L["looks"]; px = None
for tier in ("film", "rough"):
    rows[tier] = {}
    for n in ("player", "cards"):
        ja = json.load(open(f"{work}/look/{tier}.{n}.json")); jb = json.load(open(f"{work}/nolook/{tier}.{n}.json")); jh = json.load(open(f"{work}/his/rough.{n}.json")); px = ja["px"]; k = px / 1920.0
        if not (ja["tick"] == jb["tick"] == jh["tick"]):
            bad.append(f"{tier} {n}: the three stills are not of one tick")
        if ja["vince"]["lookAt"] != wants[n]:
            bad.append(f"{tier} {n}: his look is {ja['vince']['lookAt']}, not {wants[n]}")
        nl = jb.get("noLook") or {}; ad = nl.get("asDrawn") or {}
        if not nl or ad.get("largestShapeValueLeftOnTheHeadsMeshes", 1) != 0 or jb["shapes"]:
            bad.append(f"{tier} {n}: the still with no look holds a shape")
        for s_, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
            if not nl or max(abs(a_ - b_) for a_, b_ in zip(ad["ballsTurnsAfterTheLastDraw"][nm], RT[tier][nm])) > 1e-6:
                bad.append(f"{tier} {n}: the {s_} ball with no look does not stand at the file's rest turn")
        blink = max(ja["shapes"].get("eyeBlinkLeft", 0), ja["shapes"].get("eyeBlinkRight", 0)); r = {"tick": ja["tick"], "presetStartsAtTick": ja["at"]["presetStartsAtTick"], "hisLook": ja["vince"], "shapesOnTheSkinWithThePagesLook": ja["shapes"],
                                                                                                    "mostEyeBlinkOnTheSkinWithThePagesLook": blink, "blinkStandsInIt": bool(blink > L["blinkOver"]), "noLookAsDrawn": nl, "eyes": {}}
        for side in ("left", "right"):
            A = one("look", tier, n, side, k); B = one("nolook", tier, n, side, k)
            r["eyes"]["his " + side] = {"withNoLookAndNoShape": B, "withThePagesLook": A, "thePairsDarkWithThePagesLookOverWithNoLook": round(A["thePairsDark"]["px"] / B["thePairsDark"]["px"], 3) if B["thePairsDark"]["px"] else None}
            sh_ = B["theShowingPaintedDisc"]
            if sh_:
                print(f"{tier:5s} {n:6s} his {side:5s}: no look, the painted disc's px that show {sh_['px']} (over his dark {sh_['overHisFilesDark']}); of them the page draws dark {sh_['drawnDarkByThePage']}, over luma {C['paleOver']} {sh_['drawnPaleByThePage']}, between {sh_['drawnBetweenByThePage']}")
            print(f"{tier:5s} {n:6s} his {side:5s}: no look {B['thePairsDark']['px']:5d} px ({B['thePairsDark']['widePx']} by {B['thePairsDark']['highPx']}) of his {B['hisFilesDark']['px']:5d} ({B['hisFilesDark']['widePx']} by {B['hisFilesDark']['highPx']}), share {B['share']}, middle from his {B['thePairsDarksMiddleFromHisPx']}; "
                  f"the page's look {A['thePairsDark']['px']:5d} px ({A['thePairsDark']['widePx']} by {A['thePairsDark']['highPx']}) of his {A['hisFilesDark']['px']:5d}, share {A['share']}, middle from his {A['thePairsDarksMiddleFromHisPx']}; ball turned {A['theBallStandsTurnedFromTheFilesRestTurnDeg']['whole']} deg")
        rows[tier][n] = r
jh = json.load(open(f"{work}/his/rough.player.json")); B_ = "pipeline/heads/vince/tripo/built/"; P_ = "public/assets/men/"
R = {"what": C["what"], "beside": C["beside"], "bar": C["bar"], "barNote": C["barNote"], "commit": commit, "changes": "zero +changes" if changes == "0" else f"+{changes} changes", "headMirrored": False,
     "theHeadsCommitDrawnOn": gamec, "preset": "hand.deal", "seed": 2, "uprightDeg": 13.3, "pxOfAStill": px, "lens": {"placeM": jh["place"], "aimInHeadM": jh["aimHead"]}, "theDark": {k_: D[k_] for k_ in ("boxHalfPx", "lumaUnder", "redLessBlueUnder")},
     "blinkStandsInIt": any(rows[t][n]["blinkStandsInIt"] for t in rows for n in rows[t]), "hisFile": {"sha256": sha(src), "inTheTree": False, "standsIn": jh.get("raw")},
     "thePair": {"heldAt": folder, **{os.path.join(folder, f"vince-head.{t}.glb"): {"blob": blob(os.path.join(folder, f"vince-head.{t}.glb")), "bytes": os.path.getsize(os.path.join(folder, f"vince-head.{t}.glb"))} for t in ("film", "rough")}},
     "theOldHead": {"heldAt": P_, **{P_ + f"vince-head.{t}.glb": show("HEAD:" + P_ + f"vince-head.{t}.glb") for t in ("film", "rough")}}, "rows": rows, "notAsAsked": bad}
json.dump(R, open(out, "w"), indent=1); open(out, "a").write("\n")
[print("NOT AS ASKED:", b) for b in bad]
if sheetname:
    W, H = L["cellPx"]; G = 12; rng = random.SystemRandom(); what = {"look": "the pair with the page's look", "nolook": "the pair with no look and no shape"}

    def cell(fd, tier, n):
        j = json.load(open(f"{fd}/{tier}.{n}.json")); a, b = j["balls"]["left"]["middlePx"], j["balls"]["right"]["middlePx"]
        gap = ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5; cx, cy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; hw = L["boxInBallGaps"][n] * gap / 2; hh = hw * H / W
        box = (round(cx - hw), round(cy - hh), round(cx + hw), round(cy + hh))
        return Image.open(f"{fd}/{tier}.{n}.png").convert("RGB").crop(box).resize((W, H), Image.LANCZOS), box, gap
    rowsOf = [(t, n) for t in ("film", "rough") for n in ("player", "cards")]
    sheet = Image.new("RGB", (3 * W + 2 * G, len(rowsOf) * H + (len(rowsOf) - 1) * G), (255, 255, 255)); d = ImageDraw.Draw(sheet); key = {}; told = []; i = 0
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
    except Exception:
        font = ImageFont.load_default()
    for r, (tier, n) in enumerate(rowsOf):
        order = list(what); rng.shuffle(order); y = r * (H + G)
        for c, b in enumerate(["his"] + order):
            if b == "his":
                im, box, gap = cell(f"{work}/his", "rough", n); mark = chr(ord("A") + r)
            else:
                i += 1; im, box, gap = cell(f"{work}/{b}", tier, n); mark = str(i); key[mark] = {"tier": tier, "row": r + 1, "cell": what[b]}
            x = c * (W + G); sheet.paste(im, (x, y)); d.rectangle((x + 8, y + 8, x + 86, y + 60), fill=(255, 255, 255)); d.text((x + 16, y + 10), mark, fill=(0, 0, 0), font=font)
        q = rows[tier][n]
        told.append({"row": r + 1, "hisFilesCell": chr(ord("A") + r), "theTwoByLot": [str(i - 1), str(i)], "tier": tier, "held": "on the player" if n == "player" else "at his cards", "uprightDeg": 13.3, "tick": q["tick"], "presetStartsAtTick": q["presetStartsAtTick"],
                     "hisLook": q["hisLook"], "blinkStandsInIt": q["blinkStandsInIt"], "mostEyeBlinkOnTheSkinWithThePagesLook": q["mostEyeBlinkOnTheSkinWithThePagesLook"], "stillPx": px, "boxOfTheStillPx": list(box), "pxBetweenTheBallsMiddles": round(gap, 1), "cellPxAStillPx": round(W / (box[2] - box[0]), 4)})
    name = f"{sout}/{sheetname}.jpg"; os.makedirs(sout, exist_ok=True); sheet.save(name, quality=90); json.dump({"picture": name, "commit": commit, "cells": key}, open(keyfile, "w"), indent=1)
    rec = {"picture": name, "commit": commit, "changes": R["changes"], "headMirrored": False, "cells": C["sheet"], "rows": told, "hisFile": R["hisFile"], "thePair": R["thePair"], "theOldHead": R["theOldHead"],
           "theTicksRun": "the page's own clock, hand.deal, seed 2, from the preset's start to each row's tick", "blinkStandsInIt": R["blinkStandsInIt"], "notAsAsked": bad, "theReading": os.path.basename(out),
           "camera": {"placeM": jh["place"], "aimInHeadM": jh["aimHead"], "uprightDeg": 13.3, "pxOfAStill": px, "box": "disc_lot.json's boxInBallGaps for the row times the px between the two balls' middles wide, about the point midway between them, %d by %d px a cell (Lanczos)" % (W, H)},
           "theHeadsCommitDrawnOn": gamec}
    open(name.replace(".jpg", ".record.json"), "w").write(json.dumps(rec, indent=1) + "\n"); print(name, sheet.size, rec["changes"])
sys.exit(9 if bad else 0)
