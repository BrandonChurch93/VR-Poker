# The sheet of the mouth's trial (the lead's B5521 (2) 3, Dec 9, 2026; B5379; B4714): the seat's still at afbf2b66
# (the camera's model with its paper standing out) and at aa0649e9 (no paper on the model, a dark mouth on the front
# face), night.later, the camera bought on tick 30, tick 500 (before any snap), both tiers; one null group, one
# picture twice px for px (which tier and which picture by lot); one group laid a second time with its sides
# swapped (which by lot); no question printed; rows by lot; in each row which is A and which is B by lot.
# Key written apart, to the lead alone.
import secrets, json, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 24)
small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
kinds = ["base", "mouth"]
names = {"base": "the print's picture branch, afbf2b66 (the model's own paper stands out of the camera)", "mouth": "the paper's half, aa0649e9 (no paper on the model; a dark mouth 90.1 by 3.1 mm on the front face)"}
tiers = ["rough", "film"]
TICK = 500
W, H, PAD, CAP, TOP = 1360, 765, 12, 40, 110
CUT = (740, 500, 940, 640, 4)
def pic(kind, tier):
    im = Image.open(f"/dev/shm/gp/slot/{kind}.{tier}.t{TICK}.png").convert("RGB")
    assert im.size == (W, H), im.size
    return im
def lot2(): return [0, 1] if secrets.randbelow(2) == 0 else [1, 0]
draws = 0
while True:
    draws += 1
    null_tier = tiers[secrets.randbelow(2)]
    null_kind = secrets.randbelow(2)
    rows = [{"tier": "rough", "ks": lot2()}, {"tier": "film", "ks": lot2()}]
    again = secrets.randbelow(2)
    rows.append({"tier": rows[again]["tier"], "ks": rows[again]["ks"][::-1], "swapped": True})
    rows.append({"tier": null_tier, "ks": [null_kind, null_kind], "null": True})
    for i in range(len(rows) - 1, 0, -1):
        j = secrets.randbelow(i + 1); rows[i], rows[j] = rows[j], rows[i]
    # B4714: drawn again if one kind falls in the same cell in every row.
    if any(all(r["ks"][c] == rows[0]["ks"][c] for r in rows) for c in (0, 1)): continue
    break
x0, y0, x1, y1, z = CUT
cut_h = (y1 - y0) * z
SW = PAD * 3 + W * 2
RH = CAP + H + 8 + cut_h + 38 + PAD
sheet = Image.new("RGB", (SW, TOP + RH * len(rows)), (18, 18, 18))
d = ImageDraw.Draw(sheet)
Y, G = (255, 220, 90), (240, 240, 240)
lines = [
    ("A CARD TABLE SEEN FROM A SEAT, A BOUGHT CAMERA LYING ON THE CLOTH: FOUR GROUPS OF TWO PICTURES. In a group the two pictures are the same moment of the same take on the same tier.", Y),
    ("Which is A and which is B was laid by lot, group by group. Each picture is the whole 1360 by 765 frame, not scaled and not cut. Under each picture is one", Y),
    (f"cut of it, nothing smoothed: its columns {x0} to {x1 - 1}, rows {y0} to {y1 - 1} at four times.", Y),
]
for i, (t, c) in enumerate(lines): d.text((PAD, 10 + i * 30), t, font=small, fill=c)
diff = {}
for tier in tiers:
    a, b = np.asarray(pic("base", tier)).astype(int), np.asarray(pic("mouth", tier)).astype(int)
    df = (a != b).any(axis=2); ys, xs = np.nonzero(df)
    diff[tier] = {"px differing of 1040400": int(df.sum()), "columns": [int(xs.min()), int(xs.max())], "rows": [int(ys.min()), int(ys.max())], "largest step of a channel": int(np.abs(a - b).max())}
key = []
for row, spec in enumerate(rows):
    y = TOP + row * RH
    entry = {"group": row + 1, "tier": spec["tier"], "tick": TICK, "the null group (one picture twice, px for px)": bool(spec.get("null")), "a group laid a second time with its sides swapped": bool(spec.get("swapped"))}
    for col, q in enumerate(spec["ks"]):
        k = kinds[q]
        x = PAD + col * (W + PAD)
        im = pic(k, spec["tier"])
        sheet.paste(im, (x, y + CAP))
        cut = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * z, (y1 - y0) * z), Image.NEAREST)
        sheet.paste(cut, (x, y + CAP + H + 8))
        d.text((x, y + CAP + H + 8 + cut_h + 6), f"Group {row + 1}, picture {'AB'[col]}, cut: columns {x0} to {x1 - 1}, rows {y0} to {y1 - 1} at four times", font=small, fill=(200, 200, 200))
        d.text((x, y + 6), f"Group {row + 1}, picture {'AB'[col]}", font=font, fill=G)
        entry["AB"[col]] = names[k]
    key.append(entry)
for e in key:
    if e["a group laid a second time with its sides swapped"]:
        e["it is the swap of group"] = [f["group"] for f in key if f is not e and f["tier"] == e["tier"] and not f["the null group (one picture twice, px for px)"] and f["A"] == e["B"]][0]
out = "/tmp/fg/sheet7/slot_mouth_07.png"
sheet.save(out)
b = open(out, "rb").read()
json.dump({"sheet": out, "sha256": hashlib.sha256(b).hexdigest(), "drawn": "night.later, seed 1987, the camera bought on tick 30, tick 500 (no snap yet), the page's own still from the seat (eyes), 1360x765; whole frames, not scaled; the cut under each at four times, nearest px; base = /dev/shm/gp/slot/base.<tier>.t500.png drawn on afbf2b661989ffb1e22365b89923ad9d2292e47c, mouth = mouth.<tier>.t500.png drawn on aa0649e90699c970eaccbfaef74c6cabb6a31a07", "lots drawn": draws, "the null group's tier": null_tier, "the null group's picture": kinds[null_kind], "the two builds px against px": diff, "key": key}, open("/tmp/fg/sheet7/sheet7.key.json", "w"), indent=1)
print(sheet.size, len(b), hashlib.sha256(b).hexdigest()); print("lots drawn", draws); print(json.dumps(diff))
