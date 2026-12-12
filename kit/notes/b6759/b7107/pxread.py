# /dev/shm/b7107/pxread.py: B7115 (1), the reading. Where the 192 listed pad points of tick 38,876 and the drawn hand_R fall in the still as
# drawn, and the colour of the picture's px there (classes by my own thresholds; a rough read, not a bar). No mark is put on any proof.
import re, json, subprocess, collections, numpy as np
from PIL import Image
C = json.load(open('/dev/shm/b7107/pay.tick38876.0743e0b4.film.png.camera.json')); Pm = np.array(C['proj'], float).reshape(4, 4).T; V = np.array(C['inv'], float).reshape(4, 4).T
def px(p):
    c = Pm @ V @ np.append(p, 1.0); return ((c[0] / c[3] + 1) / 2 * 1280, (1 - c[1] / c[3]) / 2 * 720)
txt = subprocess.run(['git', '-C', '/home/user/wt', 'show', 'scratch/payhold0743:kit/notes/b6759/n.0743e0b4.s1987.Donnie.txt'], capture_output=True, text=True).stdout
l = [x for x in txt.split('\n') if x.startswith('ZZV 38876')][0]; m = re.findall(r'([a-z]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)', l.split('|', 1)[1])
a = np.asarray(Image.open('/dev/shm/b7107/pay.tick38876.0743e0b4.film.png').convert('RGB')).astype(int)
def kind(rgb):
    r, g, b = rgb
    if r > 150 and g > 80 and b > 70 and r - g > 40 and abs(g - b) < 50: return 'skin-like'
    if g > r and g > b: return 'green'
    return 'other'
h = px(np.array([0.6296, 0.7510, -0.1687])); print('hand_R at px (%.0f, %.0f), colour %s, %s' % (h[0], h[1], tuple(int(v) for v in a[int(round(h[1])), int(round(h[0]))]), kind(a[int(round(h[1])), int(round(h[0]))])))
tot = collections.Counter()
for f in ('index', 'middle', 'ring', 'pinky'):
    P = [px(np.array([float(x), float(y), float(z)]) / 1000) for g, x, y, z in m if g == f]; k = collections.Counter(kind(a[int(round(p[1])), int(round(p[0]))]) for p in P); tot.update(k)
    print('%s: %d points at px x %.0f to %.0f, y %.0f to %.0f: %s' % (f, len(P), min(p[0] for p in P), max(p[0] for p in P), min(p[1] for p in P), max(p[1] for p in P), dict(k)))
print('all 192:', dict(tot))
# second road: the same classes by hue (colorsys), not by channel differences
import colorsys
def kind2(rgb):
    hh, s, v = colorsys.rgb_to_hsv(*(c / 255 for c in rgb)); hh *= 360
    if (hh < 25 or hh > 345) and s > 0.35 and v > 0.6: return 'skin-like'
    if 70 <= hh <= 170: return 'green'
    return 'other'
t2 = collections.Counter(kind2(a[int(round(p[1])), int(round(p[0]))]) for p in [px(np.array([float(x), float(y), float(z)]) / 1000) for g, x, y, z in m]); print('second road (by hue):', dict(t2))
