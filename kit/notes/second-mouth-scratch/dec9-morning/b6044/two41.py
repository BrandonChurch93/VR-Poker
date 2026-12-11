#!/usr/bin/env python3
"""SCRATCH two41.py (B6071 (4), (6)(a)): reads the sliver outs of paper41.py and prints AT LEAST and AT MOST by end. Words: b6071.words.txt. Reads; writes nothing."""
import re
for who in ('base', 'A20', 'trial'):
    for tick in (71, 100):
        s = open(f'/tmp/l41/sliver.{who}.{tick}.out').read(); row = []
        for end in ('LEFT', 'RIGHT'):
            m = re.search(end + r" \(.*?\): px whose middle is NEAR (\d+); px whose middle is not, with 1 or more of 16 places NEAR: (\d+) \(4 or more of 16: (\d+)\)", s); a, b, c = map(int, m.groups())
            row.append(f"{end.lower()} at least {a + c}, at most {a + b} (middles {a})")
        print(f"{'the copy (the trial as fitted in /tmp)' if who == 'trial' else who}, tick {tick}: " + '; '.join(row))
