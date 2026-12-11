# B6352 (3): how far the hold stands from where today's join has it, per fourth age (rough): the largest, and at ages 24, 28, 44.
import re,math,sys,os
sys.path.insert(0,'/tmp/k/b6220')
from ik import rd as rd0
def rd(p):
    R={}
    for l in open(p):
        m=re.search(r'age (\d+) "[^"]*" S ([^ ]+) E ([^ ]+) W ([^ ]+) H ([^ ]+) ',l)
        if m: R[int(m.group(1))]=[[float(x) for x in g.split(',')] for g in m.groups()[1:]]
    return R
print("| night | form | hold from today's: largest, mm (age) | at age 24 | at age 28 (the touch) | at age 44 | ages over 0.5 mm | wrist from today's: largest (age) | joint's lowest inside the edge, mm over the felt (age) |")
print('|---|---|---|---|---|---|---|---|---|')
for n in (21,13):
    T0=rd0(n)
    for lab,p in (('floor, 3 turns (trial 3e8aa419)','/dev/shm/b6324/o/h.trial.rough.seed%d.txt'%n),('floor, 6 turns','/dev/shm/b6352/o/h.f6.seed%d.txt'%n),('floor, 12 turns','/dev/shm/b6352/o/h.f12.seed%d.txt'%n),("today's keys.ts, 12 turns of the arm alone",'/dev/shm/b6352/o/h.t12.seed%d.txt'%n)):
        if not os.path.exists(p): continue
        T=rd(p); A=[a for a in sorted(T) if a in T0 and a<=84]
        if not A: print('| %d | %s | NO LINES |'%(n,lab)); continue
        dh={a:math.dist(T[a][3],T0[a][3]) for a in A}; dw={a:math.dist(T[a][2],T0[a][2]) for a in A}
        mh=max(A,key=lambda a:dh[a]); mw=max(A,key=lambda a:dw[a])
        ins=[(T[a][1][1]-740,a) for a in A if a>0 and math.hypot(T[a][1][0],T[a][1][2])<600]; lo=min(ins) if ins else (float('nan'),-1)
        print('| %d | %s | %.1f (%d) | %.1f | %.1f | %.1f | %s | %.1f (%d) | %.1f (%d) |'%(n,lab,dh[mh],mh,dh.get(24,-1),dh.get(28,-1),dh.get(44,-1),', '.join(str(a) for a in A if dh[a]>0.5) or 'none',dw[mw],mw,lo[0],lo[1]))
