"""Read native float recordings. No simulation or playback here."""
import hashlib,json,sys,wave
from pathlib import Path
import numpy as np
from scipy.signal import correlate

base=Path(sys.argv[1])
book=json.loads((base/"public/audio/manifest.json").read_text())["items"]
errors=[]
def check(ok,msg):
    if not ok: errors.append(msg)
def sha(b): return hashlib.sha256(b).hexdigest()
def log(tag,**d): print(tag,json.dumps(d,separators=(",",":"),allow_nan=False))
def db(v): return round(float(20*np.log10(max(v,1e-15))),5)
def rms(x): return db(np.sqrt(np.mean(x*x)))
def rho(x,y):
    return round(float(np.corrcoef(x,y)[0,1]),6) if x.std() and y.std() else 0.
def wav(label,y):
    path=base/(label+".wav")
    assert not path.exists()
    quantized=np.rint(y*32768)
    assert quantized.min()>=-32768 and quantized.max()<=32767
    with wave.open(str(path),"wb") as out:
        out.setparams((2,2,48000,len(y),"NONE","not compressed"))
        out.writeframes(quantized.astype("<i2").tobytes())
    with wave.open(str(path),"rb") as saved:
        assert saved.getnframes()==len(y) and saved.getnchannels()==2
        read=np.frombuffer(saved.readframes(len(y)),"<i2").reshape(-1,2)/32768
    err=float(np.max(abs(read-y)))
    assert err<=.5/32768
    log("wav",label=label,frames=len(y),sha=sha(path.read_bytes()),error=err)

