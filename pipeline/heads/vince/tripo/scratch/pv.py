import json, os, sys
from PIL import Image
R='/home/user/workspace/VR-Poker/'; W=R+'out/work/vince_head/'; H=R+'pipeline/heads/vince/'
GEO=json.load(open(W+'geometry.json')); FITJ=json.load(open(W+'fit.json')); VJ=json.load(open(H+'vince.json')); FP=json.load(open(H+'fit_points.json')); PRE=json.load(open(H+'presets.json'))
shift=GEO['record']['originShiftM']; ec=VJ['fit']['eyeCorners']; f2=Image.open('/tmp/vh/F2.png').convert('RGB')
def sheet_at(img,mpp_sheet,at_px,mpp,at_out,size):
    k=mpp_sheet/mpp; big=img.resize((round(img.size[0]*k),round(img.size[1]*k)),Image.LANCZOS)
    can=Image.new('RGB',size,(128,128,128)); can.paste(big,(round(at_out[0]-at_px[0]*k),round(at_out[1]-at_px[1]*k))); return can
box=(150,50,770,800); cw,ch=620,750
names=sys.argv[1:] or list(PRE['faces'])
can=Image.new('RGB',(len(names)*cw,2*ch))
for k,n in enumerate(names):
    for d in ('test','test_b'):
        if os.path.exists(W+d+'/preset_'+n+'.png'): break
    SH=json.load(open(W+d+'/shots.json')); mpp=SH['metresPerPixel']; v=SH['views']['preset_'+n]; S=v['size']
    eye_row=S[1]/2+(v['centreM'][2]+shift[2])/mpp
    pts=FP['sheetFaces'][PRE['panels'][n]]['points']; pm=[sum(pts[i][0] for i in ec)/4,sum(pts[i][1] for i in ec)/4]
    ref=sheet_at(f2.crop(tuple(FP['panels'][PRE['panels'][n]])),FITJ['front']['metresPerPixel'],pm,mpp,(S[0]/2,eye_row),tuple(S))
    can.paste(Image.open(W+d+'/preset_'+n+'.png').convert('RGB').crop(box),(k*cw,0)); can.paste(ref.crop(box),(k*cw,ch))
s=1500/can.size[0] if can.size[0]>1500 else 1
can.resize((int(can.size[0]*s),int(can.size[1]*s))).save('/tmp/vh/pv.png'); print(can.size)
