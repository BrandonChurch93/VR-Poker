# sum_b6435.py — B6435 (4) and (5): a read by file and a sum on paper. No page, no draw, no build, no file written but this print.
# Reads: the head file the drawer was given (bytes only), its first picture (in memory), and nothing else.
# The curve and the grade are copied by hand from 0743e0b4:src/core/sampler.ts lines 83-106 and config/look.json lines 3-4, 181-192.
import json, struct, io, hashlib, sys
import numpy as np
from PIL import Image
P='/dev/shm/mi/b6374/draw/vince_tip.rough.glb'
b=open(P,'rb').read()
print('head file',P,len(b),'B, sha256',hashlib.sha256(b).hexdigest()[:16])
clen=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+clen]); bin0=20+clen+8
acc=j['accessors']; bv=j['bufferViews']
def rd(ai):
    x=acc[ai]; v=bv[x['bufferView']]; ct={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[x['componentType']]
    n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[x['type']]; off=bin0+v.get('byteOffset',0)+x.get('byteOffset',0)
    st=v.get('byteStride',0); isz=np.dtype(ct).itemsize*n
    if st and st!=isz:
        raw=np.frombuffer(b,dtype='u1',count=st*x['count'],offset=off).reshape(x['count'],st)[:,:isz].copy(); return raw.view(ct).reshape(x['count'],n)
    return np.frombuffer(b,dtype=ct,count=n*x['count'],offset=off).reshape(x['count'],n)
m0=j['materials'][0]; ti=m0['pbrMetallicRoughness']['baseColorTexture']; tex=j['textures'][ti['index']]
print('material 0',m0['name'],'baseColorTexture',ti,'texture',tex,'emissiveFactor',m0.get('emissiveFactor'),'baseColorFactor',m0['pbrMetallicRoughness'].get('baseColorFactor'))
src=tex.get('source', (tex.get('extensions') or {}).get('EXT_texture_webp',{}).get('source'))
im=j['images'][src]; v=bv[im['bufferView']]; raw=b[bin0+v.get('byteOffset',0):bin0+v.get('byteOffset',0)+v['byteLength']]
pic=Image.open(io.BytesIO(raw)); print('picture',src,im.get('mimeType'),im.get('name'),pic.size,pic.mode,len(raw),'B')
A=np.asarray(pic.convert('RGB')).astype(np.int32); H,W=A.shape[:2]
pr=j['meshes'][3]['primitives'][0]['attributes']; part=rd(pr['_PART']).ravel(); uv=rd(pr['TEXCOORD_0']); col=rd(pr['COLOR_0'])
print('TEXCOORD_0 used by the picture: texCoord',ti.get('texCoord',0))
names={0:'skin',1:'upper teeth',2:'lower teeth',3:'tongue',4:'gums',5:'lining',6:'part 6',7:'part 7'}
for k in (5,4,3,1,0):
    s=part==k; u=uv[s]; x=np.clip((u[:,0]%1.0*W).astype(int),0,W-1); y=np.clip((u[:,1]%1.0*H).astype(int),0,H-1)
    t=A[y,x]; uq,n=np.unique(t,axis=0,return_counts=True); o=np.argsort(-n)[:3]
    print('  the picture at the rows of part',k,'(%s)'%names[k],': rows',int(s.sum()),'; u %.3f..%.3f, v %.3f..%.3f'%(u[:,0].min(),u[:,0].max(),u[:,1].min(),u[:,1].max()),'; distinct',len(uq),'; least',t.min(0).tolist(),'greatest',t.max(0).tolist(),'; most:',[(uq[i].tolist(),int(n[i])) for i in o])
s5=part==5; u=uv[s5]; x=np.clip((u[:,0]%1.0*W).astype(int),0,W-1); y=np.clip((u[:,1]%1.0*H).astype(int),0,H-1); t5=A[y,x].astype(float)
def s2l(c): c=np.asarray(c,float)/255.0; return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
def l2s(c): c=np.clip(np.asarray(c,float),0,1); return np.where(c<0.0031308,c*12.92,1.055*c**(1/2.4)-0.055)
texlin=s2l(t5).mean(0); stored=np.array([10,2,2])/255.0
print('the picture at the lining rows, as linear light (sRGB picture, three turns it): mean',np.round(texlin,4).tolist())
print('the stored numbers as the page takes them (LINEAR, not turned): [10, 2, 2]/255 =',np.round(stored,5).tolist())
base=stored*texlin; print('the lining\'s colour before the light = stored x picture, linear:',np.round(base,5).tolist())
IN=np.array([[0.59719,0.35458,0.04823],[0.07600,0.90834,0.01566],[0.02840,0.13383,0.83777]])
OUT=np.array([[1.60475,-0.53108,-0.07367],[-0.10208,1.10813,-0.00605],[-0.00327,-0.07276,1.07602]])
GAIN=np.array([1.13,0.93,0.93]); LIFT=np.zeros(3); EXPO=1.0
def fit(v): return (v*(v+0.0245786)-0.000090537)/(v*(0.983729*v+0.4329510)+0.238081)
def shown(c):  # the sampler's grade pass, curve aces, then the screen's curve; returns floats 0..255
    c=np.maximum(np.asarray(c,float),0)*EXPO/0.6; c=np.clip(OUT@fit(IN@c),0,1); c=np.clip(c*GAIN+LIFT,0,1); return l2s(c)*255
def px(c): return np.floor(shown(c)+0.5).astype(int).tolist()
print('\n== (4) checks of the sum against the print')
print('  the lining at a light of 1 (white), through the page\'s curve and grade:',px(base),'; with no curve and no grade (my line of 12:29 PM):',np.floor(l2s(base)*255+0.5).astype(int).tolist())
print('  what the curve does to nothing: a linear light of 0 shows',px([0,0,0]),'; the fit at 0 is %.6f (under 0, cut to 0)'%fit(0.0))
def solve(target,hue,ch=0):  # least k with shown(k*hue)[ch] >= target
    lo,hi=0.0,50.0
    for _ in range(80):
        mid=(lo+hi)/2
        if shown(mid*hue)[ch]>=target: hi=mid
        else: lo=mid
    return hi
print('  the light (white, times the lining\'s colour as stored) at which the lining shows a red of r, and the px there:')
ks={}
for r in (0.5,1,1.5,3,4,5,7,8.5,9,11,12,14):
    k=solve(r,base); ks[r]=k; print('    red %4.1f: light %.4f  px %s  luma %.2f'%(r,k,px(k*base),float(np.dot(shown(k*base),[0.299,0.587,0.114]))))
print('  seen in the print (apread.out lines 5, 7): [1, 0, 0], [4, 0, 0], [3, 0, 0], [7, 2, 1], [11, 2, 1], [5, 0, 0], [0, 0, 0]')
print('\n== (5) by sum: the stored colour (hue kept, 10:2:2) that brings a lining px now shown at red r to a red of 9 (8.5 rounds to 9), at the same light')
for r in (11,7,5,4,3,1.5,1,0.5):
    m=ks[8.5]/ks[r]; m9=ks[9]/ks[r]; st=np.array([10,2,2])*m
    print('    now red %4.1f: times %.2f (to a full 9.0: %.2f) -> stored about %s%s'%(r,m,m9,np.round(st,1).tolist(),'  (over 255: not to be had)' if st.max()>255 else ''))
print('    now [0, 0, 0]: the light there lies between 0 and %.4f (where red rounds to 1); times %.2f or more, with no upper end: at a light of 0 no stored colour does it'%(ks[0.5],ks[8.5]/ks[0.5]))
print('    the greatest stored colour of this hue is [255, 51, 51] (times 25.5): it shows a red of 9 down to a light of %.5f and no lower'%(ks[8.5]/25.5))
print('  a floor instead (light of the lining\'s own, added whatever the room\'s light; the file\'s emissiveFactor is taken as LINEAR, GLTFLoader.js line 3668):')
for hue,name in ((np.array([1.0,0,0]),'red alone'),(stored/stored[0],'the stored hue 10:2:2'),(base/base[0],'stored x picture hue')):
    e=solve(8.5,hue); e9=solve(9,hue)
    print('    %s: linear %.5f (to a full 9.0: %.5f) -> px at no light %s; as a screen value of that linear number: %s'%(name,e,e9,px(e*hue),np.floor(l2s(e*hue)*255+0.5).astype(int).tolist()))
print('    with no curve and no grade a red of 9 is linear %.5f: my forecast (f2) of 0.0027 is the page\'s number only without the curve'%(s2l(9)))
