# fwd.py in.film.glb rough.glb out.glb : the head's own upper-teeth piece (_PART 1) on film brought forward to rough's place:
# its rest points moved in z by (rough's part 1 front z - film's), and its jawOpen step's z by (rough's mean step z - film's mean step z).
import sys,json,struct,numpy as np
CT={5120:'i1',5121:'u1',5122:'<u2',5123:'<u2',5125:'<u4',5126:'<f4'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def openg(p):
    raw=bytearray(open(p,'rb').read()); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); return raw,g,20+jl+8,jl
def prim(g): head=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][head['mesh']]; return m,m['primitives'][0]
def dense(raw,g,b0,i):
    ac=g['accessors'][i]; bv=g['bufferViews'][ac['bufferView']]; off=b0+bv.get('byteOffset',0)+ac.get('byteOffset',0); n=NC[ac['type']]
    return ac,off,np.frombuffer(raw,CT[ac['componentType']],ac['count']*n,off).reshape(-1,n).copy()
def step(raw,g,b0,i):
    ac=g['accessors'][i]; out=np.zeros((ac['count'],3)); info={}
    if 'bufferView' in ac: _,off,d=dense(raw,g,b0,i); out=d.astype(float); info['dense']=off
    if 'sparse' in ac:
        sp=ac['sparse']; bv=g['bufferViews'][sp['indices']['bufferView']]; ix=np.frombuffer(raw,CT[sp['indices']['componentType']],sp['count'],b0+bv.get('byteOffset',0)+sp['indices'].get('byteOffset',0)).astype(int)
        bv=g['bufferViews'][sp['values']['bufferView']]; voff=b0+bv.get('byteOffset',0)+sp['values'].get('byteOffset',0); vals=np.frombuffer(raw,'<f4',sp['count']*3,voff).reshape(-1,3).copy()
        out[ix]=vals; info['sparse']=(ix,voff,vals)
    return ac,out,info
res={}
for nm,p in (('film',sys.argv[1]),('rough',sys.argv[2])):
    raw,g,b0,jl=openg(p); m,pr=prim(g); _,_,P=dense(raw,g,b0,pr['attributes']['POSITION']); _,_,pa=dense(raw,g,b0,pr['attributes']['_PART']); part=np.round(pa[:,0]).astype(int)
    j=m['extras']['targetNames'].index('jawOpen'); ac,S,info=step(raw,g,b0,pr['targets'][j]['POSITION'])
    res[nm]=dict(raw=raw,g=g,b0=b0,jl=jl,pr=pr,P=P,part=part,S=S,info=info,ac=ac)
f,r=res['film'],res['rough']; one=f['part']==1; ro=r['part']==1
dz=float(r['P'][ro,2].max()-f['P'][one,2].max()); ds=float(r['S'][ro,2].mean()-f['S'][one,2].mean())
raw,g,b0=f['raw'],f['g'],f['b0']
ac,off,P=dense(raw,g,b0,f['pr']['attributes']['POSITION']); P[one,2]+=dz; raw[off:off+P.nbytes]=P.astype('<f4').tobytes()
ac['min']=[float(x) for x in P.min(0)]; ac['max']=[float(x) for x in P.max(0)]
info=f['info']; moved=0
if 'sparse' in info:
    ix,voff,vals=info['sparse']; sel=one[ix]; vals[sel,2]+=ds; raw[voff:voff+vals.nbytes]=vals.astype('<f4').tobytes(); moved=int(sel.sum())
else:
    a2,off2,d=dense(raw,g,b0,f['pr']['targets'][prim(g)[0]['extras']['targetNames'].index('jawOpen')]['POSITION']); d[one,2]+=ds; raw[off2:off2+d.nbytes]=d.astype('<f4').tobytes(); moved=int(one.sum())
js=json.dumps(g,separators=(',',':')).encode(); assert len(js)<=f['jl'], (len(js),f['jl']); js=js+b' '*(f['jl']-len(js)); raw[20:20+f['jl']]=js
open(sys.argv[3],'wb').write(raw)
print(json.dumps({'part1Points':int(one.sum()),'restMovedZmm':round(dz*1000,2),'jawOpenStepZChangedMm':round(ds*1000,2),'stepRowsChanged':moved,'filmStepZmeanMm':round(float(f['S'][one,2].mean())*1000,2),'roughStepZmeanMm':round(float(r['S'][ro,2].mean())*1000,2),'out':sys.argv[3]}))
