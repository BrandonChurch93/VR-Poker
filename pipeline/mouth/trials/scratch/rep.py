import json,sys
r=json.load(sys.stdin)
print({k:v['points'] for k,v in r['throughTheFlesh'].items() if v['points']}, r['after'], r['hollowFacesInward'], r['lipLoop'])
rm=r.get('roomMade',{}); print('room', len(rm), {k:(v['points'],v['farthestMm'],v['notCleared']) for k,v in list(rm.items())[:10]})
kh=r.get('hollowKeptInTheHead',{}); print('kept in head', len(kh), {k:(v['points'],v['farthestMm'],v['notBroughtIn']) for k,v in list(kh.items())[:8]})
tk=r.get('tuckedInsideTheLipsOutline',{}); print('tucked', len(tk), {k:(v['pixelsBefore'],v['pixelsAfter'],v['points'],v['farthestMm']) for k,v in tk.items()})