def analyse(moment,codec):
    folder=(base/"chat" if moment=="D1.m07" else base)/"native"
    modes=["direct","held"]+([] if moment=="B2.m01" else ["other"])
    for mode in modes:
        label=moment+"-"+codec+"-"+mode
        r=json.loads((folder/(label+".json")).read_text())
        lines,starts,stats=r["lines"],r["starts"],r["stats"]
        ids=[s["lineId"] for s in lines]
        check([s["id"] for s in starts]==ids and len(starts)==len(set(ids)),label+" starts")
        check(all(s["rate"]==1 and s["args"][1]==0 and "stop" not in s and not s["loop"] for s in starts),label+" source")
        check(stats["limiter"]=="on" and stats["guardWatched"] and not any(stats[k] for k in
            ["waitingForFile","waitingForLine","notLoaded","playing","late","heldUnheard","skipped","guardUnseenSeconds"]),label+" stats")
        check(r["set"]==("first" if codec=="opus" else "second"),label+" codec")
        at=[round(48000*max(s["call"],s["args"][0])) for s in starts]
        check(at==[s["effective"] for s in starts],label+" effective")
        due=[l["startTick"]-r["origin"] for l in lines]
        raw=(folder/(label+".wav")).read_bytes()
        y=np.frombuffer(raw[56:],"<f4").reshape(-1,2).astype(float)
        assert np.isfinite(y).all() and len(y)==r["frames"]
        if mode=="direct":
            direct=y
            control=r
            before=at
        shift=[a-b for a,b in zip(at,before)]
        check(control["transcript"]==r["transcript"] and control["events"]==r["events"],label+" natural transcript")
        if mode=="direct":
            check(all(abs(a-(60+t)*800)<128 for a,t in zip(at,due)),label+" due")
        elif moment=="B2.m01":
            check(shift[1:]==[0,0],label+" cut-in")
        else:
            check(shift[1]>0 and (shift[2]>0 if mode=="held" else shift[2]==0),label+" causal")
            check(not any(shift[3:]),label+" cleared")
        log("arm",label=label,seed=r["transcript"]["seed"],due=due,
            actualTicks=[round((a-48000)/800,3) for a in at],shiftFrames=shift,
            callToStart=[a-s["frame"] for a,s in zip(at,starts)],guardHolds=stats["guardHolds"],
            guardDeepest=stats["guardDeepestDb"],heldByPeak=stats["heldByPeak"],
            stereoPeak=db(np.max(abs(y))),lastHalfSecondPeak=db(np.max(abs(y[-24000:]))),sha=sha(raw))
        if mode!="other": wav(label,y)
        origins=[]
        for i,id in enumerate(ids):
            pcm=(folder/(label+id+".f32")).read_bytes()
            assert pcm==(folder/(moment+"-"+codec+"-direct"+id+".f32")).read_bytes()
            x=np.frombuffer(pcm,"<f4").astype(float)
            idx=np.flatnonzero(abs(x)>10**(-45/20))
            first,last=int(idx[0]),int(idx[-1])+1
            timing=book[id]["timing"]
            words=[(s["w"],round(48000*s["start"]),round(48000*s["end"])) for s in timing["words"]]
            check(timing["passed"] and at[i]+len(x)+24000<len(y),label+id+" span")
            origins.append([])
            for c,ear in enumerate("LR"):
                scan=y[at[i]:at[i]+len(x)+2048,c]
                lag=int(np.argmax(abs(correlate(scan,x,mode="valid",method="fft"))))
                p=at[i]+lag
                origins[i].append((p,words,first,last,len(x)))
                rows=[]
                for word,a,b in [("head80",first,first+3840),*words,("tail80",last-3840,last)]:
                    lo,hi=p+a,p+b
                    target=direct[lo-shift[i]:hi-shift[i],c]
                    mix=y[lo:hi,c]
                    rows.append([word,lo,hi,rms(mix),rho(x[a:b],mix),rho(target,mix)])
                log("line",label=label,id=id,ear=ear,sha=sha(pcm),nativeFrames=len(x),active=[first,last],
                    lag=lag,sourceR=rho(x,y[p:p+len(x),c]),windows=rows)
        for c,ear in enumerate("LR"):
            for i in range(1,len(ids)):
                p,a,_,last,n=origins[i-1][c]
                q,b,first,_,_=origins[i][c]
                gap=q+b[0][1]-p-a[-1][2]
                overlaps=sum(max(0,min(p+e,q+h)-max(p+s,q+g)) for _,s,e in a for _,g,h in b)
                log("gap",label=label,ear=ear,pair=ids[i-1:i+1],gapFrames=gap,overlapFrames=overlaps,
                    activeGap=q+first-p-last,fileGap=at[i]-at[i-1]-n)
                if moment!="B2.m01" and mode!="other":check(gap>0,label+ear+ids[i]+" clearance")
                if mode=="other" and i==2:check(overlaps>0,label+ear+" control overlap")
                if mode!="held" or moment=="B2.m01" or i!=2:continue
                # Only the second-to-third boundary: shifted references from
                # the same codec's immediate arm. No subtraction in WAVs.
                for j,tag,lo,hi in [(1,"last",p+a[-1][1],p+a[-1][2]),(1,"tail80",p+last-3840,p+last),
                                    (2,"first",q+b[0][1],q+b[0][2]),(2,"head80",q+first,q+first+3840)]:
                    mix=y[lo:hi,c]
                    other=3-j
                    target=direct[lo-shift[j]:hi-shift[j],c]
                    alt=direct[lo-shift[other]:hi-shift[other],c].copy()
                    alt[np.arange(lo,hi)<at[other]]=0
                    # Do not import a later voice from the earlier arm.
                    alt[np.arange(lo,hi)-shift[other]>=before[other+1] if other+1<len(before)
                        else np.zeros(hi-lo,dtype=bool)]=0
                    log("edge",label=label,ear=ear,id=ids[j],window=tag,directR=rho(target,mix),
                        recoveredR=rho(target,mix-alt),targetDB=rms(target),mixDB=rms(mix),residualDB=rms(mix-target-alt))

for m in ["D1.m07","B12.m01","B2.m01"]:
    for codec in ["opus","mp3"]:
        try: analyse(m,codec)
        except Exception as e:
            import traceback
            traceback.print_exc()
            errors.append(m+codec+repr(e))
log("errors",items=errors)
assert not errors
