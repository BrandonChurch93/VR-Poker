# B6654 R3, further: the one long event on the gpu-process's main thread in the gap: its chain by name with times, what ran on that thread just before it,
# whether the decoder gave an event per command, and what the page's pool threads ran from the long turn's end.
import json,sys,collections
TG=sys.argv[1]; OFF=float(sys.argv[2]); d=json.load(open(f'/dev/shm/b6547/a12_{TG}.lobby.json')); t0=d['T']['addr']
tr=json.load(open(f'/dev/shm/b6547/a15_{TG}.trace.json')); ev=tr['traceEvents']; pg=lambda ts: ts/1000+OFF-t0
pn={e['pid']:e['args'].get('name') for e in ev if e.get('ph')=='M' and e.get('name')=='process_name'}
tn={(e['pid'],e['tid']):e['args'].get('name') for e in ev if e.get('ph')=='M' and e.get('name')=='thread_name'}
g=[p for p,n in pn.items() if n and 'GPU' in n][0]; gm=[k for k,n in tn.items() if k[0]==g and n=='CrGpuMain'][0]
X=[e for e in ev if e.get('ph')=='X' and (e['pid'],e['tid'])==gm]
big=max(X,key=lambda e:e.get('dur',0) if e['name']=='ContextVk::finishImpl' else -1); s,e_=big['ts'],big['ts']+big['dur']
print(f"the long event: {big['name']} from {pg(s):,.1f} to {pg(e_):,.1f} ms after the address ({big['dur']/1000:,.1f} ms), kind {big.get('cat')}")
ch=sorted([e for e in X if e['ts']<=s and e['ts']+e.get('dur',0)>=e_],key=lambda e:e['ts'])
print("its chain, outermost first (name [kind] start, length ms):")
for e in ch: print(f"   {e['name'][:70]} [{e.get('cat','')[:40]}] {pg(e['ts']):,.1f}, {e.get('dur',0)/1000:,.1f}"+(f" args {json.dumps(e.get('args'))[:160]}" if e.get('args') else ''))
top=sorted([e for e in X if e['name']=='ThreadControllerImpl::RunTask' and pg(e['ts'])>pg(s)-400 and e['ts']<e_+300000],key=lambda e:e['ts'])
print(f"tasks on that thread from 400 ms before it to 300 ms after: {len(top)}")
for t in top[-14:]:
    inner=sorted([e for e in X if e['ts']>=t['ts'] and e['ts']+e.get('dur',0)<=t['ts']+t['dur'] and e is not t],key=lambda e:-e.get('dur',0))[:3]
    print(f"   task at {pg(t['ts']):,.1f} ms, {t['dur']/1000:,.1f} ms: "+'; '.join(f"{e['name'][:48]} {e.get('dur',0)/1000:.1f}" for e in inner))
dc=collections.Counter(e['name'] for e in ev if 'gpu.decoder' in (e.get('cat') or '')); print(f"events of the decoder's own kind (one per command): {sum(dc.values())}"+(' : '+', '.join(f"{k} {v}" for k,v in dc.most_common(8)) if dc else ''))
sv=collections.Counter(e['name'] for e in ev if 'gpu.service' in (e.get('cat') or '')); print(f"events of kind gpu.service: {sum(sv.values())}"+(' : '+', '.join(f"{k} {v}" for k,v in sv.most_common(6)) if sv else ''))
# other gpu-process threads in the gap: any traced event at all?
oth=collections.Counter()
for e in ev:
    if e.get('ph')=='X' and e['pid']==g and (e['pid'],e['tid'])!=gm and e['ts']<e_ and e['ts']+e.get('dur',0)>s: oth[tn.get((e['pid'],e['tid']))]+=min(e_,e['ts']+e.get('dur',0))-max(s,e['ts'])
print("other gpu-process threads with traced events during it (thread: ms, nested counted more than once): "+('; '.join(f"{k} {v/1000:,.0f}" for k,v in oth.most_common(6)) or 'none'))
print("gpu-process thread names in the trace: "+', '.join(sorted(set(str(n) for k,n in tn.items() if k[0]==g))))
# renderer: main thread and pool from the long turn's end
rp=[p for p,n in pn.items() if n=='Renderer']
for k,n in tn.items():
    if k[0] in rp:
        c=collections.Counter(); m=collections.Counter()
        for e in ev:
            if e.get('ph')=='X' and (e['pid'],e['tid'])==k and e['ts']<e_ and e['ts']+e.get('dur',0)>s and e['name'] not in('ThreadControllerImpl::RunTask','ThreadPool_RunTask'):
                c[e['name']]+=min(e_,e['ts']+e.get('dur',0))-max(s,e['ts']); m[e['name']]+=1
        if c and max(c.values())>100000: print(f"   renderer pid {k[0]} {n}: "+'; '.join(f"{a[:50]} {v/1000:,.0f} ms x{m[a]}" for a,v in c.most_common(5)))
# the pool tasks of the renderer: first and last time of pool work inside the event
for k,n in tn.items():
    if k[0] in rp and n and n.startswith('ThreadPoolForeground'):
        P=[e for e in ev if e.get('ph')=='X' and (e['pid'],e['tid'])==k and e['name']=='ThreadPool_RunTask' and e.get('dur',0)>20000 and e['ts']>s-300000 and e['ts']<e_]
        if P: print(f"   renderer pool thread tid {k[1]}: {len(P)} tasks over 20 ms, from {pg(P[0]['ts']):,.0f} to {pg(P[-1]['ts']+P[-1]['dur']):,.0f} ms, {sum(e['dur'] for e in P)/1000:,.0f} ms; args of the first: {json.dumps(P[0].get('args'))[:200]}")
