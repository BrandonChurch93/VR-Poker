import sys, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth'); import glbio, json
# tstep.py <head as it stands> <trial head> <face,...>: where the tongue's own points (_PART 3) stand at each face of pipeline/mouth/fit/sal.json, trial minus as it stands, in mm
faces = json.load(open('/home/user/workspace/VR-Poker/pipeline/mouth/fit/sal.json'))['faces']
def rd(p):
    g, b = glbio.load(p)
    for x in g['nodes']:
        if 'mesh' in x:
            d = glbio.read_draw(g, b, x['name'])
            if '_PART' in d['attrs']: return d
a, b = rd(sys.argv[1]), rd(sys.argv[2])
for f in sys.argv[3].split(','):
    out = []
    for d in (a, b):
        X = d['attrs']['POSITION'].copy(); t = d['attrs']['_PART'].ravel().round().astype(int) == 3
        for k, w in faces[f].items(): X += w * d['targets'][d['names'].index(k)]
        out.append(X[t])
    dd = (out[1] - out[0]) * 1000
    print(f"{f}: tongue's {len(dd)} points, trial minus as it stands, mm: down (y) least {dd[:,1].max():.2f} mean {dd[:,1].mean():.2f} most {dd[:,1].min():.2f}; back (z) least {dd[:,2].max():.2f} mean {dd[:,2].mean():.2f} most {dd[:,2].min():.2f}")
