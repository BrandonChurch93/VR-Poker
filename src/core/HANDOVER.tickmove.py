# SCRATCH of the engine's eighth owner (Dec 2, 2026), kept beside the hand-over. Not read by the game or by any test.
# python3 src/core/HANDOVER.tickmove.py <take>: each man's largest move from one row to the next (hands, head) and each glass's, with the rows.
import json,sys,math,collections
t=json.load(open(sys.argv[1])); st=t.get("startTick")
M=t["slices"]["men"]
gaps=collections.Counter(M[i+1][0]-M[i][0] for i in range(len(M)-1))
print("startTick",st,"men rows",len(M),"gaps between rows (ticks: count)",dict(gaps))
d=lambda p,q: math.sqrt(sum((a-b)**2 for a,b in zip(p,q)))
for man in ("Sal","Vince","Donnie"):
    for f in ("handL","handR","head"):
        best=(0,None)
        for i in range(len(M)-1):
            a=M[i][1][man]; b=M[i+1][1][man]
            m=d(a[f],b[f])
            if m>best[0]: best=(m,(M[i][0],M[i+1][0],a.get("action"),b.get("action"),b.get("actionSince"),b.get("cut")))
        print(man,f,"most %.4f m"%best[0],"rows",best[1])
T=t["slices"]["things"]
print("things rows",len(T),"gaps",dict(collections.Counter(T[i+1][0]-T[i][0] for i in range(len(T)-1))))
r=T[0][1]
print("things row type",type(r).__name__, (list(r.keys())[:12] if isinstance(r,dict) else str(r)[:300]))
def glasses(row):
    out={}
    def walk(x,key=None):
        if isinstance(x,dict):
            i=x.get("id")
            if isinstance(i,str) and i.startswith("glass."):
                for k in ("at","p","pos","place","position"):
                    if k in x and isinstance(x[k],list) and x[k] and isinstance(x[k][0],(int,float)): out[i]=x[k]; break
            for k,v in x.items():
                if isinstance(k,str) and k.startswith("glass.") and isinstance(v,dict):
                    for kk in ("at","p","pos","place","position"):
                        if kk in v and isinstance(v[kk],list) and v[kk] and isinstance(v[kk][0],(int,float)): out[k]=v[kk]; break
                elif isinstance(k,str) and k.startswith("glass.") and isinstance(v,list) and v and isinstance(v[0],(int,float)): out[k]=v
                walk(v,k)
        elif isinstance(x,list):
            for v in x: walk(v)
    walk(row); return out
G=[(row[0],glasses(row[1])) for row in T]
print("glass ids found",sorted(G[0][1].keys()), "sample", {k:v for k,v in list(G[0][1].items())[:1]})
for g in sorted(G[0][1].keys()):
    best=(0,None)
    for i in range(len(G)-1):
        if g in G[i][1] and g in G[i+1][1]:
            m=d(G[i][1][g],G[i+1][1][g])
            if m>best[0]: best=(m,(G[i][0],G[i+1][0]))
    print(g,"most %.4f m"%best[0],"rows",best[1])
