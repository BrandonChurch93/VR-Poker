"""Local 12-second listening preview. Run after capture.mjs from repository root."""
import hashlib, json, subprocess as sp
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

work = Path("out/work/B16929-three")
name = "Donnie-F1.41-controlled.mp4"
names = ["opus-whole","mp3-whole","opus-3"]
clips = [np.fromfile(work/(n+".f32le"),"<f4").reshape(192000,2) for n in names]
master = np.concatenate(clips)
assert np.max(abs(master)) < 1 and all(np.max(abs(x[-2048:]))<0.001 for x in clips)
with (work/"sequence.f32le").open("xb") as f:
    master.tofile(f)
W,H = 720,1280
light,dim,bg = "#f6f1e6","#bbc8c8","#102126"
def font(size,weight):
    return ImageFont.truetype("/usr/share/fonts/truetype/lato/Lato-"+weight+".ttf",size)
def card(i):
    im=Image.new("RGB",(W,H),bg)
    draw=ImageDraw.Draw(im)
    ink=["#93e4c9","#93e4c9","#ffb773"][i]
    def line(y,text,size=34,color=light,weight="Regular"):
        f=font(size,weight)
        assert draw.textlength(text,font=f)<=620,text
        draw.text((50,y),text,font=f,fill=color,anchor="lt")
    line(66,"DONNIE    /    F1.41                                   0%d   /   03"%(i+1),28,ink,"Bold")
    draw.line((50,124,670,124),dim,2)
    line(174,["Opus","MP3","Opus"][i],82,light,"Heavy")
    line(285,"Full reaction" if i<2 else "Speech takes over",49,ink,"Bold")
    line(396,"“Ugh.”" if i<2 else "Cut  →  “Raise!”",67,light,"Heavy")
    line(502,["930 ms  /  original speed","930 ms  /  original speed","A6.54 at +3 ticks  /  48 ms"][i],34,dim)
    wave=abs(clips[i]).max(axis=1).reshape(150,-1)
    for k,v in enumerate(wave.max(axis=1)):
        y=max(1,round(105*float(v)**0.55))
        draw.line((60+4*k,692-y,60+4*k,692+y),ink,3)
    level=20*np.log10(abs(clips[i]).max())
    line(827,"Native stereo peak     %.2f dBFS"%level,30,dim)
    line(905,["Listen for the end of the sigh.","Does the ending sound different?","Can you catch the reaction"][i],36,light,"Bold")
    line(955,["Next: the MP3 path.","Next: speech interrupts.","before the word “Raise”?"][i],36,light,"Bold")
    draw.line((50,1068,670,1068),dim,2)
    line(1107,"CONTROLLED AUDIO TEST",28,ink,"Bold")
    line(1156,"Not ordinary gameplay  /  AAC preview",29,dim)
    return im
cards=[card(i) for i in range(3)]
ff=["ffmpeg","-v","error","-nostdin"]
proc=sp.Popen(ff+["-n","-f","rawvideo","-pix_fmt","rgb24","-s","720x1280","-r","30","-i","pipe:0",
    "-f","f32le","-ar","48000","-ac","2","-i","sequence.f32le","-c:v","libx264","-threads","3",
    "-pix_fmt","yuv420p","-crf","17","-preset","veryfast","-c:a","aac","-b:a","256k",
    "-movflags","+faststart",name],cwd=work,stdin=sp.PIPE)
for im in cards:
    for frame in range(120):
        pic=im.copy()
        x=60+5*frame
        ImageDraw.Draw(pic).line((x,578,x,806),light,2)
        proc.stdin.write(pic.tobytes())
proc.stdin.close()
assert proc.wait()==0
def run(args):
    return sp.check_output(args,cwd=work)
meta=json.loads(run(["ffprobe","-v","error","-show_streams","-of","json",name]))
v,a=meta["streams"]
assert (v["codec_name"],v["width"],v["height"],v["nb_frames"])==("h264",720,1280,"360")
assert (a["codec_name"],a["channels"],a["sample_rate"])==("aac",2,"48000")
assert all(float(s["duration"])==12 and float(s["start_time"])==0 for s in [v,a])
decoded=np.frombuffer(run(ff+["-xerror","-i",name,"-map","0:a","-f","f32le","-"]),"<f4").reshape(-1,2)
assert len(master)<=len(decoded)<len(master)+1024 and np.max(abs(decoded))<1
for i,clip in enumerate(clips):
    part=decoded[i*192000:(i+1)*192000]
    similarity=np.corrcoef(part.ravel(),clip.ravel())[0,1]
    print(names[i], "correlation",similarity,"AAC sample peak dBFS",20*np.log10(abs(part).max()))
    assert similarity>.99
frames=run(ff+["-xerror","-i",name,"-vf","select=eq(n\\,30)+eq(n\\,150)+eq(n\\,270)","-fps_mode","vfr","-pix_fmt","rgb24","-f","rawvideo","-"])
strip=Image.new("RGB",(1080,640))
for i,arr in enumerate(np.frombuffer(frames,np.uint8).reshape(3,H,W,3)):
    diff=np.abs(arr.astype(float)-np.asarray(cards[i])).mean()
    assert diff<6
    strip.paste(Image.fromarray(arr).resize((360,640)),(360*i,0))
strip.save(work/"decoded.png")
for f in ["sequence.f32le",name]:
    print(f,(work/f).stat().st_size,hashlib.sha256((work/f).read_bytes()).hexdigest())
