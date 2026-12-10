import sys, numpy as np, colorsys
from PIL import Image
lum=lambda c:0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
BARS={'T1':(1.37,1.61),'hue':(0,21),'sat':(0.27,0.44),'r/g':(1.34,1.40),'g/b':(1.00,1.27)}
def rd(f,name,box):
    x0,y0,x1,y1=box; p=np.asarray(Image.open(f).convert('RGB')).astype(float)[y0:y1,x0:x1].reshape(-1,3)
    rb=p[:,0]-p[:,2]; sel=p[rb>=np.quantile(rb,0.97)]; t=np.median(sel,0); c=np.median(p,0)
    h,s,v=colorsys.rgb_to_hsv(*(t/255)); v={'T1':lum(t)/lum(c),'hue':h*360,'sat':s,'r/g':t[0]/t[1],'g/b':t[1]/t[2]}
    miss=[k for k in v if not (BARS[k][0]<=v[k]<=BARS[k][1])]
    print(f"{name}: thread {t.astype(int).tolist()} luma {lum(t):.1f} | cloth {c.astype(int).tolist()} luma {lum(c):.1f} | T1 {v['T1']:.3f} hue {v['hue']:.1f} sat {v['sat']:.3f} r/g {v['r/g']:.3f} g/b {v['g/b']:.3f} | outside: {miss or 'none'}")
for f,n in zip(sys.argv[1::2],sys.argv[2::2]):
    rd(f,n+' left',(1045,1132,1105,1172)); rd(f,n+' right',(1715,1130,1765,1168))
