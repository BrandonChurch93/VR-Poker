"""Compare only visible gameplay pixels. No projection or page internals."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import json
import sys
from PIL import Image, ImageChops, ImageStat

name, folder, offset = sys.argv[1:]
ref, digest, top, box = {
    "menu": ("h1-ante.jpg", "7bbd676c8aa045eb1c6f131ea9de8af347178582807f8a41628ad3855c5683e6", 31, (578, 589, 706, 651)),
    "help": ("guide.jpg", "bb8fc73f40ee295f2989339deffb23f8a73630f02c83eb353de98e5b13e5027a", 0, (790, 409, 930, 493)),
}[name]
raw = (Path(folder) / ref).read_bytes()
if sha256(raw).hexdigest() != digest:
    raise ValueError("reference")
image = Image.open(BytesIO(sys.stdin.buffer.read())).convert("RGB")
if image.size != (1280, 900):
    raise ValueError("frame")

def crop(frame, y):
    l, t, r, b = box
    return frame.crop((l, t+y, r, b+y))

prior = crop(Image.open(BytesIO(raw)).convert("RGB"), top)
seen = crop(image, int(offset))
error = sum(ImageStat.Stat(ImageChops.difference(prior, seen)).mean)/3
if name == "menu":
    # Printed red header at the upper left; a blank area of felt cannot qualify.
    ink = sum(r > 100 and r-g > 60 and g < 100 for r,g,b in seen.crop((2,1,47,11)).getdata())
    ok = ink > 45 and error < 22
else:
    ok = error < 20 and ImageStat.Stat(seen.convert("L")).stddev[0] > 20
print(json.dumps({"match": ok, "mae": round(error, 3)}))
