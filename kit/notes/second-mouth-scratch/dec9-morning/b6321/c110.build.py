#!/usr/bin/env python3
# c110.build.py -- B6321 (5): the scratch copy for draw c110. ONE thing changes against c109's copy (c109lay/mp.ts) and
# it is named: the c103 print's cut list 127, 130, 132, 134, 194 becomes 127, 140, 150, 160, 170, 180, 190, 194 (the
# outline's flat white picture, column by column at each cut), with its label. No row, no bar, no fit key, no paint.
# Writes /tmp/l99/c110lay/mp.ts only.
import os
src = open('/tmp/l99/c109lay/mp.ts').read()
def swap(s, a, b):
    assert s.count(a) == 1, a
    return s.replace(a, b)
out = swap(src, "for (const cut of [127, 130, 132, 134, 194]) {", "for (const cut of [127, 140, 150, 160, 170, 180, 190, 194]) {")
out = swap(out, "the outline at the cuts of 127, 130, 132, 134 and 194 of the flat white picture, no bar", "the outline at the cuts of 127, 140, 150, 160, 170, 180, 190 and 194 of the flat white picture, no bar")
os.makedirs('/tmp/l99/c110lay', exist_ok=True)
open('/tmp/l99/c110lay/mp.ts', 'w').write(out)
print('written', len(out))
