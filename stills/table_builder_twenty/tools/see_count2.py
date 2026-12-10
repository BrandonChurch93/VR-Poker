#!/usr/bin/env python3
# A reading tool of table_builder_twenty's, never committed to a code branch (the lead's B5699 (2)).
#   see_count2.py <tier> <deal|gather> <ticks,comma> [strip]
# For each drawn tick: the still "a" (the take as the world has it) against the still "b" (the same take with
# card.50 said away, so not drawn), read in the picture, for the player's roll and for the ashtray:
#   a thing's outline   = the kind's own round (radius size[0]/2, from its underside to its top) put into the
#                         picture by the camera the page drew with (read in the page: <still>.camera.json);
#   the card's outline  = the four corners of the card AS THE PAGE DREW IT (the matrix of its row in the mesh
#                         "every card", read in the page on that still: the SEEN line of the draw's log), put into
#                         the picture the same way. Not the world's place: with the men's bodies on the page a
#                         dealt card is drawn by onmove.ts from the dealer's hand, later than the world moves it;
#   a px "shows the card" when any of its three colours differs by more than 8 of 255 between "a" and "b".
# With "strip": the crops of the "a" stills round the two things, left to right by tick, at drawn size and at
# 3 times (nearest px, nothing added), written as JPEG q90, and a record beside them.
import json, re, sys, hashlib, subprocess, glob
import numpy as np
from PIL import Image, ImageDraw

TIER, SET, TICKS = sys.argv[1], sys.argv[2], [int(t) for t in sys.argv[3].split(",")]
STRIP = len(sys.argv) > 4 and sys.argv[4] == "strip"
PLACE = "roll" if SET == "deal" else "ashtray"
D, TREE, THRESH = "/home/user/see", "49025ee7", 8
CARD = (0.0635, 0.089)

things, seen = {}, {}
for raw in sorted(glob.glob("/tmp/dealseetake*.49025ee7.raw.txt")):
    for line in open(raw):
        m = re.match(r"ZZS ROW (\w+) tick (\d+) THING (\S+) kind (\S+) size (\S+) (\S+) (\S+) where (\S+) way (\S+) p (\S+) (\S+) (\S+)", line)
        if m:
            g = m.groups()
            things[g[2]] = dict(size=[float(v) for v in g[4:7]], p=[float(v) for v in g[9:12]])
for log in sorted(glob.glob(f"{D}/see.draw.{TREE}.{TIER}.*.log")):
    for line in open(log):
        m = re.match(r"SEEN (\S+): tick (\d+): card\.50 in the mesh \"([^\"]+)\".*matrix (.*)$", line)
        if m: seen[m.group(1)] = [float(v) for v in m.group(4).split()]

def project(cam, pts, W, H):
    P = np.array(cam["proj"]).reshape(4, 4).T
    V = np.array(cam["inv"]).reshape(4, 4).T
    out = []
    for p in pts:
        c = P @ (V @ np.array([p[0], p[1], p[2], 1.0]))
        out.append(((c[0] / c[3] + 1) / 2 * W, (1 - c[1] / c[3]) / 2 * H))
    return out

def hull(points):
    pts = sorted(set(points))
    def cross(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]

def mask(poly, W, H):
    im = Image.new("1", (W, H), 0)
    ImageDraw.Draw(im).polygon(poly, fill=1)
    return np.array(im, dtype=bool)

def name(tick, variant): return f"see.{PLACE}.tick{tick}.{variant}.{TREE}.{TIER}.png"
def load(tick, variant): return np.array(Image.open(f"{D}/{name(tick, variant)}").convert("RGB"), dtype=np.int16)

def thing_mask(cam, th, W, H):
    r, h = th["size"][0] / 2, th["size"][1]
    ring = [(np.cos(a) * r, np.sin(a) * r) for a in np.linspace(0, 2 * np.pi, 180, endpoint=False)]
    return mask(hull(project(cam, [(th["p"][0] + x, th["p"][1] + s * h / 2, th["p"][2] + z) for x, z in ring for s in (-1, 1)], W, H)), W, H)

