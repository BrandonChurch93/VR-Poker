# B7792 3 (ii), (iii): the test files that name donnie-head, read line by line for what they read of a head file; and
# each scratch head's size with the dead old picture taken out, BY SUM IN MEMORY (no file is written, no head file made).
# Rules and forecasts in B7792_0_THE_READS_THE_RULES_AND_THE_FORECASTS_FIRST.md. Pushed BEFORE it is run. It starts nothing,
# runs no test, types no line; it reads the tree's tests and heads and my two scratch heads "rb" and writes only its json.
# usage: python3 -B b7792.tests.py <out.json> TREE=<tree> SCR=<dir of scratch heads>
import os, re, sys, json, struct, hashlib
fout = sys.argv[1]; arg = dict(a.split("=", 1) for a in sys.argv[2:]); tree = arg["TREE"]; out = {"what": "B7792 3 (ii), (iii): the tests that name donnie-head by what they read; the scratch heads' size without the dead picture, by sum in memory"}
KEYS = {"size or bytes": r"statSync|\.size\b|byteLength|\bbytes\b|Mb\b|MB\b|kB\b|KB\b",
        "hash or pin": r"createHash|sha256|sha1|\bblob\b|\bhash\b|head\.json|bytes\.json|measured\.json|hash-object",
        "picture": r"images\b|baseColorTexture|normalTexture|[Tt]exture|jpeg|jpg|\bpng\b|PNG|sharp\(|decode|pixel|rgba|pngjs|jpeg-js|getImageData|sRGB|colour picture",
        "points": r"POSITION|accessor|morph|targets|NORMAL|TEXCOORD|COLOR_0|_PART|_FLOW|indices|primitives",
        "browser or page": r"chromium|playwright|puppeteer|page\.|goto\(|screenshot",
        "reads a file": r"readFileSync|readFile\(|openSync|createReadStream|fetch\(|loadGlb|GLTFLoader|parseGlb|readGlb|loadHead"}
files = sorted(f for f in os.listdir(os.path.join(tree, "tests")) if os.path.isfile(os.path.join(tree, "tests", f)) and "donnie-head" in open(os.path.join(tree, "tests", f), errors="replace").read())
out["files"] = {}
for f in files:
    L = open(os.path.join(tree, "tests", f), errors="replace").read().split("\n"); o = {"lines": len(L), "lines naming donnie-head": [i + 1 for i, l in enumerate(L) if "donnie-head" in l]}
    for k, rx in KEYS.items(): o[k] = [i + 1 for i, l in enumerate(L) if re.search(rx, l)]
    o["imports from src or pipeline"] = sorted(set(m for l in L for m in re.findall(r"from\s+[\"'](\.\./[^\"']+)[\"']", l)))[:12]
    out["files"][f] = o; print("=====", f, len(L), "lines; names it at", o["lines naming donnie-head"][:12])
    print("   size", o["size or bytes"][:14], "| hash/pin", o["hash or pin"][:14], "| picture", o["picture"][:14], "| points", len(o["points"]), "| browser", len(o["browser or page"]), "| imports", o["imports from src or pipeline"])
    show = sorted(set(o["lines naming donnie-head"] + o["size or bytes"] + o["hash or pin"] + o["picture"]))[:16]
    for i in show: print("   %4d: %s" % (i, L[i - 1].strip()[:170]))
def parts(raw):
    jl = struct.unpack("<I", raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); bo = 20 + jl; bl = struct.unpack("<I", raw[bo:bo + 4])[0]; return J, raw[bo + 8:bo + 8 + bl], jl
out["heads"] = {}
for tier in ("film", "rough"):
    raw0 = open(os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb"), "rb").read(); raw1 = open(os.path.join(arg["SCR"], f"donnie-head.{tier}.scratch.glb"), "rb").read()
    J0, B0, jl0 = parts(raw0); J1, B1, jl1 = parts(raw1); m = [x for x in J0["materials"] if x.get("name") == "donnie_clay_face"][0]; ii = J0["textures"][m["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    v0 = J0["bufferViews"][J0["images"][ii]["bufferView"]]; v1 = J1["bufferViews"][J1["images"][ii]["bufferView"]]; o0, n0 = v0.get("byteOffset", 0), v0["byteLength"]; o1, n1 = v1.get("byteOffset", 0), v1["byteLength"]
    used = bytearray(len(B1))
    for bv in J1["bufferViews"]:
        a = bv.get("byteOffset", 0); used[a:a + bv["byteLength"]] = b"\x01" * bv["byteLength"]
    dead = len(B1) - sum(used); new = B1[o1:o1 + n1]
    # the would-be layout: the PLACED file's own order, the old picture's bytes replaced by the new picture's, later views moved
    pad = lambda n: (-n) % 4; J2 = json.loads(json.dumps(J0)); delta = (n1 + pad(n1)) - (n0 + pad(n0)); after = [bv for bv in J2["bufferViews"] if bv.get("byteOffset", 0) > o0]
    for bv in after: bv["byteOffset"] = bv["byteOffset"] + delta
    J2["bufferViews"][J2["images"][ii]["bufferView"]]["byteLength"] = n1; end0 = o0 + n0 + pad(n0) if after else len(B0)
    B2len = o0 + n1 + pad(n1) + (len(B0) - end0) if after else o0 + n1; B2len += pad(B2len); J2["buffers"][0]["byteLength"] = B2len; js = json.dumps(J2, separators=(",", ":")).encode(); js += b" " * pad(len(js))
    js0 = json.dumps(J0, separators=(",", ":")).encode(); js0 += b" " * pad(len(js0))
    out["heads"][tier] = {"placed: bytes, sha256 first 8": [len(raw0), hashlib.sha256(raw0).hexdigest()[:8]], "scratch: bytes, sha256 first 8": [len(raw1), hashlib.sha256(raw1).hexdigest()[:8]],
        "the colour picture's view: index, of how many views; placed offset, length; scratch offset, length": [J0["images"][ii]["bufferView"], len(J0["bufferViews"]), o0, n0, o1, n1],
        "views that lie after the old picture in the placed file": len(after), "the old picture's bytes in the scratch the same as the placed's": bool(B1[o0:o0 + n0] == B0[o0:o0 + n0]),
        "bytes of the scratch's binary that no view names": dead, "the placed file's own json: as stored, as json.dumps would write it": [jl0, len(js0)],
        "WOULD-BE SIZE with the old picture out (the placed order, the new picture in its place; by sum, nothing written)": 12 + 8 + len(js) + 8 + B2len,
        "that less the placed": 12 + 8 + len(js) + 8 + B2len - len(raw0), "the scratch less that": len(raw1) - (12 + 8 + len(js) + 8 + B2len)}
    print(tier, json.dumps(out["heads"][tier]))
json.dump(out, open(fout, "w"), indent=1)
