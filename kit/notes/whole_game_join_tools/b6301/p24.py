# B6654 second load: R1 (asks beside callbacks) and R2 by r2b.py (each Chrome process by kind and thread, every 100 ms).
import json,sys,collections,bisect
TG=sys.argv[1]; d=json.load(open(f'/dev/shm/b6547/a12_{TG}.lobby.json')); l=d['lobby']; T=d['T']
cb0={int(k):v for k,v in l['cb0'].items()}; cb1={int(k):v for k,v in l['cb1'].items()}; ks=[k for k in sorted(cb0) if k in cb1]
lt=max(ks,key=lambda k:cb1[k]-cb0[k]); a,b=cb0[lt],cb1[lt]; aft=[k for k in ks if k>lt]
gw,g0,g1=max((cb0[y]-cb0[x],x,y) for x,y in zip(aft,aft[1:])); gs,ge=cb0[g0],cb0[g1]
print(f"{TG}: long turn {a:,.1f} to {b:,.1f} ms ({b-a:,.1f} ms); callbacks on {aft.index(g0)+1} turn(s) after it; NO CALLBACK for {gw:,.1f} ms, from {gs:,.1f} (callback of {cb1[g0]-cb0[g0]:.1f} ms) to {ge:,.1f}; Sit down read as offered {T['sit']-T['addr']:,} ms after the address; read at {T['read']-T['addr']:,}; visibility at the read: {l.get('vis')}")
A=l['asks']; inlt=[x for x in A if a<=x[0]<=b]; ingap=[x for x in A if cb1[g0]<x[0]<ge]; before=[x for x in A if x[0]<=cb1[g0]]; last=before[-1]
print(f"R1 asks kept {len(A)}; callback turns kept {len(ks)}; asks inside the long turn {len(inlt)}; the LAST ask before the gap at {last[0]:,.1f} ms ({last[0]-gs:+.1f} ms from the start of the last callback before the gap); asks INSIDE the gap: {len(ingap)}; the standing ask waited {ge-(ingap[-1][0] if ingap else last[0]):,.1f} ms")
aa=[x[0] for x in A if x[0]>=ge]; cs=[cb0[k] for k in ks if cb0[k]>ge]
w=sorted(cs[i]-t for t in aa for i in [bisect.bisect_right(cs,t)] if i<len(cs))
print(f"   after the gap: {len(aa)} asks over {len(cs)+1} callback turns; from an ask to the next callback's start: median {w[len(w)//2]:.1f} ms, most {w[-1]:.1f} ms")
R=[json.loads(x) for x in open(f'/dev/shm/b6547/r2_{TG}.jsonl')]; t0=T['addr']
kind=collections.OrderedDict()
for r in R:
    for pid,p in r['p'].items(): kind[pid]=p['k']   # the last reading of the kind stands
cnt=collections.Counter(kind.values())
print(f"R2 samples {len(R)}, {R[0]['t']-t0:,.0f} to {R[-1]['t']-t0:,.0f} ms after the address; apart median {sorted(R[i+1]['t']-R[i]['t'] for i in range(len(R)-1))[len(R)//2]:.1f} ms; Chrome processes {len(kind)}: "+', '.join(f"{k} x{n}" for k,n in cnt.items()))
def cores(pid,x0,x1,th=None):
    S=[r for r in R if x0<=r['t']-t0<=x1 and pid in r['p']]
    if len(S)<2: return None
    v=lambda r:(r['p'][pid]['th'].get(th,0) if th else r['p'][pid]['ns'])
    return (v(S[-1])-v(S[0]))/1e6/(S[-1]['t']-S[0]['t'])
rd=T['read']-t0
W=[('before the long turn',0,a),('the long turn',a,b),('THE GAP',b,ge),('1 s after the callbacks again',ge,ge+1000),('from then to the read',ge+1000,rd)]
print("   spans, ms after the address: "+'; '.join(f"{nm} {x0:,.0f} to {x1:,.0f}" for nm,x0,x1 in W))
print("   mean cores at work (CPU ms per ms of clock), one row a process that reached 0.03 in any span:")
rows=[]
for pid,k in kind.items():
    c=[cores(pid,x0,x1) for nm,x0,x1 in W]
    if max([y for y in c if y is not None] or [0])>=0.03: rows.append((pid,k,c))
for pid,k,c in rows: print(f"   {k:26} pid {pid:>6}: "+' | '.join('  -  ' if y is None else f"{y:5.2f}" for y in c))
tot=[sum((cores(pid,x0,x1) or 0) for pid in kind) for nm,x0,x1 in W]; print(f"   {'ALL Chrome processes':37}: "+' | '.join(f"{y:5.2f}" for y in tot))
for pid,k,c in rows:
    if k not in('gpu-process','renderer'): continue
    names=set()
    for r in R:
        if pid in r['p']: names|=set(r['p'][pid].get('th',{}))
    print(f"   threads of {k} pid {pid} ({len(names)} names), cores, the six busiest of each span:")
    for nm,x0,x1 in W[1:4]:
        tc=sorted(((cores(pid,x0,x1,n) or 0),n) for n in names)[::-1][:6]
        print(f"      {nm:30}: "+'; '.join(f"{n} {c:.2f}" for c,n in tc if c>=0.005))
gp=[pid for pid,k in kind.items() if k=='gpu-process']; rn=[pid for pid,k,c in rows if k=='renderer']
step=500; line=[]; x=0
while x<min(rd,24000):
    g=max([cores(p,x,x+step) or 0 for p in gp] or [float('nan')]); r_=max([cores(p,x,x+step) or 0 for p in rn] or [float('nan')])
    line.append(f"{x/1000:.1f}:{g:.2f}/{r_:.2f}"); x+=step
print("   every 0.5 s to 24 s (s after the address : gpu-process cores / busiest renderer cores):"); print("   "+' '.join(line))
# the fall after the callbacks come again, by 100 ms
if gp:
    print("   gpu-process by 200 ms around the callbacks' return (ms from the return : cores): "+' '.join(f"{o:+d}:{(cores(gp[0],ge+o,ge+o+200) or 0):.2f}" for o in range(-1000,1400,200)))
