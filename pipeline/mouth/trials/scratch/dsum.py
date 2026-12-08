import json
for t in ('film','rough'):
    r=json.load(open(f'/tmp/don/out/donnie.{t}.json')); l=json.load(open(f'/tmp/don/out/donnie.{t}.look.json'))
    rm=r['roomMade']
    print('==',t,r['fit']['scale'],r['fit']['origin'],r['fit']['lowerShiftMm'],'room shapes',len(rm),'max',max([v['farthestMm'] for v in rm.values()] or [0]),'rest',rm.get('rest'),'laugh',rm.get('face laugh'))
    print(' see',{k:v['seeThrough'] for k,v in l.items() if v['seeThrough']}); print(' outside',{k:v['pieceSeenOutsideTheLipsOutline'] for k,v in l.items() if v['pieceSeenOutsideTheLipsOutline']})
    for k,v in l.items():
        if k.startswith('rest'): print('  ',k,v['openingPixels'],v['shows'])
        elif k.startswith('laugh'): print('  ',k,v['middle']['upperTeethOverOpening'],v['shows'])
