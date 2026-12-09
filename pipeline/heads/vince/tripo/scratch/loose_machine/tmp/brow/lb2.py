"""scratch: fn2.laugh_brow tried on a built head. lb2.py <glb> <laid npz> <dropM> <wholeOverTheLidM> [weights json]"""
import sys, json, numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import mouth_read as mr, brow_read as br
ns={'np':np,'ndimage':ndimage,'K':{'shapeTornOverM':0.004,'leastMoveStoredM':0.0001}}; exec(open('/tmp/vh/brow/fn2.py').read(), ns)
W=json.load(open(sys.argv[5] if len(sys.argv)>5 else '/tmp/vh/reader2/w2.json'))
C={"name":"vince_laughBrow","dropM":float(sys.argv[3]),"wholeOverTheLidM":float(sys.argv[4]),"underTheTearRuleByM":0.0001,"gridM":0.0005,"smoothM":0.006,"followMost":0.35,"lidOverM":0.0015,
   "acrossM":[-0.007,0.005],"outerM":[0.080,0.102],"backM":[-0.030,-0.010],"foreheadFadeToYM":0.095,
   "xM":[-0.008,0.014,0.020,0.028,0.036,0.044,0.052,0.060,0.068,0.076,0.084,0.092,0.110],
   "lidEdgeYM":[0.0066,0.0066,0.0066,0.0074,0.0090,0.0068,0.0077,0.0047,0.0052,0.0033,0.0033,0.0033,0.0033],
   "browLowYM":[0.031,0.031,0.036,0.0385,0.038,0.0395,0.045,0.0455,0.0455,0.042,0.034,0.0285,0.0285],
   "browTopYM":[0.049,0.049,0.0525,0.0545,0.058,0.059,0.063,0.064,0.065,0.063,0.057,0.045,0.045],"pose":W["laugh"]}
g=mr.load(sys.argv[1]); h=g['head']; P=h['P']; T=h['T']; part=h['part']; names=h['names']
laid=np.load(sys.argv[2]); dist,ii=cKDTree(laid['Y']).query(P); st=np.where(dist<2e-5, laid['st'][ii], -1)
move=((part==0)&(st==0))|(part==7)
tg2=[]
for nm in names:
    d=g['acc'](h['targets'][names.index(nm)]['POSITION']).astype(np.float64); ix=np.where(np.abs(d).sum(1)>0)[0]; tg2.append((ix,d[ix]))
ix,d,rec=ns['laugh_brow'](P.astype(np.float64),T,move,tg2,names,C)
rec.pop('name'); print(json.dumps(rec))
ridge,top,iod=br.rules(g); dy=np.zeros(len(P)); dy[ix]=d[:,1]
base=np.zeros(len(P))
for nm,v in W['laugh'].items():
    if nm in names and v: base[tg2[names.index(nm)][0]]+=v*tg2[names.index(nm)][1][:,1]
for s in ('Left','Right'):
    th=[float((base+dy)[a].mean()/iod) for a in ridge[s]]; t0=[float(base[a].mean()/iod) for a in ridge[s]]
    print(s,'ridge in the laugh without %+.4f with %+.4f'%(sum(t0)/3,sum(th)/3),'thirds',[round(v,4) for v in th],'| the shape alone: top15 %+.4f'%(dy[top[s]].mean()/iod))
b=np.where((part==7)&(P[:,0]>0.01))[0]; print('brow hair points left: mean drop mm %.2f = %.4f of the eyes distance; most %.2f'%(-dy[b].mean()*1e3,-dy[b].mean()/iod,-dy[b].min()*1e3))
bl=np.zeros(len(P)); i_=names.index('eyeBlinkLeft'); bl[tg2[i_][0]]=np.linalg.norm(tg2[i_][1],axis=1)
edge=np.where(bl>0.012)[0]; print('points the blink moves over 12 mm:',len(edge),'most this shape moves them mm %.3f'%(np.abs(dy[edge]).max()*1e3 if len(edge) else 0))
np.savez('/tmp/vh/brow/lb2_out.npz', ix=ix, d=d)
