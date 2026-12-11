# B6570 (4), by record, no press: lobby before each press; fences and draw calls by turn; redraw callbacks inside each stand; and from the one profile (P2)
# the idle runs of each stand with the last function before and the first after.
import json,sys,glob,os,collections
tags=['TIP_1','TIP_2','TIP_3','TIP_4','TIP_5','TIP_6','T2_1','T2_2','T2_3','T2_4','T2_5','T2_6','P1','P2']
print("A. EACH PRESS, FROM a9's READING. addr>press = s from the address to the press (a9 presses as soon as Sit down is offered); lobby cb = redraw callbacks' turns before the press;")
print("   link>press = ms from the start of the turn on which the long call's program was linked (the lobby's one drawn frame and its rest-link) to the press;")
print("   then turns 1..6 as  draw calls/fences laid/ms on the page's thread/ms to the next turn.  '-' = no GL call of the timed list on that turn.")
for tg in tags:
    G=json.load(open(f'/tmp/b6301/a9_{tg}.got.json')); g=G['got']; b=g['b6340']; T=G['T']; f0=b['f0']; cb0={int(k):v for k,v in b['cb0'].items()}
    press=b.get('press')
    lf=[c['prog']['linkedFrame'] for c in g['slow'] if c.get('afterPress') and isinstance(c.get('prog'),dict) and 'linkedFrame' in c['prog']]
    asks=[a for a in g['firstAsks'] if a.get('turn') is not None]
    lk=lf[0] if lf else None
    lp=(press-cb0[lk]) if (lk in cb0 and press is not None) else None
    first=min(cb0.values()) if cb0 else None
    samp=G['b6519']['samp']; dr={}
    for s in samp:
        if s['at']=='b': dr[s['turn']]=max(dr.get(s['turn'],0),s['draws'])
    cum=next((x['draws'] for x in samp if x['at']=='a'),0); row=[]  # the count runs on from before the press: the first read after it is the base
    tr={t['n']:t for t in g['turns']}
    for n in range(1,7):
        d=dr.get(n); dd=None if d is None else d-cum; cum=d if d is not None else cum
        gl=tr[n]['gl'] or {}
        row.append(f"{n}:{'-' if dd is None else dd}/{gl.get('fenceSync#',0)}/{tr[n]['work']:.1f}/{tr[n]['wall']:.1f}")
    cbin=lambda a,b:[round(s['t']) for s in samp if s['at']=='a' and a<s['t']<b]
    tk=[x*1000 for x in g['ticks']]
    big=[n for n in range(1,7) if tr[n]['wall']>2000]
    cbs=' '.join(f"turn {n}>{n+1}: {len(cbin(tk[n-1]+tr[n]['work']+1,tk[n]-1))}" for n in big)
    print(f"{tg:6} addr>press {(T['sit']-T['addr'])/1000:5.2f} s; press at {press} ms on the page's clock; first lobby cb at {first:.0f} ms; lobby cb turns {f0-min(cb0) if cb0 else None}; link turn {None if lk is None else lk-f0}; link>press {'n/a' if lp is None else f'{lp:.0f} ms'}; cb between press and turn 1: {len(cbin(0,tk[0]-1))}; cb inside the long stands after the turn's own work, {cbs}")
    print("        "+'  '.join(row))
    cb1={int(k):v for k,v in b['cb1'].items()}
    print('        the last lobby turns, ms before the press, start>end of the redraw callbacks on each: '+'  '.join(f"turn {k-f0}: {press-cb0[k]:.0f}>{press-cb1[k]:.0f}" for k in range(f0-4,f0+1) if k in cb0))
# B. profile P2
P=json.load(open('/tmp/b6301/a9_P2.got.json')); g=P['got']; R=json.load(open(sys.argv[1])); pr=R['profile']
nodes={n['id']:n for n in pr['nodes']}; parent={}
for n in pr['nodes']:
    for c in n.get('children',[]): parent[c]=n['id']
t=pr['startTime']; samp=[]
for s,dl in zip(pr['samples'],pr['timeDeltas']): t+=dl; samp.append((t,s,dl))
b0,b1=R['startBracket']; press=pr['startTime']-(b0+b1)/2*1000+R['pressNow']*1000
tk=g['ticks']; start=lambda n: press+tk[n-1]*1e6
def nm(i):
    cf=nodes[i]['callFrame']; u=(cf.get('url') or '').split('/')[-1].split('?')[0][:30]
    return f"{cf.get('functionName') or '(anonymous)'}{' '+u+':'+str(cf.get('lineNumber',-1)+1)+':'+str(cf.get('columnNumber',-1)+1) if u else ''}"
def chain(i,k=7):
    out=[]
    while i is not None and nodes[i]['callFrame'].get('functionName')!='(root)': out.append(nm(i)); i=parent.get(i)
    return ' < '.join(out[:k])+(' < ...' if len(out)>k else '')
