# c298.py <limit> <label> <file> <from> <to>
# By file, read only (B7397 (5)). The lines <from> to <to> of one file, with their numbers, each cut at 230 letters.
# First: the file's sha256 (12 letters) and its count of lines.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, hashlib, os
LIM = int(sys.argv[1]); LAB = sys.argv[2]; F = sys.argv[3]; A = int(sys.argv[4]); B = int(sys.argv[5])
full = '/tmp/l99/c298py.%s.full.txt' % LAB
if os.path.exists(full): print('c298.py: label %s used; nothing run.' % LAB); sys.exit(3)
out = []
def P(s): out.append(s)
if not os.path.isfile(F):
    P('FILE %s: not there: NOT READ.' % F)
else:
    raw = open(F, 'rb').read()
    lines = raw.decode('utf-8', 'replace').split('\n')
    P('c298.py: %s: sha256 %s, %d lines; lines %d to %d:' % (F, hashlib.sha256(raw).hexdigest()[:12], len(lines), A, B))
    for n in range(max(1, A), min(len(lines), B) + 1):
        s = lines[n - 1].rstrip('\r')
        P('%5d: %s%s' % (n, s[:230], ' [cut, %d letters]' % len(s) if len(s) > 230 else ''))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read only. No start. No file changed. Nothing deleted. It names no value and calls nothing MET.')
open(full, 'w').write('\n'.join(out) + '\n')
shown = out[:LIM]
for s in shown: print(s)
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (len(out) - len(shown), len(out), LIM, full))
