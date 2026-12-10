# A throwaway mesh in Blender, written nowhere: how calc_loop_triangles (the glTF exporter's source of triangles) cuts a quad.
import bpy, bmesh
def cut(points, order, label):
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in points]; bm.faces.new([vs[i] for i in order])
    me = bpy.data.meshes.new('probe'); bm.to_mesh(me); bm.free(); me.calc_loop_triangles()
    tr = [tuple(me.loops[l].vertex_index for l in t.loops) for t in me.loop_triangles]
    # bmesh keeps the points' numbers as made, so a triangle's numbers are the points' own
    diag = '0-2' if any(set(t) >= {0, 2} for t in tr) else '1-3'
    print('PROBE', label, 'named', order, 'triangles', tr, 'cut along points', diag)
flat = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)]
bent = [(0, 0, 0), (1, 0, 0.3), (1, 1, 0), (0, 1, 0.3)]         # folded along one diagonal
bent2 = [(0, 0, 0.3), (1, 0, 0), (1, 1, 0.3), (0, 1, 0)]        # folded along the other
arrow = [(0, 0, 0), (1, 0, 0), (0.2, 0.2, 0), (0, 1, 0)]        # not convex at its third point
for name, pts in (('flat', flat), ('bent', bent), ('bent the other way', bent2), ('not convex', arrow)):
    cut(pts, [0, 1, 2, 3], name); cut(pts, [1, 2, 3, 0], name)
print('PROBE version', bpy.app.version_string)
