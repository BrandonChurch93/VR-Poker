"""Portrait adaptation of Test Talk, reading only the B16786 native diagnostics.

From repo root: python tests/B16792/phone.py out/B16792/phone
Pass a new output directory; ffmpeg and ffprobe must be available.
"""
import hashlib,io,json,subprocess,sys,wave
from pathlib import Path
import numpy as np
from scipy.signal import correlate,resample_poly
from PIL import Image,ImageDraw

dest=Path(sys.argv[1])
dest.mkdir(parents=True,exist_ok=False)
src=Path("tests/B16786")
rate,fps,width,height=48000,60,1080,1920
step=rate//fps
take=14*rate
n=take//step
sha=lambda b:hashlib.sha256(b).hexdigest()
card=subprocess.check_output(["git","cat-file","blob","HEAD:tools/lib/cards.py"])
stock={"__name__":"testtalk"}
exec(compile(card,"tools/lib/cards.py","exec"),stock)
ground,text,dim,amber,rule,font=[stock[k] for k in ["GROUND","TEXT","DIM","AMBER","RULE","font"]]
print("Test Talk",sha(card),stock["font_file"]("regular"),stock["font_file"]("bold"))
assert sha((src/"measure.log").read_bytes())=="da51e4cd0fb3ff451856f31bb5f7b531a0b748f8ced9d196354e8ae6c8bd3ed1"
rows=[json.loads(x.split(" ",1)[1]) for x in (src/"measure.log").read_text().splitlines()
      if x.startswith(("line ","wav "))]
words={x["id"]:x for x in json.loads(Path("script/lines.json").read_text())}
ids=["D1."+str(i) for i in range(42,48)]
arms=["direct","held"]
parts=[]
cues=[]
for a,arm in enumerate(arms):
    label="D1.m07-opus-"+arm
    raw=(src/(label+".wav")).read_bytes()
    listed=next(x["sha"] for x in rows if x["label"]==label and "ear" not in x)
    assert sha(raw)==listed
    with wave.open(io.BytesIO(raw),"rb") as w:
        assert (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getnframes())==(2,2,rate,take)
        parts.append(w.readframes(take))
    print(label,listed)
    lines=[]
    for i,id in enumerate(ids):
        ears=[r["windows"][1:-1] for r in rows if r["label"]==label and r.get("id")==id]
        assert len(ears)==2 and len(ears[0])==len(ears[1])
        spans=[]
        for l,r in zip(*ears):
            assert l[0]==r[0]
            # Nearest frame at the mean of the two measured ear boundaries.
            marks=[(l[k]+r[k])/2+a*take for k in (1,2)]
            lo,hi=[int(s/step+.5) for s in marks]
            assert lo<hi and (not cues or lo>=cues[-1]["out"])
            spans.append((l[0],lo,hi))
            cues.append(dict(arm=arm,id=id,speaker=words[id]["speaker"],word=l[0],
                             left=[a*take+l[1],a*take+l[2]],right=[a*take+r[1],a*take+r[2]],
                             **{"in":lo,"out":hi}))
        assert " ".join(w for w,_,_ in spans)==words[id]["spoken"]==words[id]["text"]
        lines.append(spans)
    if not a:script=[]
    script.append(lines)
assert len(cues)==34
err=max(abs(c[key]*step-(c["left"][j]+c["right"][j])/2)
        for c in cues for j,key in enumerate(["in","out"]))
print("Caption marks",len(cues),"max mean-ear frame quantization (samples)",err)
(dest/"marks.json").write_text(json.dumps(cues,indent=1,ensure_ascii=False)+"\n")
pcm=b"".join(parts)
audio=np.frombuffer(pcm,"<i2").reshape(-1,2)/32768
assert audio.shape==(2*take,2) and np.max(abs(audio))<1
print("Unmodified stereo sample bytes",sha(pcm),len(audio))
with wave.open(str(dest/"joined.wav"),"wb") as w:
    w.setparams((2,2,rate,len(audio),"NONE","not compressed"))
    w.writeframes(pcm)

# The project card's flat ground, faces, rules and colour roles. Set the
# speaker and text at fixed locations; do not scroll at short interjections.
left,right=78,1002
ys=[426+190*i for i in range(6)]
def lettering(d,x,y,s,size,colour,bold=False,anchor="lt"):
    f=font("bold" if bold else "regular",size)
    box=d.textbbox((x,y),s,font=f,anchor=anchor)
    assert box[0]>=left-10 and box[2]<=right+10 and box[1]>=48 and box[3]<=height-48,(s,box)
    d.text((x,y),s,font=f,fill=colour,anchor=anchor)
    return box

