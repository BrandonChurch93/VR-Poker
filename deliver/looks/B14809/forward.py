"""Source-side envelope, retaining both source centre offsets and the exact intervals."""
from bounds import *

def forward(data,e,ref):
    floor=solve(data,e,ref,"inscribed",0,True,parallel=False,same_side=True)
    exact=solve(data,e,ref,"both",0,True,parallel=False,same_side=True)
    turned=solve(data,e,ref,"both",1,True,parallel=True,same_side=True)
    path=route(data,e,ref,turned,True)
    record={"tier":data["tier"],"hand":e["hand"],"inscribed":floor,"fixed":exact,"turned":path}
    if not path:
        return record
    src=mm(e["from"])
    end=e["frames"][-1]
    offsets=src-src[0]
    target=np.array(path["upper"])
    n=len(path["clear"])-1
    c=np.r_[np.linspace(0,1-path["push"]/norm(target-src[0]),n),1]
    col=src[0]+np.outer(c,target-src[0])
    angles=np.radians(path["rotationDegrees"])
    # For every point in the interpolated interval: full projection of roll
    # along a world axis <=33.001. Upper bound the stack support by its
    # midpoint value + farthest-corner radius times half angular travel.
    radius=hypot(67.5,31.75)
    def axis_gap(a,b,lo,hi,depth=0):
        t=(lo+hi)/2
        extent=np.abs(np.array([[cos(t),sin(t)],[-sin(t),cos(t)]]))@[67.5,31.75]
        sep=np.maximum(np.minimum(a,b),np.minimum(-a,-b))
        lower=float(max(sep-extent-radius*abs(hi-lo)/2-33.001))
        if lower>0 or depth>=14:
            return lower
        m=(a+b)/2
        return min(axis_gap(a,m,lo,t,depth+1),axis_gap(m,b,t,hi,depth+1))
    gap=[]
    corner=[]
    for k in range(n):
        row=[]
        turn=angles*max(0,1-k/(n-1))
        stop=angles*max(0,1-(k+1)/(n-1))
        for j in [0,1]:
            row.append(min(axis_gap(xz(col[k]+offsets[j]-mm(r["p"])),xz(col[k+1]+offsets[j]-mm(r["p"])),
                                    turn[j],stop[j]) for r in end["rolls"]))
        gap.append(row)
        corner.append(norm(col[k+1]-col[k])+radius*max(abs(turn-stop)))
    record.update(intervalLower=gap,cornerTravelUpper=corner)
    assert all(v>0 for v in path["toward"])
    assert min(min(g) for g in gap)>0
    assert max(max(corner),path["stackMax"],path["wristMax"])<=60
    assert np.allclose(offsets[1,1],-6)
    assert np.allclose(target[1]+offsets[:,1],[749,743])
    assert all(landing(target+offsets[j],mm(e["to"][j]))+e["release"]==ref["end"][j] for j in [0,1])
    record["wristModelLower"]=sqrt(floor["shiftXZ"]**2+path["wristShift"]**2-path["shiftXZ"]**2)
    return record

print(json.dumps([forward(*case) for case in cases],indent=2))
