"""slope.py: scratch. My row's slope of the stick and the faces' owner's read on his still (C6.21 frame 40 / tick 80, far seat camera), from pn's files at pose c."""
import json,struct,sys,numpy as np
POSE={'offsetM':[-0.011,0.001,-0.011],'turnZRad':np.radians(9.5)}
def stick(p):
    raw=open(p,'rb').read(); jl=struct.unpack('<I',raw[12:16])[0]; j=json.loads(raw[20:20+jl]); b=raw[20+jl+8:]
    n=[x for x in j['nodes'] if x.get('name')=='toothpick'][0]; pr=j['meshes'][n['mesh']]['primitives'][0]; a=j['accessors'][pr['attributes']['POSITION']]
    o=j['bufferViews'][a['bufferView']].get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(b,'<f4',a['count']*3,o).reshape(-1,3).astype(float),np.array(n['translation'])
cam=np.array([0,1.25,0.898]); aim=np.array([-0.8005,1.2698,0.0806]); w0=np.array([-0.7669,1.2218,0.0815]); w1=np.array([-0.7240,1.2028,0.0784])
f=aim-cam; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f)
def persp(p): v=p-cam; return np.array([v@r,v@u])/(v@f)
a,b=persp(w0),persp(w1); d=b-a
print('his w0 -> w1: %.1f mm long; through his camera (perspective) %.2f degrees under the level; without perspective %.2f'%(np.linalg.norm(w1-w0)*1000,np.degrees(np.arctan2(-d[1],abs(d[0]))),np.degrees(np.arctan2(-((w1-w0)@u),abs((w1-w0)@r)))))
for t in ('film','rough'):
    S,tr=stick('/dev/shm/vh/pairs/pn/vince-head.%s.glb'%t); c,s=np.cos(POSE['turnZRad']),np.sin(POSE['turnZRad']); R=np.array([[c,-s,0],[s,c,0],[0,0,1]]); W=S@R.T
    ax=np.linalg.svd(W-W.mean(0),full_matrices=False)[2][0]
    if ax[0]<0: ax=-ax
    S0=S-S.mean(0); ax0=np.linalg.svd(S0,full_matrices=False)[2][0]; ax0=ax0 if ax0[0]>0 else -ax0
    print(t,'the stick\'s line in the head\'s space at pose c (%.3f, %.3f, %.3f); without the pose\'s turn (%.3f, %.3f, %.3f)'%(*ax,*ax0))
    def ortho(eye,up,v):
        eye=np.array(eye,float); eye/=np.linalg.norm(eye); acr=np.cross(up,eye); acr/=np.linalg.norm(acr); upv=np.cross(eye,acr); return np.degrees(np.arctan2(-(v@upv),abs(v@acr)))
    print('   my row\'s eye (-0.3222, -0.0354, 0.946), the head as the proofs turn it: %.1f degrees at pose c; %.1f without the pose\'s turn'%(ortho([-0.3222,-0.0354,0.946],[0,1,0],ax),ortho([-0.3222,-0.0354,0.946],[0,1,0],ax0)))
    print('   square from the front (0, 0, 1): %.1f degrees at pose c'%ortho([0,0,1],[0,1,0],ax))
    # the head's turn in his still: the yaw about y (with his pitch -0.58 and roll -0.20 degrees) that lays my line on his w0 -> w1
    uw=(w1-w0)/np.linalg.norm(w1-w0); best=None
    for yaw in np.radians(np.arange(-90,90.001,0.05)):
        for order in ('yxz',):
            cy,sy=np.cos(yaw),np.sin(yaw); Ry=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]); p=np.radians(-0.58); Rx=np.array([[1,0,0],[0,np.cos(p),-np.sin(p)],[0,np.sin(p),np.cos(p)]]); q=np.radians(-0.20); Rz=np.array([[np.cos(q),-np.sin(q),0],[np.sin(q),np.cos(q),0],[0,0,1]])
            M=Ry@Rx@Rz; e=np.degrees(np.arccos(np.clip((M@ax)@uw,-1,1)))
            if best is None or e<best[0]: best=(e,np.degrees(yaw),M)
    e,yaw,M=best; eyeh=M.T@(-f); 
    print('   his still: a head turned %.2f degrees about y lays my line within %.2f degrees of his w0 -> w1; the seat\'s eye in the head\'s space then (%.3f, %.3f, %.3f), %.1f degrees off the front; my line seen from it %.1f degrees; my line through his camera (perspective, the stick at his w0) %.2f'%(yaw,e,*eyeh,np.degrees(np.arccos(eyeh[2])),ortho(eyeh,M.T@np.array([0,1.0,0]),ax),(lambda a,b:np.degrees(np.arctan2(-(b-a)[1],abs((b-a)[0]))))(persp(w0),persp(w0+M@ax*0.067))))
