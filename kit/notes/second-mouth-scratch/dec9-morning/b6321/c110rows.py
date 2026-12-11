#!/usr/bin/env python3
# c110rows.py <log>: a read at rest of c110's kept print. For each of the outline's cuts 140 to 190 it hands c103rows.py
# (as pushed, unchanged) a copy of the log in /tmp in which that cut's column list stands under the label 194, and prints
# c103rows.py's own words with the label put back. So every sum is c103rows.py's, and its CHECK at 127 runs each time.
# Makes nothing but the six copies in /tmp, which it removes. Draws nothing. Moves no bar.
import os, re, subprocess, sys

log = open(sys.argv[1], errors='replace').read().split('\n')
tag = '[mouthpage SCRATCH c103 columns] film'
idx = [k for k, l in enumerate(log) if tag in l]
if not idx:
    print('no c103 column line in this log'); sys.exit(1)
ln = log[idx[0]]
headpart, rest = ln.split('): ', 1)
parts = {}
for p in rest.split(' | '):
    k, body = p.split(': ', 1)
    parts[int(k.split()[1])] = body
print('cuts in the log: %s' % ', '.join(str(k) for k in sorted(parts)))
for K in (140, 150, 160, 170, 180, 190):
    if K not in parts:
        print('cut %d is not in the log' % K); continue
    new = list(log)
    new[idx[0]] = headpart + '): cut 127: ' + parts[127] + ' | cut 194: ' + parts[K]
    tmp = '/tmp/l99/c110rows.tmp.%d.log' % K
    open(tmp, 'w').write('\n'.join(new))
    out = subprocess.run([sys.executable, '/tmp/l99/c103rows.py', tmp], capture_output=True, text=True).stdout.split('\n')
    os.remove(tmp)
    print('==== THE OUTLINE AT THE CUT OF %d (c103rows.py; its label 194 put back to %d) ====' % (K, K))
    for l in out:
        if l.startswith('[mouthpage SCRATCH c103]'):
            continue
        l = re.sub(r'\bat 194\b', 'at %d' % K, l)
        l = re.sub(r'cut of 194\b', 'cut of %d' % K, l)
        l = re.sub(r'the 194\b', 'the %d' % K, l)
        print(l)
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
