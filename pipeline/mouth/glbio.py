# Reading and writing the head's draw inside a .glb with numpy alone: every other byte of the file is kept as it is.
import json, struct
import numpy as np

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def load(path):
    b = open(path, "rb").read()
    assert b[:4] == b"glTF", path
    off, js, bin_ = 12, None, b""
    while off < len(b):
        l, t = struct.unpack("<II", b[off:off + 8]); d = b[off + 8:off + 8 + l]; off += 8 + l
        if t == 0x4E4F534A:
            js = json.loads(d)
        else:
            bin_ = d
    return js, bin_


def acc(g, bin_, i):
    a = g["accessors"][i]; dt = np.dtype(CT[a["componentType"]]); n = NC[a["type"]]; cnt = a["count"]
    if "bufferView" in a:
        bv = g["bufferViews"][a["bufferView"]]; o = bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride", 0)
        if st and st != dt.itemsize * n:
            raw = np.frombuffer(bin_, dtype=np.uint8, count=st * (cnt - 1) + dt.itemsize * n, offset=o)
            arr = np.stack([np.frombuffer(raw[k * st:k * st + dt.itemsize * n].tobytes(), dtype=dt) for k in range(cnt)])
        else:
            arr = np.frombuffer(bin_, dtype=dt, count=cnt * n, offset=o).reshape(cnt, n).copy()
    else:
        arr = np.zeros((cnt, n), dtype=dt)
    if "sparse" in a:
        s = a["sparse"]; bi = g["bufferViews"][s["indices"]["bufferView"]]
        idx = np.frombuffer(bin_, dtype=CT[s["indices"]["componentType"]], count=s["count"], offset=bi.get("byteOffset", 0) + s["indices"].get("byteOffset", 0))
        bvv = g["bufferViews"][s["values"]["bufferView"]]
        val = np.frombuffer(bin_, dtype=dt, count=s["count"] * n, offset=bvv.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, n)
        arr[idx] = val
    return arr


def as_float(g, i, arr):
    a = g["accessors"][i]
    if a.get("normalized"):
        return arr.astype(np.float64) / float(np.iinfo(CT[a["componentType"]]).max)
    return arr.astype(np.float64)


def shape_normal(g, bin_, i):
    """A shape's NORMAL rows as the numbers the file says: a float is itself; a normalized whole number is c over its
    type's greatest and, where the type is signed, not less than -1 (the glTF reading of a normalized signed number).
    A file whose rows are floats is read byte for byte as before this function stood."""
    a = g["accessors"][i]; arr = acc(g, bin_, i)
    if a.get("normalized"):
        v = as_float(g, i, arr)
        return np.maximum(v, -1.0) if np.iinfo(CT[a["componentType"]]).min < 0 else v
    return arr.astype(np.float64)


def node_of(g, name):
    for i, n in enumerate(g["nodes"]):
        if n.get("name") == name:
            return i, n
    return None, None


def read_draw(g, bin_, node_name):
    """One node's first primitive, every attribute as floats, the shapes dense."""
    _, node = node_of(g, node_name)
    mesh = g["meshes"][node["mesh"]]; prim = mesh["primitives"][0]
    d = {"attrs": {k: as_float(g, v, acc(g, bin_, v)) for k, v in prim["attributes"].items()},
         "idx": acc(g, bin_, prim["indices"]).reshape(-1, 3).astype(np.int64),
         "names": list(mesh.get("extras", {}).get("targetNames", [])),
         "targets": [acc(g, bin_, t["POSITION"]).astype(np.float64) for t in prim.get("targets", [])],
         "targetKeys": sorted({k for t in prim.get("targets", []) for k in t}),
         "targetNormals": [shape_normal(g, bin_, t["NORMAL"]) if "NORMAL" in t else None for t in prim.get("targets", [])],
         "mesh": mesh, "prim": prim, "node": node}
    return d


def image_bytes(g, bin_, image_index):
    im = g["images"][image_index]; bv = g["bufferViews"][im["bufferView"]]
    o = bv.get("byteOffset", 0)
    return bin_[o:o + bv["byteLength"]]


