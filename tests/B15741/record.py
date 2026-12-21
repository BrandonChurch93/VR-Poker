"""Private dedicated worker only. PCM is confined to pipes and process memory."""
import hashlib,json,os,select,shutil,subprocess,sys,threading,time
from pathlib import Path
import numpy as np
from scipy.signal import correlate

RATE=48000
WIN=4800
JITTER=144
NAME='bdgame'
TARGET='E1.01'
WRONG='E1.03'
PACKED={
 'opus':('ogg','3556fd8cf1d18d651090641211583fbf4c4a4c3c5c7c4d73977559ba3df73d9c','a0e471e69fde870b28fef2296d28e7343c5bd2069cd922f6a49eb7143f02c6af'),
 'mp3':('mp3','3aa26e94aaa669e1785dbeb5fc16089bfba1e05339c34057bbf3574c79aa9a77','e4bcec57b7ad3b88a4e760fcd235342c65ff33f0d46ed19977701af31841433b')}
def digest(b):return hashlib.sha256(b).hexdigest()
def now():return time.monotonic_ns()//1000000
def stats(a):
    return dict(rms=float(np.sqrt(np.mean(a*a))),peak=float(np.max(np.abs(a))))
def decode(site,codec,key):
    suffix,right,other=PACKED[codec]
    path=f'audio/{codec}/voice/{key}.{suffix}'
    index=json.loads((site/json.loads((site/'packs/manifest.json').read_bytes())['audioIndex']).read_bytes())
    p,offset,n=index['entries'][path]
    with (site/index['packs'][p]).open('rb') as f:
        f.seek(offset);b=f.read(n)
    assert digest(b)==(right if key==TARGET else other)
    decoder=['-c:a','libopus'] if codec=='opus' else ['-c:a','mp3float']
    pcm=subprocess.run(['ffmpeg','-v','error','-nostdin','-protocol_whitelist','pipe',*decoder,'-i','pipe:0',
                        '-f','f32le','-ar',str(RATE),'-ac','1','pipe:1'],input=b,
                       stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,check=True,timeout=5).stdout
    a=np.frombuffer(pcm,'<f4').astype(np.float64)
    assert np.isfinite(a).all() and len(a)>=WIN
    return a

