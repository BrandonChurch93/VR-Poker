import sys, json, struct, numpy as np
src,dst,mm=sys.argv[1],sys.argv[2],float(sys.argv[3])
raw=bytearray(open(src,'rb').read()); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][head['mesh']]; at=m['primitives'][0]['attributes']
def view(i):
    ac=g['accessors'][i]; bv=g['bufferViews'][ac['bufferView']]; return b0+bv.get('byteOffset',0)+ac.get('byteOffset',0), ac, bv
off,ac,bv=view(at['POSITION']); st=bv.get('byteStride',0) or 12; n=ac['count']
P=np.array([struct.unpack_from('<3f',raw,off+i*st) for i in range(n)],float)
po,ac2,bv2=view(at['_PART']); ct={5126:('<f',4),5121:('<B',1),5123:('<H',2)}[ac2['componentType']]; ps=bv2.get('byteStride',0) or ct[1]
part=np.array([struct.unpack_from(ct[0],raw,po+i*ps)[0] for i in range(n)]).round().astype(int)
Lp=m['extras']['mouthInside']['loopPoints']; loop=np.arange(n)>=n-Lp
mid=P[part==5].mean(0); sel=np.nonzero((part==5)&~loop&(P[:,0]<-0.025)&(P[:,1]<-0.085))[0]
for i in sel:
    d=mid-P[i]; d/=np.linalg.norm(d); q=P[i]+d*mm/1000; struct.pack_into('<3f',raw,off+i*st,*q)
open(dst,'wb').write(raw); print('moved',[(int(i),np.round(P[i]*1000,1).tolist()) for i in sel],'toward',np.round(mid*1000,1),'by mm',mm)
