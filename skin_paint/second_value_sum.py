"""second_value_sum.py: a SUM, not a draw; it decides nothing (lead's B5369 (5)). Between the placed pair's rest still (t 0, colour 255,255,255)
and the trial's rest still (t 1, colour 255,204,204) each px is carried on a straight line, px = was + t (trial - was), t = (255 - c) / 51 for
a colour (255,c,c), rounded to 8 bits and held to 0..255; the two readers (upper_lip_red_row.py, lips_line_rest.py) are run on those pictures
as they stand. The straight line is this sum's own guess of how the page answers the colour; no page was drawn for any row but t 0 and t 1."""
import sys, subprocess, json, numpy as np
from PIL import Image
W = {t: np.asarray(Image.open('/tmp/vh/lit/%s/vince_%s_cam_rest.png' % (t, t)).convert('RGB')).astype(float) for t in ('film', 'rough')}
T = {t: np.asarray(Image.open('/tmp/vh/ulr/rest/%s/vince_%s_cam_rest.png' % (t, t)).convert('RGB')).astype(float) for t in ('film', 'rough')}
print('colour c | t | film U1 none of 28, U2 middle, U3 none of 11 and middle, U4 lower middle and greatest, R1, R2 | rough the same')
for c in (255, 242, 230, 224, 217, 210, 204, 198, 191, 185, 179, 172, 166, 153):
    t = (255 - c) / 51; row = []
    for n in ('film', 'rough'): Image.fromarray(np.clip(np.round(W[n] + t * (T[n] - W[n])), 0, 255).astype('uint8')).save('/tmp/vh/ulr/sum/%s.png' % n)
    subprocess.run(['python3', '-B', '/tmp/vh/ulrow/upper_lip_red_row.py', '/tmp/vh/ulr/sum/film.png', '/tmp/vh/ulr/sum/rough.png', '/tmp/vh/ulr/sum/u.json', 'sum', 'sum'], capture_output=True)
    subprocess.run(['python3', '-B', '/tmp/vh/lipline/lips_line_rest.py', '/tmp/vh/ulr/sum/film.png', '/tmp/vh/ulr/sum/rough.png', '/tmp/vh/ulr/sum/r.json', 'sum', 'sum'], capture_output=True)
    u = json.load(open('/tmp/vh/ulr/sum/u.json'))['rows']; r = json.load(open('/tmp/vh/ulr/sum/r.json'))['rows']
    for n in ('film', 'rough'):
        a = u[n]; b = r[n]; row.append('%2d, %.1f, %d and %.1f, %.1f and %d, %.3f, %d' % (a['U1_columnsWithNoUpperLipOfThe28'], a['U2_upperLipsMiddlePxHighOverThe28'], a['U3_columnsWithNoUpperLipOfThe11Middle'], a['U3_middlePxHighOverThe11Middle'], a['U4_lowerLipsMiddlePxHighOverThe28'], a['U4_lowerLipsGreatestOverThe28'], b['R1_shareOverThe11MiddleColumns'], round(b['R2_greatestOverTheMiddleValueOnTheLinesRow'])))
    print('(255,%d,%d) | %.2f | %s | %s' % (c, c, t, row[0], row[1]))
