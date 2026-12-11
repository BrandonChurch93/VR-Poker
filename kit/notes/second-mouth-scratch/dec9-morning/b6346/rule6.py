#!/usr/bin/env python3
# rule6.py <log>: B6346 (6). Row 1's 33 px (the log's own c102 print) named by the parts' picture under the two rules:
# R over 127 (the branch's test, line 516) and R over 200 (the lay's). Read at rest; draws nothing.
import re, sys
ln = [l for l in open(sys.argv[1], errors='replace').read().split('\n') if '[mouthpage SCRATCH c102] film' in l][0]
px = re.findall(r'(\d+),(\d+): parts (\d+) (\d+) (\d+);', ln)
NM = ['none', 'hollow', 'gums', 'lower teeth', 'tongue', 'another draw', 'upper teeth', 'skin']
def cnt(rcut):
    d = {}
    for p in px:
        k = NM[(4 if int(p[2]) > rcut else 0) + (2 if int(p[3]) > 127 else 0) + (1 if int(p[4]) > 127 else 0)]; d[k] = d.get(k, 0) + 1
    return d
print(len(px), 'R over 127:', cnt(127), 'R over 200:', cnt(200))
