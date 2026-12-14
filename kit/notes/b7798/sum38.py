# 45.373's sum, named and forecast there first. By sum, weak, zero starts; no engine, no line of the repo run.
# sum35's form fed with the print's own ten pieces (kit/notes/b7821/b.rows.txt): each one's first drawn place, its last place, its pile, the count the world lays it to rest.
# The piece stands until the cut (the print: cut at +3), then goes straight from where it lay to its way's end in max(12, ceil(2 x far / 0.05)) counts, e = 1 - (1 - u)^2;
# the end's height is the pile's top on that count: what lay there and what the world has laid to rest there.
import re,math
TH=0.006; FELT=0.740; first=12733; CUT=3
B={}; lies=[]
for l in open('/dev/shm/b7821/b.rows.txt'):
    if l.startswith('LIES'):
        w=l.split(); lies.append((float(w[4]),float(w[5]),float(w[6]))); continue
    m=re.match(r'B (\d+) (\S+) drawn (\S+) (\S+) (\S+) (\S+) \| world (\S+) (\S+) (\S+) (\S+) \| path (\d)',l)
    if m: B.setdefault(m[2],[]).append((int(m[1])-first,[float(m[i])/1000 for i in (3,4,5)],int(m[11])))
pile_of=lambda x: 0 if x<0.365 else 1
base=[sum(1 for x,y,z in lies if pile_of(x/1000)==i) for i in (0,1)]
ps={}
for id,v in B.items():
    f=v[0][1]; to=v[-1][1]; rest=next(c for c,p,path in v if path==0 and all(q[2]==0 for q in v if q[0]>=c))
    ps[id]=dict(f=f,to=to,pile=pile_of(to[0]),rest=rest)
print('lying at the stamp, by pile:',base,'; pieces to each pile:',[sum(1 for p in ps.values() if p['pile']==i) for i in (0,1)])
worst=(0,None,None); land={}; h30=[]; rises=0; rsz=set(); pairs=set(); wfirst=min(p['rest'] for p in ps.values())
prev={}
for c in range(1,64):
    lying=[base[i]+sum(1 for q in ps.values() if q['pile']==i and q['rest']<=c) for i in (0,1)]
    now={}
    for id,p in ps.items():
        row=next((r for r in B[id] if r[0]==c),None)
        if row is None: continue
        if c>=p['rest']: at=p['to'][:]; part='rest'
        elif c<=CUT: at=p['f'][:]; part='stands'
        else:
            to=[p['to'][0],FELT+TH/2+lying[p['pile']]*TH,p['to'][2]]; far=math.dist(p['f'],to); ticks=max(12,math.ceil(2*far/0.05)); n=c-CUT
            if n>=ticks: at=to; part='landed'; land.setdefault(id,c)
            else:
                e=1-(1-n/ticks)**2; at=[p['f'][i]+(to[i]-p['f'][i])*e for i in range(3)]; part='goes'
        d=max(abs(at[i]-row[1][i]) for i in range(3))*1000
        if d>worst[0]: worst=(d,id,c)
        now[id]=(part,at)
        if part=='landed' and id in prev and prev[id][0]=='landed' and at[1]-prev[id][1][1]>0.0005: rises+=1; rsz.add(round((at[1]-prev[id][1][1])*1000))
    if c<wfirst:
        L=[i for i in now if now[i][0]=='landed']
        for a in range(len(L)):
            for b in range(a+1,len(L)):
                if ps[L[a]]['pile']==ps[L[b]]['pile'] and TH-abs(now[L[a]][1][1]-now[L[b]][1][1])>0.001: pairs.add((L[a],L[b]))
    if c==30: h30=sorted(round(now[i][1][1]*1000) for i in now)
    prev=now
print('the sum against the print, every piece on every count 1 to 63: the largest difference of a drawn place %.3f mm (%s at +%s)'%worst)
print('landed by the sum at counts',' '.join('%s +%d'%(i.split('.',1)[1],land[i]) for i in ps))
print('heights at +30 by the sum:',h30)
print('pairs both landed in one pile at one height before the world\'s first rest (+%d): %d of 45'%(wfirst,len(pairs)))
print('rises of a landed piece by the sum: %d, of mm %s'%(rises,sorted(rsz)))
