"""Lower bounds with each current giver hold fixed, even allowing independent layer centres."""
from envelope import *

rows=[]
for data,e,ref in cases:
    f=e["frames"][-1]
    v=xz(mm(next(o["p"] for o in f["rolls"] if o["id"]=="roll.Vince.0")))
    z={"tier":data["tier"],"hand":e["hand"],"layers":[]}
    for j in [0,1]:
        hold=mm(f["holds"][j])
        y=749-6*j
        t=mm(e["to"][j])
        n=ref["end"][j]-e["release"]
        c=xz(hold)
        diff=abs(basis(f["stacks"][j]).T@(c-v))-[67,31.5]
        sdf=norm(np.maximum(0,diff))+min(0,max(diff))
        fixed=hypot(max(0,33-sdf),hold[1]-y)
        assert fixed>30
        # The nominal oriented footprint contains a radius 31.5 disc for any yaw.
        # For a necessary bound relax to this disc; exclude only Vince's roll.
        bands=[(xz(t),sqrt(a*a-(t[1]-y)**2)) for a in [25*(n-1),25*n]]
        points=candidates(c,[],[(v,64.5),*bands])
        best=min(hypot(norm(p-c),hold[1]-y) for p in points if norm(p-v)>=64.5-1e-7 and
                 bands[0][1]-1e-7<=norm(p-xz(t))<=bands[1][1]+1e-7)
        z["layers"].append({"fixedYawNoDates":fixed,"freeYawWithDatesLower":best,"vertical":hold[1]-y})
    rows.append(z)
print(json.dumps(rows,indent=2))
