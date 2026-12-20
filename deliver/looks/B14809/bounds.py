"""Analytic restrictions and kinematic estimates. No engine, mutable input or product code."""
from envelope import *
from math import atan2, cos, sin, pi

def route(data,e,ref,z,rotate):
    if not z:
        return None
    end=e["frames"][-1]
    rows=[f for f in e["frames"] if f["t"]>=e["touch"][0] and (f["t"]-e["touch"][0])%data["k"]==0]
    src=mm(e["from"])
    old=mm(end["stacks"][0]["p"])
    target=mm(e["to"])
    offset=src-src[0]
    new=np.array(z["upper"])
    at=new+offset
    n=np.array(ref["end"])-e["release"]
    rolls=[mm(r["p"]) for r in end["rolls"]]
    direct=norm(new-src[0])
    # Nominal release lower stride for the two independent quadratic slides.
    last=max((2/n-1/n**2)*np.linalg.norm(at-target,axis=1))
    c=np.r_[np.linspace(0,1-last/direct,len(rows)-1),1]
    theta=[(atan2(b[0,1],b[0,0])+pi/2)%pi-pi/2 for b in map(basis,end["stacks"])]
    col=src[0]+np.outer(c,new-src[0])
    wr=np.array([mm(f["wrist"])+p-mm(f["stacks"][0]["p"])+[0,1000*(data["target"]-f["gap"]),0]
                 for f,p in zip(rows,col)])
    wr[0]=mm(rows[0]["wrist"])
    # Settled orientation before last push. Translation model for wrist
    # only; no claim that newly covered fingertip vertices are the same.
    def rotation(j,k):
        a=theta[j]*(max(0,1-k/(len(rows)-2)) if rotate else 1)
        return np.array([[cos(a),sin(a)],[-sin(a),cos(a)]])
    clear=[]
    for k,u in enumerate(col):
        clear.append([min(margin(u+offset[j],rotation(j,k),r,phys) for r,phys in product(rolls,[True,False])) for j in [0,1]])
    return {"upper":new.tolist(),"shiftXZ":norm(xz(new-old)),"shift3D":z["shift3D"],"dist":z["dist"],
            "wristShift":norm(wr[-1]-mm(end["wrist"])),"wristMax":max(np.linalg.norm(np.diff(wr,axis=0),axis=1)),
            "stackMax":max(np.linalg.norm(np.diff(col,axis=0),axis=1)),"push":last,
            "toward":((at-target)@(col[-2]-col[-1])).tolist(),"clear":clear,
            "rotationDegrees":np.degrees(theta).tolist() if rotate else [0,0]}

def report(data,e,ref):
    end=e["frames"][-1]
    src=mm(e["from"])
    targets=mm(e["to"])
    n=np.array(ref["end"])-e["release"]
    old=np.array([mm(s["p"]) for s in end["stacks"]])
    fixed=old[0]+src-src[0]
    flat=np.linalg.norm((fixed-targets)[:,[0,2]],axis=1)
    # If flat distances exceed the open inner radii, only upper Y caps remain.
    assert np.all(flat>25*(n-1))
    ymax=targets[:,1]+np.sqrt((25*n)**2-flat**2)+[0,6]
    lifted=fixed.copy()
    lifted[:,1]=[803,797]
    felt=fixed.copy()
    felt[:,1]=[749,743]
    v=mm(next(r["p"] for r in end["rolls"] if r["id"]=="roll.Vince.0"))
    assert all(margin(felt[j],basis(end["stacks"][j]),v,False)<0 for j in [0,1])
    restricted={m:solve(data,e,ref,m,0,True) for m in ["physical","proxy","both","inscribed"]}
    z=solve(data,e,ref,"both",1e-5,True)
    safe=solve(data,e,ref,"both",1,True)
    turn=solve(data,e,ref,"both",1,True,parallel=True)
    return {"tier":data["tier"],"hand":e["hand"],"n":n.tolist(),"upperCap":ymax.tolist(),
        "verticalShift":(lifted[:,1]-old[:,1]).tolist(),
        "at803":[landing(lifted[j],targets[j]) for j in [0,1]],
        "baseline":[norm(old[j]-targets[j]) for j in [0,1]],"restricted":restricted,
        "boundary":route(data,e,ref,z,False),"interior":route(data,e,ref,safe,False),
        "longAxisParallelToRoll":route(data,e,ref,turn,True)}
if __name__=="__main__":
    print(json.dumps([report(*case) for case in cases],indent=2))
