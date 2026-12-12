#!/usr/bin/env python3
# read_b7152.py (B7152 (4); WORDS_b7152.md pushed first): by file, no page. From /dev/shm/mi/b7152/draw: the base read, the halving's reads, the
# face named, its own still against the plain, the list's read-backs, the still after; from the head's file the face's part and corners at rest.
# Rows (H0) to (H6). It names no cause.
import re, json, struct, hashlib, numpy as np
from PIL import Image
S = "/dev/shm/mi/b7152"; O = f"{S}/draw"; p = json.load(open(f"{O}/print.json")); w = p["w6"][0]; ex = open(f"{O}/exit").read().strip()
wall = int(re.search(r"the run: exit \d+ .*, (\d+) s", open(f"{S}/stage_d_draw.out").read()).group(1))
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()[:16]
print(f"the run: exit {ex}; the cell {w['key']}, px {w['px']}; the plan {json.dumps(p.get('plan'))}; outs {len(w['outs'])}; left {p.get('left')}")
row("H0", ex == "0" and 315 <= wall <= 350, "exit 0, 315 to 350 s", f"exit {ex}, {wall} s by the chain's wall, {p.get('seconds')} s by the drawer's own clock")
o0 = w["depthRead"]["out"]; dp = o0.get("depth") or {}; base = [dp["bySample"][s]["metresBeforeTheEye"][4] for s in range(4)] if dp.get("bySample") else None
row("H1", base == [1.129952, 1.131229, 1.128937, 1.108955] and sha(w["plain"]) == "956c76b810ee62ef", "the base is 1.129952, 1.131229, 1.128937, 1.108955 m; the plain's bytes are 956c76b810ee62ef", f"{base} (left out {o0.get('leftOut')}; its still's bytes are the plain's: {w['depthRead'].get('theSameBytesAsThePlain')}); the plain {sha(w['plain'])}")
hv = [o for o in w["outs"] if "halving" in o][0]; h = hv["halving"]; R = h["rounds"]
print(f"the halving: base sample 4 {h['base4']}; triangles of part 5 by the page {h['trianglesOfPart5']}; reads {len(R)}; set aside at the end {h['setAside']}; candidates left {h['candidatesLeft']}; named {h['named']}; stop {h['stop']}")
for i, r in enumerate(R): print(f"   read {i + 1}: {r['what']} | left out {r['leftOut']} (asked {r['count']}, numbers {r['first']}..{r['last']}), kept {r['kept']} | samples {r['samples']} | sample 4 moved {r['moved']} | the list set {r['theListWasSet']}, back {r['theListIsBack']} | {r['seconds']} s | error {r['error']}")
al = h.get("alone"); af = h.get("allFive"); halves = [r for r in R if "candidates left out" in r["what"]]
row("H2", h["trianglesOfPart5"] == 804 and len(halves) == 10 and h["named"] is not None and bool(al and al["moved"]), "804 candidates; 10 rounds leave ONE face; that face alone left out moves sample 4", f"{h['trianglesOfPart5']} candidates; {len(halves)} rounds (moved by round: {[r['moved'] for r in halves]}); named {h['named']}; alone moved {al['moved'] if al else None}; all of part 5 out: {('moved ' + str(af['moved']) + ', samples ' + str(af['samples'])) if af else 'not read'}")
ok3 = bool(al and al["samples"] and base and 1.125 <= al["samples"][3] <= 1.135 and al["samples"][:3] == base[:3])
row("H3", ok3, "with it alone out sample 4 lies between 1.125 and 1.135 m; samples 1 to 3 do not move", f"{al['samples'] if al else None}; mm from the base, samples 1 to 4: {[round((a - b) * 1000, 3) for a, b in zip(al['samples'], base)] if al and al['samples'] and base else None}")
A = np.asarray(Image.open(w["plain"]).convert("RGB")).astype(int); x, y = w["px"][0]; st = [o for o in w["outs"] if o.get("tri") is not None and o.get("file")]
if st:
    B = np.asarray(Image.open(st[0]["file"]).convert("RGB")).astype(int); D = (A != B).any(axis=2); dy, dx = np.where(D)
    row("H4", B[y, x].tolist() == [130, 90, 76] and int(D.sum()) <= 4, "in its still px (472, 535) is 130, 90, 76; at most 4 px differ from the plain", f"the still {st[0]['file'].split('/')[-1]} (sha256 {sha(st[0]['file'])}): at ({x}, {y}) plain {A[y, x].tolist()}, with face {st[0]['tri']} out {B[y, x].tolist()}; px that differ {int(D.sum())} of {D.size}: {[(int(a), int(b), A[b, a].tolist(), B[b, a].tolist()) for b, a in zip(dy, dx)][:12]}")
else: row("H4", False, "in its still px (472, 535) is 130, 90, 76; at most 4 px differ from the plain", "no still of one face out")
lr = [(o["what"][:70], o["listRead"]) for o in w["outs"] if "listRead" in o]
for what, l in lr: print(f"   {what}: {json.dumps(l)}")
row("H5", all(r["theListIsBack"] is True for r in R) and o0.get("theListIsBack") is True and len(lr) >= 3 and all(l == lr[0][1] for _, l in lr) and lr[0][1].get("entries") == 37938 and lr[0][1].get("sum") == 133686030 and w["back"].get("sha256") == w["plainSha256"],
    "the list back after every read; read back, 37,938 entries, sum 133,686,030; the still after has the plain's bytes", f"back at the base read {o0.get('theListIsBack')}, at the halving's reads {sum(1 for r in R if r['theListIsBack'] is True)} of {len(R)}; read-backs {len(lr)}, all the same {all(l == lr[0][1] for _, l in lr) if lr else None}; the still after {str(w['back'].get('sha256'))[:16]}, the plain {w['plainSha256'][:16]}")
if h["named"] is not None:
    b = open("/dev/shm/mi/b6374/draw/vince_tip.rough.glb", "rb").read(); n = struct.unpack("<I", b[12:16])[0]; J = json.loads(b[20:20 + n]); BB = b[20 + n + 8:]
    def acc(i):
        a = J["accessors"][i]; v = J["bufferViews"][a["bufferView"]]; dt = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]; k = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        return np.frombuffer(BB, dt, a["count"] * k, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(a["count"], k)
    pr = [q for m in J["meshes"] for q in m["primitives"] if "_PART" in q["attributes"]][0]; P = acc(pr["attributes"]["POSITION"]).astype(float) * 1000; part = np.rint(acc(pr["attributes"]["_PART"])[:, 0]).astype(int); F = acc(pr["indices"]).reshape(-1, 3).astype(int)
    t = int(h["named"]); f = F[t]; a, bq, c = P[f]; e = [float(np.linalg.norm(bq - a)), float(np.linalg.norm(c - bq)), float(np.linalg.norm(a - c))]; area = 0.5 * float(np.linalg.norm(np.cross(bq - a, c - a)))
    nb = [int(u) for u in np.where((np.isin(F, f).sum(axis=1) == 2))[0]]
    row("H6", part[f].tolist() == [5, 5, 5] and t not in (9586, 9690), "the named face is of part 5 (its three points), and it is neither 9586 nor 9690", f"face {t}: points {f.tolist()}, parts {part[f].tolist()}; of the file's {len(F)} triangles; corners at rest, mm {np.round(P[f], 2).tolist()}; edges {[round(v, 2) for v in e]} mm; area {area:.2f} mm2; the faces that share an edge with it (number, parts): {[(u, part[F[u]].tolist()) for u in nb]}")
else: row("H6", False, "the named face is of part 5 (its three points), and it is neither 9586 nor 9690", "no face named")
