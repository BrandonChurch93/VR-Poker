#!/usr/bin/env python3
# c157.py <print limit> <clone> <rev:path> <from line> <to line> <out file under /tmp/l99> <regex>
# A read of one file of the game's tree at a commit, by file alone (git show). No draw, no make. It changes nothing of the tree.
# c118.py cuts each line at 230 chars; the patch's lines of lights.ts are longer. This tool writes the span WHOLE into the out file,
# one source line after another, and where a line holds the two chars backslash-n (a line break inside a shader's text) it breaks
# the line there, each piece marked "<line>.<piece>". To stdout it prints only the pieces that match the regex, each cut at 420 chars,
# up to the print limit, with the count left out, and the count of pieces written.
import re, subprocess, sys, os
LIM = int(sys.argv[1]); clone, spec, a, b, outf, rx = sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6], re.compile(sys.argv[7])
if not outf.startswith('/tmp/l99/'): print('STOPPED: the out file is not under /tmp/l99'); sys.exit(2)
p = subprocess.run(['git', '-C', clone, 'show', spec], capture_output=True, text=True, timeout=20, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'))
if p.returncode != 0: print('STOPPED: git show failed: %s' % p.stderr.strip()[:200]); sys.exit(2)
L = p.stdout.split('\n'); pieces = []
for i in range(a - 1, min(b, len(L))):
    for k, s in enumerate(L[i].split('\\n')): pieces.append('%d.%d: %s' % (i + 1, k, s))
open(outf, 'w').write('\n'.join(pieces) + '\n')
hit = [s for s in pieces if rx.search(s)]
print('%s: %d lines; lines %d to %d written whole to %s as %d pieces; %d match the regex; limit %d' % (spec, len(L), a, b, outf, len(pieces), len(hit), LIM))
for s in hit[:LIM]: print(s[:420])
print('(%d lines left out of %d; limit %d)' % (max(0, len(hit) - LIM), len(hit), LIM))
