import json,sys
for ln in sys.stdin:
    d=json.loads(ln)
    if 'rim' not in d: print(d['cell'],'|',d.get('says'),'| px<25',d['pxUnderLum25InTheCell']); continue
    r=d['rim']; u=d['upperTeeth']; i=d['inside']
    print(d['cell'],'| lip rows',d['upperLipRows'],'| rim rows',r['rows'],'median lum',r['medianLum'],'lowest',r['lowestLum'],'last lip row lum',r['lastLipRow']['lum'],'| teeth',u['rows'],'rows: top',u['top']['colour'],'mid',u['middle']['colour'],'edge',u['lowerEdge']['colour'],'median',u['medianColour'],'lum',u['medianLum'],'| inside',i['count'],'rows mean',i['meanColour'],'lum',i['meanLum'],'red less green',i['redLessGreen'],'| px<25',d['pxUnderLum25InTheCell'])
