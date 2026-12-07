# px that differ and the largest step of 255 between <dir>/f<frame>.off.png and .on.png, for each pair in the dirs given.
import sys, glob, os, re
from PIL import Image, ImageChops
for d in sys.argv[1:]:
    for off in sorted(glob.glob(os.path.join(d, "f*.off.png")), key=lambda p: int(re.search(r"f(\d+)\.off", p).group(1))):
        f = int(re.search(r"f(\d+)\.off", off).group(1))
        a = Image.open(off).convert("RGB"); b = Image.open(off.replace(".off.", ".on.")).convert("RGB")
        diff = ImageChops.difference(a, b)
        m = diff.split(); mx = ImageChops.lighter(ImageChops.lighter(m[0], m[1]), m[2])
        h = mx.histogram()
        px = sum(h[1:]); step = max(i for i, c in enumerate(h) if c)
        over8 = sum(h[9:])
        bb = mx.point(lambda v: 255 if v else 0).getbbox()
        print(f"{d} frame {f}: {px} px, step {step}, over 8: {over8}, box {bb}, size {a.size}")
