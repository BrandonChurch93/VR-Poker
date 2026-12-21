"""From repo root: python3 tests/B16884/listen.py
Private dry auditions only. Requires ffmpeg, Pillow, numpy and git.
"""
import concurrent.futures, hashlib, json, subprocess, textwrap, wave
from pathlib import Path
import numpy as np
from PIL import Image

root = Path("out/work/B16884")
root.mkdir(parents=True, exist_ok=True)
base = "040c519d711d85da188bb381cffe4427f0b5aeef"
template = root/"cards.py"
template.write_bytes(subprocess.check_output(["git","show",base+":tools/lib/cards.py"]))
script = {r["id"]:r["text"] for r in json.loads(Path("script/lines.json").read_text())}
rate, fps, hold = 48000, 24, 4
ff = ["ffmpeg","-v","error","-y"]

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def peak(x):
    return round(float(20*np.log10(np.max(np.abs(x)))),4)

def movie(name):
    rows = [(f"F1.{n}", f"audio/voice/cuts/F1.{n}.wav","Take 1") for n in ("07","09","10","11","12","14")]
    if name == "Donnie":
        rows = [("F1.41","audio/voice/source/F1.41.take1.wav","Whole take"),
                ("F1.41","tests/B16882/F1.41.wav","First part  /  Proposal"),
                ("F1.41","tests/B16882/second.wav","Second part  /  Comparison")]
    cards, log, inputs, refs = [], [], [], []
    audio = np.zeros(len(rows)*hold*rate,dtype="<i2")
    for i,(row,source,label) in enumerate(rows):
        path = Path(source)
        with wave.open(source) as w:
            assert (w.getframerate(),w.getsampwidth(),w.getnchannels()) == (rate,2,1)
            pcm = np.frombuffer(w.readframes(w.getnframes()),dtype="<i2")
        t = hold*i
        a = (t+1)*rate
        b = a+len(pcm)
        assert b < (t+hold)*rate
        audio[a:b] = pcm
        refs.append((a,b,pcm.astype(float)/32768))
        png = str(root/f"{name}-{i}.png")
        caption = textwrap.fill(script[row],28)
        assert " ".join(caption.split()) == script[row]
        cards.append(dict(out=png,header=f"VR Poker  |  Test Talk  |  {name}",counter=f"{i+1} of {len(rows)}",
            title=f"{name}  |  {row}",blocks=[dict(style="speaker",text=label),dict(style="caption",text=caption)],
            footer=f"Private listening copy   |   Script direction above   |   Audio at 0:{t+1:02d}"))
        log.append(dict(card=[t,t+hold],audio=[a/rate,b/rate],row=row,label=label,direction=script[row],
                        source=source,sha256=sha(path),samples=len(pcm)))
        inputs += ["-loop","1","-framerate",str(fps),"-t",str(hold),"-i",png]
    spec = root/f"{name}.json"
    spec.write_text(json.dumps(dict(width=1280,height=720,cards=cards)))
    drawn = json.loads(subprocess.check_output(["python3",str(template),str(spec)]))
    assert not any(x["shortened"] for x in drawn["cards"]), drawn
    out = root/f"{name}-Private.mp4"
    join = "".join(f"[{i}:v]" for i in range(len(rows)))+f"concat=n={len(rows)}:v=1:a=0[v]"
    subprocess.run(ff+inputs+["-f","s16le","-ar",str(rate),"-ac","1","-i","pipe:0","-filter_complex",join,
        "-map","[v]","-map",f"{len(rows)}:a","-c:v","libx264","-threads","3","-crf","14","-pix_fmt","yuv420p",
        "-c:a","aac","-b:a","192k","-movflags","+faststart",str(out)],input=audio.tobytes(),check=True)
    def decode(args):
        return subprocess.check_output(ff+["-i",str(out)]+args+["pipe:1"])
    heard = np.frombuffer(decode(["-vn","-f","f32le"]),"<f4").astype(float)
    assert len(audio) <= len(heard) < len(audio)+1024
    true = peak(np.frombuffer(decode(["-vn","-ar","192000","-f","f32le"]),"<f4"))
    assert true < -1 and peak(heard) < -1
    frames = np.frombuffer(decode(["-an","-vf","scale=320:180:flags=area","-pix_fmt","gray","-f","rawvideo"]),
                           np.uint8).reshape(len(rows),hold*fps,180,320)
    images = [np.asarray(Image.open(c["out"]).convert("L").resize((320,180),Image.Resampling.BOX),float)
              for c in cards]
    sheet = Image.new("L",(320*3,180*(len(rows)//3)))
    for i,(a,b,x) in enumerate(refs):
        y = heard[a:b]
        corr = float(np.corrcoef(x,y)[0,1])
        delta = float(10*np.log10(np.mean(y*y)/np.mean(x*x)))
        assert corr > .97 and abs(delta) < .25, (corr,delta)
        distances = np.array([np.mean(abs(frames[i].astype(np.float32)-img),axis=(1,2)) for img in images])
        assert np.all(np.argmin(distances,axis=0)==i) and distances[i].max()<4
        sheet.paste(Image.fromarray(frames[i,24]),(i%3*320,i//3*180))
        log[i].update(decodedPeakDbfs=peak(y),inputPeakDbfs=peak(x),correlation=round(corr,6),
                      rmsDeltaDb=round(delta,5),worstFrameMeanLumaError=round(float(distances[i].max()),3))
    sheet.save(root/f"{name}-check.png")
    return dict(file=out.name,sha256=sha(out),duration=len(audio)/rate,frames=len(rows)*hold*fps,
                decodedPeakDbfs=peak(heard),decoded4xPeakDbfs=true,allFramesMatched=True,noShortening=True,cards=log)

with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    results = list(pool.map(movie,["Sal","Donnie"]))
receipt = dict(base=base,scope="Private audition only; sound UNKNOWN, no approval.",gainDb=0,
               rate=rate,fps=fps,templateSha256=sha(template),movies=results)
Path("tests/B16884/receipt.json").write_text(json.dumps(receipt,indent=2)+"\n")
