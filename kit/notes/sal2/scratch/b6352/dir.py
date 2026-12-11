import re,math,sys
sys.path.insert(0,'/tmp/k/b6220')
from ik import rd as rd0
def rd(p):
    R={}
    for l in open(p):
        m=re.search(r'age (\d+) "[^"]*" S ([^ ]+) E ([^ ]+) W ([^ ]+) H ([^ ]+) \| hand lowest ([-\d.]+) over felt.*wrist flex ([-\d.]+) dev ([-\d.]+).*keys ([^ ]+) ',l)
        if m: R[int(m.group(1))]=[[float(x) for x in g.split(',')] for g in (m.group(5),m.group(9))]+[float(m.group(6)),float(m.group(7)),float(m.group(8))]
    return R
import glob,os
def today(n):
    for p in ('/dev/shm/b6262/o/t.today.rough.%d.log'%n,'/dev/shm/b6262/h/t.rough.%d.log'%n,'/dev/shm/b6324/o/h.today.rough.seed%d.txt'%n):
        if os.path.exists(p):
            R=rd(p)
            if R: return R,p
    return {},None
print('| night | age | hold on the floor less today: x, y (up), z mm | hand lowest over felt: today -> floor 12 | wrist flex: today -> floor | wrist dev: today -> floor | hold over the keys (y): today -> floor |')
print('|---|---|---|---|---|---|---|')
for n in (21,13):
    T0,p0=today(n); T=rd('/dev/shm/b6352/o/h.f12.seed%d.txt'%n)
    for a in (12,20,24,28,32,36,40,44):
        if a in T and a in T0:
            h,k,lo,fl,dv=T[a]; h0,k0,lo0,fl0,dv0=T0[a]
            print('| %d | %d | %+.1f, %+.1f, %+.1f | %.1f -> %.1f | %.1f -> %.1f | %.1f -> %.1f | %.1f -> %.1f |'%(n,a,h[0]-h0[0],h[1]-h0[1],h[2]-h0[2],lo0,lo,fl0,fl,dv0,dv,h0[1]-k0[1],h[1]-k[1]))
    print('today from',p0)
