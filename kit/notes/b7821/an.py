# /dev/shm/b7821/an.py: reads b.rows.txt and c.rows.txt of the one print. Pairs as sum35 counts them: outlines cut over 1 mm2 and heights nearer than TH less 1 mm.
import re,sys,math
sys.path.insert(0,'/dev/shm/b7798'); import sum19 as S
TH=0.006
def rows(f,tag):
    R={}
    for l in open(f):
        m=re.match(tag+r' (\d+) (\S+) drawn (\S+) (\S+) (\S+) (\S+) \| world (\S+) (\S+) (\S+) (\S+) \| path (\d) \| endY (\S+) \| stamp (\d)',l)
        if not m: 
            if l.startswith(tag+' ') : print('UNREAD',l[:80])
            continue
        R.setdefault(m[2],[]).append(dict(t=int(m[1]),d=tuple(float(m[i]) for i in (3,4,5,6)),w=tuple(float(m[i]) for i in (7,8,9,10)),path=int(m[11]),endY=float(m[12])))
    return R
B=rows('b.rows.txt','B'); first=12733
lies=[l.split() for l in open('b.rows.txt') if l.startswith('LIES')]
print('(b) pieces',len(B),'rows each',sorted(set(len(v) for v in B.values())),'; the winner\'s lying stacks at the stamp',len(lies),'piles',sorted(set(x[8] for x in lies)),'heights',sorted(set(x[5] for x in lies)))
info={}
for id,v in sorted(B.items(), key=lambda kv:int(kv[0].split('.')[-1]) if kv[0].split('.')[-1].isdigit() else 0):
    d0=v[0]['d']; leave=next((r['t'] for r in v if max(abs(r['d'][i]-d0[i]) for i in range(3))>0.005),None)
    last=v[-1]['d']; land=next((r['t'] for r in v if max(abs(r['d'][i]-last[i]) for i in range(3))<=0.005 and all(max(abs(q['d'][i]-last[i]) for i in range(3))<=0.005 for q in v if q['t']>=r['t'])),None)
    wrest=next((r['t'] for r in v if r['path']==0 and all(q['path']==0 for q in v if q['t']>=r['t'])),None)
    wleave=next((r['t'] for r in v if max(abs(r['w'][i]-v[0]['w'][i]) for i in range(3))>0.005),None)
    endYs=[r['endY'] for r in v]; rises=sum(1 for a,b in zip(endYs,endYs[1:]) if b-a>0.5); 
    diff=max(max(abs(r['d'][i]-r['w'][i]) for i in range(3)) for r in v)
    info[id]=(leave,land,wrest)
    print(id, 'drawn leaves +%s'%(leave-first if leave else None),'drawn landed +%s'%(land-first if land else None),'world leaves +%s'%(wleave-first if wleave else None),'world rests +%s'%(wrest-first if wrest else None),'end y drawn %.2f world %.2f'%(last[1],v[-1]['w'][1]),'endY rises',rises,'drawn-world most %.1f mm'%diff)
ticks=sorted(set(r['t'] for v in B.values() for r in v)); ids=list(B)
at={id:{r['t']:r for r in B[id]} for id in ids}
wfirst=min(x[2] for x in info.values())
def pairs(t,only=None):
    n=0;who=[]
    for i in range(len(ids)):
        for j in range(i+1,len(ids)):
            a=at[ids[i]].get(t);b=at[ids[j]].get(t)
            if not a or not b: continue
            if only and not only(ids[i],t,ids[j]): continue
            da,db=a['d'],b['d']
            if TH-abs(da[1]-db[1])/1000>0.001 and S.cut(S.rect(da[0]/1000,da[2]/1000,math.radians(da[3])),S.rect(db[0]/1000,db[2]/1000,math.radians(db[3])))>1e-6: n+=1;who.append((ids[i],ids[j]))
    return n,who
landed=lambda a,t,b: info[a][1] is not None and info[b][1] is not None and t>=info[a][1] and t>=info[b][1]
going=lambda a,t,b: not (info[a][1] and t>=info[a][1]) and not (info[b][1] and t>=info[b][1]) and info[a][0] and info[b][0] and t>=info[a][0] and t>=info[b][0]
allp=set();lp=set();gp=set();most=(0,0)
for t in ticks:
    n,w=pairs(t); allp|=set(w); most=max(most,(n,t))
    if t<wfirst:
        n2,w2=pairs(t,landed); lp|=set(w2)
    n3,w3=pairs(t,going); gp|=set(w3)
