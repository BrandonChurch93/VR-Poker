"""Sal-only B16468. Run from repo root with python3 -B tests/B16468/replay.py.

No writes, network, temporary files, checkout, or target-derived byte patches.
See README for trial provenance, the 8177d229 recipe, and inferred rules.
"""
import hashlib
import io
import json
import os
from pathlib import Path
import struct
import subprocess
import sys

import numpy as np
import PIL
from PIL import Image, features


BASE = "b05ea3a0a651027557329e3254484068d68bddc0"
RECORD = "b11abf53ce6f45e3668b23f9dbcd37a4774f9a56"
BEFORE = "7396dda57a3dfc869c8a2149048277dad556570c"
MOUTH = "a523cca8ba4c20284e2ed9b0b15af14337408967"
NORMAL = "915682a6879611a788a79f7b76da99b3a8fa4624"  # 8739fea96
FLAP = ("dd1b3f4bb5bc5631f4d8c229f62a1d69e22e6024",  # ca90e5df
        "b59334b237ed18fcf7521fc79da5e8e2dc231a6a")  # b7e730e8
LIDS = ("a951a97bda5ea38369792f477a62746b97e8bd9a",  # 12462df0
        "21dcf49bb1c11836741f71a9f91299fc03e590cf")  # 28222294
JAW, UPPER = "jawOpen", "sal_laughUpperLip"
DTYPE = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def git(*args):
    return subprocess.check_output(["git", "--no-lazy-fetch", *args],
                                   env=dict(os.environ, GIT_NO_LAZY_FETCH="1"))


def blob(oid):
    data = git("cat-file", "blob", oid)
    header = f"blob {len(data)}\0".encode()
    require(hashlib.sha1(header + data).hexdigest() == oid, f"bad blob {oid}")
    return data


def path(tier):
    return f"public/assets/men/sal-head.{tier}.glb"


def at(commit, tier):
    return git("rev-parse", "--verify", f"{commit}:{path(tier)}").decode().strip()


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def pad(raw, char=b"\0"):
    return raw + char * (-len(raw) % 4)


