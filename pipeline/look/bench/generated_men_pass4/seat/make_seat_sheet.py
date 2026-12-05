"""The seat sheet of Pass 4: the test body from the player's seat, Pass 3's carried layout beside Pass 4's baked layout.
  python3 make_seat_sheet.py <pass3 rest.film.png> <pass4 rest.film.png> <out.jpg>
A test file's colours are a code of place: the sheet shows where they sit, not how a man looks."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
a = Image.open(sys.argv[1]).convert("RGB"); b = Image.open(sys.argv[2]).convert("RGB"); box = (880, 300, 1840, 1260)
A = a.crop(box); B = b.crop(box); d = np.abs(np.asarray(A).astype(int) - np.asarray(B).astype(int)).sum(2)
f = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s); fb = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
W = 960 * 2 + 20; top = 196; S = Image.new("RGB", (W, top + 960 + 44), (18, 18, 18)); dr = ImageDraw.Draw(S)
dr.text((16, 12), "Pass 4, TEST FILE in the seat scene: not a man's look. The colours are a code of place, not cloth.", font=fb, fill="white")
lines = ["Body: test_y, made from the Hunyuan3D-2mv stand-in (stand-in, never shipped; Tencent Hunyuan 3D 2.0 Community License). From the player's eye, 2720 x 1530,",
         "the same crop of both stills (columns 880-1840, rows 300-1260). Head, hands, shirt collar, tie and cuffs are the hand-built ones.",
         "LEFT, Pass 3 (code 0b70f9ac): the file's own layout as it came through the thinning, file f616b799..., 7,146,080 bytes, material sal_gen_own.",
         "RIGHT, Pass 4 (code e484bdbe, no uncommitted changes): the file's images baked onto a layout made for the thinned mesh, file 53608b2b..., 7,548,076 bytes,",
         "material sal_gen_baked. MEASURED (capture.json): the page bound base colour 2048, normal 2048, roughness = metalness = occlusion 1024; 233 draws.",
         "MEASURED on this crop: %.2f %% of its pixels differ between the two stills by more than 30 (sum of 3 channels); median difference %d." % (100 * float((d > 30).mean()), int(np.median(d)))]
for i, t in enumerate(lines): dr.text((16, 50 + 23 * i), t, font=f(17), fill=(225, 225, 225))
S.paste(A, (0, top)); S.paste(B, (980, top))
dr.text((16, top + 968), "Pass 3: the file's own layout, carried", font=f(20), fill="white"); dr.text((996, top + 968), "Pass 4: baked onto a layout made for the thinned mesh", font=f(20), fill="white")
S.save(sys.argv[3], quality=90); print(S.size, lines[-1])
