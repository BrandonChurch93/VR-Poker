#!/usr/bin/env python3
"""laugh_corner_out.py: the tool of the trial "laugh corner out" (bars: scratch/laugh_corner_out.bars.txt).

It changes, in a head file, values of the jawOpen shape's moves alone (the sparse accessor's values, bytes in place in
the binary part) and that accessor's min and max in the list (their own characters cut out of the list's text, no other
character of the list changed). The form is the bars': C the lips' rim's end at his left in the laugh with jawOpen 0.50,
u the unit line from the mean of the other rim points within 6 mm of C to C; a point of part skin or mouth_interior
within R of C at distance d is moved in that laugh by e * (1 - (d/R)^2)^2 * u, which is that over 0.50 added to its
jawOpen move. A point to be moved that the sparse accessor does not hold cannot be written in place: it is counted
("notHeld") and a candidate with any such point does not qualify (bars O6, O7).

  read   <head.glb> ...                      what the file holds: bytes, blob, the accessor, C, u
  make   <in.glb> <out.glb> --e MM --R MM [--most BYTES] [--record out.json]
         prints the list's length before and after and the whole file's bytes BEFORE it writes; with --most it writes
         nothing if the file would be longer. Then reads the written file back (check).
  check  <pair n's.glb> <made.glb>           O5, O6: the binary part differs only inside jawOpen's values, the list only
                                             in that accessor's min and max; exits 1 if not so.
  search <pair folder> <game tree> <work>    the lattice of the bars (66 candidates), four at a time: each candidate's two
         files are written into <work> (scratch; they are no make and are deleted when read), the rows' own code is run
         on them (npx vitest run tests/faces.head.vince.test.ts -t <the five rows>, VINCE_HEAD_DIR=<the candidate>), the
         rows' marks and printed numbers go to <work>/rows.jsonl. No file of the tree is written.
  print  <work>                              the counts by row and tier, the candidates that qualify, the choice.

Reads and writes only the files named. Never run on a file inside references/approved/.
"""
import sys, os, re, json, struct, hashlib, subprocess, argparse, shutil
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from toothpick_ride import parts, find, skip_space, differences, blob

