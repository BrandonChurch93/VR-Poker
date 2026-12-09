import json,sys,collections
q=json.load(open('queue.json'))
seeds=('first.1987','first.1','first.2','first.3','later.1987')
D={f:json.load(open(f+'.json')) for f in seeds}
early=collections.OrderedDict()
for f,d in D.items():
    for r in d['rows']:
        if r['rank'] in (2,3): early[r['id']]=min(early.get(r['id'],1e18),r['first'])
for i in ('street.car_pass','street.horn_far','street.siren_pass'): early.setdefault(i,7200 if 'car' in i else 36000 if 'horn' in i else 21858)
print('rank 2/3 ids played on paper in 5 nights + the street:',len(early),'files',sum(1 for j in q if j['id'] in early))
print(' '.join(f"{i}@{round(t/60)}" for i,t in sorted(early.items(),key=lambda x:x[1])))
def order(name):
    if name=='now': return q
    if name=='sounds-first':
        key=lambda j:(0 if j['rank']==0 else 1 if j['rank'] in (2,3) else 2 if j['rank']==1 else 3)
    if name=='paper-first':
        key=lambda j:(0 if j['rank']==0 else 1 if j['id'] in early else 2 if j['rank']==1 else 2.5 if j['rank'] in (2,3) else 3)
    return sorted(q,key=lambda j:(key(j),j['rank'],j['n']))
S=int(sys.argv[1]); R=float(sys.argv[2])
for name in ('now','sounds-first','paper-first'):
    o=order(name); place={(j['id'],j['piece']):i+1 for i,j in enumerate(o)}
    print(name,'S',S,'R',R)
    for f,d in D.items():
        hz=d['hz']; out={}
        for r in d['rows']:
            p=place.get((r['id'],r['piece']))
            if p is None: continue
            asked=max(0,(p-S)/R); due=r['first']/hz
            k='sound 2/3' if r['rank'] in (2,3) else 'line 1' if r['rank']==1 else 'rank '+str(r['rank'])
            t=out.setdefault(k,[0,0,0.0]); t[0]+=1
            if due<asked: t[1]+=1; t[2]=max(t[2],asked-due)
        print('  ',f,{k:f"{v[1]}/{v[0]} most {round(v[2])} s" for k,v in sorted(out.items()) if k!='rank 0'})
