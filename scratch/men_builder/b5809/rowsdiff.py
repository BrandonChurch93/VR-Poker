import json,sys
old=json.load(open('out/work/men/b5809/sipyaw.rows.b6d9ada6.json')); new=json.load(open('src/scenes/men/sipyaw.rows.json'))
print('bodies new:',{k:v[:12] for k,v in new['bodies'].items()})
print('band old',json.dumps(old['band']['Vince']),'new',json.dumps(new['band']['Vince']),'| wristBand old',json.dumps(old['wristBand']['Vince']),'new',json.dumps(new['wristBand']['Vince']))
print('Donnie band/wristBand same:',old['band']['Donnie']==new['band']['Donnie'],old['wristBand']['Donnie']==new['wristBand']['Donnie'])
key=lambda r:(r['man'],r['tier'],r['yawAtRest'])
O={key(r):r for r in old['rows']}; N={key(r):r for r in new['rows']}
print('rows',len(O),len(N),'same keys',set(O)==set(N))
def flat(o,p=''):
    out={}
    if isinstance(o,dict):
        for k,v in o.items(): out.update(flat(v,p+'/'+k))
    else: out[p]=o
    return out
nd=0
for k in sorted(O):
    a,b=flat(O[k]),flat(N.get(k,{}))
    diffs=[(p,a.get(p),b.get(p)) for p in sorted(set(a)|set(b)) if a.get(p)!=b.get(p)]
    if k[0]=='Vince':
        r=N[k]; print(k[1],'yaw %6.1f'%k[2],'R over',r['R']['stepsOver'],'longest',r['R']['longestMm'],'(afterBack',r['R']['afterBack']['longestMm'],') L over',r['L']['stepsOver'],'longest',r['L']['longestMm'],'hand wall/hollow',r['hand']['readsInWall'],r['hand']['readsInHollow'],'deepest',r['hand']['deepestMm'],'forearm+cuff',r['forearmAndCuff']['readsInWall'],r['forearmAndCuff']['readsInHollow'],r['forearmAndCuff']['deepestMm'],'| changed:',diffs[:8])
    elif diffs: nd+=1; print('DONNIE ROW CHANGED',k,diffs[:6])
print('Donnie rows changed:',nd)
