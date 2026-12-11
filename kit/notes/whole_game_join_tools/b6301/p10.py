# B6547 (3): the print made from the browser's trace of one press (prof.mjs) and a9's reading of the same press.
import json,sys,collections
trace,gotf=sys.argv[1],sys.argv[2]
d=json.load(open(trace)); ev=d['traceEvents'] if isinstance(d,dict) else d
got=json.load(open(gotf)); g=got['got']
print(f"trace events {len(ev)}")
tname={}; pname={}
for e in ev:
    if e.get('ph')=='M':
        if e['name']=='thread_name': tname[(e['pid'],e['tid'])]=e['args'].get('name')
        if e['name']=='process_name': pname[e['pid']]=e['args'].get('name')
nav=[e for e in ev if e.get('name')=='navigationStart' and 'tier=rough' in json.dumps(e.get('args',{}))]
rp,rt=nav[0]['pid'],nav[0]['tid']; nav_ts=nav[0]['ts']
print(f"the page's process {rp} ({pname.get(rp)}), its thread {rt} ({tname.get((rp,rt))}); navigation starts found {len(nav)}")
clicks=[e for e in ev if e.get('pid')==rp and e.get('name')=='EventDispatch' and e.get('args',{}).get('data',{}).get('type')=='click']
press=clicks[0]['ts'] if clicks else None
print(f"click events on the page's thread {len(clicks)}; the press lies {(press-nav_ts)/1e6:.2f} s after the page's start" if press else "NO CLICK EVENT FOUND")
tk=g['ticks']; tr={t['n']:t for t in g['turns']}
start=lambda n: press+tk[n-1]*1e6
walls=[(n,tr[n]['wall']) for n in range(1,7)]
print("a9's own numbers for this press: turn 1 began %.2f s after the press; turns 1 to 6, ms on the page's thread | ms to the next turn's start: %s"%(tk[0],' '.join(f"{n}:{tr[n]['work']:.1f}|{tr[n]['wall']:.1f}" for n in range(1,7))))
big=[n for n,w in walls if w>2000]
stands=[("stand 1 (the press to turn 1's start)",press,start(1))]
for j,n in enumerate(big[:2]): stands.append((f"stand {j+2} (turn {n}'s start to turn {n+1}'s start; turn {n} itself {tr[n]['work']:.1f} ms on the page's thread)",start(n),start(n+1)))
gp=[p for p,nm in pname.items() if nm and 'GPU' in nm]; gpu_threads=[(p,t) for (p,t),nm in tname.items() if p in gp and nm=='CrGpuMain']
def union(iv):
    iv=sorted(iv); tot=0; cur=None; longest=0; out=[]
    for a,b in iv:
        if cur is None: cur=[a,b]
        elif a<=cur[1]: cur[1]=max(cur[1],b)
        else: out.append(cur); cur=[a,b]
    if cur: out.append(cur)
    return sum(b-a for a,b in out), max([b-a for a,b in out],default=0)
TASK=('RunTask','ThreadControllerImpl::RunTask','ThreadPool_RunTask')
def busy(th,a,b):
    iv=[]; names=collections.defaultdict(float); longest=0
    for e in ev:
        if e.get('ph')!='X' or (e['pid'],e['tid'])!=th: continue
        s=e['ts']; t=s+e.get('dur',0)
        if t<=a or s>=b: continue
        c=min(t,b)-max(s,a)
        if e['name'] in TASK: iv.append((max(s,a),min(t,b))); longest=max(longest,c)
        elif c>=50000: names[e['name']]=max(names[e['name']],c)
    tot,_=union(iv)
    top=sorted(names.items(),key=lambda x:-x[1])[:7]
    return tot/1000,longest/1000,', '.join(f"{k} {v/1000:.0f}" for k,v in top)
# the CPU samples of the page's thread
prof={}
for e in ev:
    if e.get('name')=='Profile' and e.get('pid')==rp: prof[e['id']]=dict(t0=e['args']['data']['startTime'],tid=e['tid'],nodes={},samples=[])
