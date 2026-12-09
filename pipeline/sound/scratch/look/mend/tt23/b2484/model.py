import json,sys
q=json.load(open('queue.json'))
def order(name):
    if name=='now': return q
    if name=='sounds-first':
        key=lambda j:(0 if j['rank']==0 else 1 if j['rank'] in (2,3) else 2 if j['rank']==1 else 3)
        return sorted(q,key=lambda j:(key(j),j['rank'],j['n']))
S=int(sys.argv[1]) if len(sys.argv)>1 else 237; R=float(sys.argv[2]) if len(sys.argv)>2 else 0.35
for name in ('now','sounds-first'):
    o=order(name); place={(j['id'],j['piece']):i+1 for i,j in enumerate(o)}
    last23=max(i+1 for i,j in enumerate(o) if j['rank'] in (2,3)); lastline=max(i+1 for i,j in enumerate(o) if j['rank']==1)
    print(name,'files',len(o),'last of rank 2/3 at place',last23,'last first-night line at place',lastline,'asked s after seat: sounds',round(max(0,(last23-S)/R),1),'lines',round(max(0,(lastline-S)/R),1),'whole queue',round((len(o)-S)/R,1))
    for f in ('first.1987','first.1','first.2','first.3'):
        d=json.load(open(f+'.json')); hz=d['hz']; out={}
        for r in d['rows']:
            p=place.get((r['id'],r['piece']))
            if p is None: continue
            asked=max(0,(p-S)/R); due=r['first']/hz
            k='sound 2/3' if r['rank'] in (2,3) else 'line 1' if r['rank']==1 else 'rank '+str(r['rank'])
            t=out.setdefault(k,[0,0,0.0]); t[0]+=1
            if due<asked: t[1]+=1; t[2]=max(t[2],asked-due)
        print('  ',f,d['ticks'],{k:f"{v[1]} of {v[0]} due before asked, most {round(v[2])} s" for k,v in sorted(out.items())})
