"""A skin for hair_build.py made of ANY triangle mesh that stands in the head's frame (B905 (3)).

hair_build.py reads the skin through two calls only, from_front(x, z) and nearest(p). This class offers those two on
a tree of triangles, with the same answers as build_head.Skin gives on the same triangles (tools/build_on_mesh.py
--check proves that on the head's own rest skin).

The head's frame: millimetres; x to his left, minus y to the front, z up from the eye line; the cornea's front is at
depth 0 and y = depth + hair.json depthToY (-12.4).

A mesh file in another frame is brought into it by a frame file (json):
    {"scaleToMm": 1000.0,                  one unit of the file in millimetres
     "axes": ["x", "-z", "y"],             which of the file's axes (after Blender's import) is the head's x, y, z
     "eyeLine": [0.0, 0.0, 0.0]}           the place, in the head's axes and millimetres, of the point midway between
                                           the corneas' fronts; it is moved to (0, depthToY, 0)
"""
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree


class AnySkin:
    def __init__(self, points_mm, tris):
        self.P = np.asarray(points_mm, float)
        self.tris = np.asarray(tris, int)
        self.bvh = BVHTree.FromPolygons([Vector(p) for p in self.P], [tuple(int(i) for i in t) for t in self.tris])

    def from_front(self, x, z):
        hit, n, fi, _ = self.bvh.ray_cast(Vector((x, -400.0, z)), Vector((0, 1, 0)))
        return (np.array(hit), np.array(n), fi) if hit is not None else (None, None, None)

    def nearest(self, p):
        hit, n, fi, dist = self.bvh.find_nearest(Vector(p))
        for h2, n2, f2, d2 in self.bvh.find_nearest_range(Vector(p), dist + 1e-4):   # ties: the first triangle in the list, as build_head.Skin
            if f2 < fi and d2 <= dist + 1e-5:
                hit, n, fi = h2, n2, f2
        return np.array(hit), np.array(n), fi, dist

    def bind(self, hit, fi):
        """the triangle's three points and the hit's weights on them (for whoever binds a piece to this mesh)."""
        a, b, c = (self.P[i] for i in self.tris[fi])
        v0, v1, v2 = b - a, c - a, hit - a
        d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1
        den = d00 * d11 - d01 * d01
        v = (d11 * d20 - d01 * d21) / den
        w = (d00 * d21 - d01 * d20) / den
        return self.tris[fi], np.array([1 - v - w, v, w])

    def facts(self):
        """what hair.json's numbers are to be checked against on a new skull: all MEASURED on this mesh."""
        P = self.P[np.unique(self.tris)]                                     # only the points the triangles use
        out = dict(points=int(len(P)), triangles=int(len(self.tris)),
                   boxMm=dict(x=[round(float(P[:, 0].min()), 1), round(float(P[:, 0].max()), 1)],
                              y=[round(float(P[:, 1].min()), 1), round(float(P[:, 1].max()), 1)],
                              z=[round(float(P[:, 2].min()), 1), round(float(P[:, 2].max()), 1)]))
        top = self.bvh.ray_cast(Vector((0.0, float(P[np.argmax(P[:, 2]), 1]), 600.0)), Vector((0, 0, -1)))[0]
        out["skullTopMm"] = round(float(P[:, 2].max()), 1)
        out["skullTopOverTheMiddleMm"] = round(float(top[2]), 1) if top is not None else None
        fr = {}
        for z in (20, 40, 60, 80, 100, 120):
            h = self.from_front(0.0, float(z))[0]
            fr[str(z)] = round(float(h[1]), 1) if h is not None else None
        out["foreheadFrontYAtHeightMm"] = fr
        hw = {}
        for z in (-40, 0, 40, 80, 120):
            band = P[np.abs(P[:, 2] - z) < 4.0]
            hw[str(z)] = round(float(np.abs(band[:, 0]).max()), 1) if len(band) else None
        out["halfWidthAtHeightMm"] = hw
        return out


def to_head_frame(points, frame, depth_to_y):
    """the file's points (n x 3, the file's units) in the head's frame, by a frame file's numbers."""
    P = np.asarray(points, float) * float(frame.get("scaleToMm", 1.0))
    cols = []
    for ax in frame.get("axes", ["x", "y", "z"]):
        s = -1.0 if ax.startswith("-") else 1.0
        cols.append(s * P[:, "xyz".index(ax.lstrip("-"))])
    Q = np.stack(cols, 1)
    return Q - np.array(frame.get("eyeLine", [0.0, 0.0, 0.0]), float) + np.array([0.0, depth_to_y, 0.0])


def read_mesh(path):
    """every mesh of a file (.glb, .gltf, .obj, .ply, .stl) as one list of points (world places, the file's units as
    Blender imports them) and triangles."""
    import bpy
    before = set(bpy.data.objects)
    ext = path.lower().rsplit(".", 1)[-1]
    if ext in ("glb", "gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == "obj":
        bpy.ops.wm.obj_import(filepath=path, forward_axis="Y", up_axis="Z")       # as written: no turning
    elif ext == "ply":
        bpy.ops.wm.ply_import(filepath=path, forward_axis="Y", up_axis="Z")
    elif ext == "stl":
        bpy.ops.wm.stl_import(filepath=path, forward_axis="Y", up_axis="Z")
    else:
        raise SystemExit("any_skin: no reader for ." + ext)
    P, T = [], []
    for ob in [o for o in bpy.data.objects if o not in before]:
        if ob.type == "MESH":
            base = len(P)
            M = ob.matrix_world
            P += [tuple(M @ v.co) for v in ob.data.vertices]
            ob.data.calc_loop_triangles()
            T += [tuple(base + i for i in t.vertices) for t in ob.data.loop_triangles]
    for ob in [o for o in bpy.data.objects if o not in before]:
        bpy.data.objects.remove(ob)
    return np.array(P, float), np.array(T, int)
