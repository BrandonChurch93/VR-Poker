"""B1057 (3): the crown given about twice its texels inside the same chart, points and triangles unmoved; and the dots counted on the crown.

    python3 tripo_hair_crown.py --warp <name>_hair.rough.npz --out <mesh.npz> [--crownY 0.74 --gain 1.4142]
    python3 tripo_hair_crown.py --dots <mesh.npz> --picture <stem>.normal.png [--crownY 0.74]

--warp: the crown is every point over --crownY in the file's frame. Along u and along v by itself, the stretch of the chart the crown's
points lie in (2nd to 98th in 100) is made --gain times as long and the rest shortened to keep the square, a straight piece each;
so the crown gets about gain x gain times its texels and every other part gives some up. The mesh written (co, no, uv, tri) is drawn by
tripo_hair_redraw.py --frame mikk at the piece's own picture size.
--dots: the count of tripo_hair_pack.py's lone() (a normal over 30 degrees off the middle of its eight neighbours, the covered texels taken
in 2), over all, on the texels only crown triangles cover (a triangle is crown if its three points' mean y is over --crownY), and the rest.
"""
import sys, json
import numpy as np

sys.dont_write_bytecode = True
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); Y = float(arg.get("--crownY", 0.74))


def warp():
    z = np.load(arg["--warp"]); co = z["co"]; uv = z["uv"].astype(np.float64); tri = z["tri"].reshape(-1, 3); cr = co[:, 1] > Y; S = float(arg.get("--gain", 2 ** 0.5)); out = uv.copy(); said = {}
    def area(u): t = u[tri]; return np.abs((t[:, 1, 0] - t[:, 0, 0]) * (t[:, 2, 1] - t[:, 0, 1]) - (t[:, 2, 0] - t[:, 0, 0]) * (t[:, 1, 1] - t[:, 0, 1])) / 2
    for k in (0, 1):
        lo, hi = np.percentile(uv[cr, k], [2, 98]); w = hi - lo; s = min(S, 0.9 / w); r = (1 - s * w) / (1 - w); out[:, k] = np.interp(uv[:, k], [0, lo, hi, 1], [0, r * lo, r * lo + s * w, 1])
        said["uv"[k]] = dict(crownFrom=round(float(lo), 4), to=round(float(hi), 4), slopeInside=round(float(s), 3), slopeOutside=round(float(r), 3))
    ct = co[tri][:, :, 1].mean(1) > Y; a0 = area(uv); a1 = area(out)
    said.update(crownPoints=int(cr.sum()), crownTriangles=int(ct.sum()), crownsShareOfTheSquare_before_after=[round(float(a0[ct].sum()), 4), round(float(a1[ct].sum()), 4)],
                restsShareOfTheSquare_before_after=[round(float(a0[~ct].sum()), 4), round(float(a1[~ct].sum()), 4)])
    np.savez(arg["--out"], co=co, no=z["no"], uv=out.astype(np.float32), tri=tri); print(json.dumps(said))


def dots():
    import cv2; from PIL import Image; from scipy import ndimage
    z = np.load(arg["--dots"]); co = z["co"]; uv = z["uv"]; tri = z["tri"].reshape(-1, 3); pic = np.array(Image.open(arg["--picture"])); H, W = pic.shape[:2]
    def fill(sel):
        m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, list(np.round(uv[tri[sel]] * [W, H] * 16).astype(np.int32)), 255, shift=4); return m > 0
    ct = co[tri][:, :, 1].mean(1) > Y; cover = fill(np.ones(len(tri), bool)); crown = fill(ct) & ~fill(~ct)
    v = pic[..., :3].astype(np.float32) / 255 * 2 - 1; v /= np.maximum(np.linalg.norm(v, axis=2, keepdims=True), 1e-6)
    med = np.stack([ndimage.median_filter(v[..., c], footprint=np.array([[1, 1, 1], [1, 0, 1], [1, 1, 1]])) for c in range(3)], 2); med /= np.maximum(np.linalg.norm(med, axis=2, keepdims=True), 1e-6)
    ang = np.degrees(np.arccos(np.clip((v * med).sum(2), -1, 1))); inner = ndimage.binary_erosion(cover, iterations=2); f = lambda m: round(float((ang[m] > 30).mean()) * 100, 2)
    print(json.dumps(dict(texelsCovered=int(cover.sum()), crownTexels=int(crown.sum()), dotsAll_in100=f(inner), dotsCrown_in100=f(inner & crown), dotsRest_in100=f(inner & ~crown))))


if __name__ == "__main__":
    warp() if "--warp" in arg else dots()
