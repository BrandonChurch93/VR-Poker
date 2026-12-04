"""Where a shape's least squeeze lies on a trial head (head_builder_twelve): the triangles of the skin whose shortest
   principal stretch under the shape alone is smallest (the build's own measure, stretch_table of build_head.py),
   their place against the eyeball's middle, their size, and how many lie under a limit.
   python3 pipeline/blender/look/trials/squeeze_where.py <shape> <tag,tag,...> [limit, default 0.09]
   (dumps out/work/h10/<tag>.npz from tb.sh with STILLS=none)"""
import sys, json, numpy as np
shape = sys.argv[1]; lim = float(sys.argv[3]) if len(sys.argv) > 3 else 0.09
for tag in sys.argv[2].split(','):
    d = np.load(f'out/work/h10/{tag}.npz', allow_pickle=True); S = np.load(f'out/work/h10/{tag}.npz.shapes.npz')
    V = d['after']; skin = d['part'] == 'skin'; T = d['tris']; T = T[skin[T].all(axis=1)]
    c = d['eyes'][0][:3] if shape.endswith('Left') or not shape.endswith('Right') else d['eyes'][1][:3]
    def metric(P):
        a, b = P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]
        return (a * a).sum(1), (a * b).sum(1), (b * b).sum(1)
    e0, f0, g0 = metric(V); area = 0.5 * np.sqrt(np.maximum(e0 * g0 - f0 * f0, 1e-30)); ok = area > 1e-12
    dd = S[shape]; mv = (dd[T] != 0).any(2).any(1) & ok
    e1, f1, g1 = metric(V + dd); A = e0 * g0 - f0 * f0; B = -(e0 * g1 + g0 * e1 - 2 * f0 * f1); C = e1 * g1 - f1 * f1
    disc = np.sqrt(np.maximum(B * B - 4 * A * C, 0)); smin = np.sqrt(np.maximum((-B - disc) / (2 * A), 0))
    smin = np.where(mv, smin, 9.0); o = np.argsort(smin)[:5]
    rec = {e['shape']: e for e in json.load(open(f'out/work/h10/{tag}/record.json'))['stretch']}.get(shape, {})
    under = mv & (smin < lim)
    print(f"{tag} {shape}: least squeeze {smin.min():.3f} (the build's record: {rec.get('squeeze_min')}, p01 {rec.get('squeeze_p01')}); "
          f"triangles under {lim}: {int(under.sum())} of {int(mv.sum())} moved, {area[under].sum() * 1e6:.2f} mm2 of {area[mv].sum() * 1e6:.0f} mm2")
    for i in o:
        m = V[T[i]].mean(axis=0) - c; mm = (V[T[i]] + dd[T[i]]).mean(axis=0) - c
        print(f"   squeeze {smin[i]:.3f}: a triangle of {area[i] * 1e6:.2f} mm2 at rest, {m[0] * 1000:+.1f} mm to his left of the ball's middle, {m[2] * 1000:+.1f} mm over it, "
              f"{-m[1] * 1000:+.1f} mm in front; the shape moves it {np.linalg.norm(mm - m) * 1000:.1f} mm")
