"""lip_band_sums.py -- adds up form 2's own printed lines of lip_band.out by groups of bands, to check the sums written by hand at the foot of the
print lip_band. It reads lip_band.out alone. SAID PLAINLY: these same lines ran ONCE at 9:44 PM MT as an unpushed here-document, BEFORE this push:
a slip of mine against my own promise (no sum runs before its push), the third tonight. This file is those lines, pushed after, word for word."""
import re
t = open("/tmp/vh/u2/lip_band.out").read().split("== ")
for blk in t[1:]:
    tier = blk.split(":")[0]; rows = {}
    for ln in blk.split("\n"):
        m = re.match(r"\s+([+-]?\d+) to\s+([+-]?\d+) \|\s+[-\d.]+ \|\s+(\d+) \|\s+[-\d.]+ \| [+-][\d.]+ \|\s+(\d+) \|\s+(\d+)", ln)
        if m: rows[int(m.group(1))] = (int(m.group(3)), int(m.group(4)), int(m.group(5)))
    s = lambda ks: tuple(sum(rows.get(k, (0, 0, 0))[i] for k in ks) for i in range(3))
    print(tier, "over 2..8:", s([2, 4, 6]), "| 0..2:", s([0]), "| under 0..8:", s([-2, -4, -6, -8]), "| under 8..22:", s([-10, -12, -14, -16, -18, -20, -22]))
