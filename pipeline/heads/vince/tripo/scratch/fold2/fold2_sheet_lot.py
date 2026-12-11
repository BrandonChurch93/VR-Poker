#!/usr/bin/env python3
"""fold2_sheet_lot.py <lot.json> <seal.txt>: the lot of the blind sheet of fold2_sheet_words.txt, drawn by os.urandom BEFORE any still
exists. 6 pairs (the laugh C6.21 at ticks 18, 60, 70 x close, seat), in each the side of the trial by lot; one row that shows one of
the 6 again with its sides changed; one row with the same picture twice (pose, camera and film by lot); the 8 rows' order by lot.
The lot is drawn again while all 6 pairs carry the trial on one side (the count of draws is kept). The lot's file carries 32 bytes of
salt and is NOT pushed; the seal (its sha256, its bytes, the clock) is. Refuses to write over a lot that exists."""
import sys, os, json, hashlib, subprocess
LOT, SEAL = sys.argv[1], sys.argv[2]
assert not os.path.exists(LOT) and not os.path.exists(SEAL), "a lot exists; it is not drawn twice"
KINDS = ["%s, tick %d" % (v, t) for t in (18, 60, 70) for v in ("close", "seat")]
def rnd(n):
    while True:
        b = os.urandom(1)[0]
        if b < 256 - 256 % n: return b % n
def shuffle(a):
    a = list(a)
    for i in range(len(a) - 1, 0, -1):
        j = rnd(i + 1); a[i], a[j] = a[j], a[i]
    return a
two = ("trial", "tip"); draws = 0
while True:
    draws += 1; pairs = []
    for k in KINDS:
        a = rnd(2); pairs.append({"kind": k, "L": two[a], "R": two[1 - a]})
    again = pairs[rnd(len(pairs))]
    extra = [{"kind": again["kind"], "L": again["R"], "R": again["L"], "sidesChanged": True}]
    extra.append({"kind": KINDS[rnd(len(KINDS))], "L": None, "R": None, "null": True}); extra[1]["L"] = extra[1]["R"] = two[rnd(2)]
    rows = shuffle(pairs + extra)
    if len({r["L"] for r in pairs}) == 2: break
clock = subprocess.run(["date", "+%-I:%M:%S %p"], env={"TZ": "America/Boise", "PATH": os.environ["PATH"]}, capture_output=True, text=True).stdout.strip()
b = json.dumps({"sheet": "fold2_sheet_1", "drawnAt": clock + " MT", "lotDraws": draws, "salt": os.urandom(32).hex(), "rows": rows}, indent=1).encode()
open(LOT, "wb").write(b)
open(SEAL, "w").write("fold2_sheet_lot_seal.txt -- the seal of the lot of fold2_sheet_1 (fold2_sheet_words.txt). The lot was drawn by fold2_sheet_lot.py at %s MT,\nDec 11, 2026, before any still of the sheet exists. The lot's file is not pushed (B5156); it goes to /root alone with the key.\nthe lot's file: %d B, sha256 %s\nrows %d; draws of the lot %d\n" % (clock, len(b), hashlib.sha256(b).hexdigest(), len(rows), draws))
print("lot written: %d B; seal written; rows %d; draws %d; %s MT" % (len(b), len(rows), draws, clock))
