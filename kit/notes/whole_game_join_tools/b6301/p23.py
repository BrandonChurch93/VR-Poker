# B6654: R1 (the page's asks for a redraw beside the callbacks) and R2 (the CPU time of each Chrome process, by kind, every 100 ms) for one load, nobody pressing.
import json,sys,collections
TG=sys.argv[1]; d=json.load(open(f'/dev/shm/b6547/a12_{TG}.lobby.json')); l=d['lobby']; T=d['T']
cb0={int(k):v for k,v in l['cb0'].items()}; cb1={int(k):v for k,v in l['cb1'].items()}; ks=[k for k in sorted(cb0) if k in cb1]
lt=max(ks,key=lambda k:cb1[k]-cb0[k]); a,b=cb0[lt],cb1[lt]; aft=[k for k in ks if k>lt]
gw,g0,g1=max((cb0[y]-cb0[x],x,y) for x,y in zip(aft,aft[1:])); gs,ge=cb0[g0],cb0[g1]
print(f"{TG}: long turn {a:,.1f} to {b:,.1f} ms ({b-a:,.1f} ms); callbacks on {aft.index(g0)+1} turn(s) after it; NO CALLBACK for {gw:,.1f} ms, from {gs:,.1f} (callback of {cb1[g0]-cb0[g0]:.1f} ms) to {ge:,.1f}; Sit down read as offered {T['sit']-T['addr']:,} ms after the address; read at {T['read']-T['addr']:,}; visibility at the read: {l.get('vis')}")
A=l['asks']; print(f"R1 asks kept: {len(A)}; callbacks' turns kept: {len(ks)}")
inlt=[x for x in A if a<=x[0]<=b]; ingap=[x for x in A if cb1[g0]<x[0]<ge]; before=[x for x in A if x[0]<=cb1[g0]]
last=before[-1] if before else None
print(f"   asks inside the long turn: {len(inlt)}"+(f" (at {', '.join(f'{x[0]:,.1f}' for x in inlt[:4])})" if inlt else '')+f"; the LAST ask before the gap: at {last[0]:,.1f} ms ({last[0]-gs:+.1f} ms from the start of the last callback before the gap); asks made INSIDE the gap (after that callback's end, before {ge:,.1f}): {len(ingap)}"+(f" (first at {ingap[0][0]:,.1f}, last at {ingap[-1][0]:,.1f})" if ingap else ''))
print(f"   so the ask that the first callback after the gap answers stood {ge-(ingap[-1][0] if ingap else last[0]):,.1f} ms"+(" (the last ask inside the gap)" if ingap else " (the one ask, made before the gap)"))
# asks against callbacks after the gap: the wait from an ask to the next callback start
aa=[x[0] for x in A if x[0]>=ge]; cs=[cb0[k] for k in ks if cb0[k]>ge]
import bisect
w=[cs[i]-t for t in aa for i in [bisect.bisect_right(cs,t)] if i<len(cs)]
if w: w.sort(); print(f"   after the gap: {len(w)} asks; from an ask to the next callback's start: median {w[len(w)//2]:.1f} ms, most {w[-1]:.1f} ms")
# R2
R=[json.loads(x) for x in open(f'/dev/shm/b6547/r2_{TG}.jsonl')]; t0=T['addr']
kinds=collections.OrderedDict()
for r in R:
    for pid,p in r['p'].items(): kinds.setdefault((p['k'],pid),None)
print(f"R2 samples {len(R)}, {R[0]['t']-t0:,.0f} to {R[-1]['t']-t0:,.0f} ms after the address (r2's clock less the reader's stamp at the address); apart median {sorted(R[i+1]['t']-R[i]['t'] for i in range(len(R)-1))[len(R)//2]:.1f} ms; processes: "+', '.join(f"{k} (pid {pid})" for k,pid in kinds))
def cores(k,pid,x0,x1,th=None):
    S=[r for r in R if x0<=r['t']-t0<=x1 and pid in r['p']]
    if len(S)<2: return None
    v=lambda r:(r['p'][pid]['th'].get(th,0) if th else r['p'][pid]['ns'])
    return (v(S[-1])-v(S[0]))/1e6/(S[-1]['t']-S[0]['t'])
W=[('before the long turn',0,a),('the long turn',a,b),('THE GAP (long turn end to the callbacks again)',b,ge),('the 1 s after the callbacks come again',ge,ge+1000),('from then to the read',ge+1000,T['read']-t0)]
print("   mean cores at work by span (CPU ms per ms of clock):")
for nm,x0,x1 in W:
    print(f"   {nm:47} {x0:9,.0f} to {x1:9,.0f} ms: "+'; '.join(f"{k} {c:.2f}" for (k,pid) in kinds for c in [cores(k,pid,x0,x1)] if c is not None))
gp=[pid for k,pid in kinds if k=='gpu-process']
if gp:
    pid=gp[0]; names=set()
    for r in R:
        if pid in r['p']: names|=set(r['p'][pid].get('th',{}))
    for nm,x0,x1 in W[1:4]:
        tc=sorted(((cores('gpu-process',pid,x0,x1,n) or 0),n) for n in names)[::-1][:6]
        print(f"   drawer's threads, {nm}: "+'; '.join(f"{n} {c:.2f}" for c,n in tc if c>=0.005))
    step=500; line=[]
    x=0
    while x<min(T['read']-t0,26000):
        c=cores('gpu-process',pid,x,x+step); rc=[cores(k,p,x,x+step) for k,p in kinds if k=='renderer']
        line.append(f"{x/1000:.1f}:{(c if c is not None else float('nan')):.2f}/{max([y for y in rc if y is not None] or [float('nan')]):.2f}"); x+=step
    print("   every 0.5 s to 26 s, s after the address : drawer's process cores / the busiest page (renderer) process cores:"); print("   "+' '.join(line))
else: print("   NO process of kind gpu-process was seen")
