import json, sys, numpy as np
from PIL import Image
def find(d,path=''):
    if isinstance(d,dict):
        if 'columnsWithTheUpperRow' in d or 'theStripsPxOfTheHeadsOwn' in d: print('  ',path,{k:d[k] for k in ('columnsWithTheUpperRow','columnsThatHoldPxOfTheHeadsOwn','theHeadsOwnPx','tallMeanPx','tallGreatestPx','pxByPart','theStripsPxOfTheHeadsOwn','columnsThatHoldIt') if k in d})
        else:
            for k,v in d.items(): find(v,path+'/'+k)
for x in sys.argv[1:]:
    for f in ('far_band_row.eccdae26.s.%s.record.json'%x,'lip_rim_row.eccdae26.s.%s.record.json'%x):
        r=json.load(open(f)); print(f, r['changes'], r.get('theCutInTheStills'), r['met']); find(r)
    for t in ('film','rough'):
        b=json.load(open('/dev/shm/vh/work/eccdae26/far_s_%s/lit/%s.back.json'%(x,t))); print('  ',t,'cutLaid',b['cutLaid']['materials'],'mouthBox lines',b['linesOfTheTreesLightsThatNameAMouthBox'])
        for k in ('lit','paint'):
            A=np.asarray(Image.open('/dev/shm/vh/work/a623004f/far_s/%s/vince_%s_cam13.3.png'%(k,t)).convert('RGB')).astype(int); B=np.asarray(Image.open('/dev/shm/vh/work/eccdae26/far_s_%s/%s/vince_%s_cam13.3.png'%(x,k,t)).convert('RGB')).astype(int); d=np.abs(A-B).max(2)
            ys,xs=np.nonzero(d>0); print('    %s %s at 13.3: px that differ from the page\'s own draw %d (over 8 levels %d)%s'%(t,k,(d>0).sum(),(d>8).sum(), ' in x %d-%d y %d-%d'%(xs.min(),xs.max(),ys.min(),ys.max()) if len(xs) else ''))