class Head:
    """Small reader for just the packed GLB layout used by these Sal blobs."""
    def __init__(self, raw):
        magic, version, size, n, tag = struct.unpack_from("<4sIII4s", raw)
        require((magic, version, size, tag) == (b"glTF", 2, len(raw), b"JSON"), "GLB")
        self.g = json.loads(raw[20:20+n])
        self.b = bytearray(raw[28+n:])
        require(struct.unpack_from("<I4s", raw, 20+n) == (len(self.b), b"BIN\0"), "BIN")
        mesh, = [m for m in self.g["meshes"] if JAW in m.get("extras", {}).get("targetNames", [])]
        p = mesh["primitives"][0]
        self.targets = dict(zip(mesh["extras"]["targetNames"], p["targets"], strict=True))
        self.pos, self.uv, self.part = (self.read(p["attributes"][key])
                                       for key in ("POSITION", "TEXCOORD_0", "_PART"))
        self.skin = self.part.ravel() == 0

    def pack(self):
        binary = pad(bytes(self.b))
        self.g["buffers"][0]["byteLength"] = len(binary)
        meta = pad(json.dumps(self.g, separators=(",", ":")).encode(), b" ")
        return (struct.pack("<4sIII4s", b"glTF", 2, 28+len(meta)+len(binary), len(meta), b"JSON")
                + meta + struct.pack("<I4s", len(binary), b"BIN\0") + binary)

    def view(self, entry):
        return self.g["bufferViews"][entry["bufferView"]]

    def array(self, entry, dtype, count, width):
        v = self.view(entry)
        stride = width * np.dtype(dtype).itemsize
        require(v.get("byteStride", stride) == stride, "unexpected interleave")
        start = v.get("byteOffset", 0) + entry.get("byteOffset", 0)
        return np.frombuffer(self.b, dtype=dtype, count=count*width, offset=start).copy().reshape(count, width)

    def indices(self, sp):
        i = sp["indices"]
        return self.array(i, DTYPE[i["componentType"]], sp["count"], 1).ravel()

    def read(self, index):
        a = self.g["accessors"][index]
        width = {"SCALAR": 1, "VEC2": 2, "VEC3": 3}[a["type"]]
        dtype = DTYPE[a["componentType"]]
        if "bufferView" in a:
            require("sparse" not in a, "mixed accessor")
            return self.array(a, dtype, a["count"], width)
        out = np.zeros((a["count"], width), dtype=dtype)
        s = a["sparse"]
        out[self.indices(s)] = self.array(s["values"], dtype, s["count"], width)
        return out

    def shape(self, name):
        return self.read(self.targets[name]["POSITION"])

    def accessor(self, name):
        return self.g["accessors"][self.targets[name]["POSITION"]]

    def repack(self, drop, replacements):
        """Visit original views in order, remap links, preserving unmodified bytes."""
        old = self.g["bufferViews"]
        remap, packed, views = {}, bytearray(), []
        for i, v in enumerate(old):
            if i in drop:
                continue
            start = v.get("byteOffset", 0)
            data = replacements.get(i, self.b[start:start+v["byteLength"]])
            remap[i] = len(views)
            views.append(dict(v, byteOffset=len(packed), byteLength=len(data)))
            packed.extend(pad(data))
        for entry in self.g["images"] + self.g["accessors"]:
            if "bufferView" in entry:
                entry["bufferView"] = remap[entry["bufferView"]]
            if "sparse" in entry:
                for key in ("indices", "values"):
                    obj = entry["sparse"][key]
                    obj["bufferView"] = remap[obj["bufferView"]]
        self.g["bufferViews"], self.b = views, packed

    def append(self, array):
        views = self.g["bufferViews"]
        views.append(dict(buffer=0, byteOffset=len(self.b), byteLength=array.nbytes))
        self.b.extend(pad(array.tobytes()))
        return len(views)-1

    def sparse_pair(self, shapes, compact):
        # B4448 removes old views and rebuilds with uint32. B5030 retains
        # old unreferenced views and appends new uint16 sparse pairs.
        if compact:
            drop = set()
            for name in shapes:
                s = self.accessor(name).pop("sparse")
                drop.update(s[k]["bufferView"] for k in ("indices", "values"))
            self.repack(drop, {})
        kind = 5125 if compact else 5123
        for name, arr in shapes.items():
            a = self.accessor(name)
            idx = np.flatnonzero(np.linalg.norm(arr, axis=1) > 1e-8).astype(DTYPE[kind])
            a["min"], a["max"] = arr.min(0).tolist(), arr.max(0).tolist()
            a["sparse"] = dict(count=len(idx),
                               indices=dict(bufferView=self.append(idx), componentType=kind),
                               values=dict(bufferView=self.append(arr[idx])))

    def image(self, name):
        i, = [im["bufferView"] for im in self.g["images"] if im.get("name") == name]
        v = self.g["bufferViews"][i]
        off = v["byteOffset"]
        raw = self.b[off:off+v["byteLength"]]
        return i, np.array(Image.open(io.BytesIO(raw)).convert("RGB"))


def carry(head, trial, counts):
    """Read two independent pre-landing trial snapshots, never a landed target."""
    before, after = [Head(blob(oid)) for oid in trial]
    require(np.array_equal(before.pos, after.pos) and np.array_equal(before.uv, after.uv)
            and np.array_equal(before.skin, after.skin), "trial topology drift")
    out = {}
    for name, count in counts.items():
        src, edited, dst = before.shape(name), after.shape(name), head.shape(name)
        rows = np.flatnonzero(np.any(src != edited, axis=1))
        require(len(rows) == count and after.skin[rows].all(), f"invalid trial {name}")
        seen = set()
        for i in rows:
            # 8177d229's rest/UV scoring, strengthened to require exact rest.
            match = np.flatnonzero(head.skin & (head.pos == after.pos[i]).all(axis=1))
            require(len(match), f"missing {name} rest vertex {i}")
            dist = np.linalg.norm(head.uv[match] - after.uv[i], axis=1)
            k = match[np.argmin(dist)]
            require(k not in seen and (dist == dist.min()).sum() == 1, f"ambiguous {name} {i}")
            seen.add(k)
            dst[k] = edited[i]
        require(np.any(dst != head.shape(name), axis=1).sum() == count, f"carry count {name}")
        print("carry", trial[1][:8], name, len(seen), "exact-rest skin vertices")
        out[name] = dst
    return out


