#!/usr/bin/env python3
# SCRATCH cmp.py <tier> <log> <log> ...: the page rows of each log side by side: pass or red by row, the rows' own line, place by /tmp/s74/place.py's rule
import re,sys,subprocess
tier=sys.argv[1]; logs=sys.argv[2:]
def marks(t): return [(m.group(1), m.group(2)[:58]) for m in re.finditer(r"^\s+(✓|×) %s: (.*)$"%tier, t, re.M)]
T=[open(l).read() for l in logs]; M=[marks(t) for t in T]
print('logs:', ' | '.join(l.split('/')[-1] for l in logs))
for i in range(len(M[0])): print('  '+' '.join(m[i][0] if i<len(m) else '?' for m in M)+'  '+M[0][i][1])
print('  red:', ' | '.join(str(sum(1 for a in m if a[0]=='×'))+' of '+str(len(m)) for m in M))
for l,t in zip(logs,T):
    m=re.search(r"by the node outline, the rows' own: ([^\n]*)",t); print(' ', l.split('/')[-1]+':', m.group(1) if m else 'no line')
    for k in ['taper','corners','steps and points','notches',"outline's px"]:
        m=re.search(r"\[mouthpage\] %s %s[^\n]*"%(tier,k),t)
        if m:
            s=m.group(0); q=re.search(r"(left [0-9.]+ px, right [0-9.]+ px, middle [0-9.]+ px: [0-9.]+ and [0-9.]+)|(outward of its ends [^:]*: [0-9.]+ and [0-9.]+)|(\d+ steps of 3 px or more[^;]*; \d+ low points of 4 columns or fewer)|(\d+ low points along the lower edge)|(: \d+ px in \d+ columns)",s)
            print('     ',k+':', q.group(0) if q else s[40:200])
    print('     ', subprocess.run(['python3','/tmp/s74/place.py',l,tier],capture_output=True,text=True).stdout.strip()[:420])
