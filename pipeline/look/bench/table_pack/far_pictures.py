#!/usr/bin/env python3
"""B886 (3): a copy of a rough GLB with the pictures of named materials at half size (a trial; the committed files
are not written).
  python3 far_pictures.py <in.glb> <out.glb> --half "<material>[:base,mr,normal][@<times>];..."  [--all-but "<material>,..."]
For each named material the pictures in the named slots (all three if none is named) are made 1/2 as wide and as
high (or 1/<times>) by the mean of each block of pixels (PIL's BOX), in the picture's own format (PNG stays PNG,
JPEG stays JPEG at quality 92). A normal picture is the mean of its blocks, not made unit length again (the shader
does that). --all-but halves every picture of every material not named. A picture that two materials share is
halved once, and the tool stops if a material that was not named shares it. Prints one JSON line of what it did.
Same input and same arguments give the same bytes (say the sha256)."""
import hashlib, io, json, struct, sys
from PIL import Image

a = sys.argv[1:]
flag = lambda name, d=None: a[a.index(name) + 1] if name in a else d
src, dst = a[0], a[1]
b = open(src, "rb").read()
assert b[:4] == b"glTF"
n = struct.unpack("<I", b[12:16])[0]
j = json.loads(b[20:20 + n])
bin0 = 20 + n + 8
binlen = struct.unpack("<I", b[20 + n:24 + n])[0]
blob = b[bin0:bin0 + binlen]
SLOTS = {"base": lambda m: m.get("pbrMetallicRoughness", {}).get("baseColorTexture"), "mr": lambda m: m.get("pbrMetallicRoughness", {}).get("metallicRoughnessTexture"), "normal": lambda m: m.get("normalTexture")}
ask = {}
for part in (flag("--half", "") or "").split(";"):
    if not part: continue
    times = 2
    if "@" in part: part, t = part.split("@"); times = int(t)
    name, _, slots = part.partition(":")
    ask[name] = (slots.split(",") if slots else list(SLOTS), times)
if flag("--all-but") is not None:
    keep = set(filter(None, flag("--all-but").split(",")))
    for m in j["materials"]:
        if m["name"] not in keep and m["name"] not in ask: ask[m["name"]] = (list(SLOTS), 2)
names = {m["name"] for m in j["materials"]}
for name in ask:
    if name not in names: sys.exit(f"no material named {name} in {src}")
want = {}  # image index -> times
users = {}
for m in j["materials"]:
    for slot, get in SLOTS.items():
        t = get(m)
        if not t: continue
        img = j["textures"][t["index"]]["source"]
        users.setdefault(img, []).append((m["name"], slot))
        if m["name"] in ask and slot in ask[m["name"]][0]: want[img] = ask[m["name"]][1]
for img, times in want.items():
    for (mat, slot) in users[img]:
        if mat not in ask or slot not in ask[mat][0]: sys.exit(f"picture {img} is shared with {mat}:{slot}, which was not named")
views = j["bufferViews"]
done = []
data = []
for i, v in enumerate(views):
    data.append(blob[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]])
for img, times in sorted(want.items()):
    im = j["images"][img]
    raw = data[im["bufferView"]]
    pic = Image.open(io.BytesIO(raw))
    w, h = pic.size
    small = pic.resize((max(1, w // times), max(1, h // times)), Image.BOX)
    o = io.BytesIO()
    if im.get("mimeType") == "image/jpeg": small.save(o, "JPEG", quality=92)
    else: small.save(o, "PNG", optimize=False, compress_level=9)
    data[im["bufferView"]] = o.getvalue()
    done.append({"picture": img, "name": im.get("name"), "users": [f"{m}:{s}" for m, s in users[img]], "from": [w, h], "to": list(small.size), "mode": pic.mode, "format": im.get("mimeType")})
out = bytearray()
for i, v in enumerate(views):
    while len(out) % 4: out.append(0)
    v["byteOffset"] = len(out)
    v["byteLength"] = len(data[i])
    out += data[i]
while len(out) % 4: out.append(0)
j["buffers"][0]["byteLength"] = len(out)
js = json.dumps(j, separators=(",", ":")).encode()
while len(js) % 4: js += b" "
total = 12 + 8 + len(js) + 8 + len(out)
res = b"glTF" + struct.pack("<II", 2, total) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(out)) + b"BIN\x00" + bytes(out)
open(dst, "wb").write(res)
print(json.dumps({"in": src, "inSha256": hashlib.sha256(b).hexdigest(), "out": dst, "outSha256": hashlib.sha256(res).hexdigest(), "bytes": [len(b), len(res)], "pictures": done}))
