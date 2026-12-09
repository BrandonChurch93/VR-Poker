# Forecast for a third form of the follow, from the read's print (places to 0.1 mm): the wrist after the let go
# laid on the reach's own wanted wrist (as drawn without the form) at even shares of the FILE's way.
import re,sys,math
def rows(fn, head):
    L=open(fn).read().split('\n'); out=[]; on=False
    for l in L:
        if l.startswith(head): on=True; continue
        if on and l.startswith('(A)') or (on and l.startswith(' sums')): break
        if on:
            m=re.match(r'\s*(\d+) \| \S+ \| \S+ (\d+) \w+ \| \S+ \d+ \| \[([-\d.,]+)\] \S+ \| \[([-\d.,]+)\] \S+ \|',l)
            if m: out.append((int(m.group(1)),int(m.group(2)),[float(x) for x in m.group(3).split(',')],[float(x) for x in m.group(4).split(',')]))
    return out
d=lambda a,b: math.dist(a,b)
lerp=lambda a,b,f:[a[i]+(b[i]-a[i])*f for i in range(3)]
for fn in sys.argv[1:]:
    for head,letgo,n in (('(A) Vince',3576,6),('(A) Donnie',3564,6)):
        R=rows(fn,head); i0=[i for i,r in enumerate(R) if r[0]==letgo][0]
        F=[R[i0+i][2] for i in range(n+1)]; D=[R[i0+i][3] for i in range(n+1)]
        far=[d(F[i],F[i-1]) for i in range(1,n+1)]; dfar=[d(D[i],D[i-1]) for i in range(1,n+1)]
        print(fn,head,'file steps',[round(x,2) for x in far],'sum',round(sum(far),2),'| drawn steps',[round(x,2) for x in dfar],'sum',round(sum(dfar),2))
        if not (far[0]<4 or far[1]<4): print('   the file does not stand on the first two steps: the form does nothing'); continue
        cum=[0]
        for x in far: cum.append(cum[-1]+x)
        W=[D[0]]; WF=[F[0]]
        for j in range(1,n):
            want=cum[n]*j/n; i=0
            while i+1<n and cum[i+1]<want: i+=1
            f=(want-cum[i])/(cum[i+1]-cum[i]) if cum[i+1]>cum[i] else 0
            W.append(lerp(D[i],D[i+1],f)); WF.append(lerp(F[i],F[i+1],f))
        W.append(D[n]); WF.append(F[n])
        print('   even share of the file way',round(cum[n]/n,3))
        print('   forecast: retimed FILE steps',[round(d(WF[j],WF[j-1]),2) for j in range(1,n+1)])
        print('   forecast: DRAWN steps (third form)',[round(d(W[j],W[j-1]),2) for j in range(1,n+1)],'sum',round(sum(d(W[j],W[j-1]) for j in range(1,n+1)),2))
        print('   wrist ahead of the reach own wanted on that step',[round(d(W[j],D[j]),2) for j in range(1,n+1)])
        # second form as built: floored want at step + (retimed file - file)
        S=[[D[j][k]+WF[j][k]-F[j][k] for k in range(3)] for j in range(n+1)]
        print('   second form by the same arithmetic',[round(d(S[j],S[j-1]),2) for j in range(1,n+1)],'(built, MEASURED: 8.53, 8.53, 8.53, 7.42, 15.28, 7.63)')
        print('   next step after the n-th (clip own):',round(d(R[i0+n+1][3],R[i0+n][3]),2))
