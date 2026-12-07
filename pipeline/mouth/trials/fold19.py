# fold19.py <glb>...: what the faces' test of Vince's lower lip's fold counts (tests/faces.head.vince.test.ts, "no skin behind the lower lip ..."):
# the file's most jawOpen step and the part it is on, the points named in extras.skinBehindTheLips, and how many the test's `fold` holds
# (skin, jawOpen step at least half the file's most, named) with the file's most and with the skin's most.
import sys, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
for p in sys.argv[1:]:
    g, b = glbio.load(p); d = glbio.read_draw(g, b, 'head'); A = d['attrs']
    ex = {}; ex.update(d['mesh'].get('extras', {})); ex.update(d['node'].get('extras', {}))
    part = np.round(A['_PART'][:, 0]).astype(int); pn = ex.get('partNumbers'); sb = np.array(ex.get('skinBehindTheLips') or [], int)
    J = d['targets'][d['names'].index('jawOpen')]; step = np.linalg.norm(J, axis=1); im = int(step.argmax())
    print(p, 'points', len(part), 'extras', sorted(k for k in ex if k != 'targetNames'), 'partNumbers', pn)
    if not len(sb): print('   no skinBehindTheLips'); continue
    skin = part == pn['skin']
    print('   named %d (highest number %d); their parts %s' % (len(sb), sb.max(), dict(zip(*[x.tolist() for x in np.unique(part[sb[sb < len(part)]], return_counts=True)]))))
    print('   jawOpen step: most in the file %.2f mm at point %d of part %d; most on skin %.2f mm' % (step.max() * 1000, im, part[im], step[skin].max() * 1000))
    beh = np.zeros(len(part), bool); beh[sb[sb < len(part)]] = True
    for thr, lab in ((step.max(), "the file's most"), (step[skin].max(), "the skin's most")):
        lower = skin & (step >= 0.5 * thr); near = np.abs(A['POSITION'][:, 0]) < 0.036
        print('   by %s: lower %d, fold %d, fold within 36 mm at rest %d' % (lab, lower.sum(), (lower & beh).sum(), (lower & beh & near).sum()))
