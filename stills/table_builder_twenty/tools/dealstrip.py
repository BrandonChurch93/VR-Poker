# dealstrip.py <tier> <before8> <after8> <format> <out name>: the lead's strip (B5764 (2)): the seat stills of every
# tick from the let go of the first card (4,324) to its landing (4,364), left to right by tick, the row of the
# first tree above and the row of the second below, cropped to the box that holds the drawn card's four corners
# on every tick of both rows (and 40 px round it at 640 wide, scaled with the picture). JPEG q90, no words in
# the picture. Beside it a .record.json naming both full commits, each still's sha256 and the crop.
import sys, re, glob, json, hashlib, subprocess
import numpy as np
from PIL import Image
TIER, BEFORE, AFTER, FORMAT, OUT = sys.argv[1:6]
D = "/home/user/see/strip"
CARD = (0.0635, 0.089)
TICKS = list(range(4324, 4365))
def seen(tree):
    s = {}
    for line in (l for f in sorted(glob.glob(f"{D}/see.draw.{tree}.{TIER}.*.log")) for l in open(f)):
        m = re.match(r"SEEN (\S+): tick (\d+): card\.50 in the mesh \"([^\"]+)\".*matrix (.*)$", line)
        if m: s[int(m.group(2))] = [float(v) for v in m.group(4).split()]
    return s
def project(cam, pts, W, H):
    P = np.array(cam["proj"]).reshape(4, 4).T; V = np.array(cam["inv"]).reshape(4, 4).T; out = []
    for p in pts:
        c = P @ (V @ np.array([p[0], p[1], p[2], 1.0])); out.append(((c[0] / c[3] + 1) / 2 * W, (1 - c[1] / c[3]) / 2 * H))
    return out
name = lambda tree, t: f"{D}/see.scan.tick{t}.a.{tree}.{TIER}.png"
rows, xs, ys, facts, heights = {}, [], [], {}, {}
for tree in (BEFORE, AFTER):
    S = seen(tree); rows[tree] = []; facts[tree] = []; heights[tree] = []
    for t in TICKS:
        f = name(tree, t); im = Image.open(f).convert("RGB"); W, H = im.size
        cam = json.load(open(f + ".camera.json")); M = np.array(S[t]).reshape(4, 4).T
        pts = [(M @ np.array([a * CARD[0] / 2, 0, b * CARD[1] / 2, 1.0]))[:3] for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for x, y in project(cam, pts, W, H): xs.append(x); ys.append(y)
        rows[tree].append(im); heights[tree].append(round(S[t][13] * 1000, 2))
        facts[tree].append(dict(tick=t, still=f.split("/")[-1], sha256=hashlib.sha256(open(f, "rb").read()).hexdigest(), cardDrawnAtMm=[round(S[t][12] * 1000, 2), round(S[t][13] * 1000, 2), round(S[t][14] * 1000, 2)]))
pad = round(40 * W / 640)
box = (max(0, int(min(xs)) - pad), max(0, int(min(ys)) - pad), min(W, int(max(xs)) + pad), min(H, int(max(ys)) + pad))
w, h = box[2] - box[0], box[3] - box[1]; gap = max(2, round(2 * W / 640))
one = Image.new("RGB", (len(TICKS) * w + (len(TICKS) - 1) * gap, 2 * h + gap), (255, 255, 255))
for r, tree in enumerate((BEFORE, AFTER)):
    for i, im in enumerate(rows[tree]): one.paste(im.crop(box), (i * (w + gap), r * (h + gap)))
out = f"{D}/{OUT}"
one.save(out, "JPEG", quality=90)
full = lambda t: subprocess.check_output(["git", "-C", "/home/user/wt", "rev-parse", t]).decode().strip()
json.dump(dict(what="seat stills of every tick from the let go of the first card to its landing, left to right by tick; the upper row drawn from commitUpper, the lower row from commitLower",
               commitUpper=full(BEFORE), changesUpper="0", commitLower=full(AFTER), changesLower="0", tier=TIER, format=FORMAT, night="night.first", seed=3, card="card.50",
               ticks=[TICKS[0], TICKS[-1]], cropPx=list(box), stillPx=[W, H], stripPx=list(one.size), jpegQuality=90, sha256=hashlib.sha256(open(out, "rb").read()).hexdigest(),
               upper=facts[BEFORE], lower=facts[AFTER], tools=["zz_dealseetake.test.ts", "still-file.see.mjs", "seedraw.sh", "dealstrip.py"], headset="UNKNOWN"), open(out + ".record.json", "w"), indent=1)
print(f"STRIP {TIER} {OUT}: {one.size[0]}x{one.size[1]} px, {len(TICKS)} ticks, crop x {box[0]} to {box[2]}, y {box[1]} to {box[3]} of {W}x{H}; bytes {len(open(out,'rb').read())}")
print("STRIP drawn height of the card, mm, upper row: " + " ".join(f"{v:.1f}" for v in heights[BEFORE]))
print("STRIP drawn height of the card, mm, lower row: " + " ".join(f"{v:.1f}" for v in heights[AFTER]))
