"""Why a late push costs a shape (head_builder_twelve): what a trial's late pushes add to each shape's built move against B. A work file as it was used; read it before running.
   python3 pipeline/blender/look/trials/late_push_cost.py ...   (dumps out/work/h10/<tag>.npz from tb.sh with STILLS=none)"""
import sys, json, numpy as np
sys.path.insert(0,'pipeline/blender/look'); import sculpt as SC
def load(t):
    d=np.load(f'out/work/h10/{t}.npz', allow_pickle=True); s=np.load(f'out/work/h10/{t}.npz.shapes.npz'); t0=np.load(f'out/work/h10/{t}.npz.template.npz')
    return d,s,t0
jB=json.load(open('out/work/h10/trees/B/pipeline/blender/sal/sal.json')); jD=json.load(open('out/work/h10/trees/D/pipeline/blender/sal/sal.json'))
dB,sB,tB=load('B'); dD,sD,tD=load('D')
P0=dB['before']; part=dB['part']; skin=part=='skin'
print('keys',list(dB.keys()), P0.shape, dB['after'].shape)
scale=np.array(jB['sculpt']['scale'])
pb=[jB['sculpt']['lateOps'][2]]; pd=[jD['sculpt']['lateOps'][2]]
print('pouch B',pb[0]['at'],pb[0]['radius'],pb[0]['move']); print('pouch D',pd[0]['at'],pd[0]['radius'],pd[0]['move'])
# the pouch's own slope: how many mm forward a point gains per mm it is lifted (dy/dz), at its steepest, left side
for nm,op in (('B',pb),('D',pd)):
    c=np.array(op[0]['at']); zz=np.linspace(-0.04,0.01,501); Q=np.stack([np.full(501,c[0]),np.full(501,c[1]),zz],1)
    y=SC.displace([dict(op[0],mirror=False)],Q)[:,1]*scale[1]; sl=np.gradient(y,zz*scale[2])
    print(nm,'pouch at its middle column: most forward %.1f mm; steepest slope %.2f mm forward per mm of height, at z %.1f mm (common frame) under the pouch middle, %.2f at z %.1f above'%(-y.min()*1000, -sl.min() if False else np.abs(sl).max(), zz[np.argmax(np.abs(sl))]*1000, np.abs(sl[zz>c[2]]).max(), zz[zz>c[2]][np.argmax(np.abs(sl[zz>c[2]]))]*1000))
left=P0[:,0]>0
names=['cheekSquintLeft','mouthSmileLeft','mouthUpperUpLeft','eyeSquintLeft','eyeBlinkLeft','eyeWideLeft','browInnerUp','browOuterUpLeft','browDownLeft','jawOpen','mouthFrownLeft','noseSneerLeft','mouthShrugLower','eyeLookDownLeft','eyeLookUpLeft','mouthPressLeft','mouthStretchLeft','mouthDimpleLeft','cheekPuff','sal_cigarClench']
print('\nshape | points inside the pouch of D (weight > 0.1) that the shape moves > 0.1 mm (template frame) | their lift dz: median, most (mm) | what the pouch change adds to the built move: points > 0.5 mm, most mm (y fwd, z) | built move changed B->D: points >0.1mm, most mm')
gD=np.exp(-(((P0-np.array(pd[0]['at']))/np.array(pd[0]['radius']))**2).sum(1))
for k in names:
    if k not in tB.files: print(k,'not in template dump'); continue
    d=tB[k]; mv=np.linalg.norm(d,axis=1)>1e-4
    ins=mv&skin&(gD>0.1)
    extra=((SC.displace(pd,P0+d)-SC.displace(pd,P0))-(SC.displace(pb,P0+d)-SC.displace(pb,P0)))*scale
    en=np.linalg.norm(extra,axis=1)
    diff=np.linalg.norm(sD[k]-sB[k],axis=1) if k in sB.files else np.zeros(len(P0))
    i=int(np.argmax(en))
    print('%-18s | %5d | dz median %+5.2f most %+5.2f, dy most %+5.2f | %5d pts, most %.2f mm (y %+.2f z %+.2f) at P0 x %.1f y %.1f z %.1f | %5d pts, most %.2f mm'%(k, ins.sum(), np.median(d[ins,2])*1000 if ins.any() else 0, (d[ins,2][np.argmax(np.abs(d[ins,2]))]*1000) if ins.any() else 0, (d[ins,1][np.argmax(np.abs(d[ins,1]))]*1000) if ins.any() else 0, (en>5e-4).sum(), en.max()*1000, extra[i,1]*1000, extra[i,2]*1000, P0[i,0]*1000,P0[i,1]*1000,P0[i,2]*1000, (diff>1e-4).sum(), diff.max()*1000))
