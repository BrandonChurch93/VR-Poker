#!/usr/bin/env python3
"""lid_cards_px.py <folder of the stills> <out json> <commit> <changes> <the game tree's commit> <film blob> <rough blob> <sha256 of his file>

Reads the pictures lid_cards_px.sh drew (holes.mjs, face.probeDepth and face.probeEyes) and writes the row of the lids at
his cards (lead's B1946 (4), B2030 (2)); lid_cards_px.json says what is read and where. The bar is his file as it came,
at rest, for the rest line; at the look down each tier is read against its own rest with the lead's gives (B2063 (2), (3)); the lowest
rows are printed beside his file's and the follow reckoned from the ball's turn, not counted. Ends 1 where a counted reading stands over.
"""
import glob, json, os, sys
from collections import deque
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "lid_cards_px.json")))
folder, out, commit, changes, game, fblob, rblob, hissha = sys.argv[1:9]
STEP = C["stepOverMm"]; K = C["cornerBoxPx"]


def depth(p):                                                          # mm along the lens's axis; 0 where the skin is not the nearest thing
    a = np.asarray(Image.open(p).convert("RGB")).astype(np.int64)
    return (a[..., 0] * 65536 + a[..., 1] * 256 + a[..., 2]) / 1000.0


def balls(d):
    r = json.load(open(glob.glob(os.path.join(folder, d, "*.rows.json"))[0]))
    return [r0["ballsMiddlesAtPxLeftThenRight"] for r0 in r if r0.get("ballsMiddlesAtPxLeftThenRight") and r0.get("place") == "at13p3"][0]


def box(mid, b):
    return (int(round(mid["x"])) + b[0], int(round(mid["y"])) + b[1], int(round(mid["x"])) + b[2], int(round(mid["y"])) + b[3])


def near(z, B):
    """the wall at the near lid's nose end: rows of the box in which skin stands over the skin beside it"""
    x0, y0, x1, y1 = B; zz = z[y0:y1, x0:x1]; m = zz > 0
    j = np.abs(zz[:, 1:] - zz[:, :-1]); k = m[:, 1:] & m[:, :-1] & (j > STEP)
    rows = np.where(k.any(1))[0]; js = np.where(k, j, 0).max(1)[rows]
    v = np.abs(zz[1:, :] - zz[:-1, :]); kv = m[1:, :] & m[:-1, :] & (v > STEP)
    run = best = 0; last = None
    for r in rows:                                                     # the tallest run of such rows with no row missing
        run = run + 1 if last is not None and r == last + 1 else 1; best = max(best, run); last = r
    return {"rowsWithSkinOverTheSkinBesideIt": int(len(rows)), "tallestUnbrokenRunOfThemPx": int(best),
            "stepMmMedian": round(float(np.median(js)), 2) if len(rows) else 0.0, "stepMmLargest": round(float(js.max()), 2) if len(rows) else 0.0,
            "lowestSuchRowPx": int(y0 + rows.max()) if len(rows) else None,
            "pxPairsSidewaysOverTheStep": int(k.sum()), "pxPairsUpAndDownOverTheStep": int(kv.sum())}


