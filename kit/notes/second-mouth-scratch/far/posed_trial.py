#!/usr/bin/env python3
"""posed_trial.py <far-frame pose.json> <base.glb it was drawn with> <trial.glb> <out.json> [x0,y0,x1,y1] : a reckoning, not a row. The page's pose of the base head
(far_frame_j.mjs --pose: rest, world and shape weights of each mesh) is carried to a trial head without a drawing job: for the head's mesh one affine map is
fitted (least squares) from the base file's rest + weights x shapes to the page's world points and its greatest miss is printed; the same map and weights are then
given to the trial file's points. The teeth nodes are taken as the page posed them when the trial's node has the same rest points, else mapped the same way.
Written as piece_before_skin.py reads it, with every px of the box as the px to read (the row itself reads only the px where the piece shows in the page's
stills, so this count can stand above the row's). What the page would draw is not known from this; the row is read in the page."""
import sys, json, base64, numpy as np
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth'); sys.dont_write_bytecode = True
import glbio
J = json.load(open(sys.argv[1])); gb, bb = glbio.load(sys.argv[2]); gt, bt = glbio.load(sys.argv[3]); box = [int(v) for v in (sys.argv[5] if len(sys.argv) > 5 else '380,320,660,440').split(',')]
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty); enc = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
out = []
for m in J['pose']:
    if m['name'] not in ('head', 'teeth_upper', 'teeth_lower'): continue
    W_ = dec(m['world'], np.float32).reshape(-1, 3).astype(float); w = np.array(m['influences'] or [], float)
    db = glbio.read_draw(gb, bb, m['name']); dt = glbio.read_draw(gt, bt, m['name'])
    def shaped(d):
        P = d['attrs']['POSITION'].astype(float).copy()
        for k, T in enumerate(d['targets']):
            if k < len(w) and w[k] != 0: P += w[k] * T
        return P
    Sb = shaped(db); assert len(Sb) == len(W_), (m['name'], len(Sb), len(W_))
    A = np.hstack([Sb, np.ones((len(Sb), 1))]); M, *_ = np.linalg.lstsq(A, W_, rcond=None); miss = np.abs(A @ M - W_).max() * 1000
    St = shaped(dt); Wt = np.hstack([St, np.ones((len(St), 1))]) @ M
    moved = (np.abs(St - Sb).max(1) > 1e-9).sum() if len(St) == len(Sb) else -1
    part = dt['attrs'].get('_PART'); part = None if part is None else part.reshape(-1).astype(np.float32)
    print(f"{m['name']}: {len(W_)} points; the map's greatest miss on the base {miss:.4f} mm; trial points {len(St)}, posed differently from the base's at {moved}")
    out.append({'name': m['name'], 'world': enc(Wt.astype(np.float32)), 'index': enc(dt['idx'].astype(np.uint32)), 'part': None if part is None else enc(part)})
px = [[x, y] for y in range(box[1], box[3] + 1) for x in range(box[0], box[2] + 1)]
json.dump({'eye': J['eye'], 'aim': J['aim'], 'fov': J['fov'], 'W': J['W'], 'H': J['H'], 'px': px, 'meshes': out}, open(sys.argv[4], 'w'))
