import json,sys
S=int(sys.argv[1]); R=float(sys.argv[2])
seeds=('first.1987','first.1','first.2','first.3','later.1987')
D={f:json.load(open(f+'.json')) for f in seeds}
AH=set("cards.riffle cards.deal cards.toss cards.flip cards.slide money.push money.rake table.knock keys.drop lamp.chain neon.flicker street.car_pass street.horn_far street.siren_pass lamp.swing beads.click".split())
for name,file in (('before','queue.json'),('after','queue.after.json')):
    o=json.load(open(file)); place={(j['id'],j['piece']):i+1 for i,j in enumerate(o)}
    lastA=max(place[(j['id'],j['piece'])] for j in o if j['id'] in AH); lastL=max(place[(j['id'],j['piece'])] for j in o if j['rank']==1); firstL=min(place[(j['id'],j['piece'])] for j in o if j['rank']==1)
    print(name,'files',len(o),'last played sound at place',lastA,'first-night lines at places',firstL,'to',lastL,'| S',S,'R',R,'| asked s after the seat: last played sound',round(max(0,(lastA-S)/R),1),'last first-night line',round(max(0,(lastL-S)/R),1),'last file',round((len(o)-S)/R,1))
    for f,d in D.items():
        hz=d['hz']; out={}
        for r in d['rows']:
            p=place.get((r['id'],r['piece']))
            if p is None: continue
            asked=max(0,(p-S)/R); due=r['first']/hz
            k='played sound 2/3' if r['rank'] in (2,3) else 'line 1' if r['rank']==1 else 'rank '+str(r['rank'])
            t=out.setdefault(k,[0,0,0.0]); t[0]+=1
            if due<asked: t[1]+=1; t[2]=max(t[2],asked-due)
        print('  ',f,d['ticks'],{k:f"{v[1]}/{v[0]} most {round(v[2])} s" for k,v in sorted(out.items()) if k!='rank 0'})
