"""An unwrapping with few seams for a head's skin: the outside laid out round the head (one seam down the back,
under the hair), the linings left to xatlas; xatlas keeps a given chart where it lies flat without folding and
cuts it only where it folds."""
import numpy as np, xatlas

def round_the_head(X, T, centre):
    """u the angle round the upright axis (0 at the front), v the height angle; points on the back seam doubled."""
    d = X - centre; r = np.linalg.norm(d, axis=1) + 1e-9
    u = np.arctan2(d[:, 0], d[:, 2]); v = np.arcsin(np.clip(d[:, 1] / r, -1, 1))
    V = list(range(len(X))); U = list(u); extra = {}
    T2 = T.copy()
    for i, t in enumerate(T):
        uu = u[t]
        if uu.max() - uu.min() > np.pi:                       # crosses the seam at the back: its points on the minus side go round
            for k in range(3):
                if uu[k] < 0:
                    key = int(t[k])
                    if key not in extra: extra[key] = len(V); V.append(key); U.append(u[key] + 2 * np.pi)
                    T2[i, k] = extra[key]
    V = np.array(V); U = np.array(U)
    return V, T2, np.c_[U / (2 * np.pi), v[V] / (2 * np.pi)]

def unwrap(meshes, centre, res, padding=4):
    """meshes: [(X, T), ...] welded; returns [(row of the welded point for each new point, triangles, uv)], atlas"""
    co = xatlas.ChartOptions(); co.use_input_mesh_uvs = True; co.max_cost = 30.0; co.normal_deviation_weight = 0.5; co.max_iterations = 2
    at = xatlas.Atlas(); Vs = []
    for (X, T) in meshes:
        V, T2, uv = round_the_head(X, T, centre); Vs.append(V)
        at.add_mesh(X[V].astype(np.float32), T2.astype(np.uint32), None, uv.astype(np.float32))
    po = xatlas.PackOptions(); po.padding = padding; po.bilinear = True; po.resolution = res
    at.generate(co, po)
    out = []
    for i, V in enumerate(Vs):
        vm, F, uvn = at[i]
        out.append((V[vm], F.astype(np.int64), np.c_[uvn[:, 0], 1 - uvn[:, 1]]))
    return out, at

if __name__ == '__main__':
    d = np.load('o/donnie-head.rough.glb.fit.npz'); X = d['X']; Tw = d['Tw']
    out, at = unwrap([(X, Tw)], np.array([0, -30, -80.]), 1024)
    print('charts', at.chart_count, 'points', len(out[0][0]), 'of', len(X), 'size', at.width, at.height)
