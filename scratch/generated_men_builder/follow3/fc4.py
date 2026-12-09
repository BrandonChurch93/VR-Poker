# Forecast for a form of the follow in which what is DRAWN goes in six equal steps (the lead's B5372 (4)). No build.
# From the read's print (places to 0.1 mm). The way = the straight lines through the reach's own wanted wrists
# (as drawn today) on the whole steps from the let go's to the n-th after it.
#  (a) points at even shares of that DRAWN way's length;  (b) points on that way with all n straight steps equal (solved).
import re,sys,math,random
def rows(fn, head):
    L=open(fn).read().split('\n'); out=[]; on=False
    for l in L:
        if l.startswith(head): on=True; continue
        if on and l.startswith('(A)') or (on and l.startswith(' sums')): break
        if on:
            m=re.match(r'\s*(\d+) \| \S+ \| \S+ (\d+) \w+ \| \S+ \d+ \| \[([-\d.,]+)\] \S+ \| \[([-\d.,]+)\] \S+ \|',l)
            if m: out.append((int(m.group(1)),int(m.group(2)),[float(x) for x in m.group(3).split(',')],[float(x) for x in m.group(4).split(',')]))
    return out
d=math.dist
lerp=lambda a,b,f:[a[i]+(b[i]-a[i])*f for i in range(3)]
def at(D,cum,s):
    n=len(D)-1; i=0
    while i+1<n and cum[i+1]<s: i+=1
    f=(s-cum[i])/(cum[i+1]-cum[i]) if cum[i+1]>cum[i] else 0
    return lerp(D[i],D[i+1],min(1,max(0,f)))
def cumof(D):
    c=[0]
    for i in range(1,len(D)): c.append(c[-1]+d(D[i],D[i-1]))
    return c
def formA(D,n):
    cum=cumof(D); W=[at(D,cum,cum[-1]*j/n) for j in range(n+1)]; return W
def walk(D,cum,c,n):
    # from the way's start, n-1 times: the next point further along the way at straight distance c from the last
    s=0; P=D[0]; W=[P]
    for j in range(1,n):
        lo=s; hi=cum[-1]
        if d(at(D,cum,hi),P)<c: return None
        # first crossing: step along finely
        t=s
        while d(at(D,cum,t),P)<c: t+=0.05
        lo=t-0.05; hi=t
        for _ in range(40):
            mid=(lo+hi)/2
            if d(at(D,cum,mid),P)<c: lo=mid
            else: hi=mid
        s=hi; P=at(D,cum,s); W.append(P)
    W.append(D[-1]); return W
def formB(D,n):
    cum=cumof(D); lo=0.5; hi=cum[-1]/n+0.01
    for _ in range(50):
        c=(lo+hi)/2; W=walk(D,cum,c,n)
        if W is None or d(W[-1],W[-2])<c: hi=c
        else: lo=c
    return walk(D,cum,lo,n)
steps=lambda W:[d(W[j],W[j-1]) for j in range(1,len(W))]
r2=lambda L:[round(x,2) for x in L]
for fn in sys.argv[1:]:
    for head,letgo,n in (('(A) Vince',3576,6),('(A) Donnie',3564,6)):
        R=rows(fn,head); i0=[i for i,r in enumerate(R) if r[0]==letgo][0]
        F=[R[i0+i][2] for i in range(n+1)]; D=[R[i0+i][3] for i in range(n+1)]
        far=steps(F); dfar=steps(D)
        print(fn,head,'file steps',r2(far),'sum',round(sum(far),2),'| drawn steps today',r2(dfar),'sum',round(sum(dfar),2))
        if not (far[0]<4 or far[1]<4): print('   the file does not stand on the first two steps: the form does nothing'); continue
        for name,form in (('(a) even shares of the DRAWN way',formA),('(b) all six straight steps equal',formB)):
            W=form(D,n); S=steps(W)
            print('  ',name,': drawn steps',[round(x,3) for x in S],'sum',round(sum(S),2),'| inside 6.9 to 7.3:',sum(1 for x in S if 6.9<=x<=7.3),'of',n)
            print('      wrist ahead of today on that step',r2([d(W[j],D[j]) for j in range(1,n+1)]))
            print('      height (world y) of the wrist on the steps',[round(W[j][1],1) for j in range(n+1)],'today',[round(D[j][1],1) for j in range(n+1)])
            # how far the print's places (0.1 mm) can move the forecast: 2,000 draws, each place moved by up to 0.05 mm
            random.seed(1); lo=[9e9]*n; hi=[0]*n
            for _ in range(2000):
                D2=[[x+random.uniform(-0.05,0.05) for x in p] for p in D]
                D2[1]=D2[0][:]; D2[2]=D2[0][:]
                S2=steps(form(D2,n))
                for k in range(n): lo[k]=min(lo[k],S2[k]); hi[k]=max(hi[k],S2[k])
            print('      with each printed place moved by up to 0.05 mm (2,000 draws): least',[round(x,3) for x in lo],'most',[round(x,3) for x in hi])
        print('   next step after the n-th (clip own):',round(d(R[i0+n+1][3],R[i0+n][3]),2))
