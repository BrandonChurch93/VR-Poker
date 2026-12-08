#!/usr/bin/env python3
"""rows.py <log> <tier>: the far frame's rows of a log, one line a tick (a reading aid, not a row)."""
import sys, re
L = open(sys.argv[1]).read().split('\n'); T = sys.argv[2]
for l in L:
    m = re.match(rf"\[fardots\] {T}, (.*?); tick (\d+), line .*?the piece shows at (\d+) px.*?the opening (\d+) px, of it by teeth colours (\d+) px in \d+ pieces and by clause \(b\), within 1 px of the lips' line, (\d+) px in \d+ pieces and by clause \(c\), the slit, (\d+) px in \d+ pieces; dots (\d+): (.*); by the first rule alone \(the largest piece only\) (\d+)$", l)
    if m: print(f"dots t{m[2]}: DOTS {m[8]} | first rule {m[10]} | (a) teeth {m[5]} px, (b) line {m[6]} px, (c) slit {m[7]} px | shows {m[3]}, opening {m[4]} | {m[9][:int(sys.argv[3]) if len(sys.argv) > 3 else 330]} | {m[1][-40:]}")
    m = re.match(rf"\[fardots\] {T}, tick (\d+), beside.*?clause \(b\), within 1 px of the lips' line, (\d+) px in \d+ pieces and by clause \(c\), the slit, (\d+) px in \d+ pieces; dots (\d+):.*by the first rule alone (\d+)$", l)
    if m: print(f"     samples off t{m[1]}: dots {m[4]} | first rule {m[5]} | (b) {m[2]}, (c) {m[3]}")
    m = re.match(rf"\[beforeskin\] {T}, .*?tick (\d+), line E3.04: of (\d+) px where the piece shows, the piece before the skin's front at (\d+) \(near, the skin under 50 mm behind, (\d+) px; far, 50 mm or farther, (\d+) px, no bar; a skin's back between at (\d+) of the \d+\).*with the samples off, of \d+ px: (\d+) \(near, the skin under 50 mm behind, (\d+) px; far, 50 mm or farther, (\d+)", l)
    if m: print(f"before t{m[1]}: NEAR {m[4]} | far {m[5]} | all {m[3]}, a back between {m[6]} | samples off: near {m[8]}, far {m[9]}, all {m[7]}")
    if 'Tests ' in l: print(l.strip())
