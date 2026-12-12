# B6795 (1), by file, no run: one counting rule for the three trials. The unit prints hold the head's fall to two decimals, so the float is not in any
# file. The one rule here: a whole step is counted when the difference of the two printed falls is over 2.00 (exact decimal sum, no tolerance).
# A step whose printed difference is 1.99, 2.00 or 2.01 is listed apart: the print cannot say on which side of 2.0 its float lies.
# B6795 (3): the part's end, ages +76 to +88 (the reader ends at +88), the fall by the print, nights 14 and 16.
import re
from decimal import Decimal as D
F={14:'b6681/o3/l.trial3.seed14.txt',27:'b6681/o3/l.trial3.seed27.txt'}
for n in (11,16,26,21,28,13,29): F[n]='b6681/o3/l.trial3b.seed%d.txt'%n
for n in (12,7,3): F[n]='b6758/o3/l.trial3c.seed%d.txt'%n
N=(14,27,11,16,26,21,28,13,29,12,7,3)
def rd(f):
    o={}
    for l in open(f):
        m=re.search(r"S age (-?\d+) tick \d+: .*?the head's fall ([\d.-]+) \(step ([\d.-]+)\), the face's pitch ([\d.-]+)",l)
        if m: o[int(m[1])]=(D(m[2]),m[3],m[4])
    return o
B=[('third ff957454',lambda n:'/dev/shm/'+F[n]),('A 55460d3f',lambda n:'/dev/shm/b6765/oA/l.trial4.seed%d.txt'%n),('C 33cc73f1',lambda n:'/dev/shm/b6765/oC/l.trial5.seed%d.txt'%n)]
print("| build | counted before (my two rules) | one rule: printed difference over 2.00 | of them inside the reach (+4 to +84) | of them the head's own turn (+88) | steps printing a difference of 1.99, 2.00 or 2.01 (undecided on the float) |")
print("|---|---|---|---|---|---|")
und={}
for (t,f),old in zip(B,(31,12,10)):
    c=r=h=0; u=[]
    for n in N:
        o=rd(f(n)); ks=sorted(o)
        for p,k in zip(ks,ks[1:]):
            d=abs(o[k][0]-o[p][0])
            if d>D('2.00'):
                c+=1
                if k<=84: r+=1
                else: h+=1
            if D('1.99')<=d<=D('2.01'): u.append((n,k,o[k][0]-o[p][0]))
    und[t]=u
    print("| %s | %d | %d | %d | %d | %d (of them printing 2.01: %d, 2.00: %d, 1.99: %d) |"%(t,old,c,r,h,len(u),sum(1 for x in u if abs(x[2])==D('2.01')),sum(1 for x in u if abs(x[2])==D('2.00')),sum(1 for x in u if abs(x[2])==D('1.99'))))
for t,u in und.items():
    by={}
    for n,k,d in u: by.setdefault(n,[]).append('%+d (%+.2f)'%(k,d))
    print("undecided,",t+":",'; '.join('night %d: %s'%(n,', '.join(v)) for n,v in by.items()) or 'none')
print()
print("The part's end by the unit print (fall / the reader's own step column / the face's pitch); the reader ends at +88, so +92 is NOT READ:")
for n in (14,16):
    for t,f in B:
        o=rd(f(n)); print("night %d, %s: "%(n,t)+' | '.join('%+d: %s / %s / %s'%(k,o[k][0],o[k][1],o[k][2]) for k in (76,80,84,88)))
