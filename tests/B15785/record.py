"""Private dedicated worker only. PCM is confined to pipes and process memory."""
import hashlib,json,os,select,shutil,subprocess,sys,threading,time
from pathlib import Path
import numpy as np
from scipy.signal import correlate

RATE=48000
WIN=4800
JITTER=144
NAME='flowgame'
TARGET='E1.04'
WRONG='E1.03'
PACKED={
 'opus':('ogg','67c1e39f79fbd05566f2f148a120b2ecceada444fb684f35bcd56f863f697b28','a0e471e69fde870b28fef2296d28e7343c5bd2069cd922f6a49eb7143f02c6af'),
 'mp3':('mp3','e5a07ff555b26312dabe54c33276d4958e70ee378b2ae9767bb7d7e7c461c04f','e4bcec57b7ad3b88a4e760fcd235342c65ff33f0d46ed19977701af31841433b')}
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

def analyze(raw,click,site,r,v):
    a=np.frombuffer(raw,'<i2').reshape(-1,2).astype(np.float64)/32768
    assert v['traceComplete'] and v['clickMs']==r['clickMs']
    frame=lambda t:click+48*(t-v['clickMs'])
    onset=frame(v['sal'])
    hide,show=frame(v['hide']),frame(v['show'])
    assert RATE<click<onset-2*RATE and show+7*RATE<len(a)
    mid=(hide+show)//2
    r['baseline']=[stats(y) for y in a[click-RATE:click-RATE//10].T]
    r['middle']=[stats(y) for y in a[mid-RATE//4:mid+RATE//4].T]
    r['quiet']=all(q['peak']<.0001 for q in r['middle']+r['baseline'])
    s,h,k,b,p,q,z=v['samples']
    r['beforeInput']=b['status']
    pause=48*(p['ms']-s['ms'])-round(RATE*(p['currentTime']-s['currentTime']))
    r['missingFrames']=pause
    events=v['events']
    vis=[e for e in events if e['kind']=='visibilitychange']
    keys=[e for e in events if e['kind']=='keydown']
    r['visibility']=([e['hidden'] for e in vis]==[True,False] and
        all(e['trusted'] for e in events) and len(keys)==1 and keys[0]['key']=='Backquote'
        and not keys[0]['hidden'] and keys[0]['focus'] and keys[0]['ms']>=v['intent']>=vis[1]['ms']
        and all(0<=e['ms']-v[tag]<=250 for e,tag in zip(vis,['hide','show']))
        and any(e['kind']=='click' and not e['hidden'] and e['focus'] for e in events))
    r['clockHold']=(all(t['end']-t['ms']<=150 for t in v['samples'])
        and s['status']==p['status']==q['status']==z['status']=='running'
        and h['status']==k['status']=='suspended' and h['currentTime']==k['currentTime']
        and h['currentTime']>s['currentTime'] and k['ms']-h['end']>=1000
        and q['currentTime']-p['currentTime']>.65 and z['currentTime']-q['currentTime']>2.4
        and b['status'] in ('running','suspended') and 2*RATE<=pause<=3.4*RATE
        and -.25*RATE<=pause-(show-hide)<=.65*RATE)
    codec=r['codec']
    x=decode(site,codec,TARGET);bad=decode(site,codec,WRONG)
    assert 5.55*RATE<len(x)<6.2*RATE
    bi=voiced(bad,0,len(bad));bad=bad[bi:bi+WIN]
    offsets=[voiced(x,round(lo*RATE),round(hi*RATE)) for lo,hi in
            ((.1,.4),(.75,1.65),(3.25,3.8),(4.1,4.75),(5.08,5.6))]
    r.update(targetHash=PACKED[codec][1],wrongHash=PACKED[codec][2],wrongFrame=bi,
             referenceFrames=len(x),offsets=offsets,channelsExamined=[])
    for y in a.T:
        def locate(i,center):
            start=center+i-24000
            cc=search(y[start:start+48000+WIN],x[i:i+WIN])
            return start+int(np.argmax(abs(cc)))-i
        def peak(at,ref):
            cc=search(y[at-JITTER:at+JITTER+WIN],ref)
            j=int(np.argmax(abs(cc)))
            return float(cc[j]),j-JITTER
        first=locate(offsets[0],onset)
        last=locate(offsets[2],first+pause)
        rows=[]
        for j,i in enumerate(offsets):
            at=(first if j<2 else last)+i
            ref=x[i:i+WIN]
            score,d=peak(at,ref)
            wrong=peak(at,bad)[0]
            off=[peak(at+n,ref)[0] for n in (-19200,19200,38400)]
            # Early line must not restart anywhere after return; late material
            # must not also be playing along the uninterrupted timeline.
            alt=(float(np.max(abs(search(y[show-4800:show+6*RATE],ref)))) if j<2
                 else float(np.max(abs(search(y[first+i-7200:first+i+7200+WIN],ref)))))
            margin=abs(score)-max(map(abs,[*off,wrong,alt]))
            rows.append(dict(frame=at+d,delta=d,r=score,wrong=wrong,off=off,alternative=alt,
                    margin=margin,passed=abs(score)>=.45 and margin>=.20 and alt<.45))
        cut=hide-first
        near=stats(x[cut-4800:cut+4800])
        lead=stats(y[hide-16800:hide])
        aligned=(abs(first-onset)<=19200 and abs(last-first-pause)<=12000
            and 2.22*RATE<=cut<=2.90*RATE and near['rms']>.001 and lead['rms']>.0001
            and rows[1]['frame']+WIN<hide and rows[2]['frame']>show
            and rows[4]['frame']+WIN<=last+len(x)<len(y)
            and abs(last+len(x)-(onset+pause+round(5.83*RATE)))<=24000)
        r['channelsExamined'].append(dict(first=first,last=last,captionDelta=first-onset,
            cutFrame=cut,nearReference=near,precedingOutput=lead,
            drift=last-first-pause,aligned=aligned,rows=rows,passed=aligned and all(w['passed'] for w in rows)))
    r['matched']=any(c['passed'] for c in r['channelsExamined'])
    r['selection']='consistent with E1.04 split output' if r['matched'] else 'unknown'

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
        while len(frames)<RATE*4*38:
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
        while now()-clickMs<30000:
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
    r['clockOk']=abs(r['postClickSeconds']-r['postClickWall'])<.15 and all(abs((v['frames']-click)/48-v['ms'])<=150 for v in checks)
    r['chromeActive']=sum(v['active']>0 and v['ms']<6000 for v in checks)>=3
    r['phase']='match'
    assert select.select([sys.stdin],[],[],2)[0]
    analyze(frames,click,site,r,json.loads(sys.stdin.readline()))
    r['phase']='complete'
    r['passed']=r['chromeActive'] and r['clockOk'] and r['quiet'] and r['visibility'] and r['clockHold'] and r['matched']

if __name__=='__main__':
    if not __debug__:raise ValueError('assertions required')
    site,out,exe=map(Path,sys.argv[1:4])
    r={'phase':'devices','rate':RATE,'channels':2,'format':'s16le','passed':False,
       'selection':'E1.04 selection not established','target':TARGET,'control':WRONG,'codec':sys.argv[4]}
    try:run(site,out,exe,r)
    except Exception as e:r.update(failure=type(e).__name__,line=e.__traceback__.tb_next.tb_lineno if e.__traceback__.tb_next else None)
    with (out/'metrics.json').open('x') as f:json.dump(r,f,allow_nan=False)
    sys.exit(0 if r['passed'] else 1)