def voiced(a,start,end):
    # Preselect solely from the sealed reference, never from the observed output.
    i=max(range(start,end-WIN+1,WIN//2),key=lambda j:np.dot(a[j:j+WIN],a[j:j+WIN]))
    assert stats(a[i:i+WIN])['rms']>.001
    return i

def search(y,x):
    """Mean-subtracted normalized correlation for each valid lag."""
    v=x-x.mean();n=len(x)
    cc=correlate(y,v,mode='valid',method='fft')
    s=np.r_[0.,y.cumsum()];q=np.r_[0.,(y*y).cumsum()]
    den=(q[n:]-q[:-n]-(s[n:]-s[:-n])**2/n)*np.dot(v,v)
    result=cc/np.sqrt(np.maximum(den,1e-14))
    result[den<=1e-12]=0
    assert np.isfinite(result).all()
    return np.clip(result,-1,1)

def match(y,x,bad,offsets,click):
    low=click-RATE//5;high=click+8*RATE
    assert low>0 and high+len(x)<len(y)
    cc=search(y[low:high+len(x)],x)
    lag=int(np.argmax(np.abs(cc)))+low
    def peak(at,ref):
        c=search(y[at-JITTER:at+WIN+JITTER],ref)
        j=int(np.argmax(np.abs(c)))
        return float(c[j]),j-JITTER
    rows=[]
    for i in offsets:
        ref=x[i:i+WIN]
        at=lag+i
        r,j=peak(at,ref)
        controls=[peak(at+d,ref)[0] for d in (-19200,19200,38400)]
        wrong=peak(at,bad)[0]
        margin=abs(r)-max(map(abs,controls+[wrong]))
        rows.append(dict(referenceFrame=i,recordingFrame=at+j,offsetFromLag=j,r=r,
                         wrongLine=wrong,offTime=controls,margin=margin,
                         reference=stats(ref),observed=stats(y[at+j:at+j+WIN]),
                         passed=abs(r)>=.45 and margin>=.20))
    span=rows[-1]['referenceFrame']-rows[0]['referenceFrame']
    segment=y[lag:lag+len(x)]
    return dict(lag=lag,latencyFromClickSamples=lag-click,fullR=float(cc[lag-low]),
                alignedFrames=len(x),alignedHash=digest((segment*32768).astype('<i2').tobytes()),
                windows=rows,passed=span>=RATE and all(w['passed'] for w in rows))

def analyze(raw,click,site,report):
    a=np.frombuffer(raw,'<i2').reshape(-1,2).astype(np.float64)/32768
    assert RATE<click<len(a)-13*RATE
    baseline=a[click-RATE:click-RATE//10]
    after=a[click:click+12*RATE]
    report['baseline']=[stats(v) for v in baseline.T]
    report['after']=[stats(v) for v in after.T]
    report['bins']=[[stats(v) for v in chunk.T] for chunk in np.split(after,48)]
    report['signal']=all(b['peak']<.0001 for b in report['baseline']) and any(
        all(min(v['rms'] for v in pair)>.0001 for pair in report['bins'][i:i+4]) for i in range(45))
    results={}
    for codec in (report['codec'],):
        if codec not in PACKED:break
        x=decode(site,codec,TARGET);bad=decode(site,codec,WRONG)
        assert 3.8*RATE<len(x)<4.2*RATE
        off=voiced(bad,0,len(bad))
        offsets=[voiced(x,int(lo*RATE),int(hi*RATE)) for lo,hi in ((.1,1.15),(1.35,2.45),(2.65,3.8))]
        results[codec]=dict(referenceHash=PACKED[codec][1],decodedF32Hash=digest(x.astype('<f4').tobytes()),
            decoder='libopus' if codec=='opus' else 'mp3float',wrongHash=PACKED[codec][2],wrongFrame=off,
            channels=[match(y,x,bad[off:off+WIN],offsets,click) for y in a.T])
    report['matches']=results
    report['matchedE101']=any(ch['passed'] for row in results.values() for ch in row['channels'])
    report['selection']='E1.01 matched' if report['matchedE101'] else 'E1.01 not identified; selection unknown'

def pulse(kind):
    return json.loads(subprocess.check_output(['pactl','-f','json','list',kind],timeout=2,stderr=subprocess.DEVNULL))

def checkdevices():
    sink,=pulse('sinks');source,=pulse('sources')
    assert sink['name']==NAME and source['name']==NAME+'.monitor'
    assert sink['mute'] is False and source['mute'] is False
    assert all('48000Hz' in d['sample_specification'] and '2ch' in d['sample_specification'] for d in (sink,source))
    return int(sink['index']),int(source['index'])

def owner(input_,exe):
    pid=int(input_['properties']['application.process.id'])
    return pid>1 and Path('/proc',str(pid),'exe').resolve(strict=True)==exe.resolve(strict=True)

def run(site,out,exe,r):
    assert shutil.disk_usage(out).free>5*2**30 and not Path('/dev/snd').exists()
    sink,source=checkdevices()
    r['dedicated']=True
    frames=bytearray()
    proc=subprocess.Popen(['parec','--raw','--device='+NAME+'.monitor','--format=s16le','--rate=48000',
                           '--channels=2','--latency-msec=20'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    def collect():
        while len(frames)<RATE*4*30:
            b=os.read(proc.stdout.fileno(),16384)
            if not b:return
            frames.extend(b)
    th=threading.Thread(target=collect,daemon=True);th.start()
    try:
        initial=now()
        while len(frames)<RATE*4*2:
            assert now()-initial<7500 and proc.poll() is None
            time.sleep(.025)
        recorder,=pulse('source-outputs')
        assert int(recorder['source'])==source and owner(recorder,Path(shutil.which('parec')))
        r['monitorOnly']=True
        r['phase']='wait for click'
        print('armed',flush=True)
        assert select.select([sys.stdin],[],[],4)[0]
        clickMs=int(sys.stdin.readline())
        r['clickMs']=clickMs;r['markerReadDelayMs']=now()-clickMs
        assert 0<=r['markerReadDelayMs']<150
        click=len(frames)//4
        r['clickSample']=click
        r['phase']='acquire'
        checks=[]
        r['inputChecks']=checks
        while now()-clickMs<15500:
            t=now()-clickMs
            inputs=pulse('sink-inputs')
            assert all(int(i['sink'])==sink and owner(i,exe) and not i['mute'] for i in inputs)
            active=sum(i['corked'] is False for i in inputs)
            checks.append(dict(ms=t,chrome=len(inputs),active=active,frames=len(frames)//4))
            assert proc.poll() is None and th.is_alive()
            time.sleep(.24)
        assert checkdevices()==(sink,source)
        final=now()
    finally:
        proc.terminate();proc.wait(timeout=3);th.join(timeout=2)
    assert not th.is_alive() and len(frames)%4==0
    r['hash']=digest(frames);r['frames']=len(frames)//4
    r['postClickSeconds']=(r['frames']-click)/RATE
    r['postClickWall']=(final-clickMs)/1000
    r['clockOk']=abs(r['postClickSeconds']-r['postClickWall'])<.5
    r['chromeActive']=sum(v['active']>0 and v['ms']<6000 for v in checks)>=3
    r['phase']='match'
    analyze(frames,click,site,r)
    r['phase']='complete'
    r['passed']=r['chromeActive'] and r['clockOk'] and r['signal'] and r['matchedE101']

if __name__=='__main__':
    if not __debug__:raise ValueError('assertions required')
    site,out,exe=map(Path,sys.argv[1:4])
    r={'phase':'devices','rate':RATE,'channels':2,'format':'s16le','passed':False,
       'selection':'E1.01 selection not established','target':TARGET,'control':WRONG,'codec':sys.argv[4]}
    try:run(site,out,exe,r)
    except Exception as e:r.update(failure=type(e).__name__,line=e.__traceback__.tb_next.tb_lineno if e.__traceback__.tb_next else None)
    with (out/'metrics.json').open('x') as f:json.dump(r,f,allow_nan=False)
    sys.exit(0 if r['passed'] else 1)
