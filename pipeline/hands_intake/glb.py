"""A GLB read and written with numpy alone (no Blender): the hands' intake (ruling B1012, 6)."""
import json, struct
import numpy as np

CT = {5120: ("i1", 1), 5121: ("u1", 1), 5122: ("i2", 2), 5123: ("u2", 2), 5125: ("u4", 4), 5126: ("f4", 4)}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
DT = {"i1": 5120, "u1": 5121, "i2": 5122, "u2": 5123, "u4": 5125, "f4": 5126}


class Glb:
    def __init__(self, path):
        b = open(path, "rb").read()
        if b[:4] != b"glTF":
            raise SystemExit(f"intake: {path} is not a GLB (binary glTF). A .gltf with loose files, an OBJ or an FBX is not taken.")
        n = struct.unpack("<I", b[12:16])[0]
        self.json = json.loads(b[20:20 + n])
        self.bin = b[20 + n + 8:] if len(b) > 20 + n else b""
        self.path = path

    def view(self, i):
        v = self.json["bufferViews"][i]
        o = v.get("byteOffset", 0)
        return self.bin[o:o + v["byteLength"]]

    def acc(self, i):
        a = self.json["accessors"][i]
        if "sparse" in a or "bufferView" not in a:
            raise SystemExit("intake: a sparse or empty accessor is not taken")
        v = self.json["bufferViews"][a["bufferView"]]
        dt, size = CT[a["componentType"]]
        nc = NC[a["type"]]
        off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        stride = v.get("byteStride", 0) or size * nc
        if stride == size * nc:
            arr = np.frombuffer(self.bin, dtype="<" + dt, count=a["count"] * nc, offset=off).reshape(a["count"], nc)
        else:
            raw = np.frombuffer(self.bin, dtype=np.uint8, count=stride * (a["count"] - 1) + size * nc, offset=off)
            idx = (np.arange(a["count"])[:, None] * stride + np.arange(size * nc)[None, :])
            arr = raw[idx].copy().view("<" + dt).reshape(a["count"], nc)
        if a.get("normalized"):
            arr = arr.astype(np.float64) / {"u1": 255.0, "u2": 65535.0, "i1": 127.0, "i2": 32767.0}[dt]
        return arr

    def node_world(self):
        """World matrix of every node (column vectors)."""
        nodes = self.json.get("nodes", [])
        parent = {}
        for i, n in enumerate(nodes):
            for c in n.get("children", []):
                parent[c] = i

        def local(n):
            if "matrix" in n:
                return np.array(n["matrix"], dtype=np.float64).reshape(4, 4).T
            t = np.array(n.get("translation", [0, 0, 0]), dtype=np.float64)
            x, y, z, w = n.get("rotation", [0, 0, 0, 1])
            s = np.array(n.get("scale", [1, 1, 1]), dtype=np.float64)
            r = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                          [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                          [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
            m = np.eye(4)
            m[:3, :3] = r * s[None, :]
            m[:3, 3] = t
            return m
        out = {}

        def world(i):
            if i not in out:
                out[i] = (world(parent[i]) @ local(nodes[i])) if i in parent else local(nodes[i])
            return out[i]
        return [world(i) for i in range(len(nodes))]


def write_glb(path, gltf, arrays, blobs):
    """gltf: the JSON with accessors that carry '_data' keys into `arrays` and images that carry '_blob' keys into
    `blobs`. Every accessor and every image gets a buffer view of its own; the buffer is written whole."""
    out = bytearray()
    views = []

    def add(raw, target=None):
        while len(out) % 4:
            out.append(0)
        v = {"buffer": 0, "byteOffset": len(out), "byteLength": len(raw)}
        if target:
            v["target"] = target
        out.extend(raw)
        views.append(v)
        return len(views) - 1
    for a in gltf["accessors"]:
        arr, target = arrays[a.pop("_data")]
        arr = np.ascontiguousarray(arr)
        a["bufferView"] = add(arr.tobytes(), target)
        a.pop("byteOffset", None)
        a["componentType"] = DT[arr.dtype.str[1:]]
        a["count"] = int(arr.shape[0])
        if a["type"] == "VEC3" and arr.dtype.kind == "f" and a.get("_minmax"):
            a["min"] = [float(v) for v in arr.min(axis=0)]
            a["max"] = [float(v) for v in arr.max(axis=0)]
        a.pop("_minmax", None)
    for im in gltf.get("images", []):
        im["bufferView"] = add(blobs[im.pop("_blob")])
        im.pop("uri", None)
    while len(out) % 4:
        out.append(0)
    gltf["bufferViews"] = views
    gltf["buffers"] = [{"byteLength": len(out)}]
    js = json.dumps(gltf, separators=(",", ":")).encode()
    js += b" " * ((4 - len(js) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(out)
    with open(path, "wb") as f:
        f.write(b"glTF" + struct.pack("<II", 2, total))
        f.write(struct.pack("<I", len(js)) + b"JSON" + js)
        f.write(struct.pack("<I", len(out)) + b"BIN\x00" + bytes(out))
    return total
