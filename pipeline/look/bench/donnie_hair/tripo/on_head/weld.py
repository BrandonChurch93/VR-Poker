import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
H='/tmp/tripo/hair/b1111/'
for m in ('donnie','vince'):
    for t in ('film','rough'):
        z=np.load(H+'%s.scalp.%s.npz'%(m,t)); co=z['co']; pr=cKDTree(co).query_pairs(2e-5,output_type='ndarray'); n=len(co)
        _,lab=connected_components(coo_matrix((np.ones(len(pr)),(pr[:,0],pr[:,1])),shape=(n,n)),directed=False); u,first=np.unique(lab,return_index=True); tri=lab[z['tri']]; used=np.unique(tri); re=np.full(len(u),-1); re[used]=np.arange(len(used))
        ok=(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2]); np.savez(H+'%s.scalpw.%s.npz'%(m,t),co=co[first][used],tri=re[tri[ok]]); print(m,t,n,'->',len(used),'tris',int(ok.sum()))
