"""Where the top light and the seat stand against a hair row of the rough head, and what Brandon's file holds along the seat's line through it.

  python3 -B row_light.py out.json      (reads the records of /tmp/earp/g3/x6/{h1,g4}.rough.rest.png and the trials /tmp/earp/dl/t.{h1,g4}.glb; rows 10144 and 10148 of 900b8e93's numbering)

The light's direction in the head's file is solved from the three point normals of the row and their dots to world.light.man-top-donnie in the still's record; the seat's line of sight is turned into the head's file by x_h = z_room, z_h = -x_room (the head at rest)."""
import sys, json, numpy as np
sys.path.insert(0,'.')
import ear_glbio as g
from scipy.spatial import cKDTree
HERE=__import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)), "..", "tripo")
M=g.read_mesh(*g.load('/tmp/earp/dl/t.h1.glb'),'head'); P=M['P']; T=M['T']; N=M['N'].astype(float)
F=json.load(open(HERE+'/hair.on_head.frames.json'))['donnie.rough']; R=np.array(F['R']); I=np.load('/tmp/tripo/donnie/I.npy'); kept=np.unpackbits(np.load(HERE+'/donnie.hair.kept.npz')['kept'])[:len(I)].astype(bool); q=np.unique(I[kept])
HP=F['s']*(np.load('/tmp/tripo/donnie/P.npy')[q].astype(float)@R.T)+np.array(F['t']); HN=np.load('/tmp/tripo/donnie/N.npy')[q].astype(float)@R.T; HN/=np.maximum(np.linalg.norm(HN,axis=1,keepdims=True),1e-12)
rec=json.load(open('/tmp/earp/g3/x6/h1.rough.rest.png.record.json'))
out={}
for row,src in [(10144,'/tmp/earp/g3/x6/h1.rough.rest.png.record.json'),(10148,'/tmp/earp/g3/x6/g4.rough.rest.png.record.json')]:
    Mx=g.read_mesh(*g.load('/tmp/earp/dl/t.h1.glb' if row==10144 else '/tmp/earp/dl/t.g4.glb'),'head'); Nx=Mx['N'].astype(float)
    c=json.load(open(src))['asDrawn']['cast']['rows'][str(row)]['toEachLitLight']['world.light.man-top-donnie']
    t=T[row]; A=Nx[t]/np.linalg.norm(Nx[t],axis=1,keepdims=True); L=np.linalg.solve(A,np.array(c['pointNormalsDot'])); L/=np.linalg.norm(L)
    f=np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]); f/=np.linalg.norm(f); mid=P[t].mean(0)
    o={'lightInTheHeadFile':L.round(3).tolist(),'facingDotChecked':round(float(f@L),3),'facingDotInTheRecord':c['facingDot']}
    tr=cKDTree(HP)
    for r in [1.5,3,6]:
        nb=np.array(tr.query_ball_point(mid,r/1000)); 
        if len(nb)==0: o[f'his_within_{r}mm']={'points':0}; continue
        d=HN[nb]@L; h=(HP[nb]-mid)@f*1000
        o[f'his_within_{r}mm']={'points':int(len(nb)),'dotToTheTopLight_5_mid_95':[round(float(v),3) for v in np.percentile(d,[5,50,95])],'shareLit':round(float((d>0.1).mean()),3),'overTheRowsPlaneMm_5_mid_95':[round(float(v),2) for v in np.percentile(h,[5,50,95])],'shareLitAmongThoseOverTheRow':round(float((d[h>0.2]>0.1).mean()),3) if (h>0.2).any() else None,'shareOverTheRowBy0.2mm':round(float((h>0.2).mean()),3)}
    out[str(row)]=o
print(json.dumps(out,indent=1)); json.dump(out,open(sys.argv[1],'w'),indent=1)

# what his file shows along the seat's line of sight through each row (rest view): his hair points within 0.35 mm of the line from a sample of the row toward the camera
cam_room=np.array([0,1.25,0.898]); out2={}
for row in (10144,10148):
    c=json.load(open('/tmp/earp/g3/x6/h1.rough.rest.png.record.json'))['asDrawn']['cast']['rows'].get(str(row)) or json.load(open('/tmp/earp/g3/x6/g4.rough.rest.png.record.json'))['asDrawn']['cast']['rows'][str(row)]
    mid_room=np.array(c['middleInTheRoomM']); t=T[row]; mid=P[t].mean(0); L=np.array(out[str(row)]['lightInTheHeadFile'])
    d=cam_room-mid_room; d/=np.linalg.norm(d); v=np.array([d[2],d[1],-d[0]])       # room to the head's file at rest: x_h = z_room, z_h = -x_room (checked on the light: see toward)
    f=np.cross(P[t[1]]-P[t[0]],P[t[2]]-P[t[0]]); f/=np.linalg.norm(f)
    S=[]; 
    for a_ in np.linspace(0.08,0.84,7):
        for b_ in np.linspace(0.08,0.84,7):
            if a_+b_<0.92: S.append(a_*P[t[0]]+b_*P[t[1]]+(1-a_-b_)*P[t[2]])
    S=np.array(S); res=[]
    for s in S:
        nb=np.array(tr.query_ball_point(s,0.012)); 
        if len(nb)==0: res.append(None); continue
        w=HP[nb]-s; tt=w@v; perp=np.linalg.norm(w-np.outer(tt,v),axis=1); k=(perp<0.00035)&(tt>-0.0005)
        if not k.any(): res.append(None); continue
        j=nb[k][np.argmax(tt[k])]; res.append((float(tt[k].max()*1000),float(HN[j]@L),float(HN[j]@v)))
    got=[r for r in res if r]; A=np.array(got)
    out2[str(row)]={'samples':len(S),'withHisHairOnTheLine':len(got),'rowFacesTheSeat_dot':round(float(f@v),3),'rowFacingDotToTheTopLight':round(float(f@L),3),
      'hisNearestTheSeat_mmInFrontOfTheRow_5_mid_95':[round(float(x),2) for x in np.percentile(A[:,0],[5,50,95])],'hisThere_dotToTheTopLight_5_mid_95':[round(float(x),3) for x in np.percentile(A[:,1],[5,50,95])],'hisThere_litShare_dotOver0.1':round(float((A[:,1]>0.1).mean()),3),'hisThere_standsOver1mmInFront_share':round(float((A[:,0]>1).mean()),3)}
out['alongTheSeatsLineAtRest']=out2; out['viewInTheHeadFile']=v.round(3).tolist()
print(json.dumps(out2,indent=1)); json.dump(out,open(sys.argv[1],'w'),indent=1)
