# B6365 (3): the lift after keysHandOver, today beside the floor: DRAWN less AIM (the aim is the same in both: the plan's place), up, mm.
import re,math
def rd(p,pat):
    R={}
    for l in open(p):
        m=re.search(pat,l)
        if m: R[int(m.group(1))]=m.groups()[1:]
    return R
v=lambda g:[float(x) for x in g.split(',')]
print("| night | age | today: DRAWN over the AIM, mm | floor: DRAWN over the AIM, mm | floor less today | today: joint over felt, mm (out, mm) | floor: joint over felt | today: wrist side bend, deg | floor | today: wrist flex, deg | floor |")
print('|---|---|---|---|---|---|---|---|---|---|---|')
P=r'age (\d+) "[^"]*" S [^ ]+ E [^ ]+ W [^ ]+ H ([^ ]+) .*wrist flex ([-\d.]+) dev ([-\d.]+).*elbow ([-\d.]+) over ([-\d.]+) out'
for n in (21,13):
    K=rd('/dev/shm/b6365/o/h.p.seed%d.txt'%n,r'age (\d+) KHO aim ([^ ]+) base')
    F=rd('/dev/shm/b6365/o/h.p.seed%d.txt'%n,P); T=rd('/dev/shm/b6262/o/t.today.rough.%d.log'%n,P)
    for a in range(12,65,4):
        if a in K and a in F and a in T:
            aim=v(K[a][0]); f=v(F[a][0]); t=v(T[a][0])
            print('| %d | %d | %+.1f | %+.1f | %+.1f | %s (%s) | %s | %s | %s | %s | %s |'%(n,a,t[1]-aim[1],f[1]-aim[1],f[1]-t[1],T[a][3],T[a][4],F[a][3],T[a][2],F[a][2],T[a][1],F[a][1]))
