# B6897: the all-digit read of the hair trial (tag H, 443fbe65) beside its forecast and beside C's all-digit print. The rule: |fall - fall of the whole step before| > 2.0 on the float.
import re
N=(21,14,16,27,11,26,28,13,29,12,7,3); f='/dev/shm/b6792/f'
def F(tag,n):
    o={}
    for l in open('%s/l.%s.seed%d.txt'%(f,tag,n)):
        m=re.search(r"F age (\d+) tick \d+: the fall with all digits (\S+) \| less the whole step before (\S+) \| over 2.0 on the float (\S+) \| the look's own pitch (\S+) \| plan (\S+)",l)
        if m: o[int(m[1])]=(float(m[2]),float(m[3]),m[4],float(m[5]),m[6])
    return o
def S(tag,n):
    return {int(m[1]):l[l.index('S age'):].rstrip('\n') for l in open('%s/l.%s.seed%d.txt'%(f,tag,n)) for m in [re.search(r"S age (\d+) tick",l)] if m}
PARTS=("lean","spine_1 turns","the chest turns","the trunk under the neck pitches","the head's fall","the face's pitch","the head bone moves","the hold's step","the hold from the plan's place","the place from the rest shoulder")
def parts(line):
    o={}
    for p in PARTS:
        m=re.search(re.escape(p)+r" (-?[\d.]+)",line)
        if m: o[p]=float(m[1])
    m=re.search(r"\(step (-?[\d.]+)\)",line)
    if m: o["(step) column"]=float(m[1])
    return o
out=[]
for tag in ('C','H'):
    over=[];held=[];runs=0
    for n in N:
        o=F(tag,n); runs+=1
        for k in sorted(o):
            if k==0 or k>88: continue
            d=abs(o[k][1])
            if d>2.0: over.append((n,k,o[k][1]))
            c=2.0 if tag=='C' else 1.9985
            if abs(d-c)<0.0005: held.append((d,n,k))
    out.append("%s: nights read %d; steps over 2.0 on the float, ages +4 to +88: %d; without the +88 steps: %d"%(tag,runs,len(over),sum(1 for x in over if x[1]!=88)))
    if tag=='H': out.append("H, the steps over 2.0 by name: "+'; '.join('night %d %+.6f at +%d'%(n,v,k) for n,k,v in over))
    if held: out.append("%s: held steps (within 0.0005 of %s): %d; the least %.6f (night %d +%d); the most %.6f (night %d +%d); over 2.0: %d"%(tag,'2.0' if tag=='C' else '1.9985',len(held),min(held)[0],min(held)[1],min(held)[2],max(held)[0],max(held)[1],max(held)[2],sum(1 for h in held if h[0]>2.0)))
out.append("")
out.append("H, steps between 1.9990 and 2.0 or between 1.5 and 1.998 (near the hold, not held): "+('; '.join('night %d %+.6f at +%d'%(n,F('H',n)[k][1],k) for n in N for k in sorted(F('H',n)) if 0<k<=88 and (1.9990<=abs(F('H',n)[k][1])<=2.0 or 1.5<abs(F('H',n)[k][1])<1.998)) or 'none'))
out.append("")
out.append("The steps at +16 and +88, H beside C (less the whole step before, 6 places):")
for k in (16,88):
    out.append("+%d: "%k+'; '.join('night %d H %+.6f C %+.6f'%(n,F('H',n)[k][1],F('C',n)[k][1]) for n in N if abs(F('C',n)[k][1])>2.0 or abs(F('H',n)[k][1])>2.0))
out.append("")
out.append("The part's end and after it, nights 14 and 16 (the fall, 6 places / less the step before / the look's own pitch / plan):")
for n in (14,16):
    for tag in ('C','H'):
        o=F(tag,n); out.append("night %d, %s: "%(n,tag)+' | '.join('%+d: %.6f / %+.6f / %.6f / %s'%(k,o[k][0],o[k][1],o[k][3],o[k][4]) for k in (80,84,88,92,96,100) if k in o))
out.append("")
for tag in ('C','H'):
    out.append("Past +88, steps over 2.0 on the float, %s: "%tag+('; '.join('night %d %+.2f at +%d'%(n,F(tag,n)[k][1],k) for n in N for k in (92,96,100) if k in F(tag,n) and abs(F(tag,n)[k][1])>2.0) or 'none'))
out.append("")
out.append("The fall at the touch (+28) and at the let-go (+56), H / C, 6 places: "+'; '.join('night %d +28 %.6f / %.6f, +56 %.6f / %.6f'%(n,F('H',n)[28][0],F('C',n)[28][0],F('H',n)[56][0],F('C',n)[56][0]) for n in N))
out.append("")
out.append("S lines, H beside C's all-digit print, ages 0 to +100, by night: lines the same to the letter / not; and over all nights the widest parting by column:")
wid={}
for n in N:
    a=S('H',n); b=S('C',n); sm=df=0; first=None
    for k in sorted(b):
        if a.get(k)==b[k]: sm+=1
        else:
            df+=1; first=k if first is None else first
            pa=parts(a.get(k,'')); pb=parts(b[k])
            for p in pb:
                d=abs(pa.get(p,float('nan'))-pb[p])
                if d>0 and d>wid.get(p,(0,))[0]: wid[p]=(d,n,k)
    out.append("night %d: %d the same, %d not%s; F lines' fall the same to all digits on %d of %d"%(n,sm,df,'' if first is None else ' (the first at +%d)'%first,sum(1 for k in F('C',n) if F('H',n).get(k,(None,))[0]==F('C',n)[k][0]),len(F('C',n))))
for p in list(PARTS)+["(step) column"]:
    out.append("  %s: %s"%(p,'the same on every line' if p not in wid else 'widest parting %.2f (night %d +%d)'%wid[p]))
mx=max((abs(F('H',n)[k][0]-F('C',n)[k][0]),n,k) for n in N for k in F('C',n) if k in F('H',n))
out.append("The fall with all digits, H less C, the widest: %.6f deg (night %d +%d)"%mx)
open('/dev/shm/b6792/p/float.b6897.H.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
