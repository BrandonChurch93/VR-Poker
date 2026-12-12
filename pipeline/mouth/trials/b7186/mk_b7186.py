#!/usr/bin/env python3
"""mk_b7186.py: B7186 (3); WORDS_b7186.md pushed first. Writes strip_w_b7186.py beside itself: the game's tip's pipeline/mouth/laugh_strip.py
by content (read by git from the scratch clone's store, nothing checked out) with TWO lines changed, each found exactly once or the maker dies:
the weight of sal_laughLowerRow is the word ROW_W and not 1.0; lowstrip.py is taken from the word TIP_MOUTH (a copy of the tip's pipeline/mouth)."""
import subprocess, hashlib, os
T = '0743e0b4e5e8990add0835022de9bcdd1b7c9ec5'; here = os.path.dirname(os.path.abspath(__file__))
s = subprocess.run(['git', '-C', '/dev/shm/c79', 'show', f'{T}:pipeline/mouth/laugh_strip.py'], check=True, capture_output=True).stdout.decode()
print(f"the tip's laugh_strip.py: {len(s.splitlines())} lines, {len(s.encode())} B, sha256 {hashlib.sha256(s.encode()).hexdigest()[:16]}")
a = "w['sal_laughLowerRow'] = 1.0"; b = "here = os.path.dirname(os.path.abspath(__file__));"
assert s.count(a) == 1, f"the weight's line stands {s.count(a)} times"; assert s.count(b) == 1, f"the folder's line stands {s.count(b)} times"
o = s.replace(a, "w['sal_laughLowerRow'] = float(os.environ['ROW_W'])").replace(b, "here = os.environ['TIP_MOUTH'];")
n = sum(1 for x, y in zip(s.splitlines(), o.splitlines()) if x != y); assert n == 2 and len(s.splitlines()) == len(o.splitlines())
open(os.path.join(here, 'strip_w_b7186.py'), 'w').write(o)
print(f"wrote strip_w_b7186.py: {len(o.splitlines())} lines, {n} lines differ from the tip's, sha256 {hashlib.sha256(o.encode()).hexdigest()[:16]}")
