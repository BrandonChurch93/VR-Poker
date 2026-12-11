# B6324/B6335: EVERY age of "take the keys" (rough sums): the arm's skin under the felt's top inside the edge, in the rail's band under the rail's top,
# and the joint lower than the felt's top (inside the edge; outside it within 678 mm; beyond). One line a night and form.
import re,os,sys
N=[21,26,28,13,3,7,11,12,14,16,27,29]
def rd(p):
    s=open(p).read(); m=re.search(r'EVERY [^|]*\|\| (.*)',s)
    if not m: return None
    R=[]
    for w in m.group(1).split():
        a,u,r,lo,e,o=w.split(':'); R.append((int(a),int(u),int(r),None if lo=='none' else float(lo),float(e),float(o)))
    return R
def ages(a):
    if not a: return 'none'
    out=[]; s=p=a[0]
    for x in a[1:]+[None]:
        if x is None or x!=p+1: out.append('%d'%s if s==p else '%d to %d'%(s,p)); s=x
        p=x
    return ', '.join(out)
print("| night | form | ages read | skin under the felt's top inside the edge: ages; point-ticks; lowest mm | skin under the rail's top in the band: ages; point-ticks | joint lower than the felt's top INSIDE the edge: ages; lowest mm | joint lower, outside the edge within 678 mm: ages; lowest mm at mm | joint lower beyond 678 mm: ages |")
print('|---|---|---|---|---|---|---|---|')
for n in N:
    for f in ('today','trial'):
        p='/dev/shm/b6324/o/h.%s.rough.seed%d.txt'%(f,n)
        if not os.path.exists(p): continue
        R=rd(p)
        if R is None: print('| %d | %s | NO LINE |'%(n,f)); continue
        R=[x for x in R if x[0]<=84]
        su=[x for x in R if x[1]>0]; sr=[x for x in R if x[2]>0]
        ji=[x for x in R if x[5]<600 and x[4]<0]; jo=[x for x in R if 600<=x[5]<678 and x[4]<0]; jb=[x for x in R if x[5]>=678 and x[4]<0]
        lo=lambda L: ('%.1f'%min(x[4] for x in L)) if L else '-'
        lj=min(jo,key=lambda x:x[4]) if jo else None
        print('| %d | %s | %d to %d | %s; %d; %s | %s; %d | %s; %s | %s; %s | %s |'%(n,f,R[0][0],R[-1][0],ages([x[0] for x in su]),sum(x[1] for x in su),('%.1f'%min(x[3] for x in su)) if su else '-',
          ages([x[0] for x in sr]),sum(x[2] for x in sr),ages([x[0] for x in ji]),lo(ji),ages([x[0] for x in jo]),('%.1f at %.0f'%(lj[4],lj[5])) if lj else '-',ages([x[0] for x in jb])))
