import numpy as np, json, sys
d=np.load('out/work/vince_head/head.npz',allow_pickle=True)
V=d['verts']; part=d['part']
PR=json.load(open('pipeline/heads/vince/presets.json'))
def mix(name_or_dict, extra=None):
    m=dict(PR['faces'].get(name_or_dict) or PR['more'][name_or_dict]) if isinstance(name_or_dict,str) else dict(name_or_dict)
    if extra: m.update(extra)
    P=V.copy()
    for k,w in m.items(): P=P+w*d['shape_'+k]
    return P*1000
sk=np.where((part=='skin')&(V[:,1]<0.03))[0]
def fp(x,z):
    dd=np.hypot(V[sk,0]*1000-x,V[sk,2]*1000-z); near=sk[dd<dd.min()+3]; return near[V[near,1].argmin()]
def rest_to(P,pts):
    return [(round(float(P[fp(x,z),0]),1),round(float(P[fp(x,z),1]),1),round(float(P[fp(x,z),2]),1)) for x,z in pts]
def to_rest(P,x,z):
    # the front skin point whose place in P is nearest (x,z): its rest place
    dd=np.hypot(P[sk,0]-x,P[sk,2]-z); near=sk[dd<dd.min()+3]; i=near[P[near,1].argmin()]; return (round(float(V[i,0]*1000),1),round(float(V[i,2]*1000),1))
GEO=json.load(open('out/work/vince_head/geometry.json'))
def _find(o,key):
    if isinstance(o,dict):
        if key in o: return o[key]
        for v in o.values():
            r=_find(v,key)
            if r is not None: return r
def lid_gap(P,xc,yfront=-40):
    # the opening between the lids on the column x=xc: the largest gap in z between front skin points near the eye
    m=(part=='skin')&(abs(P[:,0]-xc)<2.0)&(P[:,2]>-22)&(P[:,2]<22)&(P[:,1]<yfront)
    z=np.sort(P[m,2]); g=np.diff(z); i=g.argmax(); return round(float(z[i]),1),round(float(z[i+1]),1)
