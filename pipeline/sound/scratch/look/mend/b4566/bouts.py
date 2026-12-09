import json
for name in ['own','join']:
    rows=[r for r in json.load(open(f'{name}/night.first.s2.take.json'))['sound'] if r['id']=='table.fingertap']
    bouts=[]
    for r in rows:
        if bouts and r['tick']-bouts[-1][-1]['tick']<=60: bouts[-1].append(r)
        else: bouts.append([r])
    print(name, "taps",len(rows),"bouts",len(bouts))
    for b in bouts:
        t=[r['tick'] for r in b]
        print("  from tick",t[0],"to",t[-1],":",len(b),"taps; steps",sorted(set(t[i+1]-t[i] for i in range(len(t)-1))))
