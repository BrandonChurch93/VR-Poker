# SCRATCH c118.py: a read of one file of the game's tree at a commit, by file alone. No draw, no make.
# args: <clone> <rev:path> <regex> <context lines> <print limit> [<from line> <to line>]
# Prints the lines that match the regex (and the context lines round them), numbered, each cut at 230 chars,
# up to the print limit, and the count of lines left out. With from/to it prints that span whole (regex still marks).
import re, subprocess, sys, os
clone, spec, rx, ctx, lim = sys.argv[1], sys.argv[2], re.compile(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
span = (int(sys.argv[6]), int(sys.argv[7])) if len(sys.argv) > 7 else None
env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
p = subprocess.run(['git', '-C', clone, 'show', spec], capture_output=True, text=True, timeout=20, env=env)
if p.returncode != 0:
    print('STOPPED: git show failed: %s' % p.stderr.strip()[:200]); sys.exit(2)
lines = p.stdout.split('\n')
hit = [i for i, l in enumerate(lines) if rx.search(l)]
if span:
    want = list(range(span[0] - 1, min(span[1], len(lines))))
else:
    s = set()
    for i in hit:
        for j in range(max(0, i - ctx), min(len(lines), i + ctx + 1)): s.add(j)
    want = sorted(s)
print('%s: %d lines; %d match the regex; %d lines to print; limit %d' % (spec, len(lines), len(hit), len(want), lim))
hs = set(hit); prev = None; n = 0
for i in want:
    if n >= lim: break
    if prev is not None and i != prev + 1: print('   ..')
    print('%s%4d: %s' % ('*' if i in hs else ' ', i + 1, lines[i][:230])); prev = i; n += 1
print('lines left out: %d' % (len(want) - n))