def card_mask(cam, M, W, H):
    M = np.array(M).reshape(4, 4).T
    pts = [(M @ np.array([a * CARD[0] / 2, 0, b * CARD[1] / 2, 1.0]))[:3] for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    return mask(project(cam, pts, W, H), W, H)

IDS = (("roll.You.0", "the roll"), ("ashtray", "the ashtray"))
crops, box, facts = [], None, []
for tick in TICKS:
    A, B = load(tick, "a"), load(tick, "b")
    H, W = A.shape[:2]
    cam = json.load(open(f"{D}/{name(tick, 'a')}.camera.json"))
    M = seen[name(tick, "a")]
    card = card_mask(cam, M, W, H)
    diff = (np.abs(A - B).max(axis=2) > THRESH)
    sil = {i: thing_mask(cam, things[i], W, H) for i, _ in IDS}
    print(f"SEE {TIER} {SET} tick {tick}: picture {W}x{H}; the card drawn at ({M[12]*1000:.1f}, {M[13]*1000:.1f}, {M[14]*1000:.1f}) mm; the drawn card's outline {int(card.sum())} px; "
          f"px that show the card: in the whole picture {int(diff.sum())}, inside the card's outline {int((diff & card).sum())}, outside it {int((diff & ~card).sum())}")
    for i, word in IDS:
        s = sil[i]
        print(f"SEE {TIER} {SET} tick {tick}, {word}: its outline {int(s.sum())} px; the card's outline inside it {int((s & card).sum())} px; px that show the card inside it {int((diff & s).sum())}: "
              f"inside the card's outline too {int((diff & s & card).sum())}, outside the card's outline {int((diff & s & ~card).sum())}; px of the card's outline inside it that do not show the card {int((s & card & ~diff).sum())}")
    if box is None:
        ys, xs = np.where(sil["roll.You.0"] | sil["ashtray"])
        pad = 60
        box = (max(0, xs.min() - pad), max(0, ys.min() - pad), min(W, xs.max() + pad), min(H, ys.max() + pad))
        print(f"SEE {TIER} {SET}: the crop of the strip: px x {box[0]} to {box[2]}, y {box[1]} to {box[3]} of the picture")
    try:
        C = load(tick, "c")
        d2 = (np.abs(B - C).max(axis=2) > THRESH)
        s = sil["roll.You.0" if SET == "deal" else "ashtray"]
        print(f"SEE {TIER} {SET} tick {tick}, the outline's own check for {IDS[0 if SET == 'deal' else 1][1]} (the still with the card away against the still with the card and the thing away): "
              f"px that show the thing {int(d2.sum())}; of them inside the reckoned outline {int((d2 & s).sum())}, outside it {int((d2 & ~s).sum())}; "
              f"px of the reckoned outline that do not show the thing {int((s & ~d2).sum())} of {int(s.sum())}")
    except FileNotFoundError:
        pass
    if STRIP:
        f = f"{D}/{name(tick, 'a')}"
        crops.append(Image.open(f).convert("RGB").crop(box))
        facts.append(dict(tick=tick, still=name(tick, "a"), sha256=hashlib.sha256(open(f, "rb").read()).hexdigest()))
if STRIP:
    w, h = crops[0].size
    gap = 6
    one = Image.new("RGB", (len(crops) * w + (len(crops) - 1) * gap, h), (255, 255, 255))
    for i, c in enumerate(crops): one.paste(c, (i * (w + gap), 0))
    three = Image.new("RGB", (len(crops) * w * 3 + (len(crops) - 1) * gap, h * 3), (255, 255, 255))
    for i, c in enumerate(crops): three.paste(c.resize((w * 3, h * 3), Image.NEAREST), (i * (w * 3 + gap), 0))
    commit = subprocess.check_output(["git", "-C", "/home/user/wt", "rev-parse", "HEAD"]).decode().strip()
    changes = len([l for l in subprocess.check_output(["git", "-C", "/home/user/wt", "status", "--porcelain"]).decode().split("\n") if l])
    for nm, im in ((f"see.{SET}.{TIER}.strip.jpg", one), (f"see.{SET}.{TIER}.strip.3x.jpg", three)):
        out = f"{D}/out/{nm}"
        im.save(out, quality=90)
        json.dump(dict(commitFull=commit, changes=f"{changes}", what="strip of crops of seat stills, left to right by tick", tier=TIER, set=SET, ticks=TICKS,
                       crop=[int(v) for v in box], times=3 if "3x" in nm else 1, stills=facts, tool="see_count2.py", headset="UNKNOWN"), open(out + ".record.json", "w"), indent=1)
        print(f"SEE STRIP {nm}: {im.size[0]}x{im.size[1]}, {len(open(out,'rb').read())} bytes")
