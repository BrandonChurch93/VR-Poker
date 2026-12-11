# The hands builder: two rows of eight frames into one JPEG (q90), no word in the picture.
#   python3 /tmp/wp/fo3/mk2.py <name>
import glob, sys
from PIL import Image
n = sys.argv[1]
rows = [sorted(glob.glob('/tmp/wp/fo3/fr/%s/a.*.png' % n)), sorted(glob.glob('/tmp/wp/fo3/fr/%s/b.*.png' % n))]
W, H, G = 960, 540, 6
im = Image.new('RGB', (8 * W + 7 * G, 2 * H + G), (0, 0, 0))
for r, row in enumerate(rows):
    assert len(row) == 8
    for i, f in enumerate(row):
        im.paste(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS), (i * (W + G), r * (H + G)))
im.save('/tmp/wp/fo3/%s.jpg' % n, quality=90)
print(im.size)
