
def _grid(P, e, step=0.0004):
    gx = np.arange(-0.98 * e["r"], 0.98 * e["r"], step); gz = np.arange(-0.6 * e["r"], 0.6 * e["r"], step)
    X, Z = np.meshgrid(gx, gz)
    m = X ** 2 + Z ** 2 < (0.98 * e["r"]) ** 2
    yb = e["c"][1] - np.sqrt(e["r"] ** 2 - X[m] ** 2 - Z[m] ** 2)
    sel = (np.abs(P[stris][:, :, 0] - e["c"][0]).min(1) < e["r"]) & (np.abs(P[stris][:, :, 2] - e["c"][2]).min(1) < e["r"])
    y, _, _ = first_hit_y(np.c_[e["c"][0] + X[m], e["c"][2] + Z[m]], P, stris[sel])
    grid = np.zeros(m.shape, dtype=np.uint8); grid[m] = np.where(np.isnan(y), 255, np.where(y > yb, 180, 60))
    return grid[::-1]
from PIL import Image
b = _grid(V, eyes["L"])
Image.fromarray(b).resize((b.shape[1] * 4, b.shape[0] * 8), Image.NEAREST).save("/tmp/vh/grid.png")
