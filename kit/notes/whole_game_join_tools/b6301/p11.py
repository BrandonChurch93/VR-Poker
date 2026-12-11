# B6560 (3): the print made from the page's own CPU profile of one press (prof2.mjs) and a9's reading of the same press.
import json,sys,collections
P=json.load(open(sys.argv[1])); got=json.load(open(sys.argv[2])); g=got['got']
pr=P['profile']; nodes={n['id']:n for n in pr['nodes']}; parent={}
for n in pr['nodes']:
    for c in n.get('children',[]): parent[c]=n['id']
t=pr['startTime']; samp=[]
for s,dl in zip(pr['samples'],pr['timeDeltas']): t+=dl; samp.append((t,s,dl))
b0,b1=P['startBracket']; e0,e1=P['stopBracket']
print(f"profile: {len(samp)} samples over {(pr['endTime']-pr['startTime'])/1000:.0f} ms; the page's clock just before the start {b0:.1f} ms and just after {b1:.1f} ms (bracket {b1-b0:.1f} ms); at the stop {e0:.1f} and {e1:.1f} ms; the page's clock ran {e0-b1:.0f} to {e1-b0:.0f} ms between, the profile's {(pr['endTime']-pr['startTime'])/1000:.0f} ms")
ds=sorted(x[2] for x in samp); print(f"sample spacing: median {ds[len(ds)//2]} us, least {ds[0]} us (asked 1000 us, no finer)")
anchor=pr['startTime']-(b0+b1)/2*1000   # profile us at the page's clock 0
press=anchor+P['pressNow']*1000
tk=g['ticks']; tr={x['n']:x for x in g['turns']}
start=lambda n: press+tk[n-1]*1e6
print("a9's own numbers for this press: turn 1 began %.2f s after the press; turns 1 to 6, ms on the page's thread | ms to the next turn's start: %s"%(tk[0],' '.join(f"{n}:{tr[n]['work']:.1f}|{tr[n]['wall']:.1f}" for n in range(1,7))))
print("   calls of 50 ms or over after the press: %s; first built %d; hook error %s"%([(c['name'],round(c['ms'],1),c['frame']-g['b6340']['f0']) for c in g['slow'] if c['afterPress']],len(g['first']),g.get('hookError')))
big=[n for n in range(1,7) if tr[n]['wall']>2000]
stands=[("THE STAND FROM THE PRESS TO TURN 1 (not asked)",press,start(1))]
names=["THE STAND OF TURN 2 (the first long stand)","THE STAND OF TURN 4 (the second long stand)"]
for j,n in enumerate(big[:2]): stands.append((f"{names[j]}: turn {n}'s start to turn {n+1}'s start; turn {n} itself {tr[n]['work']:.1f} ms on the page's thread",start(n),start(n+1)))
key=lambda i:(lambda cf:(cf.get('functionName') or '(anonymous)',(cf.get('url') or '').split('/')[-1].split('?')[0][:36],cf.get('lineNumber',-1)+1,cf.get('columnNumber',-1)+1))(nodes[i]['callFrame'])
fmt=lambda k: f"{k[0]} {k[1]+':'+str(k[2])+':'+str(k[3]) if k[1] else '(the browser itself, no file)'}"
for name,a,b in stands:
    acc=collections.defaultdict(float); bynode=collections.defaultdict(float)
    for ts,s,dl in samp:
        if a<ts<=b: acc[key(s)]+=dl; bynode[s]+=dl
    idle=sum(v for k,v in acc.items() if k[0]=='(idle)')/1000; tot=sum(acc.values())/1000
    print(f"{name}. {(b-a)/1000:.1f} ms long; samples cover {tot:.1f} ms of it.")
    print(f"   THE PAGE'S THREAD: AT WORK {tot-idle:.1f} ms, IDLE {idle:.1f} ms")
    print("   the ten functions with the most own time (ms, name, built file:line:column):")
    for k,v in sorted([(k,v) for k,v in acc.items() if k[0]!='(idle)'],key=lambda x:-x[1])[:10]: print(f"      {v/1000:8.1f}  {fmt(k)}")
    gp=[(v,i) for i,v in bynode.items() if nodes[i]['callFrame'].get('functionName')=='getProgramParameter']
    if gp and name.startswith("THE STAND OF TURN 2"):
        v,i=max(gp); print(f"   THE CHAIN INTO getProgramParameter ({v/1000:.1f} ms of own time in this stand), from the call up to the root:")
        while i is not None:
            print(f"      {fmt(key(i))}"); i=parent.get(i)
    elif name.startswith("THE STAND OF TURN 2"):
        print("   no sample inside getProgramParameter in this stand")
# the chain wherever the longest getProgramParameter after the press lies
acc=collections.defaultdict(float)
for ts,s,dl in samp:
    if ts>press and nodes[s]['callFrame'].get('functionName')=='getProgramParameter': acc[s]+=dl
if acc:
    i=max(acc,key=acc.get); print(f"THE CHAIN INTO THE getProgramParameter WITH THE MOST OWN TIME AFTER THE PRESS ({acc[i]/1000:.1f} ms), from the call up to the root:")
    while i is not None: print(f"      {fmt(key(i))}"); i=parent.get(i)
