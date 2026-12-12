# B6953 (1): the third trial's all-digit read on its ten other nights beside its forecast, its earlier prints, and the hair trial's all digits.
import re
N=(21,14,16,27,11,26,28,13,29,12,7,3); TEN=(21,27,11,26,28,13,29,12,7,3); f='/dev/shm/b6792/f'
OLD={14:'b6681/o3/l.trial3.seed14.txt',27:'b6681/o3/l.trial3.seed27.txt'}
for n in (11,16,26,21,28,13,29): OLD[n]='b6681/o3/l.trial3b.seed%d.txt'%n
for n in (12,7,3): OLD[n]='b6758/o3/l.trial3c.seed%d.txt'%n
def F(tag,n):
    o={}
    for l in open('%s/l.%s.seed%d.txt'%(f,tag,n)):
        m=re.search(r"F age (\d+) tick \d+: the fall with all digits (\S+) \| less the whole step before (\S+) \| over 2.0 on the float (\S+) \| the look's own pitch (\S+) \| plan (\S+)",l)
        if m: o[int(m[1])]=(float(m[2]),float(m[3]),m[4],float(m[5]),m[6])
    return o
def S(path):
    return {int(m[1]):l[l.index('S age'):].rstrip('\n') for l in open(path) for m in [re.search(r"S age (\d+) tick",l)] if m}
out=[]; sm=df=0
for n in TEN:
    new=S('%s/l.T3.seed%d.txt'%(f,n)); old=S('/dev/shm/'+OLD[n])
    for k in old:
        if new.get(k)==old[k]: sm+=1
        else: df+=1; out.append("S LINE DIFFERS night %d age +%d"%(n,k))
out.append("S lines of ages 0 to +88, the ten nights, beside the prints pushed before: %d the same to the letter, %d not"%(sm,df))
for name,nights in (("the ten nights",TEN),("the twelve nights",N)):
    ov=[(n,k,F('T3',n)[k][1]) for n in nights for k in sorted(F('T3',n)) if 0<k<=88 and abs(F('T3',n)[k][1])>2.0]
    out.append("third trial, %s: steps over 2.0 on the float, ages +4 to +88: %d; without the +88 steps: %d"%(name,len(ov),sum(1 for x in ov if x[1]!=88)))
    if nights is TEN: out.append("  by name: "+'; '.join('night %d %+.6f at +%d'%(n,v,k) for n,k,v in ov))
by={n:sum(1 for k in F('T3',n) if 0<k<=88 and abs(F('T3',n)[k][1])>2.0) for n in N}
out.append("by night (third | hair trial): "+'; '.join('night %d: %d | %d'%(n,by[n],sum(1 for k in F('H',n) if 0<k<=88 and abs(F('H',n)[k][1])>2.0)) for n in N))
allst=[(abs(abs(F('T3',n)[k][1])-2.0),n,k,F('T3',n)[k][1]) for n in N for k in F('T3',n) if 0<k<=88]
out.append("the third's step nearest 2.0 on either side, twelve nights: %+.6f (night %d +%d), %.6f from 2.0; steps within 0.1 of 2.0: %d"%(min(allst)[3],min(allst)[1],min(allst)[2],min(allst)[0],sum(1 for x in allst if x[0]<0.1)))
out.append("the third's largest step, ages +4 to +88: "+'; '.join('night %d %+.2f at +%d'%(n,v,k) for _,n,k,v in sorted(((abs(F('T3',n)[k][1]),n,k,F('T3',n)[k][1]) for n in N for k in F('T3',n) if 0<k<=88),reverse=True)[:5]))
out.append("the hair trial's largest step, ages +4 to +88: "+'; '.join('night %d %+.2f at +%d'%(n,v,k) for _,n,k,v in sorted(((abs(F('H',n)[k][1]),n,k,F('H',n)[k][1]) for n in N for k in F('H',n) if 0<k<=88),reverse=True)[:5]))
out.append("")
out.append("Past +88 on the ten nights, steps over 2.0 on the float (not in the count), third: "+('; '.join('night %d %+.2f at +%d'%(n,F('T3',n)[k][1],k) for n in TEN for k in (92,96,100) if abs(F('T3',n)[k][1])>2.0) or 'none'))
out.append("the same, hair trial: "+('; '.join('night %d %+.2f at +%d'%(n,F('H',n)[k][1],k) for n in TEN for k in (92,96,100) if abs(F('H',n)[k][1])>2.0) or 'none'))
out.append("")
out.append("The third beside the hair trial, the fall with all digits, by night: ages where the two are the same to all digits / not; the first and the last age apart; the widest parting:")
for n in N:
    t=F('T3',n); h=F('H',n); ap=[k for k in sorted(t) if t[k][0]!=h[k][0]]
    w=max(((abs(h[k][0]-t[k][0]),k) for k in t),default=(0,0))
    out.append("  night %d: %d the same, %d not%s"%(n,len(t)-len(ap),len(ap),'' if not ap else '; apart from +%d to +%d; widest %.2f deg at +%d (hair %.2f, third %.2f)'%(ap[0],ap[-1],w[0],w[1],h[w[1]][0],t[w[1]][0])))
out.append("")
out.append("Each step over 2.0 on the third, ages +4 to +88, and the hair trial's step at the same age (fall third / fall hair):")
for n in N:
    t=F('T3',n); h=F('H',n)
    for k in sorted(t):
        if 0<k<=88 and abs(t[k][1])>2.0: out.append("  night %d +%d: third %+.4f | hair trial %+.4f | fall %.4f / %.4f | the look's own pitch %.4f / %.4f | plan %s"%(n,k,t[k][1],h[k][1],t[k][0],h[k][0],t[k][3],h[k][3],t[k][4]))
open('/dev/shm/b6953/p/float.b6953.T3.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
