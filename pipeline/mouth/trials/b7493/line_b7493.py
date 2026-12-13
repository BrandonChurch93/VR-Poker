#!/usr/bin/env python3
"""line_b7493.py <the pair's lights.ts> <the scratch copy's lights.ts> (B7493 (4); WORDS_b7493.md pushed first; pushed before it runs).
Writes the scratch copy's lights.ts as the pair's with ONE line changed, 1494: the multiply's number 0.11 becomes a choice read when the program is made:
"1.0" where the mark __b7493one is set, else "0.11". No other line. Writes nowhere but the named scratch file."""
import hashlib, sys
src, dst = sys.argv[1], sys.argv[2]; assert dst.startswith('/tmp/b7419/src/world/'), dst
L = open(src).read().split('\n')
OLD = 'float vmScale = mix(1.0, 0.11, step(0.99, vMouthInside));'
NEW = 'float vmScale = mix(1.0, ${(globalThis as unknown as { __b7493one?: boolean }).__b7493one === true ? "1.0" : "0.11"}, step(0.99, vMouthInside));'
hits = [i + 1 for i, l in enumerate(L) if OLD in l]; assert hits == [1494], hits; assert L[1493].count(OLD) == 1
L[1493] = L[1493].replace(OLD, NEW); open(dst, 'w').write('\n'.join(L))
sh = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
print(f"the pair's lights.ts: {len(L)} lines, sha256 {sh(src)}; line 1494 changed alone; written {dst}, sha256 {sh(dst)}")
