import sys; sys.path.insert(0,'/tmp/vh/fit'); sys.path.insert(0,'/tmp/vh/aa'); sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import numpy as np, json, struct, mouth_read as mr
for tier in ('film','rough'):
    glb='/tmp/vh/fl/sh/m3/vince-head.%s.glb'%tier; g=mr.load(glb); h=g['head']; j=g['json']; P=h['P']; part=h['part']; names=h['names']
    ac=j['accessors'][h['targets'][names.index('jawOpen')]['POSITION']]; sp=ac['sparse']; raw=open(glb,'rb').read(); jl=struct.unpack('<I',raw[12:16])[0]; b=raw[20+jl+8:]; bi=j['bufferViews'][sp['indices']['bufferView']]
    ix=np.frombuffer(b,{5123:'<u2',5125:'<u4'}[sp['indices']['componentType']],sp['count'],bi.get('byteOffset',0)+sp['indices'].get('byteOffset',0)).astype(int); inl=np.zeros(len(P),bool); inl[ix]=True
    J=g['acc'](h['targets'][names.index('jawOpen')]['POSITION']).astype(float); ex={**h['node'].get('extras',{}),**j['meshes'][h['node']['mesh']].get('extras',{})}; sb=np.zeros(len(P),bool); sb[np.array(ex['skinBehindTheLips'],int)]=True
    up=(part==0)&~sb&(np.abs(P[:,0])<0.05)&(P[:,1]>-0.112)&(P[:,1]<-0.085)&(P[:,2]>0.03)&(J[:,1]>-0.008)
    print(tier,'points',len(P),'in jawOpen\'s list',int(inl.sum()),'| upper lip region (skin before the line, y -0.112 to -0.085, not going with the jaw):',int(up.sum()),'of them in jawOpen\'s list',int((up&inl).sum()),'| greatest |move| of those in the list %.5f'%(np.linalg.norm(J[up&inl],axis=1).max() if (up&inl).any() else 0))
    for y0,y1 in ((-0.112,-0.104),(-0.104,-0.100),(-0.100,-0.096),(-0.096,-0.090),(-0.090,-0.085)):
        m=up&(P[:,1]>=y0)&(P[:,1]<y1); print('   rest y %.3f to %.3f: %d points, in the list %d'%(y0,y1,m.sum(),(m&inl).sum()))
