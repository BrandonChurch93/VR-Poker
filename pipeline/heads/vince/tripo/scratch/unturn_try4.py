exec(open('/tmp/vh/unturn_try.py').read().split("for k in ('mean'")[0])
def run4(alpha,rounds,deg=80,body_only=False,th=0.005):
    full=full0.copy(); lead=np.zeros(nW,bool); lead[winv[sk&(blink[:,1]<=-th)]]=True
    for r in range(rounds+1):
        b=over(full,deg)
        if not b.any() or r==rounds: break
        Fw=np.zeros((nW,3)); Fw[winv[sk]]=full[sk]; new=Fw.copy()
        for t3 in tw[b]:
            m=Fw[t3]
            if body_only and not lead[t3].any():
                new[t3]=m.mean(0); continue
            u=m.mean(0); u/=max(np.linalg.norm(u),1e-12); k=np.argmax(m@u)
            new[t3]=new[t3]+alpha*(m[k]-m)
        Fw=new; full[sk]=Fw[winv[sk]]
    ch=np.linalg.norm(full-full0,axis=1)
    print('alpha',alpha,'bodyOnly',body_only,'| rounds',r,'| turned over 90 after',int(over(full,90).sum()),'over 80',int(over(full,80).sum()),'| points moved',int((ch>0).sum()),'most mm',(ch.max()*1e3).round(2),'| lid body points moved',int((ch[body]>0).sum()),'| reach',[float(x) for x in reach(full)])
    return full
for a in (0.5,0.25,0.1):
    for bo in (False,True): run4(a,300,body_only=bo)
