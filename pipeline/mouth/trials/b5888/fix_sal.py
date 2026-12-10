#!/usr/bin/env python3
"""fix_sal.py <tip.rough.glb> <out.glb> (B5888 (3); BARS_b5888.md pushed before this tool). The recipe of the one scratch build: in the sparse list of
the shape sal_laughUpperLip, piece rows 6479 and 6481 are named with the steps of head rows 3378 and 3401 (float32 as they stand in the list); the 28 B
come off the tail of view 171 (read by nothing); views 172..175 keep their content. The json text is edited in place, number for number of the same
width, and read back against the json it should be. Writes <out.glb> alone."""
import sys, json, struct, hashlib, re, copy, numpy as np
src, out = sys.argv[1], sys.argv[2]; fb = open(src, "rb").read(); assert hashlib.sha256(fb).hexdigest() == "b59581fc60e6c303bd4b9fd8b76795bac9d6bf40f496bfe723a383b9d8a00a54", "not the tip's file"
nj = struct.unpack("<I", fb[12:16])[0]; jt = fb[20:20 + nj].decode(); J = json.loads(jt); b = fb[20 + nj + 8:]; V = J["bufferViews"]
PAIRS = {6479: 3378, 6481: 3401}; A = 93; a = J["accessors"][A]; s = a["sparse"]; assert s["indices"]["bufferView"] == 174 and s["values"]["bufferView"] == 175 and s["count"] == 496 and s["indices"]["componentType"] == 5123
hm = next(m for m in J["meshes"] if m.get("name") == "head.001"); assert hm["primitives"][0]["targets"][hm["extras"]["targetNames"].index("sal_laughUpperLip")] == {"POSITION": A}
by = lambda i: b[V[i]["byteOffset"]:V[i]["byteOffset"] + V[i]["byteLength"]]
idx = np.frombuffer(by(174), "<u2").copy(); val = np.frombuffer(by(175), "<f4").reshape(-1, 3).copy(); assert len(idx) == 496 and (np.diff(idx.astype(int)) > 0).all() and not any(r in idx for r in PAIRS)
rows = sorted(set(idx.tolist()) | set(PAIRS)); look = {int(r): val[k] for k, r in enumerate(idx)}; nidx = np.array(rows, "<u2"); nval = np.stack([look[PAIRS.get(r, r)] for r in rows]).astype("<f4")
assert len(nidx) == 498 and (np.diff(nidx.astype(int)) > 0).all(); lo, hi = np.array(a["min"], np.float32), np.array(a["max"], np.float32); assert (nval >= lo).all() and (nval <= hi).all(), "the list's least and greatest would change"
assert V[175]["byteOffset"] + V[175]["byteLength"] == len(b) and [V[i]["byteOffset"] + V[i]["byteLength"] for i in (171, 172, 173, 174)] == [V[i]["byteOffset"] for i in (172, 173, 174, 175)]
cut = V[172]["byteOffset"] - 28; nb = b[:cut] + by(172) + by(173) + nidx.tobytes() + nval.tobytes(); assert len(nb) == len(b)
want = copy.deepcopy(J); W = want["bufferViews"]; W[171]["byteLength"] -= 28; W[172]["byteOffset"] -= 28; W[173]["byteOffset"] -= 28; W[174]["byteOffset"] -= 28; W[174]["byteLength"] += 4; W[175]["byteOffset"] -= 24; W[175]["byteLength"] += 24; want["accessors"][A]["sparse"]["count"] = 498
def spans(key):  # the text spans of the objects of a top-level list
    i = jt.index(f'"{key}"'); i = jt.index("[", i); depth = 0; res = []; k = i
    while True:
        c = jt[k]
        if c == "{":
            if depth == 0: st = k
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0: res.append((st, k + 1))
        elif c == "]" and depth == 0: return res
        k += 1
edits = []
def num(span, key, old, new, after=None):
    t = jt[span[0]:span[1]]; base = t.index(after) if after else 0; m = list(re.finditer(rf'"{key}"\s*:\s*{old}(?![0-9.])', t[base:])); assert len(m) == 1 and len(str(old)) == len(str(new)), (key, old, new, len(m))
    e = span[0] + base + m[0].end(); edits.append((e - len(str(old)), e, str(new)))
vs = spans("bufferViews"); ac = spans("accessors"); assert len(vs) == len(V) and len(ac) == len(J["accessors"])
for i in (171, 172, 173, 174, 175):
    if V[i]["byteLength"] != W[i]["byteLength"]: num(vs[i], "byteLength", V[i]["byteLength"], W[i]["byteLength"])
    if V[i]["byteOffset"] != W[i]["byteOffset"]: num(vs[i], "byteOffset", V[i]["byteOffset"], W[i]["byteOffset"])
num(ac[A], "count", 496, 498, after='"sparse"')
nt = jt
for s0, s1, new in sorted(edits, reverse=True): nt = nt[:s0] + new + nt[s1:]
assert len(nt) == len(jt) and json.loads(nt) == want, "the json text read back is not the json it should be"
ob = fb[:20] + nt.encode() + fb[20 + nj:20 + nj + 8] + nb; assert len(ob) == len(fb) and ob[:20] == fb[:20]
open(out, "wb").write(ob); print(f"{out}: {len(ob):,} B, sha256 {hashlib.sha256(ob).hexdigest()}, git blob {hashlib.sha1(b'blob %d' % len(ob) + bytes(1) + ob).hexdigest()}; json text edits {len(edits)} (chars changed {sum(1 for x, y in zip(jt, nt) if x != y)}); bin bytes that differ from the tip's at the same place {int((np.frombuffer(nb, 'u1') != np.frombuffer(b, 'u1')).sum()):,}")
print(f"rows added to the list: {sorted(PAIRS)} with the steps of head rows {[PAIRS[r] for r in sorted(PAIRS)]}: {[np.round(look[PAIRS[r]].astype(float) * 1000, 4).tolist() for r in sorted(PAIRS)]} mm")
