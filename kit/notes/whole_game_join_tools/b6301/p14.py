# B6570 (5): the third press (the lobby standing 60 s first): the lobby's stand and the fences, from the profile and a10's reading. p11.py reads the stands.
import json,sys,collections
R=json.load(open(sys.argv[1])); G=json.load(open(sys.argv[2])); g=G['got']; b=g['b6340']; pr=R['profile']; T=G['T']
nodes={n['id']:n for n in pr['nodes']}
t=pr['startTime']; samp=[]
for s,dl in zip(pr['samples'],pr['timeDeltas']): t+=dl; samp.append((t,s,dl))
b0,b1=R['startBracket']; anchor=pr['startTime']-(b0+b1)/2*1000; press=anchor+R['pressNow']*1000
f0=b['f0']; cb0={int(k):v for k,v in b['cb0'].items()}; cb1={int(k):v for k,v in b['cb1'].items()}; P=b['press']
def nm(i):
    cf=nodes[i]['callFrame']; u=(cf.get('url') or '').split('/')[-1].split('?')[0][:30]
    return f"{cf.get('functionName') or '(anonymous)'}{' '+u+':'+str(cf.get('lineNumber',-1)+1)+':'+str(cf.get('columnNumber',-1)+1) if u else ''}"
print(f"addr>press {(T['sit']-T['addr'])/1000:.2f} s; press at {P:.0f} ms on the page's clock (prof2 read {R['pressNow']:.0f}); lobby callback turns before the press {f0-min(cb0)}; samples {len(samp)}; profile {(pr['endTime']-pr['startTime'])/1000:.0f} ms")
long=sorted(((cb1[k]-cb0[k],k) for k in cb0 if k<=f0),reverse=True)[:3]
print("the three longest lobby turns (ms of redraw callbacks' span; turn; start and end, ms before the press): "+'; '.join(f"{d:.0f} ms, turn {k-f0}, {P-cb0[k]:.0f}>{P-cb1[k]:.0f}" for d,k in long))
k=long[0][1]; a=anchor+cb1[k]*1000
gaps=sorted(((cb0[j+1]-cb0[j],j) for j in cb0 if j+1 in cb0 and j>=k and j<f0),reverse=True)[:3]
print("the three longest waits between the starts of lobby turns after the long one, ms: "+'; '.join(f"{d:.0f} (turn {j-f0}, {P-cb0[j]:.0f} ms before the press)" for d,j in gaps)+f"; turns from the long one to the press: {f0-k}")
for name,x,y in [("THE LOBBY'S LONG TURN",anchor+cb0[k]*1000,a),("THE LOBBY STANDING, from the end of its long turn to the press",a,press)]:
    acc=collections.Counter()
    for ts,s,dl in samp:
        if x<ts<=y: acc[nm(s)]+=dl
    idle=acc.get('(idle)',0)/1000; tot=sum(acc.values())/1000
    print(f"{name}: {(y-x)/1000:.1f} ms; THE PAGE'S THREAD AT WORK {tot-idle:.1f} ms, IDLE {idle:.1f} ms")
    print("   most own time, ms: "+'; '.join(f"{n} {v/1000:.1f}" for n,v in acc.most_common(11) if n!='(idle)'))
sm=G['b6519']['samp']; base=next((x['draws'] for x in sm if x['at']=='a'),None)
print(f"draw calls counted by the reader from the page's start to the first callback after the press: {base} (80 in the second press)")
tr={t['n']:t for t in g['turns']}; dr={}
for s in sm:
    if s['at']=='b': dr[s['turn']]=max(dr.get(s['turn'],0),s['draws'])
cum=base or 0; row=[]
for n in range(1,9):
    if n not in tr: break
    d=dr.get(n); dd=None if d is None else d-cum; cum=d if d is not None else cum
    row.append(f"{n}:{'-' if dd is None else dd}/{(tr[n]['gl'] or {}).get('fenceSync#',0)}/{tr[n]['work']:.1f}/{tr[n]['wall'] if tr[n]['wall'] is not None else float('nan'):.1f}")
print("turns as draw calls/fences laid/ms on the page's thread/ms to the next turn: "+'  '.join(row))
print("turn 1 began %.2f s after the press; redraw callbacks between the press and turn 1: %d"%(g['ticks'][0],sum(1 for s in sm if s['at']=='a' and 0<s['t']<g['ticks'][0]*1000-1)))
print("calls of 50 ms or over after the press: %s"%[(c['name'],round(c['ms'],1),c['frame']-f0) for c in g['slow'] if c['afterPress']])
print("getProgramParameter on turns 1..4, ms/count: "+'  '.join(f"{n}:{(tr[n]['gl'] or {}).get('getProgramParameter',0):.1f}/{(tr[n]['gl'] or {}).get('getProgramParameter#',0)}" for n in range(1,5)))
