# B6818: the all-digit read beside the forecast. The one rule: a whole step is counted when |fall - the fall of the whole step before| > 2.0 on the float.
import re,os
N=(21,14,16,27,11,26,28,13,29,12,7,3); f='/dev/shm/b6792/f'
OLD={'A':lambda n:'/dev/shm/b6765/oA/l.trial4.seed%d.txt'%n,'C':lambda n:'/dev/shm/b6765/oC/l.trial5.seed%d.txt'%n,'T3':lambda n:'/dev/shm/b6681/o3/l.trial3%s.seed%d.txt'%('' if n in (14,27) else 'b',n)}
def F(tag,n):
    o={}
    for l in open('%s/l.%s.seed%d.txt'%(f,tag,n)):
        m=re.search(r"F age (\d+) tick \d+: the fall with all digits (\S+) \| less the whole step before (\S+) \| over 2.0 on the float (\S+) \| the look's own pitch (\S+) \| plan (\S+)",l)
        if m: o[int(m[1])]=(float(m[2]),float(m[3]),m[4],float(m[5]),m[6])
    return o
def S(path):
    return {int(m[1]):l[l.index('S age'):].rstrip('\n') for l in open(path) for m in [re.search(r"S age (\d+) tick",l)] if m}
out=[]
out.append("| build | nights read | S lines of ages 0 to +88 the same to the letter as the print pushed before | steps over 2.0 on the float, no rounding | of them over by more than 0.000001 | of them over by a hair (0.000001 or less) | the largest hair | held steps (printing 2.00) not over |")
out.append("|---|---|---|---|---|---|---|---|")
det=[]
for tag,nights in (('A',N),('C',N),('T3',(14,16))):
    over=big=hair=under=0; mx=0.0; sm=df=0; names=[]; hairs=[]
    for n in nights:
        o=F(tag,n); new=S('%s/l.%s.seed%d.txt'%(f,tag,n)); old=S(OLD[tag](n))
        for k in old:
            if new.get(k)==old[k]: sm+=1
            else: df+=1; det.append("S LINE DIFFERS %s night %d age +%d"%(tag,n,k))
        for k in sorted(o):
            if k>88 or k==0: continue
            d=abs(o[k][1])
            if d>2.0:
                over+=1
                if d-2.0>1e-6: big+=1; names.append('night %d %+.2f at +%d'%(n,o[k][1],k))
                else: hair+=1; mx=max(mx,d-2.0); hairs.append((n,k,d-2.0))
            elif abs(d-2.0)<0.005: under+=1
    out.append("| %s | %d | %d the same, %d not | %d | %d | %d | %.3e | %d |"%(tag,len(nights),sm,df,over,big,hair,mx,under))
    det.append("%s, over by more than 0.000001: %s"%(tag,'; '.join(names)))
    det.append("%s, over by a hair: %s"%(tag,'; '.join('night %d +%d (%.2e)'%h for h in hairs) or 'none'))
out.append(""); out+=det; out.append("")
out.append("The part's end and after it, nights 14 and 16 (the fall with all digits cut to 6 places / less the step before / the look's own pitch / plan):")
for n in (14,16):
    for tag in ('T3','A','C'):
        o=F(tag,n); out.append("night %d, %s: "%(n,tag)+' | '.join('%+d: %.6f / %+.6f / %.6f / %s'%(k,o[k][0],o[k][1],o[k][3],o[k][4]) for k in (80,84,88,92,96,100) if k in o))
out.append(""); out.append("Ages past +88 on the other nights, steps over 2.0 on the float (not in any count above; the earlier reads ended at +88):")
for tag,nights in (('A',N),('C',N)):
    out.append("%s: "%tag+('; '.join('night %d %+.2f at +%d'%(n,F(tag,n)[k][1],k) for n in nights for k in (92,96,100) if k in F(tag,n) and abs(F(tag,n)[k][1])>2.0) or 'none'))
open('/dev/shm/b6792/p/float.b6818.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))

# the held steps' size on the float: how far from 2.0, by build
out2=["","The held steps (printing 2.00): |difference| less 2.0 on the float, by build and night (least, most; counts over 0, over 1e-6, over 1e-5, over 1e-4, over 1e-3):"]
for tag in ('A','C'):
    allx=[]
    for n in N:
        o=F(tag,n); x=[(abs(o[k][1])-2.0,k) for k in sorted(o) if 0<k<=88 and abs(abs(o[k][1])-2.0)<0.005]
        if x:
            allx+=[v for v,_ in x]
            out2.append("%s night %d: %d held steps, least %+.3e (at +%d), most %+.3e (at +%d)"%(tag,n,len(x),min(x)[0],min(x)[1],max(x)[0],max(x)[1]))
    out2.append("%s all nights: %d held steps; over 0: %d; over 1e-6: %d; over 1e-5: %d; over 1e-4: %d; over 1e-3: %d; the most %+.6f deg; the least %+.6f deg"%(tag,len(allx),sum(v>0 for v in allx),sum(v>1e-6 for v in allx),sum(v>1e-5 for v in allx),sum(v>1e-4 for v in allx),sum(v>1e-3 for v in allx),max(allx),min(allx)))
open('/dev/shm/b6792/p/float.b6818.txt','a').write('\n'.join(out2)+'\n'); print('\n'.join(out2))
