# SCRATCH of the engine's eighth owner (Dec 2, 2026), kept beside the hand-over. Not read by the game or by any test.
# python3 src/core/HANDOVER.takemag.py <take A> <take B>: in the slices men and ui, the rows with a changed value and the most each field moves.
import json,sys,collections
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
for sl in ("men","ui"):
    A=a["slices"][sl]; B=b["slices"][sl]
    print(sl,"rows",len(A),len(B),"ticks equal",[r[0] for r in A]==[r[0] for r in B])
    rows=0; mx=collections.defaultdict(float); ticks=[]
    def walk(x,y,gen,hit):
        if isinstance(x,dict):
            for k in x:
                if k in y: walk(x[k],y[k],gen+"."+k,hit)
        elif isinstance(x,list):
            for p,q in zip(x,y): walk(p,q,gen+"[]",hit)
        elif x!=y:
            hit.append(gen)
            if isinstance(x,(int,float)) and isinstance(y,(int,float)): mx[gen]=max(mx[gen],abs(x-y))
    for ra,rb in zip(A,B):
        hit=[]; walk(ra[1],rb[1],"",hit)
        if hit: rows+=1; ticks.append(ra[0])
    print(sl,"rows with a changed value:",rows,"first/last tick",ticks[:1],ticks[-1:])
    for k,v in sorted(mx.items()): print("   most",k,round(v,5))
    if sl=="ui": print("   ui ticks",ticks)
