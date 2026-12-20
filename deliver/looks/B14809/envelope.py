"""B14809. Offline XZ arrangement only. From a repo with the two evidence commits, use Python + numpy."""
from itertools import combinations, product
from subprocess import check_output
import json
from math import sqrt, hypot, ceil
import numpy as np

def read(commit, path):
    return json.loads(check_output(["git","show",commit+":deliver/looks/"+path]))

def mm(x):
    return np.array(x)*1000

def norm(v):
    return float(np.linalg.norm(v))

def xz(p):
    return p[[0,2]]

def xyz(p,y):
    return np.array([p[0],y,p[1]])

def landing(p,q):
    return max(1,ceil(norm(p-q)/25))

def basis(s):
    x,y,z,w=s["q"]
    assert x==z==0 and abs(y*y+w*w-1)<1e-9
    return np.array([[1-2*y*y,2*y*w],[-2*y*w,1-2*y*y]])

def axes(b):
    return np.vstack((np.eye(2),b.T))

def margin(p,b,roll,physical=True):
    # Positive is separated. Fixed flat, yawed box vs an enclosing cylinder along X.
    delta=p-roll
    if not physical:
        return max(abs(delta[1])-30,norm(np.maximum(0,abs(b.T@xz(delta))-[67,31.5]))-33)
    vertical=max(0,delta[1]-3,-delta[1]-3.35)
    if vertical>27.001:
        return vertical-27.001
    tube=np.array([33.001,sqrt(max(0,27.001**2-vertical**2))])
    a=axes(b)
    return max(abs(a@xz(delta))-abs(a)@tube-abs(a@b)@[67.5,31.75])

def perp(a):
    return np.array([-a[1],a[0]])

def candidates(origin,lines,circles):
    # Infinite lines and full circles supersede active segments and arcs.
    # Filter their extra points with the original inequalities.
    yield origin
    for n,d in lines:
        yield origin+n*(d-origin@n)
    for c,r in circles:
        v=origin-c
        if norm(v)>1e-10:
            yield c+r*v/norm(v)
            yield c-r*v/norm(v)
    for (n,d),(m,e) in combinations(lines,2):
        if abs(perp(n)@m)>1e-10:
            yield np.linalg.solve([n,m],[d,e])
    for (n,d),(c,r) in product(lines,circles):
        h=d-c@n
        if abs(h)<=r:
            for sign in [-1,1]:
                yield c+n*h+sign*perp(n)*sqrt(max(0,r*r-h*h))
    for (a,r),(b,s) in combinations(circles,2):
        length=norm(b-a)
        if length<1e-10 or length>r+s or length<abs(r-s):
            continue
        unit=(b-a)/length
        h=(r*r-s*s+length*length)/(2*length)
        for sign in [-1,1]:
            yield a+unit*h+sign*perp(unit)*sqrt(max(0,r*r-h*h))

