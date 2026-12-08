import sys, json, numpy as np
from PIL import Image
W=np.array([0.2126,0.7152,0.0722],np.float32)
def read(path, boxes):
    rgb=np.asarray(Image.open(path).convert('RGB'),np.float32)/255
    out=[]
    for name,(x0,y0,x1,y1) in boxes:
        p=rgb[y0:y1,x0:x1].reshape(-1,3); l=p@W
        out.append(dict(card=name, box=[x0,y0,x1,y1], lumMedian=round(float(np.median(l)),3), lumP10=round(float(np.percentile(l,10)),3), lumP90=round(float(np.percentile(l,90)),3), rgbMedian=[round(float(v),3) for v in np.median(p,axis=0)]))
    return out
H5=[("A spades, back",(620,1050,645,1100)),("K hearts",(666,1040,685,1100)),("K clubs",(730,1045,747,1065)),("7 diamonds",(905,1025,935,1050)),("A spades, front",(940,1130,1000,1170))]
OURS=[("7 hearts",(940,1010,1100,1100)),("4 hearts",(1030,740,1110,860)),("2 spades",(1140,700,1260,900)),("3 hearts",(1320,680,1420,880)),("5 hearts",(1700,670,1820,730))]
res={"H5 (a /tmp copy of the approved picture)":read('/tmp/approved/H5.png',H5)}
for side in ("before","after"):
    for tier in ("film","rough"):
        res[f"ours, the player's eye, {tier}, {side} the shade"]=read(f'/tmp/felt/p39/{side}/fan_near_{tier}.png',OURS)
for k,v in res.items():
    print(k)
    for c in v: print("  %-16s lum median %.3f (p10 %.3f, p90 %.3f) rgb %s box %s"%(c['card'],c['lumMedian'],c['lumP10'],c['lumP90'],c['rgbMedian'],c['box']))
    print("  mean of the five medians: %.3f; rgb %s"%(np.mean([c['lumMedian'] for c in v]), np.round(np.mean([c['rgbMedian'] for c in v],axis=0),3).tolist()))
json.dump(res,open('/tmp/draft/A/faces.json','w'),indent=1)
