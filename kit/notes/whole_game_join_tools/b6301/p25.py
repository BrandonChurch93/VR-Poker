# B6654 R3: the browser's own trace read against the reader's own record of the redraw callbacks. For the gap (no callback) and for the long turn:
# per thread of the gpu-process, the time under each event name (whole and self), events clipped to the span.
import json,sys,collections,time
TG=sys.argv[1]; OFF=float(sys.argv[2])   # OFF: epoch ms less monotonic ms, read on this machine (the trace's clock is the monotonic one, in us)
d=json.load(open(f'/dev/shm/b6547/a12_{TG}.lobby.json')); l=d['lobby']; T=d['T']; t0=T['addr']
cb0={int(k):v for k,v in l['cb0'].items()}; cb1={int(k):v for k,v in l['cb1'].items()}; ks=[k for k in sorted(cb0) if k in cb1]
lt=max(ks,key=lambda k:cb1[k]-cb0[k]); a,b=cb0[lt],cb1[lt]; aft=[k for k in ks if k>lt]
gw,g0,g1=max((cb0[y]-cb0[x],x,y) for x,y in zip(aft,aft[1:])); gs,ge=cb0[g0],cb0[g1]
print(f"{TG}: long turn {a:,.1f} to {b:,.1f} ms ({b-a:,.1f}); NO CALLBACK for {gw:,.1f} ms, {gs:,.1f} to {ge:,.1f}; asks inside the gap {sum(1 for x in l['asks'] if cb1[g0]<x[0]<ge)}; Sit offered {T['sit']-t0:,}; read {T['read']-t0:,}")
tr=json.load(open(f'/dev/shm/b6547/a15_{TG}.trace.json')); ev=tr['traceEvents'] if isinstance(tr,dict) else tr
pn={}; tn={}
for e in ev:
    if e.get('ph')=='M':
        if e.get('name')=='process_name': pn[e['pid']]=e['args'].get('name')
        if e.get('name')=='thread_name': tn[(e['pid'],e['tid'])]=e['args'].get('name')
phs=collections.Counter(e.get('ph') for e in ev); cats=collections.Counter(e.get('cat') for e in ev if e.get('ph') in 'XBE')
print(f"trace events {len(ev):,}; by phase: "+', '.join(f"{k} {v:,}" for k,v in phs.most_common(8)))
print("   kinds with the most events: "+', '.join(f"{k} {v:,}" for k,v in cats.most_common(10)))
pc=collections.Counter(pn.values()); print("   processes named: "+', '.join(f"{k} x{v}" for k,v in pc.items()))
pg=lambda ts: ts/1000+OFF-t0     # trace us -> ms after the address
# build spans per thread
by=collections.defaultdict(list); open_=collections.defaultdict(list)
for e in ev:
    ph=e.get('ph'); k=(e.get('pid'),e.get('tid'))
    if ph=='X': by[k].append((e['ts'],e['ts']+e.get('dur',0),e['name'],e.get('cat','')))
    elif ph=='B': open_[k].append(e)
    elif ph=='E' and open_[k]:
        s=open_[k].pop(); by[k].append((s['ts'],e['ts'],s['name'],s.get('cat','')))
allts=[x[0] for v in by.values() for x in v]; print(f"   trace spans from {pg(min(allts)):,.0f} to {pg(max(allts)):,.0f} ms after the address (by the offset read on this machine)")
def table(k,x0,x1,top=9):
    S=sorted(by[k],key=lambda x:(x[0],-x[1])); whole=collections.Counter(); self_=collections.Counter(); n=collections.Counter(); st=[]; top_t=0.0
    def clip(s,e): return max(0.0,min(pg(e),x1)-max(pg(s),x0))
    for s,e,nm,c in S:
        while st and st[-1][1]<=s: st.pop()
        w=clip(s,e)
        if w>0:
            whole[nm]+=w; self_[nm]+=w; n[nm]+=1
            if st: self_[st[-1][2]]-=w
            else: top_t+=w
        st.append((s,e,nm))
    return top_t,whole,self_,n
gpid=[p for p,nm in pn.items() if nm and 'GPU' in nm]; rpids=[p for p,nm in pn.items() if nm=='Renderer']
for nm,x0,x1 in [('THE GAP',b,ge),('the long turn',a,b)]:
    print(f"== {nm}: {x0:,.0f} to {x1:,.0f} ms ({x1-x0:,.0f} ms)")
    rows=[]
    for k in by:
        if k[0] in gpid:
            tt,whole,self_,n=table(k,x0,x1); rows.append((tt,k,whole,self_,n))
    for tt,k,whole,self_,n in sorted(rows,key=lambda r:-r[0])[:3]:
        if tt<50: continue
        print(f"   gpu-process thread {tn.get(k)!r}: {tt:,.0f} ms under traced events ({100*tt/(x1-x0):.0f}% of the span)")
        print("      by SELF time: "+'; '.join(f"{m} {v:,.0f} ms x{n[m]}" for m,v in self_.most_common(9)))
        print("      by WHOLE time: "+'; '.join(f"{m} {v:,.0f} ms x{n[m]}" for m,v in whole.most_common(9)))
    rr=[]
    for k in by:
        if k[0] in rpids:
            tt,whole,self_,n=table(k,x0,x1)
            if tt>=200: rr.append((tt,k,self_,n))
    for tt,k,self_,n in sorted(rr,key=lambda r:-r[0])[:3]:
        print(f"   renderer pid {k[0]} thread {tn.get(k)!r}: {tt:,.0f} ms; by SELF: "+'; '.join(f"{m} {v:,.0f} ms x{n[m]}" for m,v in self_.most_common(6)))