def flap(h):
    h.sparse_pair(carry(h, FLAP, {JAW: 14, UPPER: 19}), compact=True)


def lids(h):
    for name, arr in carry(h, LIDS, {"mouthSmileLeft": 107, "mouthSmileRight": 109}).items():
        s = h.accessor(name)["sparse"]
        v = h.view(s["values"])
        data = arr[h.indices(s)].tobytes()
        require(len(data) == v["byteLength"], "sparse lid size")
        off = v["byteOffset"]
        h.b[off:off+len(data)] = data
        require(np.array_equal(arr, h.shape(name)), "lid outside original sparse support")


def align(h, film):
    # B5030: upper-only film neighbors. Windows from the flap test;
    # inferred positive thresholds in mm; not a table of changed vertices.
    jaw, up = h.shape(JAW), h.shape(UPPER)
    fj, fu = film.shape(JAW), film.shape(UPPER)
    pool = np.flatnonzero(film.skin & (fj[:, 1] > -0.005))
    x, y, z = (1000*h.pos).T
    lip = h.skin & (x >= -26) & (x <= 22) & (y >= -74) & (y <= -64) & (z >= 45)
    mouth = h.skin & (abs(x) <= 28) & (y >= -82) & (y <= -64) & (z >= 44)
    for i in np.flatnonzero(lip | (mouth & (up[:, 1] > 0))):
        k = pool[np.argmin(np.linalg.norm(film.pos[pool] - h.pos[i], axis=1))]
        if lip[i] and fj[k, 1] - jaw[i, 1] > 0.0005:
            jaw[i] = fj[k]
        if mouth[i] and up[i, 1] > 0 and fu[k, 1] - up[i, 1] > 0.0003:
            up[i] = fu[k]
    pair = {JAW: jaw, UPPER: up}
    counts = [int(np.any(arr != h.shape(n), axis=1).sum()) for n, arr in pair.items()]
    print("upper-only jaw/laugh counts", counts)
    require(counts == [26, 4], "B5030 selection")
    h.sparse_pair(pair, compact=False)


def encode(rgb, **kw):
    out = io.BytesIO()
    Image.fromarray(rgb).save(out, **kw)
    return out.getvalue()


def normal(h):
    name = "sal_normal_film"
    idx, rgb = h.image(name)
    _, donor = Head(blob(NORMAL)).image(name)
    box = np.s_[102:108, 693:698]
    changed = np.any(rgb[box] != donor[box], axis=2).sum()
    require(changed == 29, f"normal donor {changed}")
    rgb[box] = donor[box]
    jpg = encode(rgb, format="JPEG", quality=91, subsampling=0)
    print("normal", changed, "texels; JPEG", len(jpg))
    h.repack(set(), {idx: jpg})


