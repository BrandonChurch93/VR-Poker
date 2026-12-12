import re,json,sys
sys.path.insert(0,'/tmp/wp/fo52'); from shop41 import rows
places=json.load(open('src/scenes/table/serve-places.json'))['places']
bad=[(o,k) for (o,k,x,z,t,s,h) in rows if not (abs(round(places[o][k-1][0],2)-x)<1e-9 and abs(round(places[o][k-1][1],2)-z)<1e-9 and places[o][k-1][2]==t and (('right' if places[o][k-1][0]>0 else 'left')==s))]
print("the shop's rows",len(rows),"; rows whose x, z (to 0.01 m), turn and side are not the list's own:",len(bad),bad[:5])
F={}
for l in open('/tmp/wp/fo45/places_forecast.txt'):
    m=re.match(r"PLACE (\w+) (\d+) \[[^\]]*\] (right|left) hand: wrist ([\d.]+) mm from the shoulder.*?; glass\.You ([-+\d.]+); bottle ([-+\d.]+); INSIDE BY BALLS: (.*); under 14 mm: (.*)",l)
    if m: F[(m[1],int(m[2]),m[3])]=(float(m[4]),float(m[5]),m[7]+' ; '+m[8])
for hand in ('right','left'):
    U=[F.get((o,k,hand)) for (o,k,x,z,t,s,h) in rows]
    print(hand,"hand: units on the earlier print",sum(u is not None for u in U),"of",len(U),"; wrist %.1f to %.1f mm from the shoulder"%(min(u[0] for u in U if u),max(u[0] for u in U if u)),"; not under 14 mm of glass.You, the ashtray or his roll:",sum(1 for u in U if u and not any(n in u[2] for n in ('glass.You','ashtray#1','roll#1['))),"; nor of a standing die:",sum(1 for u in U if u and not any(n in u[2] for n in ('glass.You','ashtray#1','roll#1[','die#'))))