isidle=lambda s: nodes[s]['callFrame'].get('functionName')=='(idle)'
# a9's own profiler: started T.prof-T.sit after the press
T=P['T']; a9p=press+(T['prof']-T['sit'])*1000
fine_b=sum(1 for ts,s,dl in samp if dl<900 and ts<a9p); fine_a=sum(1 for ts,s,dl in samp if dl<900 and ts>=a9p); nb=sum(1 for ts,s,dl in samp if ts<a9p); na=len(samp)-nb
print(f"B. THE SAMPLE SPACINGS UNDER 900 us, set against a9's own Profiler.start (a9.mjs line 169, interval 200 us, about {(T['prof']-T['sit'])} ms after the press by a9's wall clock): before it {fine_b} of {nb} spacings, after it {fine_a} of {na}")
for name,a,b in [("press to turn 1",press,start(1)),("turn 4 to turn 5",start(4),start(5))]:
    print(f"C. IDLE RUNS OF 50 ms OR OVER IN THE STAND {name} ({(b-a)/1000:.1f} ms), from the profile; ms after the press; the last function at work before and the first after, each with its callers:")
    runs=[]; cur=None; last=None
    for idx,(ts,s,dl) in enumerate(samp):
        if ts<=a-2e6 or ts>b+2e6: continue
        if isidle(s):
            if cur is None: cur=[ts-dl,ts,last,None]
            else: cur[1]=ts
        else:
            if cur is not None: cur[3]=s; runs.append(cur); cur=None
            last=s
    if cur is not None: runs.append(cur)
    work=[]
    for r in runs:
        if r[1]-r[0]>=50000 and r[1]>a and r[0]<b:
            print(f"   idle {(r[0]-press)/1000:9.1f} to {(r[1]-press)/1000:9.1f} ms ({(r[1]-r[0])/1000:7.1f} ms)")
            print(f"      before: {chain(r[2]) if r[2] is not None else 'none in reach'}")
            print(f"      after:  {chain(r[3]) if r[3] is not None else 'none in reach'}")
    # bursts of work inside the stand
    cur=None; bursts=[]
    for ts,s,dl in samp:
        if not (a<ts<=b): continue
        if not isidle(s):
            if cur is None or ts-dl-cur[1]>3000: cur=[ts-dl,ts,collections.Counter()]; bursts.append(cur)
            cur[1]=ts; 
            i=s; top=None; raf=False
            while i is not None:
                f=nodes[i]['callFrame']
                if f.get('functionName')=='i' and f.get('lineNumber')==6 and f.get('columnNumber')==50025: raf=True
                if parent.get(i) is not None and nodes[parent[i]]['callFrame'].get('functionName')=='(root)': top=nm(i)
                i=parent.get(i)
            cur[2][('REDRAW LOOP ' if raf else '')+(top or '?')]+=dl
    print(f"   bursts of work inside it (samples at work less than 3 ms apart): {len(bursts)}; of them inside the library's redraw loop (three's onAnimationFrame): {sum(1 for x in bursts if any(k.startswith('REDRAW') for k in x[2]))}")
    tot=collections.Counter()
    for x in bursts:
        for k,v in x[2].items(): tot[k]+=v
    for k,v in tot.most_common(8): print(f"      {v/1000:7.1f} ms under {k}")
    lng=sorted(bursts,key=lambda x:x[0]-x[1])[:4]
    for x in sorted(lng,key=lambda x:x[0]): print(f"      burst {(x[0]-press)/1000:9.1f} to {(x[1]-press)/1000:9.1f} ms: {', '.join(f'{k} {v/1000:.1f}' for k,v in x[2].most_common(3))}")

# D. the lobby in P2, from the same profile: from the start of the turn of the last link before the press to the press
b=P['got']['b6340']; f0=b['f0']; cb0={int(k):v for k,v in b['cb0'].items()}; anchor=pr['startTime']-(b0+b1)/2*1000
for name,a,bb in [("the load, from the profile's start to the lobby's link turn (turn -2)",pr['startTime'],anchor+cb0[f0-2]*1000),("the lobby, from the start of its link turn (turn -2) to the press",anchor+cb0[f0-2]*1000,press)]:
    acc=collections.Counter()
    for ts,s,dl in samp:
        if a<ts<=bb: acc[nm(s)]+=dl
    idle=acc.get('(idle)',0)/1000; tot=sum(acc.values())/1000
    print(f"D. P2, {name}: {(bb-a)/1000:.1f} ms; THE PAGE'S THREAD AT WORK {tot-idle:.1f} ms, IDLE {idle:.1f} ms; most own time: "+'; '.join(f"{k} {v/1000:.1f}" for k,v in acc.most_common(9) if k!='(idle)'))
    runs=[]; cur=None
    for ts,s,dl in samp:
        if not (a<ts<=bb): continue
        if isidle(s):
            if cur is None: cur=[ts-dl,ts]
            else: cur[1]=ts
        else: cur=None if cur is None else (runs.append(cur),None)[1]
    if cur: runs.append(cur)
    print("   idle runs of 500 ms or over, ms before the press: "+', '.join(f"{(press-r[0])/1000:.0f} to {(press-r[1])/1000:.0f}" for r in runs if r[1]-r[0]>=500000))
