import sys, json, numpy as np
sys.path.insert(0, '/tmp/vh/fl'); import geo, lip_band
C = json.load(open('/tmp/vh/fl/lipBand.json'))
for p in sys.argv[1:]:
    H = geo.load(p); names = list(H['T']); tg = []
    for nm in names:
        D = H['T'][nm]; ix = np.nonzero(np.abs(D).max(1) > 0)[0]; tg.append((ix, D[ix].astype('<f4')))
    tg2, rec = lip_band.tuck(H['P'], H['I'], H['part'], H['ex']['skinBehindTheLips'], tg, names, C); print(p.split('/')[-1], json.dumps(rec))
    for nm in C['shapes']:
        k = names.index(nm); print('  ', nm, len(tg[k][0]), '->', len(tg2[k][0]), 'points in its list')
