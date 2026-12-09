"""scratch: which of the head's points make the px under the two middle lower teeth (the mouth's builder's red patch box) in the stand-in eye."""
import sys, io; sys.path.insert(0,'/tmp/vh/fit'); sys.path.insert(0,'/tmp/vh/aa'); sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import cam, soft, numpy as np, json, mouth_read as mr
from PIL import Image
PF=json.load(open('/tmp/vh/fit/cam.json'))['p']; BOX=(380,330,860,700); RB=(621,569,659,576)
glb=sys.argv[1]; P,Q,part,tris,sb=cam.posed(glb); g=mr.load(glb); J=g['json']; pr=J['meshes'][g['head']['node']['mesh']]['primitives'][0]
UV=g['acc'](pr['attributes']['TEXCOORD_0']).astype(float)
near=(np.abs(Q[:,0])<0.075)&(Q[:,1]>-0.17)&(Q[:,1]<-0.05)&(Q[:,2]>-0.06)
attr=np.concatenate([UV,(part==0)[:,None].astype(float),sb[:,None].astype(float),(part==2)[:,None].astype(float)],1)
who,out,T=cam.raster(Q,tris,attr,PF,BOX,near)
ys,xs=np.mgrid[0:who.shape[0],0:who.shape[1]]; X=xs+BOX[0]; Y=ys+BOX[1]
low=out[...,4]>0.5; lc=np.nonzero(low.any(0))[0]; print('lower row (part 2) px',low.sum(),'x',lc.min()+BOX[0],lc.max()+BOX[0],'y',np.nonzero(low.any(1))[0].min()+BOX[1],np.nonzero(low.any(1))[0].max()+BOX[1])
inb=(X>=RB[0])&(X<=RB[2])&(Y>=RB[1])&(Y<=RB[3])&(who>=0)
print('px in his box',inb.sum(),'skin',(inb&(out[...,2]>0.5)).sum(),'of them behind-the-lips skin',(inb&(out[...,2]>0.5)&(out[...,3]>0.5)).sum())
np.savez('/tmp/vh/cl/redp_%s.npz'%sys.argv[2],who=who,out=out,T=T,P=P,Q=Q,part=part,sb=sb,UV=UV)
tt=np.unique(who[inb&(out[...,2]>0.5)]); pts=np.unique(T[tt]); print('triangles',len(tt),'points',len(pts))
dj=soft.load(glb)[3]('jawOpen')
print('rest x mm',np.round(P[pts,0].min()*1e3,2),np.round(P[pts,0].max()*1e3,2),'y',np.round(P[pts,1].min()*1e3,2),np.round(P[pts,1].max()*1e3,2),'z',np.round(P[pts,2].min()*1e3,2),np.round(P[pts,2].max()*1e3,2))
print('posed y mm',np.round(Q[pts,1].min()*1e3,2),np.round(Q[pts,1].max()*1e3,2),'z',np.round(Q[pts,2].min()*1e3,2),np.round(Q[pts,2].max()*1e3,2),'sb share',sb[pts].mean(),'jawOpen dy mm',np.round(dj[pts,1].min()*1e3,2),np.round(dj[pts,1].max()*1e3,2))
# the paint under those px
im=None
for i,imj in enumerate(J.get('images',[])):
    bv=J['bufferViews'][imj['bufferView']]; raw=open(glb,'rb').read(); import struct; jl=struct.unpack_from('<I',raw,12)[0]; b0=20+jl+8
    im=Image.open(io.BytesIO(raw[b0+bv.get('byteOffset',0):b0+bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB'); print('image',i,imj.get('mimeType'),im.size,bv['byteLength'],'B'); break
A=np.asarray(im).astype(float); m=inb&(out[...,2]>0.5); u=out[...,0][m]; v=out[...,1][m]; tx=np.clip((u*im.size[0]).astype(int),0,im.size[0]-1); ty=np.clip((v*im.size[1]).astype(int),0,im.size[1]-1)
print('paint under the box px: median',np.median(A[ty,tx],0),'texel x',tx.min(),tx.max(),'y',ty.min(),ty.max())
m2=(X>=RB[0])&(X<=RB[2])&(Y>=RB[3]+6)&(Y<=RB[3]+14)&(who>=0)&(out[...,2]>0.5); u=out[...,0][m2]; v=out[...,1][m2]; tx2=np.clip((u*im.size[0]).astype(int),0,im.size[0]-1); ty2=np.clip((v*im.size[1]).astype(int),0,im.size[1]-1)
print('paint 6 to 14 px under: median',np.median(A[ty2,tx2],0))
