# B7308 2, 3: ONE PASS over a folder: every file by path, bytes and sha256 into a text file (tab separated,
# sorted by path); the sums by class. A PICTURE is a file whose name ends .png .jpg .jpeg .webp .gif .bmp .exr
# .hdr (any case); every other file is NOT A PICTURE. If <copy to> is named and the files that are not pictures
# come to under <limit MB> together (MB of 1,048,576 bytes, by the files' bytes), each is copied under <copy to>
# with its path kept and hashed again there; else none is copied. Nothing is removed by this tool.
# usage: python3 list_a_folder_by_path_bytes_sha256.tool.py <folder> <list.tsv> <limit MB> [<copy to>]
import hashlib, json, os, shutil, sys
folder, out, limit = sys.argv[1], sys.argv[2], float(sys.argv[3])
dest = sys.argv[4] if len(sys.argv) > 4 else None
PIC = (".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".exr", ".hdr")
def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()
rows, other, links, dirs = [], [], 0, 0
for root, ds, fs in os.walk(folder):
    dirs += len(ds)
    for n in fs:
        p = os.path.join(root, n)
        if os.path.islink(p) or not os.path.isfile(p):
            links += 1
            other.append(os.path.relpath(p, folder))
            continue
        rows.append((os.path.relpath(p, folder), os.path.getsize(p), sha(p)))
rows.sort()
with open(out, "w") as f:
    f.write("path\tbytes\tsha256\n")
    for r in rows:
        f.write("%s\t%d\t%s\n" % r)
by = {}
for p, b, _ in rows:
    e = os.path.splitext(p)[1].lower() or "(none)"
    c = by.setdefault(e, [0, 0]); c[0] += 1; c[1] += b
pic = [r for r in rows if r[0].lower().endswith(PIC)]
non = [r for r in rows if not r[0].lower().endswith(PIC)]
MB = 1048576.0
rep = {"folder": folder, "files": len(rows), "MB": round(sum(r[1] for r in rows) / MB, 1), "dirs": dirs, "notFilesNotListed": other,
       "pictures": {"files": len(pic), "MB": round(sum(r[1] for r in pic) / MB, 1)},
       "notPictures": {"files": len(non), "MB": round(sum(r[1] for r in non) / MB, 1)},
       "byEnding": {e: {"files": c[0], "MB": round(c[1] / MB, 1)} for e, c in sorted(by.items(), key=lambda x: -x[1][1])},
       "listSha256": sha(out)[:8], "copied": None}
if dest and sum(r[1] for r in non) / MB < limit:
    bad = 0
    for p, b, h in non:
        q = os.path.join(dest, p)
        os.makedirs(os.path.dirname(q), exist_ok=True)
        shutil.copyfile(os.path.join(folder, p), q)
        if sha(q) != h or os.path.getsize(q) != b:
            bad += 1
    rep["copied"] = {"to": dest, "files": len(non), "MB": rep["notPictures"]["MB"], "differingAfterTheCopy": bad}
print(json.dumps(rep, indent=1))
