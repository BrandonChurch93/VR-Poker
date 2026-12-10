import json,sys
def flat(o,p=''):
    if isinstance(o,dict):
        for k,v in o.items(): yield from flat(v,p+'/'+k)
    elif isinstance(o,list) and any(isinstance(x,(dict,list)) for x in o):
        for i,v in enumerate(o): yield from flat(v,p+'/'+str(i))
    else: yield p,o
name,a,b=sys.argv[1:4]
A=dict(flat(json.load(open(a)))); Bd=dict(flat(json.load(open(b))))
ks=[k for k in Bd if A.get(k)!=Bd[k]]+[k for k in A if k not in Bd]
print(f"== {name}: leaves before {len(A)}, after {len(Bd)}; differing {len(ks)}")
for k in ks: print(f"  {k}: before {json.dumps(A.get(k))} | after {json.dumps(Bd.get(k))}")
if len(sys.argv)>4:
    print(f"== {name}: the rim to the lips, all of Vince's sips, before | after")
    for k in Bd:
        if '/Vince/' in k and any(w in k for w in ('rimToLipsLeastMm','rimLowestToLipsMm','rimNearestToLipsMm','rimToLipsStep','heldSteps','/grab','/back','/steps','/step','lipsM','rimLowestM','lipsInHeadMm','tiltDeg')) and '/fans/' not in k:
            print(f"  {k}: {json.dumps(A.get(k))} | {json.dumps(Bd[k])}")
