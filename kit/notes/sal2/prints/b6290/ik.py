import re,math,sys,os
FELT=740.0
def sm(u): return 0 if u<=0 else 1 if u>=1 else u*u*(3-2*u)
def rd(seed):
    for p in ('/dev/shm/b6262/o/t.today.rough.%d.log'%seed,'/dev/shm/b6262/h/t.rough.%d.log'%seed):
        if os.path.exists(p): break
    else: return None
    R={}
    for l in open(p):
        l=re.sub(r'\x1b\[[0-9;]*m','',l)
        m=re.search(r'age (\d+) "[^"]*" S ([^ ]+) E ([^ ]+) W ([^ ]+) H ([^ ]+) ',l)
        if m: R[int(m.group(1))]=[[float(x) for x in g.split(',')] for g in m.groups()[1:]]
    return R
sub=lambda a,b:[a[i]-b[i] for i in range(3)]; add=lambda a,b:[a[i]+b[i] for i in range(3)]; mul=lambda a,k:[x*k for x in a]
dot=lambda a,b:sum(a[i]*b[i] for i in range(3)); nrm=lambda a:math.sqrt(dot(a,a)); unit=lambda a:mul(a,1/nrm(a))
def elbow(S,E,W,dy):
    L1=nrm(sub(E,S)); L2=nrm(sub(W,E)); D=nrm(sub(W,S)); d=unit(sub(W,S)); a=(L1*L1-L2*L2+D*D)/(2*D)
    b0=unit(sub(sub(E,S),mul(d,a)))
    W2=add(W,[0,dy,0]); D2=nrm(sub(W2,S)); d2=unit(sub(W2,S)); D2=min(D2,L1+L2-0.01); a2=(L1*L1-L2*L2+D2*D2)/(2*D2); h2=math.sqrt(max(0,L1*L1-a2*a2))
    b2=unit(sub(b0,mul(d2,dot(b0,d2))))
    return add(add(S,mul(d2,a2)),mul(b2,h2)),L1,L2,D
def rise(age,R,R0=40.0): return (R-R0)*math.sin(math.pi*sm(age/28.0)) if 0<age<28 else 0.0
if __name__=='__main__':
    Rs=[float(x) for x in sys.argv[1].split(',')]; seeds=[int(x) for x in sys.argv[2].split(',')]
    for s in seeds:
        R=rd(s)
        if not R: print(s,'no log'); continue
        out=[]
        for Rr in Rs:
            low=(9e9,-1); under=[]
            for age in sorted(R):
                if age>84: continue
                S,E,W,H=R[age]; E2,L1,L2,D=elbow(S,E,W,rise(age,Rr))
                if math.hypot(E2[0],E2[2])<600:
                    up=E2[1]-FELT
                    if up<low[0]: low=(up,age)
                    if up<0: under.append('%d:%.1f'%(age,up))
            out.append('R %g: lowest inside %.1f (age %d); under: %s'%(Rr,low[0],low[1],' '.join(under) or 'none'))
        print('night',s,'|',' || '.join(out))
