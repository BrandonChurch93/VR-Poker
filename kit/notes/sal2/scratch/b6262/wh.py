# The hold's and the wrist's place, today against trial (B), at each fourth age (rough): the largest move per night, and the joint's.
import re,math,sys,os
sys.path.insert(0,'/tmp/k/b6220')
from ik import rd as rd0
def rd(p):
    R={}
    for l in open(p):
        m=re.search(r'age (\d+) "[^"]*" S ([^ ]+) E ([^ ]+) W ([^ ]+) H ([^ ]+) ',l)
        if m: R[int(m.group(1))]=[[float(x) for x in g.split(',')] for g in m.groups()[1:]]
    return R
d=lambda a,b: math.sqrt(sum((a[i]-b[i])**2 for i in range(3)))
print('| night | hold: largest move, mm (age) | wrist: largest move, mm (age) | shoulder: largest move | joint: largest move, mm (age) | ages where the joint moved over 0.05 mm | joint lowest inside edge today -> trial |')
print('|---|---|---|---|---|---|---|')
for n in [21,26,28,13,3,7,11,12,14,16,27,29]:
    p='/dev/shm/b6314/o/h.trial.rough.seed%d.txt'%n
    if not os.path.exists(p): continue
    T=rd(p); T0=rd0(n); A=[a for a in sorted(T) if a in T0 and a<=84]
    mx=lambda k: max((d(T[a][k],T0[a][k]),a) for a in A)
    lo=lambda X: min((X[a][1][1]-740,a) for a in A if a>0 and math.hypot(X[a][1][0],X[a][1][2])<600)
    mv=[a for a in A if d(T[a][1],T0[a][1])>0.05]
    print('| %d | %.1f (%d) | %.1f (%d) | %.1f | %.1f (%d) | %s | %.1f (%d) -> %.1f (%d) |'%(n,*mx(3),*mx(2),mx(0)[0],*mx(1),', '.join(map(str,mv)) or 'none',*lo(T0),*lo(T)))