def lobe(z, B, zball):
    """the far lid's lobe: skin deeper than the bar that joins the box's top edge without a step"""
    x0, y0, x1, y1 = B; zz = z[y0:y1, x0:x1]; ok = zz > zball - C["lobeDeeperThanTheFarBallsMiddleLessMm"]
    h, w = zz.shape; L = np.zeros((h, w), bool); q = deque()
    for x in range(w):
        if ok[0, x]: L[0, x] = True; q.append((0, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < h and 0 <= xx < w and ok[yy, xx] and not L[yy, xx] and abs(zz[yy, xx] - zz[y, x]) <= STEP: L[yy, xx] = True; q.append((yy, xx))
    return L


def lobe_row(L, B, his=None):
    x0, y0, x1, y1 = B; ys, xs = np.where(L)
    if not len(ys): return {"px": 0}
    yb = int(ys.max()); k = (ys > yb - K); xr = int(xs[k].max()); fill = float(L[max(0, yb - K + 1):yb + 1, max(0, xr - K + 1):xr + 1].sum()) / (K * K)
    r = {"px": int(L.sum()), "lowestRowPx": y0 + yb, "widestRowPx": int(L.sum(1).max()), "outermostColumnPx": x0 + int(xs.max()), "fillOfTheBoxAtItsLowestOuterCorner": round(fill, 3)}
    if his is not None: r["pxOutsideHisFilesLobe"] = int((L & ~his).sum())
    return r


def eye_px(p):                                                         # the far (his left) ball in the counting picture: white pure green, disc pure blue
    a = np.asarray(Image.open(p).convert("RGB")).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return {"whitePx": int(((g > 250) & (r < 5) & (b < 5)).sum()), "discPx": int(((b > 250) & (r < 5) & (g < 5)).sum())}


bm = balls("film"); BN = box(bm[1], C["nearBoxFromTheNearBallsMiddlePx"]); BF = box(bm[0], C["farBoxFromTheFarBallsMiddlePx"]); zball = bm[0]["alongTheLensM"] * 1000.0
# the floor: each tier drawn twice on the same tree (lead's B2030 (1), B2063 (1))
floor = {}; floorPx = {}
for tier, twice in (("rough", "again"), ("film", "filmagain")):
    floor[tier] = {}
    for f in sorted(glob.glob(os.path.join(folder, tier, "*.png"))):
        g = os.path.join(folder, twice, os.path.basename(f))
        if not os.path.exists(g): continue
        a = np.asarray(Image.open(f).convert("RGB")).astype(int); b = np.asarray(Image.open(g).convert("RGB")).astype(int)
        d = np.abs(a - b).max(-1); floor[tier][os.path.basename(f)] = {"pxThatDiffer": int((d > 0).sum()), "largest": int(d.max())}
    floorPx[tier] = max([v["pxThatDiffer"] for k, v in floor[tier].items() if ".depth." in k or ".probe." in k] or [None], key=lambda v: -1 if v is None else v)


def follow_rows(ball, w):
    """the picture's rows the iris's middle goes down when the ball turns down by the look down's weight (lead's B2063, added): the
    point R before the ball's middle, turned w * lookDownDegAtOne about the ball's parent's x, through the ball's own px axes"""
    ax = ball.get("tenMmAlongItsParentsAxesAtPx")
    if not ax: return None
    a = np.radians(w * C["lookDownDegAtOne"]); R = C["eyeballRadiusM"]; v = np.array([0.0, -R * np.sin(a), R * (np.cos(a) - 1)])
    return round(float(sum(v[i] * (ax[k][1] - ball["y"]) / 0.01 for i, k in enumerate("xyz"))), 1)


zh = depth(os.path.join(folder, "his", "rough.rest.at13p3.depth.png")); LH = lobe(zh, BF, zball)
his = {"theNearLidsNoseEnd": near(zh, BN), "theFarLidsLobe": lobe_row(LH, BF)}
rows = {"commit": commit, "changes": int(changes), "drawnOnTheGamesCommit": game, "headMirrored": False, "placeM": C["place"], "aimM": C["aim"], "aimInTheHeadsFrameM": C["aimHead"],
        "uprightDeg": C["uprightDeg"], "px": C["px"], "startTick": None, "blink": False, "theShouldersTurnOfThatTickLaid": False,
        "pair": {"pipeline/heads/vince/tripo/built/vince-head.film.glb": fblob, "pipeline/heads/vince/tripo/built/vince-head.rough.glb": rblob}, "hisFileSha256": hissha,
        "ballsMiddlesAtPxLeftThenRight": bm, "nearBoxPx": BN, "farBoxPx": BF,
        "theFloor": {"what": "each tier drawn twice on this tree by this tool: px that differ, picture by picture (null: that tier was drawn once)", "pictures": floor, "mostInACountingPicture": floorPx},
        "hisFileAtRest": his, "stills": {}}
for t_ in ("rough", "film"):
    print("the floor, %s: most px that differ between two runs in a counting picture: %s (lit pictures: %s)" % (t_, floorPx[t_], max([v["pxThatDiffer"] for k, v in floor[t_].items() if ".lit." in k] or [None], key=lambda v: -1 if v is None else v)))
print("his file at rest: near wall %(tallestUnbrokenRunOfThemPx)d px tall (%(rowsWithSkinOverTheSkinBesideIt)d rows), step median %(stepMmMedian).2f mm, largest %(stepMmLargest).2f mm" % his["theNearLidsNoseEnd"], "| far lobe: lowest row %(lowestRowPx)d, %(px)d px, corner fill %(fillOfTheBoxAtItsLowestOuterCorner).3f" % his["theFarLidsLobe"])
over = 0; hn, hf = his["theNearLidsNoseEnd"], his["theFarLidsLobe"]; by_name = []
for tier in ("film", "rough"):
    fl = floorPx[tier] or 0; rest = None
    for face in ["rest"] + [f_ for f_ in C["faces"] if f_ != "rest"]:
        z = depth(os.path.join(folder, tier, "%s.%s.at13p3.depth.png" % (tier, face))); n = near(z, BN); L = lobe(z, BF, zball); f = lobe_row(L, BF, LH)
        f.update(eye_px(os.path.join(folder, tier, "%s.%s.at13p3.probe.png" % (tier, face))))
        if face == "rest":
            rest = (n, f); ok = n["tallestUnbrokenRunOfThemPx"] <= hn["tallestUnbrokenRunOfThemPx"] + fl; met = {"atRestTheNearWallNoTallerThanHisFiles": bool(ok)}
            if not ok: by_name.append("%s at rest: the near wall %d px tall, his file's %d (lead's B2063 (3): its own line, taken after the look down)" % (tier, n["tallestUnbrokenRunOfThemPx"], hn["tallestUnbrokenRunOfThemPx"]))
            bad = []
        else:
            sh = C["faces"][face]["shapes"]; fw = {"far": follow_rows(bm[0], sh.get("eyeLookDownLeft", 0)), "near": follow_rows(bm[1], sh.get("eyeLookDownRight", 0))}
            f["printedNotCounted"] = {"lowestRowPx": f["lowestRowPx"], "hisFilesLowestRowPx": hf["lowestRowPx"], "theFollowReckonedFromTheBallsTurnRows": fw["far"],
                                      "lowestRowUnderHisFilesPlusTheFollowPx": None if fw["far"] is None else round(f["lowestRowPx"] - hf["lowestRowPx"] - fw["far"], 1), "pxOutsideHisFilesLobe": f["pxOutsideHisFilesLobe"]}
            n["printedNotCounted"] = {"lowestSuchRowPx": n["lowestSuchRowPx"], "hisFilesLowestSuchRowPx": hn["lowestSuchRowPx"], "theFollowReckonedFromTheBallsTurnRows": fw["near"],
                                      "lowestRowUnderHisFilesPlusTheFollowPx": None if fw["near"] is None else round(n["lowestSuchRowPx"] - hn["lowestSuchRowPx"] - fw["near"], 1),
                                      "tallestUnbrokenRunPx": n["tallestUnbrokenRunOfThemPx"], "hisFilesTallestUnbrokenRunPx": hn["tallestUnbrokenRunOfThemPx"],
                                      "theNearWallNoTallerThanHisFiles": bool(n["tallestUnbrokenRunOfThemPx"] <= hn["tallestUnbrokenRunOfThemPx"] + fl)}
            met = {"theNearWallNoTallerThanItsOwnRestsAndTheGive": bool(n["tallestUnbrokenRunOfThemPx"] <= rest[0]["tallestUnbrokenRunOfThemPx"] + C["nearWallOverItsOwnRestPx"] + fl),
                   "theNearWallsLargestStepNoLargerThanItsOwnRestsAndTheGive": bool(n["stepMmLargest"] <= rest[0]["stepMmLargest"] + C["nearStepOverItsOwnRestMm"]),
                   "theFarLobesCornersFillWithinTheGiveOfItsOwnRests": bool(abs(f["fillOfTheBoxAtItsLowestOuterCorner"] - rest[1]["fillOfTheBoxAtItsLowestOuterCorner"]) <= C["farCornerFillWithinOfItsOwnRest"] + 1e-9)}
            bad = [k for k, v in met.items() if not v]; over += len(bad)
        rows["stills"]["%s.%s" % (tier, face)] = {"theNearLidsNoseEnd": n, "theFarLidsLobe": f, "met": met}
        print("%s %s: near wall %d px tall (%d rows), step median %.2f mm, largest %.2f mm, lowest row %s | far lobe: lowest row %d (%+d under his file's), %d px, %d outside his file's, corner fill %.3f; far ball white %d px, disc %d px%s%s" % (
            tier, face, n["tallestUnbrokenRunOfThemPx"], n["rowsWithSkinOverTheSkinBesideIt"], n["stepMmMedian"], n["stepMmLargest"], n["lowestSuchRowPx"], f["lowestRowPx"], f["lowestRowPx"] - hf["lowestRowPx"], f["px"], f["pxOutsideHisFilesLobe"], f["fillOfTheBoxAtItsLowestOuterCorner"], f["whitePx"], f["discPx"],
            "" if face == "rest" else " | the follow reckoned: far %s rows, near %s rows; lowest rows under his file's plus the follow: far %s, near %s px; near wall against his file's %d px: %s" % (fw["far"], fw["near"], f["printedNotCounted"]["lowestRowUnderHisFilesPlusTheFollowPx"], n["printedNotCounted"]["lowestRowUnderHisFilesPlusTheFollowPx"], hn["tallestUnbrokenRunOfThemPx"], "no taller" if n["printedNotCounted"]["theNearWallNoTallerThanHisFiles"] else "TALLER"), ("  NOT MET: " + ", ".join(bad)) if bad else ""))
rows["notMetByNameAtRest"] = by_name; print("\n".join(by_name))
rows["readingsNotMetAtTheLookDown"] = int(over)
with open(out, "w") as fo:
    json.dump(rows, fo, indent=1); fo.write("\n")
sys.exit(1 if over else 0)
