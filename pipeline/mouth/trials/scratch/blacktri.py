import sys; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/mouth')
import numpy as np, glbio, json, io
from PIL import Image
path=sys.argv[1]; g,b=glbio.load(path); d=glbio.read_draw(g,b,'head'); A=d['attrs']; P=np.asarray(A['POSITION'],float); F=np.asarray(d['idx']).reshape(-1,3).astype(int)
part=np.round(np.asarray(A['_PART'])[:,0]).astype(int) if '_PART' in A else np.zeros(len(P),int)
col=np.asarray(A['COLOR_0'],float)[:,:3] if 'COLOR_0' in A else np.ones((len(P),3)); uv=np.asarray(A['TEXCOORD_0'],float)
print('attrs',list(A.keys()),'colour range',col.min(0),col.max(0))
mat=g['materials'][d['prim']['material']]; ti=mat['pbrMetallicRoughness']['baseColorTexture']['index']; im=g['images'][g['textures'][ti]['source']]; bv=g['bufferViews'][im['bufferView']]
tex=np.asarray(Image.open(io.BytesIO(bytes(b[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]))).convert('RGB')).astype(int); H,W=tex.shape[:2]; print('texture',W,H,'base factor',mat['pbrMetallicRoughness'].get('baseColorFactor'), 'emissive',mat.get('emissiveFactor'))
mi=d['mesh']['extras']['mouthInside']; L=mi['loopPoints']; loop=P[len(P)-L:]; c=loop.mean(0)
near=np.linalg.norm(P-c,axis=1)<0.07
tx=tex[np.clip((uv[:,1]*H).astype(int),0,H-1),np.clip((uv[:,0]*W).astype(int),0,W-1)]
seen=tx*col*1.0
dark=near&(seen.max(1)<25)
print('points within 70 mm of the mouth',int(near.sum()),'whose texel times colour is under 25 of 255:',int(dark.sum()),'by part',np.bincount(part[dark],minlength=8))
idx=np.nonzero(dark)[0]; print('rows',idx[:60].tolist()); 
for i in idx[:12]: print(int(i),'part',part[i],'mm',np.round(P[i]*1000,1),'texel',tx[i].tolist(),'colour',np.round(col[i],3).tolist(),'uv',np.round(uv[i],3).tolist())
