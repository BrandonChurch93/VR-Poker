"""Run from repo root with the external run directory. Analysis only; no playback."""
import hashlib,json,sys
from pathlib import Path
import numpy as np
from scipy.signal import correlate

out=Path(sys.argv[1])
book=json.loads(Path('public/audio/manifest.json').read_text())['items']
arms=['immediate','late']
logs=[json.loads((out/(a+'.json')).read_text()) for a in arms]
assert logs[0]['events']==logs[1]['events'] and logs[0]['lines']==logs[1]['lines']
ids=[e['id'] for e in logs[0]['events']]
rate=48000
def show(tag,**kw):print(tag,json.dumps(kw,separators=(',',':')))
def sha(b):return hashlib.sha256(b).hexdigest()
def db(x):return round(float(20*np.log10(max(x,1e-15))),5)
def rms(s):return db(np.sqrt(np.mean(s*s)))
def rho(x,y):return round(float(np.corrcoef(x.ravel(),y.ravel())[0,1]),6)
def pcm(b):return np.frombuffer(b,dtype='<f4')
def match(s,y):
    # Search 0..2048 frames from native source.start, not an arbitrary later peak.
    z=correlate(y[:len(s)+2048],s,'valid',method='fft')
    return int(np.argmax(abs(z)))
def marks(i):
    return [(r['w'],round(r['start']*rate),round(r['end']*rate)) for r in book[ids[i]]['timing']['words']]
base=np.array([[s['frame']-log['firstTick']*800 for s in log['starts']] for log in logs])
native=[]
for i,id in enumerate(ids):
    data=[(out/(a+id+'.f32')).read_bytes() for a in arms]
    assert data[0]==data[1]
    s=pcm(data[0]).astype(float)
    on=np.flatnonzero(abs(s)>10**(-45/20))
    native.append((s,int(on[0]),int(on[-1])+1))
    show('native',id=id,sha=sha(data[0]),n=len(s),active45=[int(on[0]),int(on[-1])+1],words=marks(i))
outputs=[]
for label in arms:
    b=(out/(label+'.wav')).read_bytes()
    channels=pcm(b[56:]).reshape(-1,2)
    assert channels.shape==(480000,2) and np.isfinite(channels).all()
    show('guard',label=label,sha=sha(b),channels=[sha(c.tobytes()) for c in channels.T],peaks=[db(max(abs(c))) for c in channels.T])
    outputs.append(channels.astype(float))
early,late=outputs
delay=int(base[1,1]-base[0,1])
assert delay==38400 and (base[:,[0,2]]==base[0,[0,2]]).all()
lags=np.zeros((2,3,2),int)
for k,y in enumerate(outputs):
    for i,(s,first,end) in enumerate(native):
        p=base[k,i]
        for c in range(2):
            lag=match(s,y[p:,c])
            lags[k,i,c]=lag
            u=y[p+lag:p+lag+len(s),c]
            show('match',arm=arms[k],id=ids[i],ch='LR'[c],start=int(p),lag=lag,rho=rho(s,u),
                 windows=[dict(word=w,interval=[int(p+lag+a),int(p+lag+b)],rho=rho(s[a:b],u[a:b]),rmsDB=rms(u[a:b]))
                    for w,a,b in [('head80ms',first,first+3840),*marks(i),('tail80ms',end-3840,end)]])
    for i,j in [(0,1),(1,2)]:
        # Signed gap from the END of last mark to START of next; not word intersection.
        wordGap=base[k,j]+lags[k,j]+marks(j)[0][1]-base[k,i]-lags[k,i]-marks(i)[-1][2]
        signalGap=base[k,j]+lags[k,j]+native[j][1]-base[k,i]-lags[k,i]-native[i][2]
        show('gap',arm=arms[k],ids=ids[i:j+1],fileFrames=int(base[k,j]-base[k,i]-len(native[i][0])),
             marksMs=(wordGap/48).tolist(),active45Ms=(signalGap/48).tolist())

# In the overlap the control already has Vince, and at t-38400 it still has Sal alone.
# Check both subtractions against the other reference, including the residual error.
def compare(label,a,b):
    s=early[a-delay:b-delay]
    v=early[a:b]
    total=late[a:b]
    show('overlap',section=label,interval=[a,b],ms=(b-a)/48,
         salDB=rms(s),vinceDB=rms(v),mixDB=rms(total),residualDB=rms(total-s-v),
         salAfterVinceRemoved=rho(s,total-v),vinceAfterSalRemoved=rho(v,total-s),
         salVsMix=rho(s,total),vinceVsMix=rho(v,total))
for c in range(2):
    a,b=[int(base[1,1]+lags[1,1,c]+j) for j in marks(1)[-1][1:]]
    d,e=[int(base[1,2]+lags[1,2,c]+j) for j in marks(2)[0][1:]]
    compare('we?/You bounds '+'LR'[c],max(a,d),min(b,e))
compare('Sal tail80ms',int(base[1,1]+lags[1,1,0]+native[1][2]-3840),int(base[1,1]+lags[1,1,0]+native[1][2]))
compare('Vince head80ms',int(base[1,2]+lags[1,2,0]+native[2][1]),int(base[1,2]+lags[1,2,0]+native[2][1]+3840))
for i,(s,first,end) in enumerate(native):
    for w,a,b in [('head80ms',first,first+3840),*marks(i),('tail80ms',end-3840,end)]:
        p,q=[int(base[k,i]+lags[k,i,0]) for k in range(2)]
        x,y=early[p+a:p+b],late[q+a:q+b]
        show('aligned',id=ids[i],window=w,rho=rho(x,y),earlyDB=rms(x),lateDB=rms(y))
