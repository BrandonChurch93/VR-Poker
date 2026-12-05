"""Plain reading and writing of .glb files with numpy: no Blender, nothing re-sampled.

Used so that the skeleton, the inverse bind matrices, the named points and every performance of the
current body's file are carried into a trial file byte for byte; only meshes are taken out and put in.
All positions here are in the glb's own frame: +x his own left, +y up, +z the way he faces, metres.
"""
import json, struct, hashlib
import numpy as np

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}

class Glb:
    def __init__(self, path):
        b = open(path, "rb").read()
        assert b[:4] == b"glTF", path
        n = struct.unpack("<I", b[12:16])[0]
        self.j = json.loads(b[20:20 + n])
        o = 20 + n
        m = struct.unpack("<I", b[o:o + 4])[0]
        self.bin = bytearray(b[o + 8:o + 8 + m])
        self.path = path

    def acc(self, i):
        a = self.j["accessors"][i]; bv = self.j["bufferViews"][a["bufferView"]]
        dt = np.dtype(CT[a["componentType"]]); nc = NC[a["type"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0); stride = bv.get("byteStride", 0)
        if stride and stride != dt.itemsize * nc:
            raw = np.frombuffer(self.bin, np.uint8, count=stride * (a["count"] - 1) + dt.itemsize * nc, offset=off)
            idx = (np.arange(a["count"])[:, None] * stride + np.arange(dt.itemsize * nc)[None]).ravel()
            arr = np.frombuffer(raw[idx].tobytes(), dt)
        else:
            arr = np.frombuffer(self.bin, dt, count=a["count"] * nc, offset=off)
        arr = arr.reshape(a["count"], nc) if nc > 1 else arr.copy()
        if a.get("normalized"):
            arr = arr.astype(np.float32) / {5121: 255.0, 5123: 65535.0}[a["componentType"]]
        return np.array(arr)

    def node_index(self, name):
        return next(i for i, n in enumerate(self.j["nodes"]) if n.get("name") == name)

    def local(self, i):
        n = self.j["nodes"][i]
        if "matrix" in n: return np.array(n["matrix"], float).reshape(4, 4).T
        T = np.eye(4); T[:3, 3] = n.get("translation", [0, 0, 0])
        x, y, z, w = n.get("rotation", [0, 0, 0, 1])
        R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        S = np.diag(n.get("scale", [1, 1, 1]))
        T[:3, :3] = R @ S
        return T

    def parents(self):
        p = {}
        for i, n in enumerate(self.j["nodes"]):
            for c in n.get("children", []): p[c] = i
        return p

    def world(self, i, _p=None):
        p = _p or self.parents(); M = self.local(i)
        while i in p:
            i = p[i]; M = self.local(i) @ M
        return M

    def skeleton(self):
        """names, parent index (in the joint list, -1 none), rest world matrices, inverse bind matrices"""
        s = self.j["skins"][0]; js = s["joints"]; p = self.parents()
        names = [self.j["nodes"][i]["name"] for i in js]
        par = [js.index(p[i]) if p.get(i) in js else -1 for i in js]
        W = np.array([self.world(i, p) for i in js])
        ibm = self.acc(s["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)
        return names, par, W, ibm

    def mesh_nodes(self):
        return [(i, n) for i, n in enumerate(self.j["nodes"]) if "mesh" in n]

    def mesh_arrays(self, node_i):
        """positions, normals, faces, joints, weights, uv of a mesh node (all primitives joined)"""
        m = self.j["meshes"][self.j["nodes"][node_i]["mesh"]]
        P = []; N = []; F = []; J = []; Wt = []; UV = []; base = 0
        for pr in m["primitives"]:
            a = pr["attributes"]; p = self.acc(a["POSITION"]).astype(float); P.append(p)
            N.append(self.acc(a["NORMAL"]).astype(float) if "NORMAL" in a else np.zeros_like(p))
            f = self.acc(pr["indices"]).astype(np.int64).reshape(-1, 3) if "indices" in pr else np.arange(len(p)).reshape(-1, 3)
            F.append(f + base); base += len(p)
            J.append(self.acc(a["JOINTS_0"]).astype(np.int64) if "JOINTS_0" in a else np.zeros((len(p), 4), np.int64))
            Wt.append(self.acc(a["WEIGHTS_0"]).astype(float) if "WEIGHTS_0" in a else np.zeros((len(p), 4)))
            UV.append(self.acc(a["TEXCOORD_0"]).astype(float) if "TEXCOORD_0" in a else np.zeros((len(p), 2)))
        return np.concatenate(P), np.concatenate(N), np.concatenate(F), np.concatenate(J), np.concatenate(Wt), np.concatenate(UV)

    # ---- writing ----
    def _add_view(self, data, target=None):
        while len(self.bin) % 4: self.bin.append(0)
        off = len(self.bin); self.bin.extend(data)
        bv = {"buffer": 0, "byteOffset": off, "byteLength": len(data)}
        if target: bv["target"] = target
        self.j["bufferViews"].append(bv); return len(self.j["bufferViews"]) - 1

    def add_accessor(self, arr, ctype, atype, target=None, minmax=False, normalized=False):
        arr = np.ascontiguousarray(arr.astype(CT[ctype]))
        bv = self._add_view(arr.tobytes(), target)
        a = {"bufferView": bv, "componentType": ctype, "count": int(arr.shape[0]), "type": atype}
        if normalized: a["normalized"] = True
        if minmax:
            a["min"] = [float(x) for x in np.atleast_1d(arr.min(0))]; a["max"] = [float(x) for x in np.atleast_1d(arr.max(0))]
        self.j["accessors"].append(a); return len(self.j["accessors"]) - 1

    def add_image(self, data, mime, name):
        bv = self._add_view(data)
        self.j.setdefault("images", []).append({"bufferView": bv, "mimeType": mime, "name": name})
        self.j.setdefault("samplers", []).append({"magFilter": 9729, "minFilter": 9987, "wrapS": 33071, "wrapT": 33071})
        self.j.setdefault("textures", []).append({"source": len(self.j["images"]) - 1, "sampler": len(self.j["samplers"]) - 1})
        return len(self.j["textures"]) - 1

    def remove_mesh_nodes(self, names):
        """Takes mesh nodes out of the scene graph. Their data stays unreferenced until compact()."""
        drop = {i for i, n in enumerate(self.j["nodes"]) if n.get("name") in names and "mesh" in n}
        for n in self.j["nodes"]:
            if "children" in n:
                n["children"] = [c for c in n["children"] if c not in drop]
                if not n["children"]: del n["children"]
        for s in self.j["scenes"]: s["nodes"] = [c for c in s["nodes"] if c not in drop]
        for i in drop:
            nd = self.j["nodes"][i]; nd.pop("mesh", None); nd.pop("skin", None); nd["name"] = "removed." + nd["name"]
        return drop

    def keep_faces(self, node_i, mask):
        """Leaves only the triangles of a mesh node where `mask` (in mesh_arrays' order) is true: new index lists, the
        points stay. The old index data is dropped by compact()."""
        m = self.j["meshes"][self.j["nodes"][node_i]["mesh"]]; o = 0
        for pr in m["primitives"]:
            f = self.acc(pr["indices"]).astype(np.int64).reshape(-1, 3); k = mask[o:o + len(f)]; o += len(f)
            if k.all(): continue
            pr["indices"] = self.add_accessor(f[k].reshape(-1), 5125, "SCALAR", target=34963)
        assert o == len(mask)

    def compact(self):
        """Rebuilds the file without nodes, meshes, materials, accessors and bytes nothing points at. Order kept."""
        j = self.j
        # nodes in use: reachable from scenes, joints, skeleton roots, animation targets
        keep = set(); stack = [c for s in j["scenes"] for c in s["nodes"]]
        while stack:
            i = stack.pop()
            if i in keep: continue
            keep.add(i); stack.extend(j["nodes"][i].get("children", []))
        nmap = {}; nodes = []
        for i, n in enumerate(j["nodes"]):
            if i in keep: nmap[i] = len(nodes); nodes.append(n)
        for n in nodes:
            if "children" in n: n["children"] = [nmap[c] for c in n["children"]]
        for s in j["scenes"]: s["nodes"] = [nmap[c] for c in s["nodes"]]
        for s in j.get("skins", []):
            s["joints"] = [nmap[c] for c in s["joints"]]
            if "skeleton" in s: s["skeleton"] = nmap[s["skeleton"]]
        for a in j.get("animations", []):
            for c in a["channels"]: c["target"]["node"] = nmap[c["target"]["node"]]
        j["nodes"] = nodes
        # meshes
        mm = {}; meshes = []
        for n in nodes:
            if "mesh" in n:
                if n["mesh"] not in mm: mm[n["mesh"]] = len(meshes); meshes.append(j["meshes"][n["mesh"]])
                n["mesh"] = mm[n["mesh"]]
        j["meshes"] = meshes
        # materials
        mt = {}; mats = []
        for m in meshes:
            for p in m["primitives"]:
                if "material" in p:
                    if p["material"] not in mt: mt[p["material"]] = len(mats); mats.append(j["materials"][p["material"]])
                    p["material"] = mt[p["material"]]
        j["materials"] = mats
        # accessors
        used = []
        def use(i):
            if i not in used: used.append(i)
        for s in j.get("skins", []):
            if "inverseBindMatrices" in s: use(s["inverseBindMatrices"])
        for m in meshes:
            for p in m["primitives"]:
                for v in p["attributes"].values(): use(v)
                if "indices" in p: use(p["indices"])
                for t in p.get("targets", []):
                    for v in t.values(): use(v)
        for a in j.get("animations", []):
            for s in a["samplers"]: use(s["input"]); use(s["output"])
        used.sort(); am = {o: n for n, o in enumerate(used)}
        accs = [j["accessors"][i] for i in used]
        for s in j.get("skins", []):
            if "inverseBindMatrices" in s: s["inverseBindMatrices"] = am[s["inverseBindMatrices"]]
        for m in meshes:
            for p in m["primitives"]:
                p["attributes"] = {k: am[v] for k, v in p["attributes"].items()}
                if "indices" in p: p["indices"] = am[p["indices"]]
                for t in p.get("targets", []):
                    for k in list(t): t[k] = am[t[k]]
        for a in j.get("animations", []):
            for s in a["samplers"]: s["input"] = am[s["input"]]; s["output"] = am[s["output"]]
        j["accessors"] = accs
        # buffer views
        bvu = []
        for a in accs:
            if a["bufferView"] not in bvu: bvu.append(a["bufferView"])
        for im in j.get("images", []):
            if "bufferView" in im and im["bufferView"] not in bvu: bvu.append(im["bufferView"])
        bvu.sort(); bm = {}; newbin = bytearray(); bvs = []
        for o in bvu:
            bv = dict(j["bufferViews"][o]); off = bv.get("byteOffset", 0)
            while len(newbin) % 4: newbin.append(0)
            data = self.bin[off:off + bv["byteLength"]]; bv["byteOffset"] = len(newbin); newbin.extend(data)
            bm[o] = len(bvs); bvs.append(bv)
        for a in accs: a["bufferView"] = bm[a["bufferView"]]
        for im in j.get("images", []):
            if "bufferView" in im: im["bufferView"] = bm[im["bufferView"]]
        j["bufferViews"] = bvs; self.bin = newbin

    def save(self, path):
        while len(self.bin) % 4: self.bin.append(0)
        self.j["buffers"] = [{"byteLength": len(self.bin)}]
        js = json.dumps(self.j, separators=(",", ":")).encode()
        while len(js) % 4: js += b" "
        total = 12 + 8 + len(js) + 8 + len(self.bin)
        with open(path, "wb") as f:
            f.write(b"glTF" + struct.pack("<II", 2, total)); f.write(struct.pack("<I", len(js)) + b"JSON" + js)
            f.write(struct.pack("<I", len(self.bin)) + b"BIN\x00" + bytes(self.bin))
        return hashlib.sha256(open(path, "rb").read()).hexdigest()

    def animation_digest(self):
        """One sha256 over every performance: names, channel targets by node name, paths, interpolation, key times and values."""
        h = hashlib.sha256()
        for a in self.j.get("animations", []):
            h.update(a.get("name", "").encode())
            for c in a["channels"]:
                s = a["samplers"][c["sampler"]]
                h.update(self.j["nodes"][c["target"]["node"]]["name"].encode()); h.update(c["target"]["path"].encode()); h.update(s.get("interpolation", "LINEAR").encode())
                h.update(self.acc(s["input"]).tobytes()); h.update(self.acc(s["output"]).tobytes())
        return h.hexdigest()

    def skeleton_digest(self):
        names, par, W, ibm = self.skeleton(); h = hashlib.sha256()
        h.update(" ".join(names).encode()); h.update(np.array(par).tobytes()); h.update(np.round(W, 6).tobytes()); h.update(np.round(ibm, 6).tobytes())
        for nm in sorted(n.get("name", "") for n in self.j["nodes"] if "mesh" not in n and "children" not in n):
            i = self.node_index(nm); h.update(nm.encode()); h.update(np.round(self.world(i), 6).tobytes())
        return h.hexdigest()