voice=font("regular",62)
def static(a):
    im=Image.new("RGB",(width,height),ground)
    d=ImageDraw.Draw(im)
    lettering(d,left,88,"VR Poker  |  Test Talk",42,dim)
    lettering(d,right,88,("1 of 2","2 of 2")[a],42,dim,True,"rt")
    d.line((left,158,right,158),rule,3)
    lettering(d,left,204,"Thursday",91,text,True)
    d.rectangle((left,317,left+60,376),fill=amber)
    d.text((left+30,345),"AB"[a],font=font("bold",42),fill=ground,anchor="mm")
    lettering(d,left+88,328,("Original timing","Sal starts 1.2 seconds late")[a],48,text)
    d.line((left,1550,right,1550),rule,3)
    lettering(d,left,1595,"Listen for Vince’s first reply.",43,text)
    return im

art=[static(a) for a in range(2)]
def paint(a,active,word):
    im=art[a].copy()
    d=ImageDraw.Draw(im)
    for i,spans in enumerate(script[a]):
        on=i==active
        y=ys[i]
        if on:d.rectangle((42,y,51,y+130),fill=amber)
        lettering(d,left,y,words[ids[i]]["speaker"],46,amber if on else dim,True)
        x=left
        for j,(w,lo,hi) in enumerate(spans):
            lit=on and j==word
            box=lettering(d,x,y+116,w,62,amber if lit else text if on else dim,False,"ls")
            if lit:d.line((box[0],y+139,box[2],y+139),amber,4)
            x+=d.textlength(w+" ",font=voice)
        assert x-d.textlength(" ",font=voice)<=right+6
    return im

