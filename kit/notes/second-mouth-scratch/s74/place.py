#!/usr/bin/env python3
# SCRATCH place.py <log> <rough|film>: the row's place from the page's own prints: px of the row left and right of a middle line.
# Middle line: midway between the end of one and the start of the other of the two lowest low points of the lower edge (largest y; ties: the two widest), as Report 84.
import re,sys
t=open(sys.argv[1]).read(); k=sys.argv[2]
m=re.search(r"\[mouthpage\] %s notches[^\n]*?(\d+) low points along the lower edge \(([^)]*?); the row stands on x (\d+) to (\d+)"%k,t)
if not m: print("no notches print in",sys.argv[1]); sys.exit(0)
n=int(m.group(1)); L=int(m.group(3)); R=int(m.group(4)); pts=[]
for p in m.group(2).split(';'):
    q=re.search(r"x (\d+)(?: to (\d+))? at y (\d+)",p)
    if q: a=int(q.group(1)); b=int(q.group(2) or a); pts.append((int(q.group(3)),b-a+1,a,b))
pts.sort(key=lambda p:(-p[0],-p[1])); two=sorted(pts[:2],key=lambda p:p[2])
mid=(two[0][3]+two[1][2])/2; one=(pts[0][2]+pts[0][3])/2
c=re.search(r"\[mouthpage\] %s corners[^\n]*?stands on x (\d+) to (\d+)"%k,t)
print(f"{sys.argv[1].split('/')[-1]}: {n} low points; row (node's outline) x {L} to {R}, {R-L+1} columns; two lowest: x {two[0][2]} to {two[0][3]} at y {two[0][0]} and x {two[1][2]} to {two[1][3]} at y {two[1][0]}; middle line x {mid}: left {mid-L} px, right {R-mid} px; by the middle of the one lowest (x {pts[0][2]} to {pts[0][3]}): {one-L} / {R-one}" + (f"; row as lit x {c.group(1)} to {c.group(2)}" if c else ""))