N=len(ids)*(len(ids)-1)//2
print('pairs of',N,': drawn in one another on some count',len(allp),'; most on one count',most[0],'at +%d'%(most[1]-first),'; both drawn landed, before the world\'s first rest (+%d): %d'%(wfirst-first,len(lp)),'; both going:',len(gp))
n,w=pairs(ticks[-1]); print('on the last count (+%d) pairs in one another %d; drawn heights at the end'%(ticks[-1]-first,n),sorted(set(round(B[i][-1]['d'][1],2) for i in ids)),'; world heights',sorted(set(round(B[i][-1]['w'][1],2) for i in ids)))
for t in (wfirst-1,):
    hs=sorted(round(at[i][t]['d'][1],2) for i in ids); print('drawn heights at +%d:'%(t-first),hs)
C=rows('c.rows.txt','C')
for id,v in C.items():
    endYs=[r['endY'] for r in v]; ys=[r['d'][1] for r in v]
    print('(c)',id,'rows',len(v),'ticks',v[0]['t'],v[-1]['t'],'endY values',sorted(set(endYs)),'rises of endY',sum(1 for a,b in zip(endYs,endYs[1:]) if b-a>0.5),'; drawn y first %.2f most %.2f last %.2f'%(ys[0],max(ys),ys[-1]),'; drawn-world most %.2f'%max(max(abs(r['d'][i]-r['w'][i]) for i in range(3)) for r in v),'; rests at tick',next(r['t'] for r in v if r['path']==0),'; largest step mm %.1f'%max(math.dist(a['d'][:3],b['d'][:3]) for a,b in zip(v,v[1:])))
print('--- second reading: landed over the felt (x, z at the last place) apart from the height')
hl={}
for id in ids:
    v=B[id]; last=v[-1]['d']
    hl[id]=next(r['t'] for r in v if all(math.hypot(q['d'][0]-last[0],q['d'][2]-last[2])<=0.005 for q in v if q['t']>=r['t']))
print('x, z landed, by piece:',' '.join('%s +%d'%(i.split('.',1)[1],hl[i]-first) for i in ids))
hland=lambda a,t,b: t>=hl[a] and t>=hl[b]
hp=set();hpb=set();mostb=(0,0)
for t in ticks:
    n,w=pairs(t,hland); hp|=set(w)
    if t<wfirst: hpb|=set(w)
    mostb=max(mostb,(n,t))
print('pairs both landed over the felt and in one another: on some count %d of %d; before the world\'s first rest %d; most on one count %d at +%d'%(len(hp),N,len(hpb),mostb[0],mostb[1]-first))
for t in (first+20,first+25,first+30,first+35,first+40,first+45,first+50,first+55,first+58):
    n,w=pairs(t,hland); print(' +%d: landed over the felt %d; of them in one another pairs %d; drawn heights of the landed %s'%(t-first,sum(1 for i in ids if t>=hl[i]),n,sorted(round(at[i][t]['d'][1]) for i in ids if t>=hl[i])))
n,w=pairs(ticks[-1])
for a,b in w:
    da,db=at[a][ticks[-1]]['d'],at[b][ticks[-1]]['d']
    print(' at rest',a,b,'y %.0f'%da[1],'cut mm2 %.0f'%(1e6*S.cut(S.rect(da[0]/1000,da[2]/1000,math.radians(da[3])),S.rect(db[0]/1000,db[2]/1000,math.radians(db[3])))),'apart mm %.1f'%math.hypot(da[0]-db[0],da[2]-db[2]))
# the largest drawn step of a pot's piece on one count, and the largest rise
big=max((math.dist(a['d'][:3],b['d'][:3]),id,b['t']-first) for id in ids for a,b in zip(B[id],B[id][1:]))
up=sorted(((b['d'][1]-a['d'][1]),id,b['t']-first) for id in ids for a,b in zip(B[id],B[id][1:]) if t>=0 and b['t']>=hl[id] and b['d'][1]-a['d'][1]>0.5)
print('largest drawn step on one count %.1f mm (%s at +%d); rises of a piece landed over the felt: %d, of mm %s'%(big[0],big[1],big[2],len(up),sorted(set(round(x[0]) for x in up))))