# The two traces are measured peaks of both channels, never a replacement
# audio mix. Same scale and time axis. Cursor resets at the actual join.
bars=280
envelopes=np.max(abs(audio.reshape(2,bars,take//bars,2)),axis=(2,3))
def strip(a):
    strip=Image.new("RGB",(width,220),ground)
    d=ImageDraw.Draw(strip)
    for j,y in enumerate((52,147)):
        colour=amber if j==a else dim
        d.text((left,y),"AB"[j],font=font("bold",44),anchor="lm",fill=colour)
        for k,v in enumerate(envelopes[j]):
            h=max(1,round(40*v**.55))
            x=161+3*k
            d.line((x,y-h,x,y+h),colour,2)
    return strip
strips=[strip(a) for a in range(2)]
def state(frame):
    a=frame//n
    for i,spans in enumerate(script[a]):
        if spans[0][1]<=frame<spans[-1][2]:
            return a,i,next((j for j,(_,lo,hi) in enumerate(spans) if lo<=frame<hi),None)
    return a,None,None

def bottom(a,frame):
    part=strips[a].copy()
    d=ImageDraw.Draw(part)
    x=161+round((frame%n)*839/(n-1))
    d.line((x,5,x,194),text,4)
    return part

def still(frame):
    s=state(frame)
    im=paint(*s)
    im.paste(bottom(s[0],frame),(0,1670))
    return im

# Fail before encoding on any text overflow, invalid word or missed frame.
for c in cues:
    assert state(c["in"])[1:]==(ids.index(c["id"]),script[arms.index(c["arm"])][ids.index(c["id"])].index(
        (c["word"],c["in"],c["out"])))
    paint(*state(c["in"]))
print("Layout checked",len(cues),"words")
contact=Image.new("RGB",(1440,1280),ground)
for j,f in enumerate([0,81,214,287,840,965,1097,1148]):
    contact.paste(still(f).resize((360,640),Image.Resampling.LANCZOS),((j%4)*360,(j//4)*640))
contact.save(dest/"plan.png")
video=dest/"Thursday.mp4"
cmd=["ffmpeg","-hide_banner","-loglevel","warning","-nostdin","-n","-f","rawvideo","-pix_fmt","rgb24",
     "-video_size","1080x1920","-framerate","60","-i","pipe:0","-i",str(dest/"joined.wav"),
     "-map","0:v","-map","1:a","-vf","scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
     "-c:v","libx264","-threads","4","-preset","veryfast","-crf","15","-g","60","-color_range","tv",
     "-colorspace","bt709","-color_trc","bt709","-color_primaries","bt709","-c:a","aac","-b:a","384k",
     "-ar","48000","-ac","2","-movflags","+faststart","-metadata","title=VR Poker | Test Talk | Thursday",str(video)]
print("encode",cmd)
with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
    last=None
    for f in range(2*n):
        s=state(f)
        if s!=last:
            top=paint(*s).tobytes()
            last=s
        proc.stdin.write(memoryview(top)[:width*1670*3])
        proc.stdin.write(bottom(s[0],f).tobytes())
        proc.stdin.write(memoryview(top)[width*1890*3:])
    proc.stdin.close()
    assert proc.wait()==0
print("mp4",sha(video.read_bytes()),video.stat().st_size)

def probe(*args):
    return json.loads(subprocess.check_output(["ffprobe","-v","error","-of","json",*args,str(video)]))
meta=probe("-show_streams","-show_format")
print("probe",json.dumps(meta))
v,a=meta["streams"]
assert int(v["nb_frames"])==2*n and v["avg_frame_rate"]=="60/1" and int(a["channels"])==2
assert float(v["start_time"])==float(a["start_time"])==0 and int(a["duration_ts"])==len(audio)
packets=probe("-select_streams","a","-show_packets")["packets"]
print("AAC packets",len(packets),"codedFrames",len(packets)*1024,"first",packets[0],"last",packets[-1])
def decode(*args):
    return subprocess.check_output(["ffmpeg","-loglevel","error","-i",str(video),*args,"pipe:1"])
decoded=np.frombuffer(decode("-vn","-f","f32le"),"<f4").reshape(-1,2).astype(float)
print("decoded",len(decoded),"presented",len(audio),"extra",len(decoded)-len(audio))
assert len(decoded)>=len(audio)
peak=np.max(abs(decoded))
true=max(np.max(abs(resample_poly(c,4,1))) for c in decoded.T)
print("decoded peak dBFS",20*np.log10(peak),"4x peak dB",20*np.log10(true),"clipped samples",int(np.sum(abs(decoded)>=1)))
for i in range(2):
    for c in range(2):
        u=audio[i*take:(i+1)*take,c]
        z=decoded[i*take:(i+1)*take,c]
        lag=int(np.argmax(correlate(z,u,method="fft"))-len(u)+1)
        r=float(np.corrcoef(z,u)[0,1])
        print("alignment","AB"[i],"LR"[c],"lag",lag,"rho",r)
        assert lag==0 and r>.98
assert peak<1 and true<1

# At every frame, read back the left bar and the distinct gold underline in
# the actual encoded raster. All intervals are [in,out), including the cut.
t=probe("-select_streams","v","-show_frames","-show_entries","frame=pts")["frames"]
from fractions import Fraction
assert len(t)==2*n and all(Fraction(v["time_base"])*x["pts"]==Fraction(k,fps) for k,x in enumerate(t))
print("checked CFR PTS",len(t))
raw=decode("-an","-vf","scale=540:960:flags=area:in_color_matrix=bt709","-pix_fmt","rgb24","-f","rawvideo")
frames=np.frombuffer(raw,"u1").reshape(-1,960,540,3)
assert len(frames)==2*n
def has_gold(block):
    return (block[...,0]>150)&(block[...,2]<130)
expected={}
for f,im in enumerate(frames):
    s=state(f)
    if s not in expected:
        plan=np.asarray(paint(*s).resize((540,960),Image.Resampling.BOX))
        expected[s]=[has_gold(plan[(y+139)//2,35:508]) for y in ys]
    for i,y in enumerate(ys):
        assert bool(has_gold(im[y//2+30,23]))==(s[1]==i),(f,i,s)
        band=has_gold(im[(y+139)//2,35:508])
        assert np.count_nonzero(band!=expected[s][i])<=8,(f,i,s,np.count_nonzero(band!=expected[s][i]))
print("decoded frame bars and word underlines match",len(frames),"frames")
for j,f in enumerate([0,81,214,287,840,965,1097,1148]):
    contact.paste(Image.fromarray(frames[f]).resize((360,640),Image.Resampling.LANCZOS),((j%4)*360,(j//4)*640))
contact.save(dest/"decoded.png")
