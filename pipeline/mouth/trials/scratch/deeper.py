import sys, json, struct, numpy as np
# deeper.py <src> <dst> <mm> <point,point,...>: the named points of the head's draw moved <mm> back into the head (the head's -z, away from the face), at rest
src,dst,mm=sys.argv[1],sys.argv[2],float(sys.argv[3]); pts=[int(v) for v in sys.argv[4].split(',')]
raw=bytearray(open(src,'rb').read()); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n for n in g['nodes'] if n.get('name')=='head'][0]; at=g['meshes'][head['mesh']]['primitives'][0]['attributes']
ac=g['accessors'][at['POSITION']]; bv=g['bufferViews'][ac['bufferView']]; off=b0+bv.get('byteOffset',0)+ac.get('byteOffset',0); st=bv.get('byteStride',0) or 12; n=ac['count']
P=np.array([struct.unpack_from('<3f',raw,off+i*st) for i in range(n)],float)
ac=g['accessors'][at['_PART']]; bv=g['bufferViews'][ac['bufferView']]; po=b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)
ct={5126:('<f',4),5121:('<B',1),5123:('<H',2)}[ac['componentType']]; ps=bv.get('byteStride',0) or ct[1]
part=np.array([struct.unpack_from(ct[0],raw,po+i*ps)[0] for i in range(n)]).round().astype(int)
mid=P[part==5].mean(0); out=[]
for i in pts:
    q=P[i]+np.array([0,0,-1.0])*mm/1000; struct.pack_into('<3f',raw,off+i*st,*q); out.append((i,int(part[i]),[round(float(v)*1000,2) for v in P[i]],[round(float(v)*1000,2) for v in q]))
open(dst,'wb').write(raw); print('moved',out,'along -z by mm',mm)
