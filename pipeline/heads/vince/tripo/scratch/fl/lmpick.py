import sys, json, numpy as np
sys.path.insert(0, '/tmp/vh/fl'); import geo
H = geo.load(sys.argv[1]); K = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/behind_px.json'))['faces']['laughPeak']['shapes']
P = H['P'].copy()
for n, w in K.items(): P += w * H['T'][n]
part = H['part']; sk = np.nonzero(part == 0)[0]; sb = np.zeros(len(P), bool); sb[np.array(H['ex']['skinBehindTheLips'], int)] = True
fr = sk[~sb[sk]]
def pick(x, y):  # the foremost front skin point near x,y (file units x1e3)
    c = fr[(abs(P[fr, 0] * 1e3 - x) < 5) & (abs(P[fr, 1] * 1e3 - y) < 5)]; return int(c[np.argmax(P[c, 2])])
A = [5981, 5520, 6485, pick(0, -165), pick(-30, -150), pick(30, -150), pick(0, -90)]
B = [5879, 5516, 6384, pick(-25, -95), pick(25, -95), pick(-40, -125), pick(0, -180)]
cols = ['ff0000', '00ff00', '0000ff', 'ffff00', 'ff00ff', '00ffff', 'ffffff']
json.dump({'A': A, 'B': B, 'cols': cols, 'P': {str(i): (P[i] * 1e3).tolist() for i in A + B}}, open('/tmp/vh/fl/lm.json', 'w'))
print(','.join('%d:%s' % (i, c) for i, c in zip(A, cols))); print(','.join('%d:%s' % (i, c) for i, c in zip(B, cols)))
for i in A + B: print(i, np.round(P[i] * 1e3, 1))
