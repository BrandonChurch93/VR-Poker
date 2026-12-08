"""his_surface.py: his Tripo file's own surface, read as it came and placed in the head's frame (numpy). A module; other tools import it.

    import his_surface; Pm, T, how = his_surface.placed('donnie_head_tripo_5b6fceb5.glb', 'cut.json')

Pm are his points in mm in the frame of the head draw's own points (the scale, turn and move of cut.json, as to_his_surface.py and
tripo_cut.py place him); T his triangles; how says the file's sha256, its counts and the numbers of cut.json used. His file is only read.
"""
import hashlib, json, os, struct
import numpy as np
def placed(his, place):
    f = open(his, 'rb').read(); jl = struct.unpack('<I', f[12:16])[0]; J = json.loads(f[20:20 + jl]); B = memoryview(f)[20 + jl + 8:]
    def acc(i, dt, n):
        q = J['accessors'][i]; bv = J['bufferViews'][q['bufferView']]; o = bv.get('byteOffset', 0) + q.get('byteOffset', 0); return np.frombuffer(B, dt, q['count'] * n, o).reshape(-1, n)
    p = J['meshes'][0]['primitives'][0]; P = acc(p['attributes']['POSITION'], '<f4', 3).astype(np.float64); T = acc(p['indices'], {5125: '<u4', 5123: '<u2'}[J['accessors'][p['indices']]['componentType']], 1).reshape(-1, 3).astype(np.int64)
    c = json.load(open(place)); roll = np.radians(c['rollDeg']); yaw = np.radians(c['yawDeg']); cr_, sr_ = np.cos(-roll), np.sin(-roll); cy_, sy_ = np.cos(yaw), np.sin(yaw)
    Rm = np.array([[cy_, 0, sy_], [0, 1, 0], [-sy_, 0, cy_]]) @ np.array([[cr_, -sr_, 0], [sr_, cr_, 0], [0, 0, 1]]); Pm = ((P - np.array(c['originInTheFilesUnits'])) @ Rm.T) * c['mmAUnit']; Pm[:, 2] += c['irisFrontMm']
    return Pm, T, dict(file=os.path.basename(his), sha256=hashlib.sha256(f).hexdigest(), points=int(len(P)), triangles=int(len(T)), placedBy={k: c[k] for k in ('mmAUnit', 'rollDeg', 'yawDeg', 'originInTheFilesUnits', 'irisFrontMm')})
