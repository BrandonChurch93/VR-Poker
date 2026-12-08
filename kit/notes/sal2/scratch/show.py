import json,sys
for l in open(sys.argv[1]):
    if l.startswith('PALM'):
        d=json.loads(l.split(' ',2)[2])
        print(d['age'],d['where'],'palm',d['palmN'],'in',d['inThing'],'deep',d['deepestMm'],'fingIn',d['fingerIn'],'thingMeshes',d['thingMeshes'],d['sal'])
        for e in ('left','right'):
            x=d['eyes'][e]; print('  ',e,'box',x['box'],'pxPts',x['pxOfPoints'],'dist',x['dist'],'px/mm',x['pxPerMm'],'with',{k:x['withMan'][k] for k in ('red','yellow','white','green','blue')},'rb',x['withMan']['rb'],'bb',x['withMan']['bb'],'alone blue',x['alone']['blue'],x['alone']['bb'],'bare red',x['bare']['red'],x['bare']['rb'],'yellow',x['bare']['yellow'],'white',x['bare']['white'])
    else: print(l[:200].strip())
