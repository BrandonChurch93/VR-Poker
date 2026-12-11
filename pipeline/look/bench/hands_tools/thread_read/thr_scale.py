# thr_scale.py: a read with no draw. The four copies' cuffs whose hem lines stand in hem_places.txt, each made smaller so that the cuff is
# seen as wide as ours (W 225 px; Lanczos), and at its own size as the null, then hem_rows.py --rows on each. Asks: does the least luma
# by the rows on the copies hang on how many px the cuff has? The scaled pictures are /tmp copies of /tmp copies; none is pushed.
import os, subprocess, sys
from PIL import Image
src = {'H3': '/tmp/appr/H3.png', 'H4': '/tmp/appr/H4.png', 'H5': '/tmp/appr/H5.png'}; out = '/tmp/wp/thr2/scaled'; os.makedirs(out, exist_ok=True); args = []
for l in open('/tmp/wp/hem2/hem_places.txt'):
    if l.startswith('#') or l.startswith('ours') or '|' not in l: continue
    name, _, w, pts = l.strip().split('|'); W = int(w.split()[1]); im = Image.open(src[name[:2]]).convert('RGB')
    for tag, k in (('own size', 1.0), ('at W 225', 225.0 / W)):
        f = '%s/%s_%s.png' % (out, name[:2] + name.split()[1], tag.replace(' ', '_'))
        (im if k == 1.0 else im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)).save(f)
        kx, ky = (1.0, 1.0) if k == 1.0 else (round(im.width * k) / im.width, round(im.height * k) / im.height)
        p = ';'.join('%.1f,%.1f' % (float(a.split(',')[0]) * kx, float(a.split(',')[1]) * ky) for a in pts.split(';'))
        args.append('%s|%s, %s|%s|%d' % (f, name, tag, p, W if k == 1.0 else 225))
sys.stdout.write(subprocess.run([sys.executable, '/tmp/wp/thr2/hem_rows.py'] + args + ['--rows'], capture_output=True, text=True).stdout)
