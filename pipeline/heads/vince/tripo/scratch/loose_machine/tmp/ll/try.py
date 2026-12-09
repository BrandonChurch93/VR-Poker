import sys, json, numpy as np
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import at_still as A, lip_teeth_row as LT
pair=sys.argv[1]; w=json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json'))
C={"riseM":0.0075,"holdM":0.0085,"endM":0.024,"xFullM":0.014,"xEndM":0.028}
ss=lambda v: np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
def field(g,pt):
    P=g['P']; part=g['part']; lo=np.nonzero(pt['loLine'])[0]; front=np.nonzero((part==0)&~pt['sb']&~pt['line']&(P[:,2]>0.03))[0]
    yl=np.array([P[lo[np.abs(P[lo,0]-P[i,0])<0.003],1].min() if (np.abs(P[lo,0]-P[i,0])<0.003).any() else np.nan for i in front]); t=yl-P[front,1]
    b=np.where(t<=C['riseM'],ss(t/C['riseM']),np.where(t<=C['holdM'],1.0,1-ss((t-C['holdM'])/(C['endM']-C['holdM'])))); b=np.where(np.isnan(t)|(t<=0),0,b)
    a=1-ss((np.abs(P[front,0])-C['xFullM'])/(C['xEndM']-C['xFullM'])); return front,a*b
for tier in ('film','rough'):
    g=LT.load('%s/vince-head.%s.glb'%(pair,tier)); pt=A.parts(g); P=g['P']; front,wt=field(g,pt); sl=np.abs(g['T']['mouthSmileLeft']).max(1)>0; sr=np.abs(g['T']['mouthSmileRight']).max(1)>0
    mv=front[wt>0.001]; print(tier,'points the slide would move:',len(mv),'; in neither smile list:',int((~sl[mv]&~sr[mv]).sum()),'; in one only:',int((sl[mv]^sr[mv]).sum()),'; rest box x %.1f to %.1f, y %.1f to %.1f mm'%(P[mv,0].min()*1000,P[mv,0].max()*1000,P[mv,1].min()*1000,P[mv,1].max()*1000))
    rec=json.load(open(sys.argv[2]))['tiers'][tier]; cut=[400,330]
    Q=A.lay(g,w['shapes']); px=A.proj(Q,w['world'],w['cam']); midx=rec['middleColumn']+cut[0]
    col=front[np.abs(px[front,0]-midx)<9]; col=np.concatenate([col,np.nonzero(pt['loLine']&(np.abs(px[:,0]-midx)<9))[0]]); o=np.argsort(px[col,1]); col=col[o]
    rim=px[np.nonzero(pt['loLine']&(np.abs(px[:,0]-midx)<9))[0],1].max(); print('  middle column x',midx,'; the lower line\'s lowest px there %.1f'%rim)
    for d in (0.0,0.002,0.003,0.004,0.005):
        Q2=Q.copy(); Q2[front,1]-=d*wt; p2=A.proj(Q2,w['world'],w['cam'])
        # rows of the reader carried by the points: row r today lies at px rim+r; which rest point, where after
        ys=px[col,1]; y2=p2[col,1]; keep=np.concatenate([[True],np.diff(ys)>0]); f=lambda r: float(np.interp(rim+r,ys[keep],y2[keep])-rim)
        mono=bool((np.diff(y2[keep])>-0.5).all())
        print('  slide %.0f mm at the smile\'s full weight: the peak\'s row %d -> %.1f, the half fall %d -> %.1f (%.3f of the width), the darkest %d -> %.1f (%.3f); the dark band\'s rows 22 to 42 -> %.1f to %.1f; rows keep their order: %s'%(d*1000,rec['theLipsPeakAtPx'],f(rec['theLipsPeakAtPx']),rec['toTheHalfFallPx'],f(rec['toTheHalfFallPx']),f(rec['toTheHalfFallPx'])/rec['widthPx'],rec['toTheDarkestRowPx'],f(rec['toTheDarkestRowPx']),f(rec['toTheDarkestRowPx'])/rec['widthPx'],f(22),f(42),mono))
