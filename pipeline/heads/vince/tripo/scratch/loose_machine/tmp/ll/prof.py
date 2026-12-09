import sys, json, struct, io, numpy as np
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
from PIL import Image
import at_still as A, lip_teeth_row as LT
pair,tier=sys.argv[1:3]; w=json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json'))
f='%s/vince-head.%s.glb'%(pair,tier); g=LT.load(f); pt=A.parts(g); P=g['P']; part=g['part']
raw=open(f,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; G=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n_ for n_ in G['nodes'] if n_.get('name')=='head'][0]; prm=G['meshes'][head['mesh']]['primitives'][0]
ac=G['accessors'][prm['attributes']['TEXCOORD_0']]; bv=G['bufferViews'][ac['bufferView']]; off=b0+bv.get('byteOffset',0)+ac.get('byteOffset',0); st=bv.get('byteStride',8)
uv=np.array([struct.unpack_from('<2f',raw,off+st*k) for k in range(ac['count'])])
mat=G['materials'][prm['material']]; tx=G['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]; im=G['images'][tx['source']]; bv=G['bufferViews'][im['bufferView']]
pic=np.asarray(Image.open(io.BytesIO(raw[b0+bv.get('byteOffset',0):b0+bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB')).astype(float); ph,pw=pic.shape[:2]
def col(i):
    x=int(uv[i,0]%1*pw); y=int(uv[i,1]%1*ph); return pic[max(0,y-2):y+3,max(0,x-2):x+3].reshape(-1,3).mean(0)
Q=A.lay(g,w['shapes']); px=A.proj(Q,w['world'],w['cam'])
wd,hmax,xm,hmid=A.opening(px,pt); print(tier,'opening by the line: width %.1f px, greatest height %.1f, at the middle %.1f'%(wd,hmax,hmid))
lo=np.nonzero(pt['loLine'])[0]; cx=np.median(px[pt['line'],0]); print('  middle column x %.1f; the lower line\'s points near it:'%cx)
mid=np.nonzero((part==0)&~pt['sb']&(np.abs(P[:,0])<0.004)&(P[:,2]>0.045)&(P[:,1]<-0.100)&(P[:,1]>-0.150))[0]
mid=np.concatenate([mid,lo[np.abs(P[lo,0])<0.004]]); mid=np.unique(mid); mid=mid[np.argsort(-P[mid,1])]
sm=g['T']['mouthSmileLeft']; jo=g['T']['jawOpen']; ld=g['T']['mouthLowerDownLeft']+g['T']['mouthLowerDownRight']
print('  point | rest x y z mm | at the laugh y z mm | px x y | paint G/R | in smile list | jawOpen y, lowerDown y mm | line')
for i in mid:
    if not (pt['loLine'][i] or jo[i,1]<-0.02): continue
    c=col(i); print('  %5d | %6.1f %7.1f %5.1f | %7.1f %5.1f | %6.1f %6.1f | %.3f | %s | %6.1f %5.1f | %s'%(i,P[i,0]*1000,P[i,1]*1000,P[i,2]*1000,Q[i,1]*1000,Q[i,2]*1000,px[i,0],px[i,1],c[1]/c[0],'yes' if np.abs(g['T']['mouthSmileLeft'][i]).max()+np.abs(g['T']['mouthSmileRight'][i]).max()>0 else 'no ',jo[i,1]*1000,ld[i,1]*1000,'line' if pt['loLine'][i] else ''))