LAUGH = {"jawOpen": 0.5, "mouthSmileLeft": 1.0, "mouthSmileRight": 1.0, "mouthLowerDownLeft": 0.5, "mouthLowerDownRight": 0.5,
         "mouthUpperUpLeft": 0.16, "mouthUpperUpRight": 0.16, "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5,
         "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57}
ES = [1.0 + 0.5 * i for i in range(11)]
RS = [3.0, 4.0, 5.0, 6.0, 8.0, 10.0]
NAME = "tests/faces.head.vince.test.ts"
ROWS = {
    "front": "from the front, the opening's height at 0.04",
    "seat": "from the seat, the opening's height at 0.04",
    "behind": "no skin behind the lower lip stands over 0.5 mm",
    "A": "no two triangles of the skin within 10 mm under the lower lip's line",
    "B": "every stored normal of the skin within 10 mm under the lower lip's line",
}
PATTERN = "|".join(ROWS.values())
TYPES = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
PER = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


class Head:
    def __init__(self, path):
        self.path = path
        self.b, self.version, self.text, self.rest = parts(path)
        self.g = g = json.loads(self.text)
        self.bin = self.rest[8:]
        nodes = [n for n in g["nodes"] if n.get("name") == "head"]
        if len(nodes) != 1:
            raise SystemExit(f"{path}: {len(nodes)} nodes are named head")
        self.node = nodes[0]
        mesh = g["meshes"][self.node["mesh"]]
        prim = mesh["primitives"][0]
        names = mesh["extras"]["targetNames"]
        self.names = names
        self.P0 = self.acc(prim["attributes"]["POSITION"]).astype(np.float64)
        self.idx = self.acc(prim["indices"]).astype(np.int64).reshape(-1, 3)
        self.part = self.acc(prim["attributes"]["_PART"]).astype(np.int64).reshape(-1)
        self.numbers = self.node["extras"]["partNumbers"]
        self.behind = np.zeros(len(self.P0), bool)
        self.behind[np.array(self.node["extras"].get("skinBehindTheLips", []), dtype=np.int64)] = True
        self.target = {nm: prim["targets"][i]["POSITION"] for i, nm in enumerate(names)}
        self.jaw_acc = self.target["jawOpen"]
        a = g["accessors"][self.jaw_acc]
        if "sparse" not in a or "bufferView" in a:
            raise SystemExit(f"{path}: jawOpen's accessor is not a sparse one alone")
        s = a["sparse"]
        iv = g["bufferViews"][s["indices"]["bufferView"]]
        vv = g["bufferViews"][s["values"]["bufferView"]]
        self.s_count = s["count"]
        self.s_idx = np.frombuffer(self.bin, TYPES[s["indices"]["componentType"]], s["count"], iv.get("byteOffset", 0) + s["indices"].get("byteOffset", 0)).astype(np.int64)
        self.v_off = vv.get("byteOffset", 0) + s["values"].get("byteOffset", 0)
        if vv.get("byteStride") not in (None, 12):
            raise SystemExit("the values' view is strided")
        self.s_val = np.frombuffer(self.bin, "<f4", 3 * s["count"], self.v_off).reshape(-1, 3).copy()

    def acc(self, i):
        a = self.g["accessors"][i]
        per = PER[a["type"]]
        out = np.zeros((a["count"], per), TYPES[a["componentType"]])
        if "bufferView" in a:
            v = self.g["bufferViews"][a["bufferView"]]
            off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
            stride = v.get("byteStride")
            dt = np.dtype(TYPES[a["componentType"]])
            if stride and stride != dt.itemsize * per:
                raw = np.frombuffer(self.bin, "u1", stride * (a["count"] - 1) + dt.itemsize * per, off)
                out = np.stack([np.frombuffer(raw[k * stride:k * stride + dt.itemsize * per].tobytes(), dt) for k in range(a["count"])])
            else:
                out = np.frombuffer(self.bin, dt, a["count"] * per, off).reshape(-1, per).copy()
        if "sparse" in a:
            s = a["sparse"]
            iv = self.g["bufferViews"][s["indices"]["bufferView"]]
            vv = self.g["bufferViews"][s["values"]["bufferView"]]
            which = np.frombuffer(self.bin, TYPES[s["indices"]["componentType"]], s["count"], iv.get("byteOffset", 0) + s["indices"].get("byteOffset", 0)).astype(np.int64)
            vals = np.frombuffer(self.bin, TYPES[a["componentType"]], s["count"] * per, vv.get("byteOffset", 0) + s["values"].get("byteOffset", 0)).reshape(-1, per)
            out[which] = vals
        return out

    def laugh(self):
        """As src/faces/glb.ts posed(): a Float32Array, each shape added in the file's order and rounded to float32."""
        out = self.P0.astype(np.float32)
        for nm in self.names:
            w = LAUGH.get(nm, 0)
            if w:
                out = (out.astype(np.float64) + self.acc(self.target[nm]).astype(np.float64) * w).astype(np.float32)
        return out.astype(np.float64)

    def frame(self):
        """C, u, the rim, the laugh's points (bars: THE FORM)."""
        skin = self.numbers["skin"]
        tri = self.idx
        all_skin = (self.part[tri] == skin).all(axis=1)
        some_behind = self.behind[tri].any(axis=1)
        t = tri[all_skin & some_behind]
        on = np.zeros(len(self.P0), bool)
        on[t.reshape(-1)] = True
        on &= ~self.behind
        rim = np.nonzero(on)[0]
        L = self.laugh()
        c = rim[np.argmax(L[rim, 0])]
        d = np.linalg.norm(L[rim] - L[c], axis=1)
        near = rim[(d < 0.006) & (rim != c)]
        near = near[np.linalg.norm(L[near] - L[c], axis=1) > 1e-9]
        if len(near) == 0:
            raise SystemExit("no other rim point within 6 mm of C")
        v = L[c] - L[near].mean(axis=0)
        u = v / np.linalg.norm(v)
        return {"L": L, "rim": rim, "c": int(c), "C": L[c], "u": u, "rimNear": int(len(near))}

    def plan(self, e_mm, r_mm, fr=None):
        fr = fr or self.frame()
        L, C, u = fr["L"], fr["C"], fr["u"]
        d = np.linalg.norm(L - C, axis=1)
        R = r_mm / 1000.0
        within = d < R
        soft = (self.part == self.numbers["skin"]) | (self.part == self.numbers["mouth_interior"])
        pts = np.nonzero(within & soft)[0]
        fall = (1 - (d[pts] / R) ** 2) ** 2
        move = (e_mm / 1000.0) * fall[:, None] * u[None, :]
        pos = {int(p): k for k, p in enumerate(self.s_idx)}
        held = np.array([p in pos for p in pts.tolist()], bool)
        new = self.s_val.copy()
        rows = np.array([pos[int(p)] for p in pts[held]], dtype=np.int64)
        if len(rows):
            new[rows] = (self.s_val[rows].astype(np.float64) + move[held] / LAUGH["jawOpen"]).astype(np.float32)
        changed = np.nonzero((new.view("<u4") != self.s_val.view("<u4")).any(axis=1))[0]
        # O9: jawOpen alone at 1.0, the triangles with a moved corner
        dense_old = np.zeros_like(self.P0)
        dense_old[self.s_idx] = self.s_val
        dense_new = np.zeros_like(self.P0)
        dense_new[self.s_idx] = new
        movedpt = np.zeros(len(self.P0), bool)
        movedpt[self.s_idx[changed]] = True
        tri = self.idx[movedpt[self.idx].any(axis=1)]
        def nrm(P):
            return np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]])
        n0, n1 = nrm(self.P0 + dense_old), nrm(self.P0 + dense_new)
        ok = np.linalg.norm(n0, axis=1) > 1e-14
        turned = int(((n0 * n1).sum(axis=1) < 0)[ok].sum())
        other = int((within & ~soft).sum())
        return {"e": e_mm, "R": r_mm, "points": int(len(pts)), "held": int(held.sum()), "notHeld": int((~held).sum()),
                "valuesChanged": int(len(changed)), "otherPartsWithinR": other, "trianglesWithAMovedCorner": int(len(tri)),
                "turnedAtJaw1": turned, "largestMoveInTheLaughMm": float(np.linalg.norm(move, axis=1).max() * 1000) if len(pts) else 0.0,
                "_new": new, "_changed": changed, "_dense_new": dense_new}

    def built(self, pl):
        """The file's bytes with the plan's values: (bytes, the say)."""
        new, changed = pl["_new"], pl["_changed"]
        binb = bytearray(self.bin)
        for k in changed.tolist():
            binb[self.v_off + 12 * k:self.v_off + 12 * k + 12] = new[k].astype("<f4").tobytes()
        body = self.text.rstrip(b" ")
        root = skip_space(body, 0)
        dn = pl["_dense_new"].astype(np.float32)
        do = np.zeros_like(dn)
        do[self.s_idx] = self.s_val
        a = self.g["accessors"][self.jaw_acc]
        cuts = []
        say = {}
        # The list's min and max are rewritten only in the numbers where the values' own least or greatest changes; a
        # number the file declares that is not its values' own (said in "declaredIsNotTheValuesOwn") is left as written.
        notown = []
        for key, fn in (("min", np.min), ("max", np.max)):
            was = a[key]
            old32, now32 = fn(do, axis=0), fn(dn, axis=0)
            notown += [f"{key}[{k}] declared {was[k]!r}, the values' own {float(old32[k])!r}" for k in range(3) if np.float32(was[k]) != old32[k]]
            if all(old32[k] == now32[k] for k in range(3)):
                continue
            v0, v1 = find(body, root, ["accessors", self.jaw_acc, key])
            like = body[v0:v1]
            sep = ", " if b", " in like else ","
            vals = [was[k] if old32[k] == now32[k] else float(np.format_float_positional(now32[k], unique=True, trim="0")) for k in range(3)]
            txt = ("[" + sep.join(repr(x) for x in vals) + "]").encode()
            cuts.append((v0, v1, txt))
            say[key] = {"was": like.decode(), "is": txt.decode()}
        if notown:
            say["declaredIsNotTheValuesOwn"] = notown
        out = body
        for v0, v1, txt in sorted(cuts, reverse=True):
            out = out[:v0] + txt + out[v1:]
        pad = (-len(out)) % 4
        out_text = out + b" " * pad
        rest = self.rest[:8] + bytes(binb)
        total = 12 + 8 + len(out_text) + len(rest)
        data = struct.pack("<4sII", b"glTF", self.version, total) + struct.pack("<I4s", len(out_text), b"JSON") + out_text + rest
        say = {"listBytesRead": len(self.text), "listWithoutPaddingRead": len(body), "listWithoutPadding": len(out), "listPadding": pad,
               "listBytes": len(out_text), "bytesRead": len(self.b), "bytes": total, "bytesAgainstTheReadFile": total - len(self.b), "minMax": say}
        return data, say


