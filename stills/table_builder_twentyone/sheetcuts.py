# The first builder's 2:51:02 AM sheet order: the same cut for every still (the seat cut about the pot, the box below in the
# 2720x1530 still, 2 times as large by LANCZOS, JPEG quality 90). No label is drawn into a picture.
# python3 /home/user/probes/sheetcuts.py <out dir> <print file> <full commit> <trial name> <still stem> [<still stem> ...]
#   a still stem is <dir>/<trial>.s<seed>.t<tick>.<commit8>; the stills are <stem>.film.png and <stem>.rough.png, the take <stem>.take.json
import sys, os, re, json, hashlib
from PIL import Image
out, prn, commit, trial = sys.argv[1:5]
BOX = (1165, 672, 1552, 923); K = 2
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
lines = [f"CUTS FOR THE SHEET ({trial}, commit {commit}). The same cut for every one: box {BOX} (x0, y0, x1, y1) in the 2720x1530 seat still, {K} times as large (LANCZOS), JPEG quality 90; no label drawn. The whole stills are not pushed (they hold heads).",
         "command: python3 " + " ".join(sys.argv)]
for stem in sys.argv[5:]:
    m = re.search(r'\.s(\d+)\.t(\d+)\.', os.path.basename(stem)); seed, tick = m.group(1), m.group(2)
    take = stem + '.take.json'
    head = json.load(open(take))['slices']['hands'][0][1]['head']
    for tier in ('film', 'rough'):
        still = f'{stem}.{tier}.png'
        im = Image.open(still).convert('RGB'); assert im.size == (2720, 1530), im.size
        cut = im.crop(BOX); cut = cut.resize((cut.width * K, cut.height * K), Image.LANCZOS)
        f = os.path.join(out, f'{os.path.basename(stem)}.{tier}.cut.jpg'); cut.save(f, 'JPEG', quality=90)
        lines.append(f"{os.path.basename(f)}: seed {seed}, tick {tick}, tier {tier}, commit {commit}, {cut.width}x{cut.height} px, {os.path.getsize(f)} bytes, sha256 {sha(f)}; "
                     f"cut from {still} ({os.path.getsize(still)} bytes, sha256 {sha(still)}); take {take} (sha256 {sha(take)}); head p {head['p']} q {head['q']}")
lines.append("Headset: UNKNOWN")
open(prn, 'w').write("\n".join(lines) + "\n"); print("\n".join(l[:230] for l in lines))
