import numpy as np, sys, json, hashlib
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/look/bench/donnie_hair/tripo')
from tripo_hair_rewind import opposed
from tripo_hair_fit import Surface
H='/tmp/tripo/hair/b1126/'; out={}; mm=498.95
for t in ('film','rough'):
    z=np.load(H+'f/sal_hair.%s.fit.npz'%t); z0=np.load('/tmp/tripo/out/hair/sal_hair.%s.npz'%t); r=int(z['trianglesBeforeTheRim']); tri=z['tri'].reshape(-1,3); o,w=opposed(z['co'],z['no'],tri); o0,w0=opposed(z0['co'],z0['no'],z0['tri'].reshape(-1,3))
    sk=np.load(H+'sal.scalpw.%s.npz'%t); S=Surface(sk['co']*mm,sk['tri'],True)
    body=np.unique(tri[:r]); q=lambda a: [round(float(v),2) for v in np.percentile(a,[5,50,95]).tolist()+[a.max()]]
    dfit=np.abs(S.nearest(z['co'][body].astype(np.float64)*mm)[2]); dun=np.abs(S.nearest(z0['co'][body].astype(np.float64)*mm)[2])
    f=json.load(open(H+'f/sal_hair.%s.fit.json'%t))
    out['sal.'+t]=dict(points=int(len(z['co'])),triangles=int(len(tri)),body=r,bodyTrianglesOpposedToTheirNormals=int(o[:r].sum()),theirArea_mm2=round(float(np.linalg.norm(w[:r][o[:r]],axis=1).sum()/2*mm*mm),2),bodyTrianglesOpposedBeforeTheFit=int(o0[:r].sum()),
        fit=dict(edgePoints=f['pointsOnTheEdge'],laidOnTheScalp=f['edgePointsLaidOnTheScalp'],pointsUnderTheScalpBefore=f['before']['pointsUnderTheScalp'],after=f['after']['pointsUnderTheScalp'],pointsShortOfTheGapAfter=f['after']['pointsShortOfTheirGapByOver_0_05mm'],trianglesTurnedOverByTheMove=f['trianglesTurnedOverByTheMove'],moved_mm_5_50_95_most=f['moved_mm_5_50_95_most'],restToTheScalpBefore_mm_5_50_95=f['before']['restToTheScalp_mm_5_50_95'],restToTheScalpAfter_mm_5_50_95=f['after']['restToTheScalp_mm_5_50_95'],
                 skinPointsUnderThePieceThatStandOutsideItBefore=f['before']['ofThemOutsideThePiece'],after_=f['after']['ofThemOutsideThePiece'],byOver1mmAfter=f['after']['ofThemOutsideByOver1mm'],mostOutsideAfter_mm=f['after']['mostOutside_mm']),
        myFittedBodyPointsToHisSkin_mm_5_50_95_most=q(dfit), myPieceBeforeTheFitToHisSkin_mm_5_50_95_most=q(dun), hisSkin=dict(points=int(len(sk['co'])),triangles=int(len(sk['tri']))),
        sha256OfTheFittedNpz=hashlib.sha256(open(H+'f/sal_hair.%s.fit.npz'%t,'rb').read()).hexdigest())
    print(t,json.dumps(out['sal.'+t]))
json.dump(out,open(H+'numbers.json','w'),indent=1)
