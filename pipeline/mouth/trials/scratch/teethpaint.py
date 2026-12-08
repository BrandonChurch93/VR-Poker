import sys, json, struct, numpy as np, subprocess
# teethpaint.py <fitted glb> <out glb> <tier> : each lower tooth on his left painted its own colour (central red, lateral green, canine blue, premolar1 yellow, premolar2 cyan, molar1 magenta)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
src,dst,tier=sys.argv[1:4]
p=np.load(f'/home/user/workspace/VR-Poker/pipeline/mouth/built/piece.{tier}.npz'); n_new=len(p['v']); F=p['f']; part=p['part']
raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl])
head=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][head['mesh']]; n=g['accessors'][m['primitives'][0]['attributes']['POSITION']]['count']
L=m['extras']['mouthInside']['loopPoints']; n_old=n-L-n_new; assert m['extras']['mouthInside']['points']==L+n_new
A=coo_matrix((np.ones(len(F)*3),(np.r_[F[:,0],F[:,1],F[:,2]],np.r_[F[:,1],F[:,2],F[:,0]])),shape=(n_new,n_new))
nc,lab=connected_components(A,directed=False)
comps=[np.nonzero(lab==c)[0] for c in range(nc)]
lo=[c for c in comps if (part[c]==2).all() and p['v'][c,0].mean()>0]
# a film tooth may be several shells: group by the tooth's place along the row (6 teeth a side)
lo.sort(key=lambda c: p['v'][c,2].mean(), reverse=True)
cols=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[0,1,1],[1,0,1]]
zs=np.array([p['v'][c,2].mean() for c in lo]); 
from scipy.cluster.vq import kmeans2
if len(lo)>6:
    cen=np.array([-4.5,-6.3,-10.1,-15.6,-22.1,-30.6]); k=np.abs(zs[:,None]-cen[None]).argmin(1)
else: k=np.arange(len(lo))
spec={}
for kk,c in zip(k,lo):
    for i in c: spec[str(int(i+n_old))]=cols[int(kk)]
print('teeth shells',len(lo),'points',len(spec))
subprocess.run(['python3','/tmp/mi/paintpts.py',src,dst,json.dumps(spec)],check=True)
