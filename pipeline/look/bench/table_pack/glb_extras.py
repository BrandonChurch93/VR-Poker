# B2317 (3): the JSON part of a .glb read from standard input (a blob from git, not a file of the tree opened):
# every node's name, its mesh and its extras. A reading only.
#   git show <commit>:<path.glb> | python3 <this>
import sys, json, struct, hashlib
b = sys.stdin.buffer.read()
magic, ver, total = struct.unpack_from('<4sII', b, 0)
n, kind = struct.unpack_from('<I4s', b, 12)
j = json.loads(b[20:20 + n])
print(json.dumps({"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "nodes": len(j.get("nodes", [])), "generator": j.get("asset", {}).get("generator")}))
for i, nd in enumerate(j.get("nodes", [])):
    if "mesh" in nd or nd.get("extras"):
        print(json.dumps({"node": i, "name": nd.get("name"), "mesh": nd.get("mesh"), "skin": nd.get("skin"), "extras": nd.get("extras")}))
for i, m in enumerate(j.get("meshes", [])):
    if m.get("extras"):
        print(json.dumps({"mesh": i, "name": m.get("name"), "extras": m.get("extras")}))
