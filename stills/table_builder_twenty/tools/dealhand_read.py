# dealhand_read.py <draw log> <dump of that tree and seed> [px <dir> <tree tag> <tier>]: bar D8 (dealhand.bar.words.txt)
# from the HAND lines of still-file.hand.mjs. The player's dealt cards and their ways come from the no-browser
# dump (zz_dealdump): a card whose last going tick is drawn nearer the player than z = 300 mm; let go = the tick
# before its first going tick, landing = the tick after its last. (a) through, (b) under at rest, and beside them
# the ticks with a face above only. With "px": (c) on the landing tick from the still as it is, the still with
# the card away and the faces as the camera sees them (.hand.json).
import sys, re, json
import numpy as np
from PIL import Image, ImageDraw
log, dump = sys.argv[1], sys.argv[2]
ways = {}
for l in open(dump):
    w = l.split()
    if len(w) < 16 or w[2] != 'goes' or w[4] != 'deal' or int(w[0]) > 5300: continue
    ways.setdefault(w[1], []).append((int(w[0]), float(w[7])))
mine = {c: (v[0][0] - 1, v[-1][0] + 1) for c, v in ways.items() if v[-1][1] > 300}
rows = {}
for l in open(log):
    m = re.match(r"HAND see\.scan\.tick(\d+)\.a\.\S+: tick \d+: (\S+) drawn at \(([-\d.]+), ([-\d.]+), ([-\d.]+)\) mm: (left|right): points with a face above (\d+), with a face above and a face below (\d+), the nearest face above (\S+)", l)
    if m: rows[(int(m.group(1)), m.group(2), m.group(6))] = (int(m.group(7)), int(m.group(8)), m.group(9), float(m.group(4)))
print(f"D8 from {log.split('/')[-1]}: the player's dealt cards and their ways (let go to landing): " + "; ".join(f"{c} {a} to {b}" for c, (a, b) in sorted(mine.items(), key=lambda kv: kv[1])))
for side in ('left', 'right'):
    tot_through = tot_under = 0
    for c, (a, b) in sorted(mine.items(), key=lambda kv: kv[1]):
        got = [(t, rows.get((t, c, side))) for t in range(a, b + 1)]
        miss = [t for t, r in got if r is None]
        thr = [(t, r) for t, r in got if r and r[1] > 0]
        above = [(t, r) for t, r in got if r and r[0] > 0 and t < b]
        land = rows.get((b, c, side))
        tot_through += len(thr); tot_under += 1 if land and land[0] > 0 else 0
        print(f"D8 {side} hand, {c}: ticks read {len(got) - len(miss)} of {len(got)}{' (not read: ' + str(miss[0]) + ' to ' + str(miss[-1]) + ')' if miss else ''}; (a) ticks with a point between faces {len(thr)}" + (f" (ticks {thr[0][0]} to {thr[-1][0]}, most points {max(r[1] for _, r in thr)})" if thr else "") +
              f"; ticks before the landing with a face above a point {len(above)}" + (f" (ticks {above[0][0]} to {above[-1][0]}, most points {max(r[0] for _, r in above)})" if above else "") +
              f"; (b) on the landing tick {b}: points with a face above {land[0] if land else 'not read'} of 9" + (f", the nearest {land[2]} mm above, the card at {land[3]:.2f} mm" if land and land[0] else ""))
    print(f"D8 {side} hand SUM: (a) card-ticks with a point between faces {tot_through}; (b) cards of {len(mine)} that land with a face above a point {tot_under}")
if len(sys.argv) > 3 and sys.argv[3] == 'px':
    D, TAG, TIER = sys.argv[4], sys.argv[5], sys.argv[6]
    CARD = (0.0635, 0.089)
    for c, (a, b) in sorted(mine.items(), key=lambda kv: kv[1]):
        fa, fb = f"{D}/see.scan.tick{b}.a.{TAG}.{TIER}.png", f"{D}/see.scan.tick{b}.b.{TAG}.{TIER}.png"
        try: A = np.array(Image.open(fa).convert("RGB"), dtype=np.int16); B = np.array(Image.open(fb).convert("RGB"), dtype=np.int16)
        except FileNotFoundError: print(f"D8 (c) {TIER} {c}: no stills of tick {b}"); continue
        H, W = A.shape[:2]
        j = json.load(open(fa + ".hand.json"))
        P = np.array(j["cam"]["proj"]).reshape(4, 4).T; V = np.array(j["cam"]["inv"]).reshape(4, 4).T
        M = np.array(j["cards"][c]["m"]).reshape(4, 4).T
        pts = []
        for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            q = P @ (V @ (M @ np.array([x * CARD[0] / 2, 0, z * CARD[1] / 2, 1.0]))); pts.append(((q[0] / q[3] + 1) / 2 * W, (1 - q[1] / q[3]) / 2 * H))
        im = Image.new("1", (W, H), 0); ImageDraw.Draw(im).polygon(pts, fill=1); card = np.array(im, dtype=bool)
        shows = np.abs(A - B).max(axis=2) > 8
        out = [f"D8 (c) {TIER} {W}x{H} {c}, landing tick {b}: the card's outline {int(card.sum())} px; px of it that show the card {int((card & shows).sum())}; that do not {int((card & ~shows).sum())}"]
        for side in ('left', 'right'):
            f = j["seen"].get(side)
            if not f: continue
            hm = Image.new("1", (W, H), 0); d = ImageDraw.Draw(hm)
            for i in range(0, len(f), 9):
                if f[i + 2] <= 0 or f[i + 5] <= 0 or f[i + 8] <= 0: continue
                d.polygon([((f[i + k] + 1) / 2 * W, (1 - f[i + k + 1]) / 2 * H) for k in (0, 3, 6)], fill=1)
            hand = np.array(hm, dtype=bool)
            out.append(f"inside the {side} hand's and sleeve's outline {int((card & hand).sum())} px, of them not showing the card (px of the card the {side} hand covers) {int((card & hand & ~shows).sum())}, showing it {int((card & hand & shows).sum())}")
        print("; ".join(out))