def brow(h, tier):
    # 8177d229: half-open ROI, initial luminance, sequential 7x7 ring
    # medians, and first optimized JPEG that fits. Rough uses literal paint.
    idx, rgb = h.image("sal_mended_albedo_" + tier)
    view = h.g["bufferViews"][idx]
    off, size = view["byteOffset"], view["byteLength"]
    if tier == "film":
        def lum(a):
            return .2126*a[..., 0] + .7152*a[..., 1] + .0722*a[..., 2]
        base = lum(rgb)
        count = 0
        for v in range(396, 412):
            for u in range(500, 518):
                if base[v, u] < 103:
                    ring = rgb[v-3:v+4, u-3:u+4].reshape(-1, 3)
                    good = ring[lum(ring) >= 106]
                    if len(good):
                        rgb[v, u] = np.median(good, axis=0).astype(np.uint8)
                        count += 1
        require(count == 60, f"film brow count {count}")
        for quality in range(96, 85, -1):
            for sub in (0, 1, 2):
                data = encode(rgb, format="JPEG", quality=quality, subsampling=sub, optimize=True)
                if len(data) <= size:
                    break
            if len(data) <= size:
                break
        print("film brow", count, "texels; JPEG q/sub/bytes", quality, sub, len(data))
    else:
        rgb[136, 118:120] = rgb[137, 118:121] = [189, 116, 106]
        data = encode(rgb, format="PNG", optimize=True, compress_level=9)
        print("rough brow 5 texels; PNG", len(data))
    require(len(data) <= size, "albedo does not fit")
    h.b[off:off+size] = data.ljust(size, b"\0")
    view["byteLength"] = len(data)


def main():
    print("base", BASE, "Python", sys.version.split()[0], "numpy", np.__version__,
          "Pillow", PIL.__version__, "libjpeg-turbo", features.version("libjpeg_turbo"),
          "zlib", features.version("zlib"), "zlib-ng", features.version("zlib_ng"))
    record_path = "pipeline/mouth/built/bytes.json"
    require(git("rev-parse", f"{BASE}:{record_path}").decode().strip() == RECORD, "record identity")
    record = blob(RECORD)
    if Path(record_path).exists():
        require(Path(record_path).read_bytes() == record, "modified working mouth record")
    rec = json.loads(record)["men"]["sal"]
    require(rec["readAt"] == rec["from"] == BEFORE and rec["landed"] is True, "Sal contract")
    errors = []
    heads = {}
    for tier in ("film", "rough"):
        for commit, key in ((BEFORE, "in"), (MOUTH, "out")):
            oid = at(commit, tier)
            raw = blob(oid)
            print(tier, commit, oid, len(raw), sha(raw))
            require(sha(raw) == rec[tier][key], f"{tier} {key} record mismatch")
        heads[tier] = raw
    operations = [
        ("rough", "173fd3f9a4c1c2cf0ebac7c58d7af83948ce5bc6", flap),
        ("film", "aabb19bd0ebf4aecc3f510733bce727c4965e758", normal),
        ("rough", "5f2a92a9c62d12795f55d9f2d5600a96a05dd3ef", lambda h: align(h, Head(heads["film"]))),
        ("film", "3596bfb5ec8e4540e8b4da964e24c5e69075ff0e", lids),
        ("film", "023fffa224f4b92a8fa4f8780f717ed4c2088a86", lambda h: brow(h, "film")),
        ("rough", "a09de37706935bf84f875fe39db1acb01dfda758", lambda h: brow(h, "rough")),
    ]
    for tier, commit, operation in operations:
        try:
            require(tier in heads, "blocked by earlier stage")
            h = Head(heads[tier])
            operation(h)
            generated = h.pack()
            oid = at(commit, tier)
            expected = blob(oid)  # comparator only, never forwarded to the next step
            print(tier, commit, oid, len(generated), sha(generated))
            require(generated == expected, f"byte mismatch; expected {len(expected)} {sha(expected)}")
            heads[tier] = generated
        except Exception as exc:
            errors.append(f"{tier} {commit} {exc}")
            heads.pop(tier, None)
    for tier in ("film", "rough"):
        if tier in heads:
            require(heads[tier] == blob(at(BASE, tier)), f"{tier} base differs")
            require(heads[tier] == Path(path(tier)).read_bytes(), f"{tier} working file differs")
            print("MATCH tracked and working", tier, len(heads[tier]), sha(heads[tier]))
    if errors:
        raise SystemExit("\n".join("FAIL " + msg for msg in errors))
    print("PASS 4 record checks, 6 exact postpasses, 2 tracked and working files")


if __name__ == "__main__":
    main()
