"""scratch: by the fitted eye, the px with blue in them (blend of the skin behind over 0.12) whose blended colour factor is over half (a stand-in for lit over Lum 60), in the boxes; and the lips' outline (the opening's mask) for the 2 px limit."""
import sys; sys.path.insert(0,'/tmp/vh/fit'); sys.path.insert(0,'/tmp/vh/aa'); import cam, soft, var, numpy as np, json
PF=[-18.3,4.9,-0.57,2633.0,638.4,463.1]; BOX=(380,330,860,700); BX={'left':(430,410,560,530),'upper':(560,410,690,530),'right':(690,410,790,530)}
SH=json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/tripo.json'))['fit']['lipShade']
class Head:
    def __init__(s, glb, tier):
        s.P,s.Q,s.part,s.tris,s.sb=cam.posed(glb); _,_,_,T,_,s.names=soft.load(glb); s.J=T('jawOpen'); s.tier=tier
        s.grp,s.sbg,s.lineg,s.frontg,s.nbl,s.nbf,s.G=var.topo(s.P,s.part,s.tris,s.sb); s.line=s.lineg[s.grp]&(s.part==0)
        kept=s.sb&(s.J[:,1]<SH['goesWithTheJawUnderM'])&(np.abs(s.P[:,0])<SH['keepLowerMiddleWithinM'])
        if tier in SH.get('keepsWhatGoesWithTheJawUnderM',{}): kept|=s.sb&(s.J[:,1]<SH['keepsWhatGoesWithTheJawUnderM'][tier])
        s.fac=np.ones(len(s.P)); s.fac[s.sb&~kept&~s.line]=SH['factor']; s.fac[s.part>=3]=0.0   # the mouth's own parts but the teeth: dark here
        s.near=(np.abs(s.Q[:,0])<0.075)&(s.Q[:,1]>-0.17)&(s.Q[:,1]<-0.05)&(s.Q[:,2]>-0.06)
    def draw(s, d=None):
        Q=s.Q if d is None else s.Q+d[s.grp]*(s.part==0)[:,None]
        attr=np.stack([s.sb.astype(float),s.fac,(s.part==0).astype(float)],1); who,out,T=cam.raster(Q,s.tris,attr,PF,BOX,s.near)
        tint=out[...,0]>0.12; lit=tint&(out[...,1]>0.5); skin=(who>=0)&(out[...,2]>0.5)&~tint; o={}
        for k,(x0,y0,x1,y1) in BX.items(): sl=(slice(y0-BOX[1],y1-BOX[1]),slice(x0-BOX[0],x1-BOX[0])); o[k]=(int(lit[sl].sum()),int(tint[sl].sum()))
        return o, skin, tint
def outline_shift(a, b):
    """greatest distance in px from a px of one mask's edge to the other mask's edge (both ways), by a distance transform"""
    from scipy.ndimage import distance_transform_edt, binary_erosion
    ea=a&~binary_erosion(a); eb=b&~binary_erosion(b); da=distance_transform_edt(~ea); db=distance_transform_edt(~eb)
    return float(max(db[ea].max(), da[eb].max()))
if __name__=='__main__':
    for pair in ('/tmp/vh/fl/sh/m3','/tmp/vh/fl/sh/h'):
        for t in ('film','rough'): H=Head('%s/vince-head.%s.glb'%(pair,t),t); print(pair[-2:],t,H.draw()[0],flush=True)
