import json, struct, numpy as np, sys
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/look/bench/donnie_hair/tripo')
from tripo_hair_rewind import opposed
exec(open('/tmp/tripo/hair/b1111/prep.py').read().split("H='/tmp/tripo/hair/b1111/'")[1].split('def procrustes')[0])
H='/tmp/tripo/hair/b1111/'; out={}
def place(c):   # c: middle of a triangle in his head file's own frame, metres: x his left, y up from the eye line, z forward
    x,y,z=c
    if z>-0.03 and abs(x)<0.06: return 'forelock'
    if abs(x)>=0.06 and z>-0.10 and y<0.09: return 'temple'
    if y>=0.09: return 'crown'
    if y<-0.03: return 'nape'
    return 'back'
for t in ('film','rough'):
    j,B=glb(H+'v_vince-head.%s.glb'%t); m=next(m for m in j['meshes'] if m.get('name')=='head'); p=m['primitives'][0]; at=p['attributes']
    co=acc(j,B,at['POSITION']).astype(np.float64); no=acc(j,B,at['NORMAL']).astype(np.float64); part=acc(j,B,at['_PART']).ravel(); tri=acc(j,B,p['indices']).reshape(-1,3).astype(np.int64)
    pt=part[tri]; allh=(pt==6).all(1); anyh=(pt==6).any(1); T=tri[anyh]; o,w=opposed(co,no,T); area=np.linalg.norm(w,axis=1)/2*1e6; mid=co[T].mean(1)
    # how much: the angle between the winding's normal and the mean of the three point normals
    fn=w/np.maximum(np.linalg.norm(w,axis=1,keepdims=True),1e-30); mn=no[T].sum(1); mn/=np.maximum(np.linalg.norm(mn,axis=1,keepdims=True),1e-30); ang=np.degrees(np.arccos(np.clip((fn*mn).sum(1),-1,1)))
    pl=np.array([place(c) for c in mid]); mixed=anyh[anyh]&~allh[anyh]
    print(t,'shell box',co[np.unique(T)].min(0).round(3),co[np.unique(T)].max(0).round(3),'triangles',len(T),'area mm2',area.sum().round(1))
    byp={}
    for k in ('forelock','temple','crown','back','nape'):
        s=pl==k; byp[k]=dict(trianglesOfTheShell=int(s.sum()),opposed=int((o&s).sum()),area_mm2=round(float(area[o&s].sum()),2),ofThemWithASkinPoint=int((o&s&mixed).sum()),left=int((o&s&(mid[:,0]>0)).sum()),right=int((o&s&(mid[:,0]<=0)).sum()))
    lst=[dict(place=pl[i],middle_m=[round(float(v),4) for v in mid[i]],area_mm2=round(float(area[i]),3),angleToItsNormalsDeg=round(float(ang[i]),1),hasASkinPoint=bool(mixed[i]),triangleInTheHeadMeshsIndexList=int(np.flatnonzero(anyh)[i]),points=[int(v) for v in T[i]]) for i in np.flatnonzero(o)]
    lst.sort(key=lambda r:-r['area_mm2'])
    out[t]=dict(shellTriangles=int(len(T)),ofThemWithASkinPoint=int(mixed.sum()),shellArea_mm2=round(float(area.sum()),1),opposed=int(o.sum()),opposedArea_mm2=round(float(area[o].sum()),2),opposedWithAllPointsOfTheShell=int((o&~mixed).sum()),thatArea_mm2=round(float(area[o&~mixed].sum()),2),largest_mm2=round(float(area[o].max()),3) if o.any() else 0,byPlace=byp,triangles=lst)
    print(' opposed',out[t]['opposed'],out[t]['opposedArea_mm2'],'all-shell',out[t]['opposedWithAllPointsOfTheShell'],out[t]['thatArea_mm2'],'largest',out[t]['largest_mm2']); print(' ',json.dumps(byp)); print('  angle 5/50/95',np.percentile(ang[o],[5,50,95]).round(1) if o.any() else None, 'biggest five', [(r['place'],r['area_mm2'],r['middle_m']) for r in lst[:5]])
out['rule']="a triangle is opposed when the normal of its winding (b-a) x (c-a) has a negative dot product with the sum of its three points' normals, as the file carries them (tripo_hair_rewind.opposed)"
out['places']="by the triangle's middle in the head file's own frame (m; x his left, y up from the eye line, z forward), the first that holds: forelock z > -0.03 and |x| < 0.06; temple |x| >= 0.06 and z > -0.10 and y < 0.09; crown y >= 0.09; nape y < -0.03; back all else (the back of the head between the crown and the nape)"
out['shell']="every triangle of the head mesh with a point of _PART 6"
json.dump(out,open('/tmp/tripo/hair/b1131/vince.own_shell.opposed.json','w'),indent=1)