def drop_nodes(g, rw, names):
    """Takes whole draws out of the file: the named nodes, their meshes where no other node uses them, and the
    materials nothing uses after that. Returns {node's name: triangles}."""
    out = {}
    if not names:
        return out
    gone = [i for i, n in enumerate(g["nodes"]) if n.get("name") in names]
    meshes = set()
    for i in gone:
        n = g["nodes"][i]
        assert not n.get("children"), f"{n.get('name')} has children"
        if "mesh" in n:
            meshes.add(n["mesh"])
            out[n["name"]] = sum(g["accessors"][p["indices"]]["count"] // 3 for p in g["meshes"][n["mesh"]]["primitives"])
    assert not g.get("skins") and not g.get("animations"), "a file with skins or animations is not handled"
    keep = [i for i in range(len(g["nodes"])) if i not in gone]; nmap = {o: k for k, o in enumerate(keep)}
    g["nodes"] = [g["nodes"][i] for i in keep]
    for n in g["nodes"]:
        if "children" in n:
            n["children"] = [nmap[c] for c in n["children"] if c in nmap]
    for sc in g.get("scenes", []):
        sc["nodes"] = [nmap[c] for c in sc["nodes"] if c in nmap]
    meshes -= {n["mesh"] for n in g["nodes"] if "mesh" in n}
    for mi in meshes:
        for p in g["meshes"][mi]["primitives"]:
            rw.drop_prim(p)
    keepm = [i for i in range(len(g["meshes"])) if i not in meshes]; mmap = {o: k for k, o in enumerate(keepm)}
    g["meshes"] = [g["meshes"][i] for i in keepm]
    for n in g["nodes"]:
        if "mesh" in n:
            n["mesh"] = mmap[n["mesh"]]
    used = {p["material"] for m in g["meshes"] for p in m["primitives"] if "material" in p}
    keepmat = [i for i in range(len(g.get("materials", []))) if i in used]; matmap = {o: k for k, o in enumerate(keepmat)}
    g["materials"] = [g["materials"][i] for i in keepmat]
    for m in g["meshes"]:
        for p in m["primitives"]:
            if "material" in p:
                p["material"] = matmap[p["material"]]
    return out


class Rewriter:
    """Takes accessors out of a file and puts new ones in, then writes the .glb with its buffer packed again."""

    def __init__(self, g, bin_):
        self.g, self.bin = g, bin_
        self.new_views = []  # (bytes, target)
        self.drop = set()

    def drop_prim(self, prim):
        for v in prim["attributes"].values():
            self.drop.add(v)
        if "indices" in prim:
            self.drop.add(prim["indices"])
        for t in prim.get("targets", []):
            for v in t.values():
                self.drop.add(v)

    def _view(self, data, target=None):
        self.new_views.append((data, target))
        return ("new", len(self.new_views) - 1)

    def add(self, arr, type_, ctype, normalized=False, target=None, minmax=False):
        arr = np.asarray(arr)
        if normalized:
            out = np.clip(np.round(arr * np.iinfo(CT[ctype]).max), 0, np.iinfo(CT[ctype]).max).astype(CT[ctype])
        else:
            out = arr.astype(CT[ctype])
        a = {"bufferView": self._view(out.tobytes(), target), "componentType": ctype, "count": int(len(out)), "type": type_}
        if normalized:
            a["normalized"] = True
        if minmax:
            o2 = out.reshape(len(out), -1)
            a["min"] = [float(x) for x in o2.min(0)]; a["max"] = [float(x) for x in o2.max(0)]
        self.g["accessors"].append(a)
        return len(self.g["accessors"]) - 1

    def add_shape(self, delta):
        """A shape's steps: stored sparsely when most points do not move."""
        delta = np.asarray(delta, dtype=np.float32)
        n = len(delta)
        nz = np.nonzero(np.abs(delta).max(1) > 1e-9)[0]
        a = {"componentType": 5126, "count": int(n), "type": "VEC3", "min": [float(x) for x in delta.min(0)], "max": [float(x) for x in delta.max(0)]}
        if len(nz) == 0:
            nz = np.array([0])
        it = 5123 if n <= 65535 else 5125
        if len(nz) * (12 + (2 if it == 5123 else 4)) < n * 12:   # sparse wherever it is the smaller in bytes
            a["sparse"] = {"count": int(len(nz)), "indices": {"bufferView": self._view(nz.astype(CT[it]).tobytes()), "componentType": it},
                           "values": {"bufferView": self._view(delta[nz].tobytes())}}
        else:
            a["bufferView"] = self._view(delta.tobytes())
        self.g["accessors"].append(a)
        return len(self.g["accessors"]) - 1

    def write(self, path):
        g = self.g
        # which old accessors and views stay
        keep_acc = [i for i in range(len(g["accessors"])) if i not in self.drop]
        acc_map = {old: new for new, old in enumerate(keep_acc)}
        used_views = set()
        for i in keep_acc:
            a = g["accessors"][i]
            if isinstance(a.get("bufferView"), int):
                used_views.add(a["bufferView"])
            if "sparse" in a:
                for k in ("indices", "values"):
                    if isinstance(a["sparse"][k]["bufferView"], int):
                        used_views.add(a["sparse"][k]["bufferView"])
        for im in g.get("images", []):
            if "bufferView" in im:
                used_views.add(im["bufferView"])
        old_views = g.get("bufferViews", [])
        keep_views = [i for i in range(len(old_views)) if i in used_views]
        view_map = {old: new for new, old in enumerate(keep_views)}
        blob = bytearray(); views = []
        for i in keep_views:
            bv = dict(old_views[i]); o = bv.get("byteOffset", 0)
            while len(blob) % 4:
                blob.append(0)
            start = len(blob); blob += self.bin[o:o + bv["byteLength"]]
            bv["byteOffset"] = start; bv["buffer"] = 0; views.append(bv)
        new_map = {}
        for k, (data, target) in enumerate(self.new_views):
            while len(blob) % 4:
                blob.append(0)
            bv = {"buffer": 0, "byteOffset": len(blob), "byteLength": len(data)}
            if target:
                bv["target"] = target
            blob += data; new_map[k] = len(views); views.append(bv)
        fix = lambda v: new_map[v[1]] if isinstance(v, tuple) else view_map[v]
        accs = []
        for i in keep_acc:
            a = g["accessors"][i]
            if "bufferView" in a:
                a["bufferView"] = fix(a["bufferView"])
            if "sparse" in a:
                for k in ("indices", "values"):
                    a["sparse"][k]["bufferView"] = fix(a["sparse"][k]["bufferView"])
            accs.append(a)
        for m in g["meshes"]:
            for p in m["primitives"]:
                p["attributes"] = {k: acc_map[v] for k, v in p["attributes"].items()}
                if "indices" in p:
                    p["indices"] = acc_map[p["indices"]]
                if "targets" in p:
                    p["targets"] = [{k: acc_map[v] for k, v in t.items()} for t in p["targets"]]
        for s in g.get("skins", []):
            if "inverseBindMatrices" in s:
                s["inverseBindMatrices"] = acc_map[s["inverseBindMatrices"]]
        for an in g.get("animations", []):
            for s in an["samplers"]:
                s["input"] = acc_map[s["input"]]; s["output"] = acc_map[s["output"]]
        for im in g.get("images", []):
            if "bufferView" in im:
                im["bufferView"] = view_map[im["bufferView"]]
        g["accessors"] = accs; g["bufferViews"] = views
        while len(blob) % 4:
            blob.append(0)
        g["buffers"] = [{"byteLength": len(blob)}]
        js = json.dumps(g, separators=(",", ":")).encode("utf8")
        while len(js) % 4:
            js += b" "
        total = 12 + 8 + len(js) + 8 + len(blob)
        with open(path, "wb") as fh:
            fh.write(b"glTF" + struct.pack("<II", 2, total))
            fh.write(struct.pack("<II", len(js), 0x4E4F534A) + js)
            fh.write(struct.pack("<II", len(blob), 0x004E4942) + bytes(blob))
        return total
