import math,sys
from ik import *
def elbow2(S,E,W,dW):
    L1=nrm(sub(E,S)); L2=nrm(sub(W,E)); D=nrm(sub(W,S)); d=unit(sub(W,S)); a=(L1*L1-L2*L2+D*D)/(2*D)
    b0=unit(sub(sub(E,S),mul(d,a)))
    W2=add(W,dW); D2=nrm(sub(W2,S)); d2=unit(sub(W2,S)); D2=min(D2,L1+L2-0.01); a2=(L1*L1-L2*L2+D2*D2)/(2*D2); h2=math.sqrt(max(0,L1*L1-a2*a2))
    b2=unit(sub(b0,mul(d2,dot(b0,d2))))
    return add(add(S,mul(d2,a2)),mul(b2,h2))
# way (A): the flat share on the reach e1 = smooth(u/SH), u = age/28; today's e0 = smooth(u). Height by age today's (+ extra rise X).
def run(SH,X,seeds,show=False):
    for s in seeds:
        R=rd(s)
        if not R: print(s,'no log'); continue
        W0=R[0][2]; Wt=R[28][2]; low=(9e9,-1); lowt=(9e9,-1); under=[]; undert=[]
        for age in sorted(R):
            if age>84: continue
            S,E,W,H=R[age]
            if math.hypot(E[0],E[2])<600:
                if E[1]-FELT<lowt[0]: lowt=(E[1]-FELT,age)
                if E[1]<FELT: undert.append('%d:%.1f'%(age,E[1]-FELT))
            de=(sm(age/28/SH)-sm(age/28)) if 0<age<28 else 0
            dW=[(Wt[0]-W0[0])*de,X*math.sin(math.pi*sm(age/28)) if 0<age<28 else 0,(Wt[2]-W0[2])*de]
            D2=nrm(sub(add(W,dW),S)); L=nrm(sub(E,S))+nrm(sub(W,E))
            E2=elbow2(S,E,W,dW) if de or X else E
            if math.hypot(E2[0],E2[2])<600:
                up=E2[1]-FELT
                if up<low[0]: low=(up,age)
                if up<0: under.append('%d:%.1f'%(age,up))
            if show and 0<age<28: print('   ',s,age,'D %.0f -> %.0f of %.0f'%(nrm(sub(W,S)),D2,L),'E over felt %.1f@%.0f -> %.1f@%.0f'%(E[1]-FELT,math.hypot(E[0],E[2]),E2[1]-FELT,math.hypot(E2[0],E2[2])))
        print('night %d | today lowest %.1f (age %d), under: %s | (A) SH %.3f X %g: lowest %.1f (age %d), under: %s'%(s,lowt[0],lowt[1],' '.join(undert) or 'none',SH,X,low[0],low[1],' '.join(under) or 'none'))
if __name__=='__main__':
    run(float(sys.argv[1]),float(sys.argv[2]),[int(x) for x in sys.argv[3].split(',')],len(sys.argv)>4)
