# The points of the teeth and the tongue that a commit's OWN rule counts as through the flesh in the scowl and the smile,
# on the film head, each with its place and depth (lead's ruling B422 (3): "settled by a picture, not by the count").
# Run with Blender from the root of a checkout of the commit asked about, so the rule and the head are that commit's:
#   blender --background --factory-startup --python <this file> -- <work dir> x <out.json>
# Per point: depthMm (to the nearest soft surface), threeRays (does today's three-ray rule count it too), toSkinMm and
# toLiningMm (which wall it is nearest to), skinInFrontMm (how much lies between it and the outside, straight ahead).
import sys, os
src = open('pipeline/heads/vince/export_head.py').read()
src = src[:src.rindex('main()')]
g = {'__name__': 'x', '__file__': os.path.abspath('pipeline/heads/vince/export_head.py')}
exec(compile(src, 'export_head.py', 'exec'), g)
np = g['np']; json = g['json']; Vector = g['Vector']; BVHTree = g['BVHTree']
H = g['reduce'](g['load'](), g['NAMES'], g['FILM'])
g['tuck'](H, g['NAMES'])
V = H['verts']; polys, hard = g['soft_and_hard'](H)
part = H['part']
rest = g['odd_points'](V, polys, hard)
pre = json.load(open('pipeline/heads/vince/presets.json'))
allp = {**pre['faces'], **pre.get('more', {})}
skin_polys = [p for p in polys if part[p[0]] == 'skin']; lin_polys = [p for p in polys if part[p[0]] != 'skin']
out = {}
for nm in ('scowl', 'smile'):
    d = np.zeros_like(V)
    for k, w in allp[nm].items(): d = d + w * H['shapes'][k]
    P = V + d
    now = g['odd_points'](P, polys, hard)
    pts = [tuple(float(x) for x in v) for v in P]
    tree = BVHTree.FromPolygons(pts, polys); ts = BVHTree.FromPolygons(pts, skin_polys); tl = BVHTree.FromPolygons(pts, lin_polys)
    def odd(o, way):
        hits = 0
        while hits < 12:
            hit = tree.ray_cast(o, way, 0.3)
            if hit[0] is None: break
            hits += 1; o = hit[0] + way * 1e-5
        return hits % 2
    rows = []
    for n, (f, dep) in now.items():
        for a, i in enumerate(hard[n]):
            if not f[a]: continue
            o = Vector(pts[i]); side = 0.05 if o.x >= 0 else -0.05
            three = odd(o, Vector((side, -1, 0.07)).normalized()) + odd(o, Vector((-side, -1, -0.07)).normalized()) >= 1
            fs = ts.ray_cast(o, Vector((0, -1, 0)), 0.3)
            rows.append({'part': n, 'i': int(i), 'p': [float(x) for x in P[i]], 'depthMm': float(dep[a]) * 1000, 'atRestToo': bool(rest[n][0][a]), 'threeRays': bool(three),
                         'toSkinMm': float(ts.find_nearest(o)[3]) * 1000, 'toLiningMm': float(tl.find_nearest(o)[3]) * 1000,
                         'skinInFrontMm': (float(fs[3]) * 1000 if fs[0] is not None else None)})
    out[nm] = rows
    print(nm, len(rows))
json.dump(out, open(g['ARGS'][2], 'w'), indent=0)
