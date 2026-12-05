"""A head builder's rough head read for the hair's place in it: the hair's points, normals, uv and triangles as they stand in HIS file and atlas.

    python3 tripo_hair_place.py --glb donnie-head.rough.glb --piece donnie_hair.rough.npz --out <folder> [--mesh head --part 5]

The hair is the part of the mesh --mesh whose _PART is over --part (his hair_in.py's own rule). His points are set beside the piece's
(matched by uv after his square is found by least squares, then one move his = s R mine + t by least squares); the place is written in
the Tripo file's frame (his move taken off) as <out>/<name>_head_hair_place.rough.npz with co, no, uv, tri, atlas, for
tripo_hair_redraw.py. Also written: his normal and colour pictures as PNG (his_normal.png, his_colour.png), read from the file.
Printed: whether the primitive carries TANGENT, the counts, what is left over by the move, triangles whose winding opposes the normals.
"""
import json, struct, numpy as np, io, sys
from PIL import Image
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[20 + n + 8:]; return J, B
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
def acc(J, B, i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]
    st = bv.get('byteStride', 0)
    if st and st != dt.itemsize * n: return np.stack([np.frombuffer(B, dt, n, off + k * st) for k in range(a['count'])])
    x = np.frombuffer(B, dt, a['count'] * n, off).reshape(a['count'], n); 
    if a.get('normalized'): x = x.astype(np.float64) / np.iinfo(dt).max
    return x
def image(J, B, ti):
    ii = J['textures'][ti]['source']; bv = J['bufferViews'][J['images'][ii]['bufferView']]; return Image.open(io.BytesIO(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))


def main():
    import argparse, os
    from scipy.spatial import cKDTree
    ap = argparse.ArgumentParser(); ap.add_argument("--glb", required=True); ap.add_argument("--piece", required=True); ap.add_argument("--out", required=True); ap.add_argument("--mesh", default="head"); ap.add_argument("--part", type=float, default=5)
    a = ap.parse_args(); J, B = load(a.glb); p = next(m for m in J["meshes"] if m.get("name") == a.mesh)["primitives"][0]; A = p["attributes"]
    P = acc(J, B, A["POSITION"]).astype(np.float64); N = acc(J, B, A["NORMAL"]).astype(np.float64); UV = acc(J, B, A["TEXCOORD_0"]).astype(np.float64); part = acc(J, B, A["_PART"]).ravel(); T = acc(J, B, p["indices"]).reshape(-1, 3).astype(np.int64)
    ish = part[T[:, 0]] > a.part; used = np.unique(T[ish]); re = -np.ones(len(P), int); re[used] = np.arange(len(used)); tri = re[T[ish]]; hp = P[used]; hn = N[used]; huv = UV[used]
    z = np.load(a.piece); mc = z["co"].astype(np.float64); mn = z["no"].astype(np.float64); muv = z["uv"].astype(np.float64)
    # his square: uv_his = corner + side * uv_mine, by the boxes
    side = float(((huv.max(0) - huv.min(0)) / (muv.max(0) - muv.min(0))).mean()); corner = huv.min(0) - side * muv.min(0); d, i = cKDTree(muv).query((huv - corner) / side)
    x, y = mc[i], hp; ca, cb = x.mean(0), y.mean(0); U, S, Vt = np.linalg.svd((x - ca).T @ (y - cb)); D = np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))]); R = Vt.T @ D @ U.T; s = (S * np.diag(D)).sum() / ((x - ca) ** 2).sum(); t = cb - s * R @ ca
    co = ((hp - t) @ R) / s; no = hn @ R; no /= np.linalg.norm(no, axis=1, keepdims=True); w0 = np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]]); same = len(co) == len(mc)
    mat = J["materials"][p["material"]]; os.makedirs(a.out, exist_ok=True); n = os.path.basename(a.piece).split("_hair")[0]; im = image(J, B, mat["normalTexture"]["index"]); im.convert("RGB").save(os.path.join(a.out, "his_normal.png")); image(J, B, mat["pbrMetallicRoughness"]["baseColorTexture"]["index"]).convert("RGB").save(os.path.join(a.out, "his_colour.png"))
    np.savez(os.path.join(a.out, n + "_head_hair_place.rough.npz"), co=co, no=no, uv=huv, tri=tri, atlas=np.array(im.size))
    print(json.dumps(dict(file=os.path.basename(a.glb), primitiveCarriesTANGENT="TANGENT" in A, material=mat["name"], doubleSided=bool(mat.get("doubleSided")), atlas=list(im.size), hairPoints=int(len(used)), hairTriangles=int(ish.sum()),
          squareSide=round(side, 6), squareCorner=[round(float(v), 6) for v in corner], uvApartMost=float(d.max()), scaleOfHisMove=round(float(s), 6), movedOffAgainstThePiece_mm_most=round(float(np.abs(co - mc).max() * 529.262), 4) if same else None,
          sameOrderAndTriangles=bool(same and (tri == z["tri"].reshape(-1, 3)).all()), trianglesWhoseWindingOpposesTheNormals=int(((w0 * no[tri].mean(1)).sum(1) < 0).sum()))))


if __name__ == "__main__":
    main()
