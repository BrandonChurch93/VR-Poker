"""Read visible pixels only. Reference is the already published B15534 guide."""
import hashlib, io, json, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageStat

GUIDE = "bb8fc73f40ee295f2989339deffb23f8a73630f02c83eb353de98e5b13e5027a"

def load(data):
    im = Image.open(io.BytesIO(data))
    if im.size != (1280, 900):
        raise ValueError("dimensions")
    return im.convert("RGB")

def find(im, guide):
    if hashlib.sha256(guide).hexdigest() != GUIDE:
        raise ValueError("reference")
    ref = Image.open(io.BytesIO(guide)).convert("L")
    # The two press spots, their labels, and surrounding paper must agree.
    # Full width desktop, no camera movement. Derive translation from the
    # visible lower red dot and reject any ambiguous candidates.
    pixels = im.load()
    points = set()
    for y in range(463, 591):
        for x in range(868, 938):
            r,g,b = pixels[x,y]
            if 32 <= r <= 128 and g < 43 and b < 46 and r-g > 25:
                points.add((x,y))
    spots = []
    while points:
        group = [points.pop()]
        for x,y in group:
            for p in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
                if p in points:
                    points.remove(p)
                    group.append(p)
        if not 55 <= len(group) <= 215:
            continue
        xx,yy = zip(*group)
        if not (8 <= max(xx)-min(xx) <= 20 and 7 <= max(yy)-min(yy) <= 18):
            continue
        x,y = round(sum(xx)/len(xx)),round(sum(yy)/len(yy))
        dx,dy = x-901,y-475
        if not (-18 <= dx <= 18 and -5 <= dy <= 95):
            continue
        upper = im.crop((x-12,y-184,x-6,y-180)).convert("L")
        if ImageStat.Stat(upper).mean[0] > 54:
            continue
        scores = []
        for l,t,r,b in ((702,446,846,470),(724,282,863,300),(731,311,866,402)):
            a = ref.crop((l,t,r,b))
            z = im.crop((l+dx,t+dy,r+dx,b+dy)).convert("L")
            # Translation of up to two pixels is possible from antialiasing.
            scores.append(round(min(ImageStat.Stat(ImageChops.difference(
                a,ImageChops.offset(z,i,j))).mean[0] for i in range(-2,3)
                for j in range(-2,3)),2))
        if max(scores) <= 27:
            spots.append(dict(x=x,y=y,scores=scores))
    return spots[0] if len(spots)==1 else None

def progress(before, now, x, y):
    # The growth of the red horizontal bar under the lower words, not
    # fingertip motion over the right-hand pad. Reject broad fade/dimming.
    a,b = before.load(),now.load()
    hits = []
    for i in range(153):
        u = x-200+i
        v = y-2+round(i*.105)
        def red(j):
            r,g,k = b[u,j]
            rr,gg,kk = a[u,j]
            return g+29 < gg and k+16 < kk and r-g > rr-gg+12 and r-g > 39
        hits.append(any(red(j) for j in range(v-6,v+6)))
    # Twenty or more adjacent changed pixels starting near the left edge.
    extent=0
    for i in range(20,len(hits)+1):
        if sum(hits[:i]) >= i*.84:
            extent=i
    return extent

if __name__=="__main__":
    mode=sys.argv[1]
    im=load(sys.stdin.buffer.read())
    if mode=="find":
        result=find(im,Path(__file__).with_name("guide.jpg").read_bytes())
    elif mode=="progress":
        result=progress(load(Path(sys.argv[2]).read_bytes()),im,int(sys.argv[3]),int(sys.argv[4]))
    else:
        raise ValueError("mode")
    print(json.dumps(result))
