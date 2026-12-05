import numpy as np, sys, json
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/look/bench/donnie_hair/tripo')
from tripo_hair_rewind import opposed
from tripo_hair_fit import Surface
H='/tmp/tripo/hair/b1111/'; out={}
for m,mm,d in (('donnie',529.262,'f2'),('vince',477.0,'f3')):
    for t in ('film','rough'):
        z=np.load(H+'%s/%s_hair.%s.fit.npz'%(d,m,t)); z0=np.load('/tmp/tripo/out/hair/%s_hair.%s.npz'%(m,t)); r=int(z['trianglesBeforeTheRim']); tri=z['tri'].reshape(-1,3); o,w=opposed(z['co'],z['no'],tri)
        his=np.load(H+'%s.his.%s.npz'%(m,t)); used=np.unique(his['tri']); re=np.full(len(his['co']),-1); re[used]=np.arange(len(used)); S=Surface(his['co'][used]*mm,re[his['tri']],True)
        body=np.unique(tri[:r]); q=lambda a: [round(float(v),2) for v in np.percentile(a,[5,50,95]).tolist()+[a.max()]]
        dfit=np.abs(S.nearest(z['co'][body].astype(np.float64)*mm)[2]); dun=np.abs(S.nearest(z0['co'][body].astype(np.float64)*mm)[2])
        M=Surface(z['co'].astype(np.float64)*mm,tri[:r],True); drev=np.abs(M.nearest(his['co'][used]*mm)[2])
        f=json.load(open(H+'%s/%s_hair.%s.fit.json'%(d,m,t)))
        out[m+'.'+t]=dict(points=int(len(z['co'])),triangles=int(len(tri)),body=r,bodyTrianglesOpposedToTheirNormals=int(o[:r].sum()),theirArea_mm2=round(float(np.linalg.norm(w[:r][o[:r]],axis=1).sum()/2*mm*mm),2),
            fit=dict(edgePoints=f['pointsOnTheEdge'],laidOnTheScalp=f['edgePointsLaidOnTheScalp'],pointsUnderTheScalpBefore=f['before']['pointsUnderTheScalp'],after=f['after']['pointsUnderTheScalp'],pointsShortOfTheGapAfter=f['after']['pointsShortOfTheirGapByOver_0_05mm'],trianglesTurnedOverByTheMove=f['trianglesTurnedOverByTheMove'],moved_mm_5_50_95_most=f['moved_mm_5_50_95_most'],restToTheScalpAfter_mm_5_50_95=f['after']['restToTheScalp_mm_5_50_95'],openScalp=f.get('openScalp'),underReach_mm=f.get('underReach_mm')),
            myFittedBodyPointsToHisShell_mm_5_50_95_most=q(dfit), myPieceBeforeTheFitToHisShell_mm_5_50_95_most=q(dun), hisShellsPointsToMyFittedBody_mm_5_50_95_most=q(drev), hisShellsPointsOver10mmFromMyFittedBody=int((drev>10).sum()), hisShell=dict(points=int(len(used)),triangles=int(len(his['tri']))),
            sha256OfTheFittedNpz=__import__('hashlib').sha256(open(H+'%s/%s_hair.%s.fit.npz'%(d,m,t),'rb').read()).hexdigest())
        print(m,t,json.dumps(out[m+'.'+t]))
json.dump(out,open(H+'numbers.json','w'),indent=1)
