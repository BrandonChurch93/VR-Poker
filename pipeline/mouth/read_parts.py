# read_parts.py <folder with sal-head.film.glb and sal-head.rough.glb> : what a head file holds inside the mouth by its _PART marks
# (1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 lining): triangles, boxes at rest and at the fit's laugh faces, and each piece's step.
import sys,json,struct,numpy as np
sys.path.insert(0,'pipeline/mouth'); from folds import load
DIR=sys.argv[1] if len(sys.argv)>1 else '/tmp/sal24'
fit=json.load(open('pipeline/mouth/fit/sal.json'))
CT={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'}
def tgt(p,g,i):
    a=g['accessors'][i]
    raw=open(p,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; b0=20+jl+8
    def view(bvi,off,dt,n,cnt):
        bv=g['bufferViews'][bvi]; return np.frombuffer(raw,np.dtype(dt),cnt*n,b0+bv.get('byteOffset',0)+off).reshape(cnt,n)
    out=np.zeros((a['count'],3))
    if 'bufferView' in a: out=view(a['bufferView'],a.get('byteOffset',0),'f4',3,a['count']).astype(float).copy()
    if 'sparse' in a:
        sp=a['sparse']; ix=view(sp['indices']['bufferView'],sp['indices'].get('byteOffset',0),CT[sp['indices']['componentType']],1,sp['count'])[:,0]
        out[ix]=view(sp['values']['bufferView'],sp['values'].get('byteOffset',0),'f4',3,sp['count'])
    return out
NAME={1:'upper teeth',2:'lower teeth',3:'tongue',4:'gums',5:'lining'}
for t in ('film','rough'):
    g,acc=load(f'{DIR}/sal-head.{t}.glb'); head=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][head['mesh']]; pr=m['primitives'][0]
    P=acc(pr['attributes']['POSITION']).astype(float); part=np.round(acc(pr['attributes']['_PART'])[:,0]).astype(int); F=acc(pr['indices']).reshape(-1,3).astype(int)
    names=m['extras']['targetNames']; col=acc(pr['attributes']['COLOR_0']).astype(float) if 'COLOR_0' in pr['attributes'] else None
    pf=part[F]; mixed=(pf!=pf[:,:1]).any(1)
    # lip's edge: skin points on triangles shared with the lining (part 5)
    edge=np.unique(F[mixed&(pf==5).any(1)&(pf==0).any(1)]); edge=edge[part[edge]==0]
    for face in ('rest','laugh','laughBuilder'):
        Q=P.copy()
        if face!='rest':
            for k,w in fit['faces'][face].items(): Q+=w*tgt(f'{DIR}/sal-head.{t}.glb',g,pr['targets'][names.index(k)]['POSITION'])
        e=Q[edge]; mid=e[np.abs(e[:,0])<0.008]; 
        # upper and lower lip edge at the middle
        ys=np.sort(mid[:,1]); gap=np.argmax(np.diff(ys)) if len(ys)>1 else 0
        up=mid[mid[:,1]>ys[gap]]; lo=mid[mid[:,1]<=ys[gap]]
        print(f'== {t} {face}: lip edge points {len(edge)}; at the middle: upper lip edge y {up[:,1].min()*1000:.1f} z {up[:,2].max()*1000:.1f}; lower lip edge y {lo[:,1].max()*1000:.1f} z {lo[:,2].max()*1000:.1f}; opening {1000*(up[:,1].min()-lo[:,1].max()):.1f} mm; edge half width {np.abs(e[:,0]).max()*1000:.1f}')
        for v in (1,2,3,4,5):
            f=(pf==v).all(1); pts=np.nonzero(part==v)[0]; q=Q[pts]; c=q[np.abs(q[:,0])<0.008]
            extra=''
            if col is not None: extra=' colour mean '+str(np.round(col[pts,:3].mean(0),3).tolist())
            print(f'   {NAME[v]:12s} tris {int(f.sum()):5d} pts {len(pts):5d} x {q[:,0].min()*1000:6.1f}..{q[:,0].max()*1000:5.1f} y {q[:,1].min()*1000:6.1f}..{q[:,1].max()*1000:6.1f} z {q[:,2].min()*1000:6.1f}..{q[:,2].max()*1000:5.1f} | at the middle y {c[:,1].min()*1000:6.1f}..{c[:,1].max()*1000:6.1f} front z {c[:,2].max()*1000:5.1f}'+extra)
print('---- steps of the points of each piece from rest to the fit\'s laugh face, mm (least .. most), and the skin\'s middle line')
for t in ('film','rough'):
    p=f'{DIR}/sal-head.{t}.glb'; g,acc=load(p); head=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][head['mesh']]; pr=m['primitives'][0]
    P=acc(pr['attributes']['POSITION']).astype(float); part=np.round(acc(pr['attributes']['_PART'])[:,0]).astype(int); names=m['extras']['targetNames']
    D=np.zeros_like(P)
    for k,w in fit['faces']['laugh'].items(): D+=w*tgt(p,g,pr['targets'][names.index(k)]['POSITION'])
    J=tgt(p,g,pr['targets'][names.index('jawOpen')]['POSITION'])
    for v in (1,2,3,4):
        d=D[part==v]*1000; j=J[part==v]*1000
        print(f'  {t} {NAME[v]:12s} laugh step y {d[:,1].min():6.1f}..{d[:,1].max():6.1f} z {d[:,2].min():6.1f}..{d[:,2].max():6.1f} | jawOpen 1.0 step y {j[:,1].min():6.1f}..{j[:,1].max():6.1f} z {j[:,2].min():6.1f}..{j[:,2].max():6.1f}')
    Q=P+D; sk=(part==0)&(np.abs(Q[:,0])<0.003)&(Q[:,2]>0.02)&(Q[:,1]>-0.125)&(Q[:,1]<-0.05)
    q=Q[sk]; o=np.argsort(-q[:,1]); 
    # the front-most skin z in bands of 4 mm of y
    line=[]
    for y0 in range(-52,-124,-4):
        b=q[(q[:,1]*1000<=y0)&(q[:,1]*1000>y0-4)]
        line.append(f'{y0}:{b[:,2].max()*1000:.0f}/{b[:,2].min()*1000:.0f}' if len(b) else f'{y0}:-')
    print('  ',t,'skin at the middle, y: front z / back z ->',' '.join(line))
