import math,sys
from ik import *
def cross(a,b): return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
for s in [21,26,28]:
    R=rd(s)
    for age in sorted(R):
        if age>40: continue
        S,E,W,H=R[age]
        if not (math.hypot(E[0],E[2])<600 and E[1]<FELT): continue
        L1=nrm(sub(E,S)); L2=nrm(sub(W,E)); D=nrm(sub(W,S)); d=unit(sub(W,S)); a=(L1*L1-L2*L2+D*D)/(2*D); h=math.sqrt(max(0,L1*L1-a*a))
        C=add(S,mul(d,a)); b0=unit(sub(E,C)); c0=cross(d,b0)
        best=None; top=(-9e9,0); out=None
        for k in range(-1800,1801):
            th=k/10*math.pi/180
            P=add(C,add(mul(b0,h*math.cos(th)),mul(c0,h*math.sin(th))))
            up=P[1]-FELT; r=math.hypot(P[0],P[2])
            if up>top[0]: top=(up,k/10,r)
            if up>=10 and (best is None or abs(k)<abs(best[0])): best=(k,P,r)
            if r>=600 and (out is None or abs(k)<abs(out[0])): out=(k,P,up)
        print('night %d age %d: joint %.1f under at %.0f mm from the centre; circle radius %.0f; turn about shoulder-wrist to stand 10 over: %s; to stand outside the edge: %s; highest on the circle %.1f over (turn %.1f deg, %.0f from centre)'%(s,age,FELT-E[1],math.hypot(E[0],E[2]),h, ('%.1f deg (moves %.0f mm, then %.0f from centre)'%(best[0]/10,2*h*math.sin(abs(best[0])/10*math.pi/360),best[2])) if best else 'none', ('%.1f deg (then %.1f over felt)'%(out[0]/10,out[2])) if out else 'none', top[0],top[1],top[2]))