for e in ev:
    if e.get('name')=='ProfileChunk' and e.get('id') in prof:
        p=prof[e['id']]; cp=e['args']['data'].get('cpuProfile',{})
        for n in cp.get('nodes',[]): p['nodes'][n['id']]=n
        p['samples'].append((e['ts'],cp.get('samples',[]),e['args']['data'].get('timeDeltas',[])))
def samples(p):
    t=p['t0']; out=[]
    for _,ss,dd in sorted(p['samples'],key=lambda x:x[0]):
        for s,dl in zip(ss,dd): t+=dl; out.append((t,s,dl))
    return out
best=None
for k,p in prof.items():
    ss=samples(p); p['ss']=ss
    print(f"CPU samples: profile {k} on thread {p['tid']} ({tname.get((rp,p['tid']))}), {len(ss)} samples")
    if p['tid']==rt and (best is None or len(ss)>len(best['ss'])): best=p
def own(a,b):
    acc=collections.defaultdict(float)
    if not best: return acc
    for t,s,dl in best['ss']:
        if a<t<=b:
            cf=best['nodes'].get(s,{}).get('callFrame',{})
            acc[(cf.get('functionName') or '(anonymous)',(cf.get('url') or '').split('/')[-1][:40],cf.get('lineNumber',-1)+1,cf.get('columnNumber',-1)+1)]+=dl
    return acc
for name,a,b in stands:
    pt=busy((rp,rt),a,b); o=own(a,b); idle=sum(v for k,v in o.items() if k[0]=='(idle)')/1000; non=sum(v for k,v in o.items() if k[0]!='(idle)')/1000
    top=sorted([(k,v) for k,v in o.items() if k[0]!='(idle)'],key=lambda x:-x[1])[:4]
    print(f"{name}: {(b-a)/1000:.1f} ms long.")
    print(f"   the page's thread: tasks run {pt[0]:.1f} ms of it, the longest {pt[1]:.1f} ms; events of 50 ms or over in it (name ms): {pt[2] or 'none'}")
    print(f"   the page's thread by its CPU samples: at work {non:.1f} ms, idle {idle:.1f} ms; most own time: {'; '.join(f'{k[0]} {k[1]}:{k[2]}:{k[3]} {v/1000:.0f} ms' for k,v in top)}")
    for th in gpu_threads:
        gt=busy(th,a,b); print(f"   the drawer's process {th[0]} thread {tname.get(th)}: tasks run {gt[0]:.1f} ms of it, the longest {gt[1]:.1f} ms; events of 50 ms or over (name ms): {gt[2] or 'none'}")
a=press; b=start(6)+tr[6]['work']*1000; o=own(a,b)
print(f"FROM THE PRESS TO TURN 6'S END ({(b-a)/1000:.0f} ms): the ten functions with the most own time on the page's thread (name, built file:line:column, ms; (idle) left out, {sum(v for k,v in o.items() if k[0]=='(idle)')/1000:.0f} ms):")
for k,v in sorted([(k,v) for k,v in o.items() if k[0]!='(idle)'],key=lambda x:-x[1])[:10]: print(f"   {v/1000:8.1f} ms  {k[0]}  {k[1] or '(the browser, no file)'}:{k[2]}:{k[3]}")
grp={'draw calls':('drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','drawRangeElements'),'uploads of pictures':('texImage2D','texSubImage2D','texStorage2D','texImage3D','texSubImage3D','compressedTexImage2D','compressedTexSubImage2D','generateMipmap'),'uploads of buffers':('bufferData','bufferSubData'),'asks of programs':('getProgramParameter','getProgramInfoLog','getUniformLocation','getActiveUniform','getActiveAttrib','linkProgram','useProgram','compileShader')}
for gname,fs in grp.items():
    parts=collections.defaultdict(float)
    for k,v in o.items():
        if k[0] in fs and not k[1]: parts[k[0]]+=v
    print(f"   own time inside {gname}: {sum(parts.values())/1000:.1f} ms ({', '.join(f'{k} {v/1000:.1f}' for k,v in sorted(parts.items(),key=lambda x:-x[1])) or 'no sample'})")
