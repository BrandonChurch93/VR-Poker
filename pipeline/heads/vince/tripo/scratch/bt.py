import sys, math, itertools; sys.path.insert(0,'/tmp/vh')
import hm
from hm import *
SC=json.load(open('pipeline/heads/vince/sculpt.json')); E=SC['eyes']
TURN=json.load(open('pipeline/blender/look/look.json'))['eyeTurnDegrees']
eyes=hm._find(GEO,'eyes')
skin=part=='skin'
def gaze(w):
    g={}
    for side,nm in (('L','Left'),('R','Right')):
        pitch=math.radians(TURN['down']*w.get('eyeLookDown'+nm,0)-TURN['up']*w.get('eyeLookUp'+nm,0))
        yaw=math.radians((1 if side=='L' else -1)*(TURN['out']*w.get('eyeLookOut'+nm,0)-TURN['in']*w.get('eyeLookIn'+nm,0)))
        g[side]=np.array([math.cos(pitch)*math.sin(yaw),-math.cos(pitch)*math.cos(yaw),-math.sin(pitch)])
    return g
def cornea(dh,g):
    ang=np.arccos(np.clip(dh@g,-1,1)); lim=math.radians(E['irisHalfAngleDeg']+E['corneaPastIrisDeg'])
    return np.where(ang<lim,E['corneaBulgeM']*np.cos(0.5*math.pi*ang/lim)**2,0.0)
def through(w):
    P=V.copy()
    for k,x in w.items(): P=P+x*d['shape_'+k]
    gz=gaze(w); n=0; deep=0
    for s,e in eyes.items():
        dd=P[skin]-np.array(e['c']); r=np.linalg.norm(dd,axis=1)
        rb=e['r']+cornea(dd/np.maximum(r,1e-9)[:,None],gz[s])
        n+=int((r<rb-1e-6).sum()); deep=max(deep,float((rb-r).max()))
    return n, round(max(deep,0)*1000,2)
if __name__=='__main__':
    print('eyes in head.npz frame?', eyes, 'TURN',TURN)
    print('rest',through({}))
    for nm in ('rest','laugh','scowl','sideEye'): print(nm,through(PR['faces'][nm]))
    print('smile',through(PR['more']['smile']))
    rows=[]
    for a in ('Up','Down',None):
        for b,b2 in (('In','Out'),('Out','In'),(None,None)):
            if a is None and b is None: continue
            w={}
            if a: w['eyeLook%sLeft'%a]=1; w['eyeLook%sRight'%a]=1
            if b: w['eyeLook%sLeft'%b]=1; w['eyeLook%sRight'%b2]=1
            for extra_nm,extra in (('',{}),('+squint 1',{'eyeSquintLeft':1,'eyeSquintRight':1}),('+blink 0.5',{'eyeBlinkLeft':.5,'eyeBlinkRight':.5}),('+browDown 1',{'browDownLeft':1,'browDownRight':1}),('+cheekSquint 1',{'cheekSquintLeft':1,'cheekSquintRight':1}),('+wide 1',{'eyeWideLeft':1,'eyeWideRight':1})):
                w2=dict(w); w2.update(extra); rows.append(((a or '')+' '+(('L'+b+'/R'+b2) if b else '')+' '+extra_nm, through(w2)))
    for r in rows: print(r)
