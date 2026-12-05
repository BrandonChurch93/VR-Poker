import numpy as np, json, sys
from PIL import Image
H='/tmp/tripo/hair/b1131/'; K=3; out={}
for t in sys.argv[1:]:
    V=json.load(open(H+'p_%s/views.json'%t)); out[t]=dict(shell=V['shell'],views={})
    for v in ('seat0','seatL','seatR'):
        a=Image.open(H+'p_%s/%s.as_is.png'%(t,v)).convert('RGB'); b=Image.open(H+'p_%s/%s.fit.png'%(t,v)).convert('RGB')
        ma=np.asarray(Image.open(H+'p_%s/%s.as_is.through.png'%(t,v)).convert('L')); mb=np.asarray(Image.open(H+'p_%s/%s.fit.through.png'%(t,v)).convert('L')); m=(ma>0)|(mb>0); ys,xs=np.nonzero(m)
        box=(max(0,xs.min()-25)*K,max(0,ys.min()-20)*K,min(510,xs.max()+26)*K,min(600,ys.max()+21)*K); ca=a.crop(box); cb=b.crop(box); w,h=ca.size
        s=Image.new('RGB',(2*w+18,h),(255,255,255)); s.paste(ca,(0,0)); s.paste(cb,(w+18,0)); s.save(H+'donnie.%s.%s.pair.jpg'%(t,v),quality=93)
        A=np.asarray(a).astype(int); Bb=np.asarray(b).astype(int); d=np.abs(A-Bb).max(2); dm=Image.fromarray(np.clip(d*6,0,255).astype(np.uint8)).crop(box); dm.save(H+'diff.%s.%s.png'%(t,v))
        # 1x pixel changes of the hair's outline and of the skin standing through
        out[t]['views'][v]=dict(asIs=V['views'][v]['as_is'],fit=V['views'][v]['fit'],hairNearestInOneHalfOnly_px=int(((ma>0)!=(mb>0)).sum()),skinThroughInAsIsOnly_px=int(((ma==255)&(mb!=255)).sum()),skinThroughInFitOnly_px=int(((mb==255)&(ma!=255)).sum()),
            picturePixelsThatDifferByOver24of255_at3x=int((d>24).sum()),byOver60=int((d>60).sum()),cropBoxAt3x=[int(x) for x in box],pairSize=list(s.size))
        print(t,v,json.dumps(out[t]['views'][v]))
    print(t,json.dumps(out[t]['shell']))
json.dump(out,open(H+'donnie.pair.numbers.%s.json'%'_'.join(sys.argv[1:]),'w'),indent=1)
