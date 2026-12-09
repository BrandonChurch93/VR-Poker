"""second_form_sum.py: the forecast of a second form (lead's B5388 (4)). A SUM, not a draw; it decides nothing.
For a form that gives each point p of the trial's set its own colour (255,c_p,c_p), t_p = (255 - c_p) / 51 (t 0 white, t 1 the
trial's 204): each px of the mouth's box is carried from the placed pair's rest still toward the trial's rest still by
  px = was + (trial - was) * (sum over p of share_p * t_p) / (sum over p of share_p),
share_p the px's share of point p by second_form_weights.py's raster; a px the two draws differ in that the raster gives no
share takes the shares of the 3 by 3 px about it. Rounded to 8 bits, held to 0..255. The two readers are then run on the
pictures as they stand. Where every t_p is 1 the picture is the trial's draw px for px; where every t_p is 0, the placed pair's."""
import sys, subprocess, json, os, numpy as np
from PIL import Image
D = {}
for n in ('film', 'rough'):
    Z = np.load('/tmp/vh/ulr/fc/%s.npz' % n); W = np.asarray(Image.open('/tmp/vh/lit/%s/vince_%s_cam_rest.png' % (n, n)).convert('RGB')).astype(float); T = np.asarray(Image.open('/tmp/vh/ulr/rest/%s/vince_%s_cam_rest.png' % (n, n)).convert('RGB')).astype(float)
    D[n] = dict(M=Z['M'].astype(float), pts=Z['pts'], px=Z['px'], py=Z['py'], W=W, T=T)
def box3(a):
    p = np.pad(a, ((1, 1), (1, 1)) + ((0, 0),) * (a.ndim - 2)); return sum(p[i:i + a.shape[0], j:j + a.shape[1]] for i in range(3) for j in range(3))
def picture(n, tp):
    d = D[n]; num = d['M'] @ tp; den = d['M'].sum(2); dif = (d['W'][340:400, 600:690] != d['T'][340:400, 600:690]).any(2); m = dif & (den <= 0)
    n3 = box3(num); d3 = box3(den); num = np.where(m, n3, num); den = np.where(m, d3, den); r = np.where(den > 0, num / np.maximum(den, 1e-12), 0)
    out = d['W'].copy(); out[340:400, 600:690] += (d['T'][340:400, 600:690] - d['W'][340:400, 600:690]) * r[:, :, None]; return np.clip(np.round(out), 0, 255).astype('uint8')
def touching(n, cells):
    d = D[n]; s = np.zeros(len(d['pts']), bool)
    for (x, y) in cells: s |= d['M'][y - 340, x - 600] > 0.02
    return s
def read(tf, tr, tag='x'):
    os.makedirs('/tmp/vh/ulr/fc/w', exist_ok=True); f = '/tmp/vh/ulr/fc/w/film.png'; r = '/tmp/vh/ulr/fc/w/rough.png'; Image.fromarray(picture('film', tf)).save(f); Image.fromarray(picture('rough', tr)).save(r)
    subprocess.run(['python3', '-B', '/tmp/vh/ulrow/upper_lip_red_row.py', f, r, '/tmp/vh/ulr/fc/w/u.json', 'sum', 'sum'], capture_output=True); subprocess.run(['python3', '-B', '/tmp/vh/lipline/lips_line_rest.py', f, r, '/tmp/vh/ulr/fc/w/r.json', 'sum', 'sum'], capture_output=True)
    u = json.load(open('/tmp/vh/ulr/fc/w/u.json'))['rows']; q = json.load(open('/tmp/vh/ulr/fc/w/r.json'))['rows']; o = {}
    for n in ('film', 'rough'):
        a = u[n]; b = q[n]; o[n] = (a['U1_columnsWithNoUpperLipOfThe28'], a['U2_upperLipsMiddlePxHighOverThe28'], a['U3_columnsWithNoUpperLipOfThe11Middle'], a['U3_middlePxHighOverThe11Middle'], a['U4_lowerLipsMiddlePxHighOverThe28'], a['U4_lowerLipsGreatestOverThe28'], b['R1_shareOverThe11MiddleColumns'], b['R2_greatestOverTheMiddleValueOnTheLinesRow'])
    return o
TODAY = {'film': (0.583, 56.3), 'rough': (0.484, 13.2)}
def met(n, v):
    return {'U1': v[0] <= 4, 'U2': 2.0 <= v[1] <= 4.0, 'U3': v[2] <= 2 and v[3] >= 1.0, 'U4': v[4] == 1.0 and v[5] <= 9, 'U5 R1': v[6] >= TODAY[n][0], 'U5 R2': round(v[7]) <= round(TODAY[n][1])}
def line(n, v):
    m = met(n, v); return '%s U1 %d | U2 %.1f | U3 %d and %.1f | U4 %.1f and %d | R1 %.3f | R2 %.1f | NOT MET: %s' % (n, v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7], ', '.join(k for k in m if not m[k]) or 'none')
if __name__ == '__main__':
    for t in (0.0, 1.0):
        o = read(np.full(len(D['film']['pts']), t), np.full(len(D['rough']['pts']), t)); print('every point at t %.1f:' % t); [print('  ', line(n, o[n])) for n in o]
