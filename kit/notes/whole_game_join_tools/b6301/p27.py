# B6665 (4): the lobby's picture drawn again twice by a resize: for the first picture and each redraw, the draw calls, the longest spell with no callback,
# the longest callback, the gpu-process's CPU time (r2b) and the longest events on its main thread (the browser's trace).
import json,sys,collections
TG=sys.argv[1]; OFF=float(sys.argv[2]); d=json.load(open(f'/dev/shm/b6547/a12_{TG}.lobby.json')); l=d['lobby']; T=d['T']; t0=T['addr']
cb0={int(k):v for k,v in l['cb0'].items()}; cb1={int(k):v for k,v in l['cb1'].items()}; ks=[k for k in sorted(cb0) if k in cb1]
lt=max((k for k in ks if cb0[k]<12000),key=lambda k:cb1[k]-cb0[k]); a,b=cb0[lt],cb1[lt]
print(f"{TG}: canvases [w, h, shown w, shown h] {l.get('canvases')}; window inside {l.get('inner')} at the read; visibility {l.get('vis')}; Sit offered {T['sit']-t0:,} ms; read {T['read']-t0:,} ms; callback turns kept {len(ks)}; asks {len(l['asks'])}; draw calls in all {l.get('draws')}")
M=T['marks']; W=[('the FIRST picture',b,M[0]['now'],M[0]['draws'])]
for i,m in enumerate(M):
    end=M[i+1]['now'] if i+1<len(M) else m['now']+13000
    nd=(M[i+1]['draws'] if i+1<len(M) else l['draws'])-m['draws']
    W.append((f"REDRAW {i+1} (height to {m['h']})",m['now'],end,nd))
print(f"   long turn {a:,.1f} to {b:,.1f} ms ({b-a:,.1f}); resizes at {', '.join(f'{m_[chr(110)+chr(111)+chr(119)]:,.1f}' for m_ in M)} ms (page clock)")
R=[json.loads(x) for x in open(f'/dev/shm/b6547/r2_{TG}.jsonl')]; kind={}
for r in R:
    for pid,p in r['p'].items(): kind[pid]=p['k']
gp=[p for p,k in kind.items() if k=='gpu-process'][0]
def cpu(pid,x0,x1,th=None):
    S=[r for r in R if x0<=r['t']-t0<=x1 and pid in r['p']]
    if len(S)<2: return 0.0
    v=lambda r:(r['p'][pid]['th'].get(th,0) if th else r['p'][pid]['ns'])
    return (v(S[-1])-v(S[0]))/1e6
tr=json.load(open(f'/dev/shm/b6547/a15_{TG}.trace.json')); ev=tr['traceEvents']; pg=lambda ts: ts/1000+OFF-t0
pn={e['pid']:e['args'].get('name') for e in ev if e.get('ph')=='M' and e.get('name')=='process_name'}
tn={(e['pid'],e['tid']):e['args'].get('name') for e in ev if e.get('ph')=='M' and e.get('name')=='thread_name'}
g=[p for p,n in pn.items() if n and 'GPU' in n][0]; gm=[k for k,n in tn.items() if k[0]==g and n=='CrGpuMain'][0]
X=sorted([e for e in ev if e.get('ph')=='X' and (e['pid'],e['tid'])==gm],key=lambda e:e['ts'])
rm=[k for k,n in tn.items() if pn.get(k[0])=='Renderer' and n=='CrRendererMain']
print(f"trace: {len(ev):,} events; spans to {pg(max(e['ts'] for e in X)):,.0f} ms after the address")
for nm,x0,x1,nd in W:
    cs=[cb0[k] for k in ks if x0-50<=cb0[k]<=x1+50]; gaps=sorted(((y-x,x,y) for x,y in zip(cs,cs[1:])),reverse=True)[:2]
    lc=sorted(((cb1[k]-cb0[k],cb0[k]) for k in ks if x0<=cb0[k]<=x1),reverse=True)[:1]
    print(f"== {nm}: {x0:,.0f} to {x1:,.0f} ms; draw calls {nd}")
    print("   longest spells with no callback: "+'; '.join(f"{w:,.1f} ms ({x:,.1f} to {y:,.1f})" for w,x,y in gaps)+f"; longest callback {lc[0][0]:,.1f} ms at {lc[0][1]:,.1f}" if lc else "   no callback in the span")
    names=sorted(set(n for r in R[::10] if gp in r['p'] for n in r['p'][gp]['th']))
    th=sorted(((cpu(gp,x0,x1,n),n) for n in names),reverse=True)[:5]
    print(f"   gpu-process CPU {cpu(gp,x0,x1):,.0f} ms in the span; by thread: "+'; '.join(f"{n} {c:,.0f}" for c,n in th if c>=20))
    F=sorted([e for e in X if e['name'] in('ContextVk::finishImpl','ContextVk::flushAndSubmitCommands','ContextVk::flushImpl') and x0<=pg(e['ts'])<=x1],key=lambda e:-e.get('dur',0))[:3]
    for f in F:
        ch=[e['name'] for e in X if e['ts']<=f['ts'] and e['ts']+e.get('dur',0)>=f['ts']+f['dur'] and e is not f and e['name'] not in('ThreadControllerImpl::RunTask','Scheduler::RunTask')]
        print(f"   gpu main: {f['name']} {f['dur']/1000:,.1f} ms, {pg(f['ts']):,.1f} to {pg(f['ts']+f['dur']):,.1f}; under: {' -> '.join(c[:44] for c in ch[:5])}")
    tk=sorted([e for e in X if e['name']=='ThreadControllerImpl::RunTask' and x0<=pg(e['ts'])<=x1],key=lambda e:-e.get('dur',0))[:3]
    for t in tk:
        inner=[e for e in X if e['ts']>=t['ts'] and e['ts']+e.get('dur',0)<=t['ts']+t['dur'] and e is not t]
        sm=collections.Counter()
        for e in inner: sm[e['name']]=max(sm[e['name']],e.get('dur',0))
        print(f"   gpu main task {t['dur']/1000:,.1f} ms at {pg(t['ts']):,.1f}: "+'; '.join(f"{n[:46]} {v/1000:,.0f}" for n,v in sm.most_common(5)))
    tot=sum(min(pg(e['ts']+e.get('dur',0)),x1)-max(pg(e['ts']),x0) for e in X if e['name']=='ThreadControllerImpl::RunTask' and pg(e['ts'])<x1 and pg(e['ts']+e.get('dur',0))>x0)
    print(f"   gpu main thread under tasks {tot:,.0f} ms of the span")
    for k in rm:
        big=sorted([e for e in ev if e.get('ph')=='X' and (e['pid'],e['tid'])==k and x0<=pg(e['ts'])<=x1 and e.get('dur',0)>=200000 and e['name'] not in('ThreadControllerImpl::RunTask',)],key=lambda e:-e['dur'])[:4]
        if big: print(f"   page main thread, events of 200 ms or more: "+'; '.join(f"{e['name'][:46]} {e['dur']/1000:,.0f} ms at {pg(e['ts']):,.0f}" for e in big))
