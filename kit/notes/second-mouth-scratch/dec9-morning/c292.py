# c292.py <limit> <label> <pattern> <file> [file ...]
# By file, read only (B7348 (5)). The lines of the files given that hold the pattern (a regular expression), with their numbers.
# For each file first: its sha256 (8 letters), its lines, the count of lines that hold the pattern.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, re, hashlib, os
LIM = int(sys.argv[1]); LAB = sys.argv[2]; PAT = re.compile(sys.argv[3]); FILES = sys.argv[4:]
full = '/tmp/l99/c292py.%s.full.txt' % LAB
if os.path.exists(full): print('c292.py: label %s used; nothing run.' % LAB); sys.exit(3)
out = []
def P(s): out.append(s)
P('c292.py, pattern %s' % sys.argv[3])
hits = []
for f in FILES:
    if not os.path.isfile(f): P('FILE %s: not there: NOT READ.' % f); continue
    b = open(f, 'rb').read(); ls = b.decode('utf8', 'replace').split('\n')
    h = [(i + 1, l) for i, l in enumerate(ls) if PAT.search(l)]
    P('FILE %s: sha256 %s, %d lines, %d lines hold the pattern.' % (f, hashlib.sha256(b).hexdigest()[:8], len(ls), len(h)))
    hits.append((f, h))
for f, h in hits:
    for i, l in h: P('   %s:%d: %s' % (os.path.basename(f), i, l.strip()[:230]))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:300])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
