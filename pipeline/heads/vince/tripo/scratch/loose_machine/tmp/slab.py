import json, sys, numpy as np
sys.dont_write_bytecode=True; sys.path.insert(0,'pipeline/heads/vince/tripo'); import mouth_read as mr
glb, wf = sys.argv[1:3]; W=json.load(open(wf)); g=mr.load(glb); h=g['head']; P=h['P']; part=h['part']
cL=np.array(g['eyeball_L']['node']['translation']); cR=np.array(g['eyeball_R']['node']['translation']); iod=np.linalg.norm(cL-cR)
for fn in sys.argv[3:]:
    Q=mr.posed(g,W[fn].get('shapes',W[fn])); out=[]
    for side,c,sg in (('L',cL,1),('R',cR,-1)):
        b=(part==7)&(P[:,0]*sg>0); x=(P[b,0]-c[0])*sg; o=np.argsort(x); n3=len(o)//3; d=(Q[b,1]-P[b,1])/iod
        out.append('%s slab whole %.4f inner %.4f middle %.4f outer %.4f'%(side,d.mean(),d[o[:n3]].mean(),d[o[n3:2*n3]].mean(),d[o[2*n3:]].mean()))
    print(fn,'|',' | '.join(out))
