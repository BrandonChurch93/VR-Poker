"""Room on the disk (B2361 (1): under 1 G free I stop drawing): a still of which only one box is read is kept with every px outside that box set to black, so the
png shrinks and the px inside keep their place and value. The whole still's sha256 and bytes as drawn go into <still>.kept.json before the still is written over.

  python3 -B keep_box_of_stills.py --box x0,y0,x1,y1 still.png [still.png ...]

A still that already has its .kept.json is left as it is.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--box', required=True); ap.add_argument('stills', nargs='+'); a = ap.parse_args(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; n = 0; before = 0; after = 0
    for f in a.stills:
        if os.path.exists(f + '.kept.json'): continue
        raw = open(f, 'rb').read(); im = np.asarray(Image.open(f).convert('RGB')); k = np.zeros_like(im); k[y0:y1, x0:x1] = im[y0:y1, x0:x1]
        json.dump({'tool': 'pipeline/look/bench/donnie_hair/tools/keep_box_of_stills.py', 'boxKept_x0_y0_x1_y1': [x0, y0, x1, y1], 'wholeStillSha256AsDrawn': hashlib.sha256(raw).hexdigest(), 'bytesAsDrawn': len(raw), 'size': [int(im.shape[1]), int(im.shape[0])]}, open(f + '.kept.json', 'w'))
        Image.fromarray(k).save(f); n += 1; before += len(raw); after += os.path.getsize(f)
    print({'stillsKeptByTheirBox': n, 'bytesBefore': before, 'bytesAfter': after})

if __name__ == '__main__': main()
