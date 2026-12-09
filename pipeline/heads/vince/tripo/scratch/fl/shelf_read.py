"""scratch: shelf_read.py <glb> [jaw]: per column of lip_band, the front row, the top line, the skin behind near it and the lower row, at the laugh's peak (or jawOpen alone)."""
import sys, json, numpy as np
sys.path.insert(0,'/tmp/vh/fl'); sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'); sys.dont_write_bytecode=True; import geo, lip_band
C=json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/tripo.json'))['fit']['lipBand']
H=geo.load(sys.argv[1]); K=json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/behind_px.json'))['faces']['laughPeak']['shapes']
if len(sys.argv)>2: K={'jawOpen':float(sys.argv[2])}
P0=H['P']; P=P0.copy()
for n,w in K.items(): P+=w*H['T'][n]
part=H['part']; sb=np.zeros(len(P),bool); sb[np.array(H['ex']['skinBehindTheLips'],int)]=True; sb&=part==0; J=H['T']['jawOpen']; I=H['I']
t0=I[(part[I]==0).all(1)]; mixed=t0[sb[t0].any(1)&~sb[t0].all(1)]; line=np.zeros(len(P),bool); line[mixed.ravel()]=True; line&=sb
rc=lip_band.row_and_crest(P0,I,part,H['ex']['skinBehindTheLips'],J,C); low=(part==0)&(J[:,1]<-0.004)&(np.abs(P0[:,0])<0.03)&(P0[:,2]>0.03)
for x,k,c in rc[::3]:
    col=np.abs(P0[:,0]-x)<0.0016; bh=np.nonzero(col&sb&low)[0]; bh=bh[np.argsort(-P[bh,2])]; lt=np.nonzero((np.abs(P[:,0]-x)<0.0016)&(part==2))[0]
    s='x %+5.1f top line (y %.1f z %.1f) front row (dy %.1f dz %.1f)'%(x*1e3,P[c,1]*1e3,P[c,2]*1e3,(P[k,1]-P[c,1])*1e3,(P[k,2]-P[c,2])*1e3)
    seen=[]; 
    for i in bh:
        key=(round((P[i,1]-P[c,1])*1e4),round((P[i,2]-P[c,2])*1e4))
        if key in seen: continue
        seen.append(key)
    s+=' | behind: '+' '.join('(%.1f, %.1f)'%(a/10,b/10) for a,b in seen[:12])
    if len(lt): tp=lt[np.argmax(P[lt,1])]; fz=lt[np.argmax(P[lt,2])]; s+=' | lower row: tip (%.1f, %.1f) foremost (%.1f, %.1f) lowest dy %.1f'%((P[tp,1]-P[c,1])*1e3,(P[tp,2]-P[c,2])*1e3,(P[fz,1]-P[c,1])*1e3,(P[fz,2]-P[c,2])*1e3,(P[lt,1].min()-P[c,1])*1e3)
    print(s)