def solve(data,e,ref,mode="both",slack=0,budget=False,single=None,parallel=False,same_side=False):
    # Preserve both source offsets including yaw; solve for the upper centre.
    first=e["frames"][0]
    end=e["frames"][-1]
    old=np.array([mm(s["p"]) for s in end["stacks"]])
    source=mm(e["from"])
    offsets=source-source[0]
    assert abs(offsets[1,1]+6)<1e-8
    y=1000*data["felt"]+9
    targets=mm(e["to"])
    steps=np.array(ref["end"])-e["release"]
    assert np.all(steps>1)
    frames=[f for f in e["frames"] if f["t"]>=e["touch"][0] and (f["t"]-e["touch"][0])%data["k"]==0]
    assert frames[-1]["t"]==e["release"]
    b=[basis(s) for s in end["stacks"]]
    if parallel:
        b=[np.eye(2),np.eye(2)]
    rolls=[mm(s["p"]) for s in first["rolls"]]
    assert all(s["q"]==[0,0,0,1] for s in first["rolls"])
    curves=[]
    lines=[]
    active=[0,1] if single is None else [single]
    travel=60*(len(frames)-1)
    rz=next(mm(r["p"])[2] for r in first["rolls"] if r["id"]=="roll.Vince.0")
    if same_side:
        lines.append((np.array([0.,1.]),rz))
    if budget:
        curves.append((xz(source[0]),sqrt(travel**2-(source[0,1]-y)**2)))
    for j in active:
        target=targets[j]-offsets[j]
        for r in [25*(steps[j]-1)+slack,25*steps[j]-slack]:
            curves.append((xz(target),sqrt(r*r-(target[1]-y)**2)))
        for roll in rolls:
            c=xz(roll-offsets[j])
            if mode=="inscribed":
                curves.append((c,31.5+33+slack))
            if mode in ("physical","both"):
                dy=roll[1]-y-offsets[j,1]-3.35
                tube=[33.001,sqrt(27.001**2-dy*dy)]
                for n in axes(b[j]):
                    w=abs(n)@tube+abs(n@b[j])@[67.5,31.75]+slack
                    for sign in (-1,1):
                        lines.append((n,n@c+sign*w))
            if mode in ("proxy","both"):
                for n,size in zip(b[j].T,[67,31.5]):
                    for sign in (-1,1):
                        lines.append((n,n@c+sign*(size+33+slack)))
                for u,v in product([-67,67],[-31.5,31.5]):
                    curves.append((c+b[j]@[u,v],33+slack))
    options=[]
    for z in candidates(xz(old[0]),lines,curves):
        at=xyz(z,y)+offsets
        if same_side and (z[1]-rz)*(source[0,2]-rz)<0:
            continue
        if budget and norm(at[0]-source[0])>travel+1e-7:
            continue
        dist=np.linalg.norm(at-targets,axis=1)
        if min(np.minimum(dist-25*(steps-1),25*steps-dist)[active])<slack-1e-7:
            continue
        if mode=="inscribed" and any(norm(xz(at[j]-r))<64.5+slack-1e-7 for j,r in product(active,rolls)):
            continue
        if any(margin(at[j],b[j],r,phys)<slack-1e-7 for j,r,phys in product(active,rolls,[True,False])
               if mode=="both" or mode==("physical" if phys else "proxy")):
            continue
        options.append((norm(at[0]-old[0]),at))
    if not options:
        return None
    _,at=min(options,key=lambda z:z[0])
    out={"upper":at[0].tolist(),"shiftXZ":norm(xz(at[0]-old[0])),
         "shift3D":np.linalg.norm(at-old,axis=1).tolist(),"dist":np.linalg.norm(at-targets,axis=1).tolist(),
         "touchChord":norm(at[0]-source[0]),"budget":60*(len(frames)-1)}
    if slack and single is None:
        assert all(landing(at[j],targets[j])==steps[j] for j in active)
        # Straight column chord. Translate the measured wrist by the same
        # shift as its top plus measured nominal pad-gap correction.
        column=np.linspace(source[0],at[0],len(frames))
        wrist=np.array([mm(f["wrist"])+p-mm(f["stacks"][0]["p"])+[0,1000*(data["target"]-f["gap"]),0]
                        for p,f in zip(column,frames)])
        out.update(wristShift=norm(wrist[-1]-mm(end["wrist"])),wristChord=norm(wrist[-1]-wrist[0]),
            toward=[float((at[j]-targets[j])@(column[-2]-column[-1])) for j in active],
            wristStep=max(np.linalg.norm(np.diff(wrist,axis=0),axis=1)),stackStep=out["touchChord"]/(len(frames)-1),
            atTicks=[min(margin(p+offsets[j],b[j],r,phys) for j,r,phys in product([0,1],rolls,[True,False]))
                     for p in column])
    return out

cases=[]
for tier in ["rough","film"]:
    data=read("11751233f85cd4a787a2ffbabc5fe9ccf249a7c9","B14802/"+tier+".json")
    prior=read("c1b3b9dc14073eb5b38f62074383d2ec3e06bcc1","B14790/e3d4a7570-"+tier+".json")
    assert data["before"]==prior["hashes"]["before"]
    for e,ref in zip(data["events"],prior["records"]):
        assert all(e[k]==ref[k] for k in ["ids","release","hand","to","touch"]) and ref["cuts"]==[None,None]
        old=[mm(s["p"]) for s in e["frames"][-1]["stacks"]]
        for j in [0,1]:
            assert e["release"]+landing(old[j],mm(e["to"][j]))==ref["end"][j]==ref["landed"][e["ids"][j]]
        cases.append((data,e,ref))
assert len(cases)==8
if __name__=="__main__":
    results=[]
    for data,e,ref in cases:
        out={"tier":data["tier"],"hand":e["hand"],"release":e["release"],"end":ref["end"]}
        for mode in ["physical","proxy","both"]:
            out[mode]=solve(data,e,ref,mode)
        out["interior"]=solve(data,e,ref,"both",1)
        results.append(out)
    print(json.dumps(results,indent=2))
