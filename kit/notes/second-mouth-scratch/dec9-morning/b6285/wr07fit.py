#!/usr/bin/env python3
# wr07fit.py <base fit> <out fit>: writes a copy of the fit in /tmp with ONE number changed and nothing else:
# upperRowWideIn.film.mouthSmileRight 1.19 -> 1.07 (his right, the picture's left; the mirror of w13's one step).
# It checks by json that no other value differs. It opens nothing of the clone.
import json, sys

s = open(sys.argv[1]).read()
k = s.index('"upperRowWideIn"')
f = s.index('"film"', k)
r = s.index('"rough"', f)
old = '"mouthSmileRight": 1.19'
j = s.index(old, f)
assert j < r, "the film block holds no such line"
t = s[:j] + '"mouthSmileRight": 1.07' + s[j + len(old):]
a, b = json.loads(s), json.loads(t)
assert b["upperRowWideIn"]["film"] == {"mouthSmileLeft": 1.19, "mouthSmileRight": 1.07}, b["upperRowWideIn"]["film"]
b2 = json.loads(t)
b2["upperRowWideIn"]["film"]["mouthSmileRight"] = 1.19
assert a == b2, "another value differs"
assert sum(1 for x, y in zip(s.split('\n'), t.split('\n')) if x != y) == 1 and len(s) == len(t)
open(sys.argv[2], 'w').write(t)
print("the fit's one change: upperRowWideIn.film.mouthSmileRight 1.19 -> 1.07; 1 line differs; every other value the same by json")
