# B6792 (2): the steps over 2.0 deg of the head's fall on twelve nights, third trial / A / C, with the head's own turn after the reach (age +88: no keys' plan
# stands there nor at the step before on the third trial and on A) in a column of its own, so the reach's count (ages +4 to +84) reads without it.
# Read from the unit prints already pushed (no run). A step counts as over above 2.0 on the third trial, above 2.005 on A and C (the print rounds to 0.01).
import re
F={14:'b6681/o3/l.trial3.seed14.txt',27:'b6681/o3/l.trial3.seed27.txt'}
for n in (11,16,26,21,28,13,29): F[n]='b6681/o3/l.trial3b.seed%d.txt'%n
for n in (12,7,3): F[n]='b6758/o3/l.trial3c.seed%d.txt'%n
def rd(f):
    o={}
    for l in open(f):
        m=re.search(r"S age (-?\d+) tick \d+: .*?the head's fall ([\d.-]+) \(step",l)
        if m: o[int(m[1])]=float(m[2])
    return o
def over(o,lim):
    ks=sorted(o); r=[]
    for p,k in zip(ks,ks[1:]):
        d=o[k]-o[p]
        if abs(d)>lim: r.append((k,d))
    return r
B=[('third ff957454',lambda n:'/dev/shm/'+F[n],2.0),('A 55460d3f',lambda n:'/dev/shm/b6765/oA/l.trial4.seed%d.txt'%n,2.005),('C 33cc73f1',lambda n:'/dev/shm/b6765/oC/l.trial5.seed%d.txt'%n,2.005)]
print("| night | the reach (+4 to +84), steps over 2.0: third / A / C | A: which | C: which | the head's own turn after the reach (+88), over 2.0: third / A / C | that step: third / A / C | all: third / A / C |")
print("|---|---|---|---|---|---|---|")
tr=[0,0,0]; th=[0,0,0]; ages=set()
for n in (14,27,11,16,26,21,28,13,29,12,7,3):
    R=[];Hh=[];S=[]
    for i,(t,f,lim) in enumerate(B):
        o=rd(f(n)); ages.add((min(o),max(o),len(o))); ov=over(o,lim)
        r=[x for x in ov if x[0]<=84]; h=[x for x in ov if x[0]>84]
        R.append(r); Hh.append(h); S.append(o[88]-o[84]); tr[i]+=len(r); th[i]+=len(h)
    w=lambda r: ', '.join('%+.2f at %+d'%(d,k) for k,d in r) or 'none'
    print("| %d | %d / %d / %d | %s | %s | %d / %d / %d | %+.2f / %+.2f / %+.2f | %d / %d / %d |"%(n,len(R[0]),len(R[1]),len(R[2]),w(R[1]),w(R[2]),len(Hh[0]),len(Hh[1]),len(Hh[2]),S[0],S[1],S[2],len(R[0])+len(Hh[0]),len(R[1])+len(Hh[1]),len(R[2])+len(Hh[2])))
print("| all | %d / %d / %d | | | %d / %d / %d | | %d / %d / %d |"%(tr[0],tr[1],tr[2],th[0],th[1],th[2],tr[0]+th[0],tr[1]+th[1],tr[2]+th[2]))
print("ages read (first, last, count):",sorted(ages))