def pub(pl):
    return {k: v for k, v in pl.items() if not k.startswith("_")}


def cmd_read(a):
    for p in a.files:
        h = Head(p)
        fr = h.frame()
        acc = h.g["accessors"][h.jaw_acc]
        print(json.dumps({"file": p, "bytes": len(h.b), "blob": blob(p), "listBytes": len(h.text), "points": len(h.P0), "triangles": len(h.idx),
                          "jawOpenAccessor": h.jaw_acc, "sparseCount": h.s_count, "valuesAtByteOfTheBinaryPart": h.v_off, "min": acc["min"], "max": acc["max"],
                          "rimPoints": int(len(fr["rim"])), "C": {"point": fr["c"], "atMm": [round(x * 1000, 3) for x in fr["C"]]},
                          "u": [round(x, 4) for x in fr["u"]], "rimPointsWithin6mmOfC": fr["rimNear"]}))
    return 0


def check(base, made, quiet=False):
    hb, hm = Head(base), Head(made)
    bad = []
    entries = None
    if len(hb.bin) != len(hm.bin):
        bad.append("the binary part's length differs")
    else:
        at = np.nonzero(np.frombuffer(hb.bin, "u1") != np.frombuffer(hm.bin, "u1"))[0]
        lo, hi = hb.v_off, hb.v_off + 12 * hb.s_count
        outside = int(((at < lo) | (at >= hi)).sum())
        if outside:
            bad.append(f"{outside} bytes of the binary part differ outside jawOpen's values")
        entries = sorted({int((p - lo) // 12) for p in at.tolist() if lo <= p < hi})
    diffs = sorted(differences(hb.g, hm.g))
    allowed = {f"/accessors/{hb.jaw_acc}/{key}/{k}" for key in ("min", "max") for k in range(3)}
    extra = [d for d in diffs if d not in allowed]
    if extra:
        bad.append(f"the list differs at {extra[:6]}")
    say = {"base": base, "made": made, "baseBlob": blob(base), "madeBlob": blob(made), "baseBytes": len(hb.b), "madeBytes": len(hm.b),
           "valuesThatDiffer": None if entries is None else len(entries),
           "thePointsOfThoseValues": None if entries is None else hashlib.sha256(json.dumps([int(hb.s_idx[k]) for k in entries]).encode()).hexdigest()[:16] + " (sha256, first 16, of the list of their point numbers)",
           "listDiffersAt": diffs, "O5": "MET" if not bad else "NOT MET", "O6": "MET" if not bad else "NOT MET", "notSo": bad}
    if not quiet:
        print("CHECK:", json.dumps(say))
    return 0 if not bad else 1


def cmd_make(a):
    h = Head(a.inp)
    pl = h.plan(a.e, a.R)
    data, say = h.built(pl)
    rec = {"read": {"file": a.inp, "blob": blob(a.inp)}, "plan": pub(pl), "toWrite": say}
    print("BEFORE WRITING:", json.dumps(rec))
    if pl["notHeld"]:
        print(f"NOT WRITTEN: {pl['notHeld']} points to be moved are not held by the sparse accessor")
        return 1
    if a.most is not None:
        print(f"the bound: {a.most} B; to write {say['bytes']} B; spare under the bound {a.most - say['bytes']} B")
        if say["bytes"] > a.most:
            print("NOT WRITTEN: the file would be longer than the bound")
            return 1
    open(a.out, "wb").write(data)
    code = check(a.inp, a.out)
    if a.record:
        rec["written"] = {"file": a.out, "bytes": len(data), "blob": blob(a.out), "sha256": hashlib.sha256(data).hexdigest()}
        open(a.record, "w").write(json.dumps(rec, indent=1) + "\n")
    print("WRITTEN:", a.out, len(data), "B, blob", blob(a.out))
    return code


def parse_log(text):
    """The rows' marks and printed numbers, by tier."""
    out = {"film": {}, "rough": {}}
    for line in text.splitlines():
        s = line.strip()
        m = re.search(r"Vince's (film|rough) head, as shipped", s)
        if s[:1] in ("✓", "×") and m:          # the verbose reporter: every row's line names its tier
            for key, frag in ROWS.items():
                if frag in s:
                    out[m.group(1)][key] = "green" if s[0] == "✓" else "red"
        m = re.search(r"faces: Vince's (film|rough) head, the laugh's opening from the (front|seat), ([\d.]+) mm wide: ([\d.]+) at 0\.04 .*?, ([\d.]+) at 0\.076 .*?, ([\d.]+) at 0\.15, ([\d.]+) at the middle", line)
        if m:
            out[m.group(1)][m.group(2) + "Numbers"] = {"wideMm": float(m.group(3)), "at004": float(m.group(4)), "at0076": float(m.group(5)), "at015": float(m.group(6)), "middle": float(m.group(7))}
    return out


def run_rows(tree, folder, log):
    env = dict(os.environ, NO_COLOR="1", VINCE_HEAD_DIR=os.path.abspath(folder))
    with open(log, "w") as f:
        code = subprocess.run(["npx", "vitest", "run", NAME, "-t", PATTERN, "--reporter=verbose"], cwd=tree, env=env, stdout=f, stderr=subprocess.STDOUT).returncode
    return code, parse_log(open(log, encoding="utf8", errors="replace").read())


def status(tree):
    return subprocess.run(["git", "status", "--short"], cwd=tree, capture_output=True, text=True).stdout


def cmd_search(a):
    from concurrent.futures import ThreadPoolExecutor
    os.makedirs(a.work, exist_ok=True)
    heads = {t: Head(os.path.join(a.pair, f"vince-head.{t}.glb")) for t in ("film", "rough")}
    frames = {t: heads[t].frame() for t in heads}
    before = status(a.tree)
    code, base = run_rows(a.tree, a.pair, os.path.join(a.work, "pair_n.log"))
    json.dump({"exit": code, "rows": base, "pair": {t: {"blob": blob(heads[t].path), "bytes": len(heads[t].b)} for t in heads},
               "C": {t: {"point": frames[t]["c"], "atMm": [round(x * 1000, 3) for x in frames[t]["C"]], "u": [round(x, 4) for x in frames[t]["u"]], "rimNear": frames[t]["rimNear"]} for t in heads}},
              open(os.path.join(a.work, "pair_n.json"), "w"))
    cands = [(e, r) for e in ES for r in RS]

    def one(k):
        e, r = cands[k]
        d = os.path.join(a.work, f"c{k}")
        os.makedirs(d, exist_ok=True)
        files = {}
        for t in heads:
            pl = heads[t].plan(e, r, frames[t])
            data, say = heads[t].built(pl)
            files[t] = {"plan": pub(pl), "toWrite": say}
            open(os.path.join(d, f"vince-head.{t}.glb"), "wb").write(data)
        code, rows = run_rows(a.tree, d, os.path.join(a.work, f"c{k}.log"))
        shutil.rmtree(d)
        return {"k": k, "e": e, "R": r, "exit": code, "rows": rows, "files": files}

    with ThreadPoolExecutor(4) as ex, open(os.path.join(a.work, "rows.jsonl"), "w") as f:
        for rec in ex.map(one, range(len(cands))):
            f.write(json.dumps(rec) + "\n")
            f.flush()
    after = status(a.tree)
    print(f"search: {len(cands)} candidates read; the tree's status is {'as before' if before == after else 'NOT AS BEFORE'}")
    return 0 if before == after else 1


BAND = {"at004": (0.045, 0.085), "at0076": (0.092, 0.132)}


def judge(rec, base):
    """Per tier the bars' parts; a candidate qualifies when all hold on both tiers."""
    out = {}
    for t in ("film", "rough"):
        r, b, f = rec["rows"][t], base["rows"][t], rec["files"][t]
        fn, sn = r.get("frontNumbers"), r.get("seatNumbers")
        o1 = bool(fn) and all(BAND[k][0] - 1e-9 <= fn[k] <= BAND[k][1] + 1e-9 for k in BAND)
        out[t] = {
            "O1": o1,
            "O2": r.get("seat") == "green",
            "behind": r.get("behind") == "green", "A": r.get("A") == "green", "B": r.get("B") == "green",
            "O3": bool(fn) and bool(sn) and fn["wideMm"] >= b["frontNumbers"]["wideMm"] - 1e-9 and sn["wideMm"] >= b["seatNumbers"]["wideMm"] - 1e-9,
            "O9": f["plan"]["turnedAtJaw1"] == 0,
            "held": f["plan"]["notHeld"] == 0,
            "O7": f["toWrite"]["bytes"] <= f["toWrite"]["bytesRead"],
        }
    return out


def cmd_print(a):
    base = json.load(open(os.path.join(a.work, "pair_n.json")))
    recs = [json.loads(l) for l in open(os.path.join(a.work, "rows.jsonl"))]
    P = print
    P("laugh_corner_out: THE SEARCH'S PRINT (bars: scratch/laugh_corner_out.bars.txt). Every number here is read by this tool:")
    P("the rows' numbers and marks by the rows' own code (tests/faces.head.vince.test.ts in the game tree) on each candidate's two")
    P("files as they would be written; the candidates' files were scratch, are no make, and were deleted when read.")
    P("A row's mark is the gate's own: green is what the run prints with a tick. The front row, row B on both tiers and row A on")
    P("rough stand as `it.fails` on a head built by fit_head.py: their tick is a failure that was expected and had.")
    for t in ("film", "rough"):
        b = base["rows"][t]
        P(f"PAIR N {t}: blob {base['pair'][t]['blob'][:8]}, {base['pair'][t]['bytes']} B; front {b.get('frontNumbers')}; seat {b.get('seatNumbers')}; marks "
          + ", ".join(f"{k} {b.get(k)}" for k in ROWS))
        P(f"    C: point {base['C'][t]['point']} at {base['C'][t]['atMm']} mm in the laugh; u {base['C'][t]['u']}; {base['C'][t]['rimNear']} other rim points within 6 mm")
    P(f"THE LATTICE: e {ES} mm, R {RS} mm: {len(recs)} candidates read.")
    judged = [(r, judge(r, base)) for r in recs]
    keys = ["O1", "O2", "behind", "A", "B", "O3", "O9", "held", "O7"]
    P("COUNTS of candidates that hold each part, film / rough / both tiers:")
    for k in keys:
        fl = sum(j["film"][k] for _, j in judged)
        ro = sum(j["rough"][k] for _, j in judged)
        bo = sum(j["film"][k] and j["rough"][k] for _, j in judged)
        P(f"    {k:7s} {fl:3d} / {ro:3d} / {bo:3d}")
    quals = [(r, j) for r, j in judged if all(j[t][k] for t in j for k in keys)]
    P(f"QUALIFY (all parts on both tiers): {len(quals)} of {len(recs)}")
    P("EVERY CANDIDATE: e R | film: at 0.04, at 0.076, wide front, seat at 0.04, at 0.076, wide seat, points moved/not held, turned | rough: the same | parts not held")
    for r, j in judged:
        cells = []
        for t in ("film", "rough"):
            fn, sn, pl = r["rows"][t].get("frontNumbers") or {}, r["rows"][t].get("seatNumbers") or {}, r["files"][t]["plan"]
            cells.append(f"{fn.get('at004')} {fn.get('at0076')} {fn.get('wideMm')} {sn.get('at004')} {sn.get('at0076')} {sn.get('wideMm')} {pl['points']}/{pl['notHeld']} {pl['turnedAtJaw1']}")
        miss = [f"{t}:{k}" for t in ("film", "rough") for k in keys if not j[t][k]]
        P(f"    {r['e']:.1f} {r['R']:4.1f} | {cells[0]} | {cells[1]} | {' '.join(miss) if miss else 'QUALIFIES'}")
    if not quals:
        P("THE CHOICE: NO CANDIDATE QUALIFIES. Nothing is made (the bars: closed unmade by name).")
        return 0
    e = min(r["e"] for r, _ in quals)
    R = max(r["R"] for r, _ in quals if r["e"] == e)
    r = [r for r, _ in quals if r["e"] == e and r["R"] == R][0]
    P(f"THE CHOICE (the least e; for it the greatest R): e {e} mm, R {R} mm")
    for t in ("film", "rough"):
        f = r["files"][t]
        P(f"    {t}: {json.dumps(f['plan'])}")
        P(f"    {t}: O7's arithmetic: {json.dumps(f['toWrite'])}")
        P(f"    {t}: rows {json.dumps(r['rows'][t])}")
    P("O7: the film file is 9,989,532 B against the limit 10,000,000 B (spare 10,468 B); the chosen film file would be "
      f"{r['files']['film']['toWrite']['bytes']} B ({r['files']['film']['toWrite']['bytesAgainstTheReadFile']:+d} B against pair n's).")
    return 0


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("read"); p.add_argument("files", nargs="+")
    p = sub.add_parser("make"); p.add_argument("inp"); p.add_argument("out"); p.add_argument("--e", type=float, required=True); p.add_argument("--R", type=float, required=True); p.add_argument("--most", type=int); p.add_argument("--record")
    p = sub.add_parser("check"); p.add_argument("base"); p.add_argument("made")
    p = sub.add_parser("search"); p.add_argument("pair"); p.add_argument("tree"); p.add_argument("work")
    p = sub.add_parser("print"); p.add_argument("work")
    a = ap.parse_args()
    if any("references/approved" in os.path.abspath(str(v)) for v in vars(a).values() if isinstance(v, (str, list))):
        raise SystemExit("never on a file inside references/approved/")
    return {"read": cmd_read, "make": cmd_make, "check": lambda a: check(a.base, a.made), "search": cmd_search, "print": cmd_print}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
