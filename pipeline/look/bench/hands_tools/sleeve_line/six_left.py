# six_left.py: the six left-hand places where the cloth read found the cloth in nothing: BY PRINT the least way
# of the cloth to glass.You and the bottle (the two things the tool measures a way to); BY SUM ON BALLS
# (places_forecast.py's model at the grasp) the three nearest standing things. No run.
import json,math,re,sys,io,contextlib
src=open('/tmp/wp/fo45/places_forecast.py').read(); cut=src.index("st1=[]")
with contextlib.redirect_stdout(io.StringIO()): exec(src[:cut])
rows={}
for l in open("/tmp/wp/fo49/read_table.md"):
    c=[x.strip() for x in l.strip().strip("|").split("|")]
    if len(c)==6 and c[1]=="left" and c[3]=="nothing" or (len(c)==6 and c[1]=="left" and not re.search(r" [1-9]\d* of ",c[3]) and c[0] not in ("place","---")): rows[c[0]]=(c[4],c[5])
for name,(g,b) in rows.items():
    o,k=name.rsplit(" ",1); k=int(k); p=places[o][k-1]; st=STEP[o]; yw=math.radians(p[2]); P=(p[0]+st*math.cos(yw),p[1]-st*math.sin(yw))
    r=model(o,P,-1)
    near=sorted(r['out'].items(),key=lambda x:x[1])[:3] if r['ok'] else []
    print("%s left [%g, %g]: BY PRINT the cloth's least way to glass.You %s mm, to the bottle %s mm; BY SUM ON BALLS at the grasp the nearest things: %s"%(name,p[0],p[1],g,b,"; ".join("%s %+.1f mm"%(n,v) for n,v in near) if near else "not reckoned (the wrist inside the two bones)"))
print("places",len(rows))
