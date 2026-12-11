#!/usr/bin/env python3
"""B6225 (3): read only. bytes18.py <control.glb> <refit.glb> <landed.glb>
Prints where jawOpen's POSITION step lies in each file, the 12 bytes of rows 25694 and 25706 in each, every byte at which the control
and the refit differ (offset, row, axis, byte of the number, before, after), and the same byte's offset and value in the landed file.
Writes nothing."""
import sys, json, struct, hashlib
ROWS = (25694, 25706)
def load(p):
    b = open(p, "rb").read()
    magic, ver, total = struct.unpack_from("<4sII", b, 0)
    jl, jt = struct.unpack_from("<I4s", b, 12)
    J = json.loads(b[20:20 + jl]); bh = 20 + jl
    bl, bt = struct.unpack_from("<I4s", b, bh)
    return dict(path=p, b=b, J=J, jl=jl, jbytes=b[20:20 + jl], binstart=bh + 8, binlen=bl, total=total, sha=hashlib.sha256(b).hexdigest())
def where(F):
    J = F["J"]; best = None
    for mi, m in enumerate(J["meshes"]):
        tn = m.get("extras", {}).get("targetNames", [])
        for pi, pr in enumerate(m["primitives"]):
            n = J["accessors"][pr["attributes"]["POSITION"]]["count"]
            if "targets" in pr and "jawOpen" in tn and (best is None or n > best[0]): best = (n, mi, pi, tn.index("jawOpen"), len(tn))
    n, mi, pi, ji, nt = best
    ai = J["meshes"][mi]["primitives"][pi]["targets"][ji]["POSITION"]; a = J["accessors"][ai]
    out = dict(rows=n, mesh=mi, prim=pi, target=ji, targets=nt, accessor=ai, componentType=a["componentType"], type=a["type"], count=a["count"],
               sparse="sparse" in a, hasMinMax=("min" in a, "max" in a), accOffset=a.get("byteOffset", 0))
    if "bufferView" in a:
        v = J["bufferViews"][a["bufferView"]]
        out.update(view=a["bufferView"], viewOffset=v.get("byteOffset", 0), viewLength=v["byteLength"], stride=v.get("byteStride", 12))
        out["rowOffset"] = {r: F["binstart"] + out["viewOffset"] + out["accOffset"] + r * out["stride"] for r in ROWS}
    if out["sparse"]:
        # the one mend after the first run: follow the sparse list (the first run printed the record and no bytes)
        sp = a["sparse"]; out["sparseRecord"] = sp; iv = J["bufferViews"][sp["indices"]["bufferView"]]; vv = J["bufferViews"][sp["values"]["bufferView"]]
        fmt = {5121: "B", 5123: "H", 5125: "I"}[sp["indices"]["componentType"]]; isz = struct.calcsize(fmt)
        io = F["binstart"] + iv.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0); vo = F["binstart"] + vv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        idx = list(struct.unpack_from("<%d%s" % (sp["count"], fmt), F["b"], io))
        out.update(view=sp["values"]["bufferView"], viewOffset=vv.get("byteOffset", 0), viewLength=vv["byteLength"], stride=12, accOffset=sp["values"].get("byteOffset", 0),
                   idxView=sp["indices"]["bufferView"], idxOffset=iv.get("byteOffset", 0), idxSize=isz, idxBytes=F["b"][io:io + isz * sp["count"]],
                   place={r: idx.index(r) for r in ROWS}, min=a.get("min"), max=a.get("max"))
        out["rowOffset"] = {r: vo + idx.index(r) * 12 for r in ROWS}
        out["idxAt"] = {r: io + idx.index(r) * isz for r in ROWS}
    return out
C, R, L = (load(p) for p in sys.argv[1:4])
for tag, F in (("the control", C), ("the refit", R), ("the landed", L)):
    w = where(F); F["w"] = w
    print(f"== {tag}: {len(F['b']):,} B, sha256 {F['sha'][:16]}; json {F['jl']:,} B; the bin starts at byte {F['binstart']:,} and is {F['binlen']:,} B")
    print(f"   jawOpen: mesh {w['mesh']}, draw {w['prim']}, shape {w['target']} of {w['targets']}; accessor {w['accessor']}: {w['type']}, componentType {w['componentType']}, count {w['count']:,}, "
          f"sparse {w['sparse']}, min and max written {w['hasMinMax']}")
    if "view" in w:
        print(f"   view {w['view']}: offset in the bin {w['viewOffset']:,}, length {w['viewLength']:,}, {w['stride']} B a row; the accessor's own offset {w['accOffset']}")
        for r in ROWS:
            o = w["rowOffset"][r]; raw = F["b"][o:o + 12]
            print(f"   row {r}: file bytes {o:,}..{o + 11:,} (in the bin {o - F['binstart']:,}): {raw.hex(' ')} = {[round(x * 1000, 4) for x in struct.unpack('<3f', raw)]} mm")
    if w["sparse"]:
        print(f"   the sparse record: {json.dumps(w['sparseRecord'])}; the list of rows: view {w['idxView']}, offset in the bin {w['idxOffset']:,}, {w['idxSize']} B a row; "
              f"rows {ROWS[0]} and {ROWS[1]} are entries {w['place'][ROWS[0]]} and {w['place'][ROWS[1]]} of {w['sparseRecord']['count']} (from 0), their row numbers at file bytes {w['idxAt'][ROWS[0]]:,} and {w['idxAt'][ROWS[1]]:,}")
        print(f"   the accessor's min {w['min']} and max {w['max']}")
if C["w"]["sparse"]: print(f"== the list of rows (which rows the sparse list holds): the refit's bytes are the control's {R['w']['idxBytes'] == C['w']['idxBytes']}; the landed's are the control's {L['w']['idxBytes'] == C['w']['idxBytes']}")
print(f"== the control's json and the refit's json the same bytes: {C['jbytes'] == R['jbytes']}; the same length of file: {len(C['b']) == len(R['b'])}")
if len(C["b"]) == len(R["b"]) and "view" in C["w"] and "view" in L["w"]:
    diff = [i for i in range(len(C["b"])) if C["b"][i] != R["b"][i]]
    print(f"== bytes at which the control and the refit differ: {len(diff)}")
    inside = 0
    for i in diff:
        hit = None
        for r in ROWS:
            o = C["w"]["rowOffset"][r]
            if o <= i < o + 12: hit = (r, (i - o) // 4, (i - o) % 4, i - o)
        if hit is None: print(f"   byte {i:,}: {C['b'][i]:02x} -> {R['b'][i]:02x}  NOT in the two rows"); continue
        inside += 1; r, ax, k, rel = hit; lo = L["w"]["rowOffset"][r] + rel
        print(f"   row {r} {'xyz'[ax]} byte {k} of 4 (least first): control and refit file byte {i:,} (bin {i - C['binstart']:,}): {C['b'][i]:02x} -> {R['b'][i]:02x}; "
              f"landed file byte {lo:,} (bin {lo - L['binstart']:,}) holds {L['b'][lo]:02x} ({'the control`s' if L['b'][lo] == C['b'][i] else 'NOT the control`s'})")
    print(f"   inside the two rows' 24 bytes: {inside} of {len(diff)}")
    for r in ROWS:
        oc, ol = C["w"]["rowOffset"][r], L["w"]["rowOffset"][r]
        print(f"   row {r}: the landed's 12 bytes are the control's: {L['b'][ol:ol + 12] == C['b'][oc:oc + 12]}; the landed's offset less the control's: {ol - oc:+,}; the refit's 12 bytes: {R['b'][oc:oc + 12].hex(' ')}")
