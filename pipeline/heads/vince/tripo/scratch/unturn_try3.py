exec(open('/tmp/vh/unturn_try.py').read().split("for k in ('mean'")[0])
def run3(th,mode,rounds=60,deg=80):
    full=full0.copy(); lead=np.zeros(nW,bool); lead[winv[sk&(blink[:,1]<=-th)]]=True
    for r in range(rounds+1):
        b=over(full,deg)
        if not b.any() or r==rounds: break
        Fw=np.zeros((nW,3)); Fw[winv[sk]]=full[sk]
        for t3 in tw[b]:
            l=lead[t3]; m=Fw[t3]
            if l.all():
                u=m.mean(0); u/=max(np.linalg.norm(u),1e-12); Fw[t3]=m[np.argmax(m@u)]
            elif l.any() and mode=='follow': Fw[t3[~l]]=m[l].mean(0)
            else: Fw[t3]=m.mean(0)
        full[sk]=Fw[winv[sk]]
    ch=np.linalg.norm(full-full0,axis=1)
    print(mode,'leaders: blink down over',th*1e3,'mm | rounds',r,'| turned over 90 after',int(over(full,90).sum()),'over 80',int(over(full,80).sum()),'| points moved',int((ch>0).sum()),'most mm',(ch.max()*1e3).round(2),'| lid body points moved',int((ch[body]>0).sum()),'| reach',[float(x) for x in reach(full)])
    return full
for th in (0.005,0.004,0.003):
    for mode in ('follow','mean'): run3(th,mode)
