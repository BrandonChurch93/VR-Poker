import json, numpy as np
from PIL import Image
KC={'head':(255,0,0),'onhead':(255,255,0),'shirt':(0,255,0),'tie':(0,0,255),'vest':(255,0,255),'jacket':(0,255,255),'other':(255,255,255),'bg':(0,0,0)}
KN=list(KC)
class R:
    def __init__(s,d,tier,pose,view,zero=False):
        s.meta=json.load(open(f'{d}/{tier}.meta.json')); W,H=s.meta['W'],s.meta['H']; s.W,s.H=W,H
        n=f'{d}/{tier}.{pose}.{view}'+('.zero' if zero else '')
        s.mesh=np.fromfile(n+'.mesh.i16',np.int16).reshape(H,W); s.tri=np.fromfile(n+'.tri.i32',np.int32).reshape(H,W); s.face=np.fromfile(n+'.face.i8',np.int8).reshape(H,W)
        s.info=json.load(open(f'{d}/{tier}.{pose}.{view}.json')); s.tier=tier
        # class and island per px
        s.kind=np.full((H,W),KN.index('bg')); s.isl=np.full((H,W),-1); s.resty=np.full((H,W),np.nan)
        for m,ti in zip(s.meta['meta'],s.meta['triInfo']):
            sel=s.mesh==m['i']
            if not sel.any(): continue
            t=s.tri[sel]; rest=np.array(ti['rest']).reshape(-1,3)
            if m['kind'] in('head',): k=np.full(len(t),KN.index('head'))
            elif m['kind']=='onhead': k=np.full(len(t),KN.index('onhead'))
            elif m['name']=='sal_shirt': k=np.full(len(t),KN.index('shirt'))
            elif m['name']=='sal_tie': k=np.full(len(t),KN.index('tie'))
            elif m['name']=='sal_waistcoat': k=np.full(len(t),KN.index('vest'))
            elif m['name']=='sal_jacket' and (tier=='film' or ti['col'] is None): k=np.full(len(t),KN.index('jacket'))
            elif tier=='rough' and ti['col'] is not None and m['name'] in('sal_body','sal_jacket'):
                c=np.array(ti['col']).reshape(-1,3)[t]; r,g,b=c[:,0],c[:,1],c[:,2]
                k=np.where((r>0.6)&(g>0.4)&(b<0.5),KN.index('shirt'),np.where((r<0.2)&(b>r)&(b>0.1),KN.index('vest'),np.where((r>0.2)&(r<0.4)&(b>g+0.06),KN.index('tie'),KN.index('other'))))
                if m['name']=='sal_jacket': k=np.where(k==KN.index('vest'),k,KN.index('jacket'))
            else: k=np.full(len(t),KN.index('other'))
            s.kind[sel]=k
            if ti['isl'] is not None: s.isl[sel]=np.array(ti['isl'])[t]
            s.resty[sel]=rest[t,1]
    def img(s):
        return Image.fromarray(np.array([KC[k] for k in KN],np.uint8)[s.kind])
if __name__=='__main__':
    import sys
    d=sys.argv[1]; bench=sys.argv[2]
    for tier in ('film','rough'):
        for pose in ('rest','turn','cards','laugh'):
            r=R(d,tier,pose,'close'); r.img().save(f'{d}/{tier}.{pose}.close.kind.png')
            b=np.asarray(Image.open(f'{bench}/{tier}.{pose}.id.png').convert('RGB')).astype(int)
            cols=np.array([KC[k] for k in KN]); bk=((b[:,:,None,:]-cols[None,None])**2).sum(-1).argmin(-1)
            same=(bk==r.kind); 
            print(tier,pose,'px of the same kind as the page\'s unlit pass: %.2f%%'%(100*same.mean()), {KN[k]:(int((r.kind==k).sum()),int((bk==k).sum())) for k in range(len(KN))})
