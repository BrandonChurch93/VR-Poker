#!/usr/bin/env python3
"""B6803 (2): by file, no page, no draw. Pushed with WORDS_D_b6803.md, before the run. It sets, as printed strings:
  - frame 46's counts by this drawer (b6374's own reader) beside b6374's own drawer's 0, 9, 12, 3 (RESULT_b6374.md), and each of its 24 stills'
    sha256 beside b6374's own;
  - the 68 weights the page's head held at its draw at frame 46, by name, number for number, beside the bound program's own and b6537's probe's;
  - the four triangles' corners as the page held them at that draw (the page's own index, position, shapes, weights and matrices), the same corners
    made here from the head's file with the bound program's own weights and matrices, and the lay's corners (b6788/out/ra.out);
  - frame 20: the head's matrixWorld and weights at its draw, beside frame 46's; they are written to frame20_head.json beside the print.
The loader of the head's file is ra_b6788.py's, its lines from `b = open(GLB` to acc's `return out` as they stand there.

  python3 -B result_d_b6803.py PRINT.json READER.out STAGE_DRAW.out            prints "result_d_b6803.py | <key> | <string>"
  python3 -B result_d_b6803.py PRINT.json READER.out STAGE_DRAW.out --paper F  also says whether the paper holds each string

Ends 1 if a NOTE was printed or the paper does not hold a string. A forecast that FELL does not end it 1: it is said. No cause is named here.
"""
import json, os, re, struct, sys
import numpy as np

ME = "result_d_b6803.py"
HERE = os.path.dirname(os.path.abspath(__file__))
KPRINT = os.path.join(HERE, "../b6754/out/k/print.json"); CPRINT = os.path.join(HERE, "../b6777/out/c/print.json"); RAOUT = os.path.join(HERE, "../b6788/out/ra.out")
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; R74 = "/dev/shm/mi/b6374/draw/print.json"; PROBE = "/dev/shm/mi/b6537/draw/probe.json"; W = 1080
CAMS = ["c1_seat", "c2_seat_r20", "c3_seat_l20", "c4_draws_seat"]
B74 = {"c1_seat": 0, "c2_seat_r20": 9, "c3_seat_l20": 12, "c4_draws_seat": 3}   # RESULT_b6374.md
TRIAT = {9462: "c2_seat_r20", 8765: "c3_seat_l20", 8772: "c3_seat_l20", 11358: "c3_seat_l20"}
PXTOL, MMTOL = 0.05, 0.05   # the forecast's bounds (WORDS_D_b6803.md), written before the run
out, notes = [], 0


def give(key, text):
    out.append((key, text))
    print(f"{ME} | {key} | {text}")


def note(text):
    global notes
    notes += 1
    print(f"{ME} | NOTE | {text}")


def section(name, fn):
    try:
        fn()
    except Exception as e:   # a section that cannot be made is said, and the others are still made
        note(f"{name} could not be made: {type(e).__name__}: {str(e)[:300]}")


P, RD, ST = sys.argv[1], sys.argv[2], sys.argv[3]
J = json.load(open(P)); K = json.load(open(KPRINT)); C2 = json.load(open(CPRINT)); r74 = json.load(open(R74)); pr = json.load(open(PROBE))
b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen]); bin0 = 20 + clen + 8; CT = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
def view(vi, dt, n, off=0): v = j["bufferViews"][vi]; assert not v.get("byteStride"); return np.frombuffer(b, dt, n, bin0 + v.get("byteOffset", 0) + off)
def acc(i, w):
    a = j["accessors"][i]; n = a["count"]; dt = CT[a["componentType"]]
    out = view(a["bufferView"], dt, n * w, a.get("byteOffset", 0)).reshape(-1, w).copy() if "bufferView" in a else np.zeros((n, w), dt)
    if "sparse" in a:
        sp = a["sparse"]; ix = view(sp["indices"]["bufferView"], CT[sp["indices"]["componentType"]], sp["count"], sp["indices"].get("byteOffset", 0))
        out[ix] = view(sp["values"]["bufferView"], dt, sp["count"] * w, sp["values"].get("byteOffset", 0)).reshape(-1, w)
    return out

m = [x for x in j["meshes"] if x.get("name") == "head"][0]; prim = m["primitives"][0]; names = m["extras"]["targetNames"]
R32 = acc(prim["attributes"]["POSITION"], 3); TR = acc(prim["indices"], 1).ravel().astype(np.int64).reshape(-1, 3)
probe = [x for x in pr["draws"] if x["name"] == "head"][0]
M4 = lambda a: np.array(a, float).reshape(4, 4).T          # the page's 16 numbers stand column by column
num = lambda x: isinstance(x, (int, float)) and not isinstance(x, bool)
g9 = lambda x: float(f"{float(x):.9g}")                   # the probe printed nine figures
far = lambda a, b: float(np.abs(np.array(a, float) - np.array(b, float)).max())
F = (J.get("framesAsked") or [None])[-1]
hooked = {h["cell"]: h for h in J.get("hooked") or []}
st = {}

# ---- the run ----
def s_run():
    for l in open(ST, encoding="utf-8").read().splitlines():
        if l.startswith("the run: exit") or l.startswith("files: ") or " before the ONE page run" in l or " after the run: " in l:
            give("run." + str(sum(1 for k, _ in out if k.startswith("run.")) + 1), l.strip()[:600])
    give("r.print", f"the drawer's print: {J.get('seconds')} s; cells {len(J.get('cells', []))} of 4; reads at the head's draw {len(J.get('hooked') or [])} of 2; "
         f"frame 20 read: {'yes' if J.get('then') else 'no'}; the error it holds: {(J.get('error') or 'none')[:300]}")
    give("r.left", f"left out by the drawer's own stops (310 s a cell, 324 s a read, 320 s frame 20): {J.get('left') or 'none'}")
    give("r.checks", "the drawer's own checks: " + json.dumps(J.get("checks"), sort_keys=True))
    give("r.first", "frame 0 timed first: " + json.dumps(J.get("firstFrame"), sort_keys=True))
    scan, kscan = J.get("scan") or [], K["scan"]
    same = sum(1 for a, b in zip(scan, kscan) if a["f"] == b["f"] and a["jaw"] == b["jaw"] and a["action"] == b["action"])
    inst = J.get("instant") or {}
    st["scan"] = same == 53 and len(scan) == 53 and inst.get("f") == 46
    give("r.scan", f"the scan: {len(scan)} frames; the same frame, action and jawOpen as read K's at {same} of {len(kscan)}; "
         f"the instant by b6374's rule: frame {inst.get('f')}, jawOpen {inst.get('jaw')}; the frames stilled: {J.get('framesAsked')}")
    for fr in J.get("frames") or []:
        give(f"r.f{fr['f']}", f"frame {fr['f']} as the page gave it: action {fr['at'].get('action')}, tick {fr['at'].get('worldTick')}, "
             f"line {fr['at'].get('lineId')}, jawOpen in the scan {fr['scan'].get('jaw')}")

# ---- the control: frame 46's counts and bytes beside b6374's own ----
def s_control():
    cells = {c["cell"]: c for c in J.get("cells", [])}
    got, cur = {}, None
    for l in open(RD, encoding="utf-8").read().splitlines():
        mm = re.match(r"(f(\d+)_(c\d_\w+)) \| .*\| px a part: (.*) \| px that pass in two parts' stills (\d+) \| groups (\d+)$", l)
        if mm:
            cur = mm.group(3); got[cur] = {"parts": mm.group(4), "apart": None}
            continue
        if cur is None:
            continue
        if "no px of parts 1 to 5" in l:
            got[cur].update(apart=0, opening=0)
        mm = re.search(r"the opening: (\d+) px, box x (\d+) to (\d+), y (\d+) to (\d+) \| px of parts 1 to 5 apart from it: (\d+) in (\d+) groups; by part (\{.*\})", l)
        if mm:
            got[cur].update(opening=int(mm.group(1)), box=f"x {mm.group(2)} to {mm.group(3)}, y {mm.group(4)} to {mm.group(5)}", apart=int(mm.group(6)), bypart=mm.group(8))
    sameN = read = 0
    for c in CAMS:
        g = got.get(c); short = c.split("_")[0]
        if not g or g["apart"] is None:
            give(f"k.{short}", f"frame {F}, {short}: NOT DRAWN or not read (b6374's own drawer: {B74[c]})")
            continue
        read += 1; ok = g["apart"] == B74[c]; sameN += 1 if ok else 0
        give(f"k.{short}", f"frame {F}, {short}: px of parts 1 to 5 apart from the opening {g['apart']} by this drawer; b6374's own drawer {B74[c]}: "
             f"{'the same' if ok else 'NOT the same'}; the opening {g.get('opening')} px, box {g.get('box', 'none')}; by part {g.get('bypart', '{}')}; px a part: {g['parts']}")
    st["counts"] = (sameN, read)
    give("k.counts", f"frame {F}: this drawer's count is b6374's own drawer's at {sameN} of {read} cells read (4 asked): this drawer "
         f"{[got.get(c, {}).get('apart') for c in CAMS]}, b6374's {[B74[c] for c in CAMS]}")
    old = {c["key"]: c for c in r74["cells"]}; ps = pn = qs = qn = 0; diff = []
    for c in CAMS:
        if c not in cells:
            continue
        pn += 1; a = cells[c]["plainSha256"] == old[c]["plainSha256"]; ps += 1 if a else 0
        if not a:
            diff.append(f"{c.split('_')[0]} plain")
        for k, v in cells[c]["parts"].items():
            if not v.get("file"):
                continue
            qn += 1; a = v["sha256"] == old[c]["parts"][k].get("sha256"); qs += 1 if a else 0
            if not a:
                diff.append(f"{c.split('_')[0]} {v['name']}")
    st["bytes"] = (ps, pn, qs, qn)
    give("k.bytes", f"frame {F}: this drawer's stills are byte for byte b6374's own (sha256): plain {ps} of {pn}, painted {qs} of {qn}; not the same: {diff or 'none'}")
    ha = sum(1 for c in cells.values() if c.get("paintsHoldTheHeadsOwnWeightsArray")); hw = sum(1 for c in cells.values() if c.get("weightsAfterTheLastPaintTheSame"))
    give("k.paints", f"after the cell each paint holds the head's own weights array: {ha} of {len(cells)}; the paint left the weights as they were: {hw} of {len(cells)}")

# ---- the reads at the head's draw ----
def s_hooked():
    ok = 0
    for c in ("c2_seat_r20", "c3_seat_l20"):
        h = hooked.get(c); short = c.split("_")[0]
        if not h:
            give(f"h.{short}", f"frame {F}, {short}: no read at the head's draw")
            continue
        r = h["read"]; good = r.get("drawsOfTheHead", 0) >= 1 and r.get("theHookIsBack") is True and not r.get("error") and h.get("theSameBytesAsTheControlsPlain") is True; ok += 1 if good else 0
        give(f"h.{short}", f"frame {F}, {short}: draws of the head in the still {r.get('drawsOfTheHead')} (the first is read); the hook put back: {r.get('theHookIsBack')}; error: {(r.get('error') or 'none')[:200]}; "
             f"the read still's bytes are the control's plain's: {h.get('theSameBytesAsTheControlsPlain')} ({h.get('sha256', '')[:16]} beside {(h.get('theControlsPlainSha256') or '')[:16]}); "
             f"the geometry drawn is the head's own: {r.get('geometryIsTheHeads')}; index count {r.get('indexCount')} ({(r.get('indexCount') or 0) // 3} triangles; the file {len(TR)}); "
             f"shapes in the geometry {r.get('shapesInTheGeometry')}; shapes are added to the place (relative): {r.get('relative')}; viewport {r.get('viewport')}; drawing buffer {r.get('drawingBuffer')}")
    st["hooked"] = ok

# ---- the 68 weights by name ----
def s_weights():
    h = hooked.get("c2_seat_r20") or hooked.get("c3_seat_l20")
    if not h:
        give("w.none", "the 68 weights: NOT READ (no read at the head's draw)"); return
    r = h["read"]; wb = r["weightsByName"]; dic = r["dictionary"]; pw = r.get("programWeights") or []
    order = sum(1 for k, n in enumerate(names) if dic.get(n) == k)
    give("w.count", f"read at frame {F}, {h['cell'].split('_')[0]}: weights in the head's own array {r.get('weightsCount')}; names in its dictionary {len(dic)}; "
         f"the file's 68 names stand at the same number in the page's dictionary at {order} of {len(names)}")
    progOK = len(pw) == len(wb) and all(num(x) for x in pw)
    if not progOK:
        give("w.program", f"the bound program gave a number for morphTargetInfluences[i] at {sum(1 for x in pw if num(x))} of {len(pw)}; what it gave at 0: {json.dumps(pw[0] if pw else None)[:120]}")
    e9 = e32 = nz = pz = 0; worst = (0.0, None)
    for n in names:
        x = wb.get(n); z = probe["weights"].get(n, 0); y = pw[dic[n]] if progOK else None
        nz += 1 if x else 0; pz += 1 if z else 0
        a = x is not None and g9(x) == float(z); e9 += 1 if a else 0
        b = progOK and float(np.float32(x)) == float(y); e32 += 1 if b else 0
        if x is not None and abs(x - z) > worst[0]:
            worst = (abs(x - z), n)
        give(f"w.{n}", f"{n}: the head's own array {x!r} | the bound program {y!r} | b6537's probe {z!r}{'' if n in probe['weights'] else ' (not printed there)'} | "
             f"to nine figures the probe's: {a} | as a 32-bit float the program's: {b if progOK else 'not read'}")
    st["w9"] = e9; st["w32"] = e32 if progOK else None
    o = hooked.get("c3_seat_l20"); same3 = sum(1 for n in names if o and o["read"]["weightsByName"].get(n) == wb.get(n)) if o and o is not h else None
    give("w.sum", f"the 68 weights at the head's draw, frame {F}: not 0 in the head's own array {nz}, in b6537's probe {pz}; to nine figures the probe's at {e9} of {len(names)}; "
         f"as a 32-bit float the bound program's at {e32 if progOK else 'not read'} of {len(names)}; the greatest difference from the probe {worst[0]:.3g} ({worst[1]}); "
         f"c3's read holds the same numbers as c2's at {same3} of {len(names)}; morphTargetBaseInfluence: the program {r.get('programBaseInfluence')!r}, by the mesh {r.get('baseInfluenceByTheMesh')!r}")

# ---- the matrices ----
def s_matrices():
    for c in ("c2_seat_r20", "c3_seat_l20"):
        h = hooked.get(c); short = c.split("_")[0]
        if not h:
            continue
        r = h["read"]; pmv, ppj = r.get("programModelView"), r.get("programProjection")
        t = f"frame {F}, {short}: the head's matrixWorld at its draw beside b6537's probe's: greatest difference of 16 numbers {far(r['matrixWorld'], probe['matrixWorld']):.3g}; "
        t += f"the bound program's modelViewMatrix beside the mesh's: {far(pmv, r['modelViewMatrix']):.3g}; " if isinstance(pmv, list) else f"the bound program's modelViewMatrix: not given ({json.dumps(pmv)[:80]}); "
        t += f"the bound program's projectionMatrix beside the camera's: {far(ppj, r['cameraProjection']):.3g}; " if isinstance(ppj, list) else f"the bound program's projectionMatrix: not given ({json.dumps(ppj)[:80]}); "
        t += f"the camera's projectionMatrix beside the lay's MADE one: {far(r['cameraProjection'], pr['made']['projectionMatrix']):.3g}"
        if c == "c3_seat_l20":
            t += f"; the camera's matrixWorld beside the lay's MADE one (c3's eye): {far(r['cameraWorld'], pr['made']['matrixWorld']):.3g}"
        give(f"m.{short}", t)

# ---- the four triangles' corners ----
def prog_corners(r, t):
    pw, dic, bi = r["programWeights"], r["dictionary"], r.get("programBaseInfluence")
    MV, PJ = M4(r["programModelView"]), M4(r["programProjection"]); rows = TR[t]; Q = R32[rows].astype(float) * (bi if num(bi) else 1.0)
    for k, tg in enumerate(prim["targets"]):
        w = pw[dic[names[k]]]
        if w:
            Q = Q + acc(tg["POSITION"], 3)[rows].astype(float) * w
    V = np.c_[Q, np.ones(3)] @ MV.T; Cc = V @ PJ.T
    return np.stack([(Cc[:, 0] / Cc[:, 3] + 1) / 2 * W, (1 - Cc[:, 1] / Cc[:, 3]) / 2 * W], 1), -V[:, 2]

def s_corners():
    lay = {}
    for l in open(RAOUT, encoding="utf-8").read().splitlines():
        mm = re.search(r"CELL \d: (\S+) px \(\d+, \d+\), triangle (\d+) .*by the lay \(([\d.]+), ([\d.]+)\), \(([\d.]+), ([\d.]+)\), \(([\d.]+), ([\d.]+)\) px at depth ([\d.]+), ([\d.]+), ([\d.]+) m", l)
        if mm:
            v = [float(x) for x in mm.groups()[2:]]; lay[int(mm.group(2))] = (mm.group(1), np.array(v[:6]).reshape(3, 2), np.array(v[6:]))
    inP = inG = nP = nG = 0
    for t, c in TRIAT.items():
        h = hooked.get(c); short = c.split("_")[0]; cs = (h or {}).get("read", {}).get("tris", {}).get(str(t))
        if not cs or t not in lay:
            give(f"t.{t}", f"triangle {t} at {short}: NOT READ (the page's corners: {'read' if cs else 'none'}; the lay's: {'read' if t in lay else 'none'})")
            continue
        r = h["read"]; rows = [x["row"] for x in cs]; frow = [int(x) for x in TR[t]]; lpx, ldp = lay[t][1], lay[t][2]
        ppx = np.array([x["px"] for x in cs]); pdp = np.array([x["depthMetres"] for x in cs]); bdiff = far([x["base"] for x in cs], R32[frow]) if rows == frow else None
        dpx = float(np.linalg.norm(ppx - lpx, axis=1).max()); dmm = float(np.abs(pdp - ldp).max() * 1000); nP += 3
        inP += int(((np.linalg.norm(ppx - lpx, axis=1) <= PXTOL) & (np.abs(pdp - ldp) * 1000 <= MMTOL)).sum())
        f3 = lambda a: ", ".join(f"({x[0]:.3f}, {x[1]:.3f})" for x in a); f6 = lambda a: ", ".join(f"{x:.6f}" for x in a)
        txt = (f"triangle {t} at {short}, frame {F}: its rows by the page's own index {rows}, by the file {frow}: {'the same' if rows == frow else 'NOT the same'}; "
               f"the rows' places at rest beside the file's: greatest difference {('%.3g m' % bdiff) if bdiff is not None else 'not set beside (other rows)'}; shapes that move each corner {[x['shapesThatMoveIt'] for x in cs]}; "
               f"corners as the page held them at the draw (its own index, position, shapes, weights, matrices) {f3(ppx)} px at depth {f6(pdp)} m; "
               f"by the lay {f3(lpx)} px at depth {f6(ldp)} m; the page's from the lay's: at most {dpx:.4f} px and {dmm:.4f} mm of depth")
        if isinstance(r.get("programModelView"), list) and isinstance(r.get("programProjection"), list) and all(num(x) for x in r.get("programWeights") or [None]):
            gpx, gdp = prog_corners(r, t); gx = float(np.linalg.norm(gpx - lpx, axis=1).max()); gm = float(np.abs(gdp - ldp).max() * 1000); nG += 3
            inG += int(((np.linalg.norm(gpx - lpx, axis=1) <= PXTOL) & (np.abs(gdp - ldp) * 1000 <= MMTOL)).sum())
            txt += (f"; by the file's rows and shapes with the bound program's own weights and matrices {f3(gpx)} px at depth {f6(gdp)} m; from the lay's: at most {gx:.4f} px and {gm:.4f} mm; "
                    f"from the page's own: at most {float(np.linalg.norm(gpx - ppx, axis=1).max()):.4f} px and {float(np.abs(gdp - pdp).max() * 1000):.4f} mm")
        else:
            txt += "; by the bound program's own weights and matrices: NOT MADE (the program gave not all of them)"
        give(f"t.{t}", txt)
    st["corners"] = (inP, nP, inG, nG)
    give("t.sum", f"corners within {PXTOL} px and {MMTOL} mm of depth of the lay's: by the page's own numbers {inP} of {nP} read (12 asked); by the bound program's own weights and matrices {inG} of {nG} made")

# ---- frame 20 ----
def s_then():
    T = J.get("then")
    if not T:
        give("n.20", "frame 20: NOT READ (the print holds no `then`)"); return
    r = T["read"]; h46 = (hooked.get("c2_seat_r20") or hooked.get("c3_seat_l20") or {}).get("read")
    old = {c["key"]: c for c in C2.get("cells", [])}.get(f"f{T['f']}_{T['cell']}")
    wb = r.get("weightsByName") or {}; nz = {k: v for k, v in wb.items() if v}
    give("n.20", f"frame {T['f']} asked after the reads: action {T['at'].get('action')}, tick {T['at'].get('worldTick')}, jawOpen in the scan {T['scan'].get('jaw')}; at {T['cell'].split('_')[0]}: draws of the head {r.get('drawsOfTheHead')}; "
         f"the hook put back: {r.get('theHookIsBack')}; error: {(r.get('error') or 'none')[:200]}; the still's bytes are item 2's own plain of that frame and cell (b6777): "
         f"{(T['sha256'] == old['plainSha256']) if old else 'no such cell there'} ({T['sha256'][:16]} beside {(old or {}).get('plainSha256', '')[:16]}); weights not 0: {len(nz)} of {len(wb)}, jawOpen {wb.get('jawOpen')!r}")
    if r.get("matrixWorld") and h46:
        a, b = np.array(r["matrixWorld"], float), np.array(h46["matrixWorld"], float); za, zb = a[8:11] / np.linalg.norm(a[8:11]), b[8:11] / np.linalg.norm(b[8:11])
        ang = float(np.degrees(np.arccos(np.clip(za @ zb, -1, 1)))); mv = float(np.linalg.norm(a[12:15] - b[12:15]) * 1000)
        st["then"] = far(a, b)
        give("n.20m", f"the head's matrixWorld at its draw, frame {T['f']} beside frame {F} (this run's own reads): greatest difference of 16 numbers {far(a, b):.6g}; its place "
             f"{[round(float(x), 6) for x in a[12:15]]} beside {[round(float(x), 6) for x in b[12:15]]}, {mv:.3f} mm apart; its forward axis turned {ang:.4f} degrees; beside b6537's probe's (frame 46): {far(a, probe['matrixWorld']):.6g}")
        f = os.path.join(os.path.dirname(os.path.abspath(P)), "frame20_head.json")
        json.dump({"frame": T["f"], "from": os.path.abspath(P), "matrixWorld": r["matrixWorld"], "weights": wb}, open(f, "w"), indent=1)
        give("n.20f", f"frame {T['f']}'s matrixWorld and 68 weights as read are written to {f} (shared memory; nothing in the tree)")

for nm, fn in [("the run", s_run), ("the control", s_control), ("the reads", s_hooked), ("the weights", s_weights), ("the matrices", s_matrices), ("the corners", s_corners), ("frame 20", s_then)]:
    section(nm, fn)

# ---- the forecasts of WORDS_D_b6803.md, as written before the run ----
hf = lambda ok: "NOT READ" if ok is None else ("HELD" if ok else "FELL")
give("g1", f"(G1) the scan as K's at 53 of 53 and the instant frame 46: {hf(st.get('scan'))}")
cn = st.get("counts"); give("g2", f"(G2) frame 46's four counts by this drawer are 0, 9, 12, 3: {hf(None if not cn or cn[1] != 4 else cn[0] == 4)} ({cn})")
by = st.get("bytes"); give("g3", f"(G3) its 24 stills are byte for byte b6374's own: {hf(None if not by or by[1] + by[3] != 24 else by[0] + by[2] == 24)} ({by})")
give("g4", f"(G4) both reads: the head drawn, the hook back, no error, the read still's bytes the control's plain's: {hf(None if 'hooked' not in st else st['hooked'] == 2)} ({st.get('hooked')} of 2)")
give("g5", f"(G5) the 68 weights are the probe's to nine figures at 68 of 68: {hf(None if 'w9' not in st else st['w9'] == 68)} ({st.get('w9')}); the bound program's as 32-bit floats at 68 of 68: {hf(None if st.get('w32') is None else st['w32'] == 68)} ({st.get('w32')})")
co = st.get("corners"); give("g6", f"(G6) the page's corners are within {PXTOL} px and {MMTOL} mm of the lay's at 12 of 12: {hf(None if not co or co[1] != 12 else co[0] == 12)} ({co})")
give("g7", f"(G7) the head's matrixWorld at frame 20 differs from frame 46's by more than 0.001 in one or more of its 16 numbers: {hf(None if 'then' not in st else st['then'] > 0.001)} ({st.get('then')})")

bad = 0
if "--paper" in sys.argv:
    paper = " ".join(open(sys.argv[sys.argv.index("--paper") + 1], encoding="utf-8").read().split())
    for key, text in out:
        ok = " ".join(text.split()) in paper
        bad += 0 if ok else 1
        print(f"{ME} | {'OK ' if ok else 'NOT'} | the paper holds {key} as printed: {ok}")
    print(f"{ME} | strings the paper does not hold as printed: {bad} of {len(out)}; notes: {notes}")
else:
    print(f"{ME} | strings given: {len(out)}; notes: {notes}")
sys.exit(1 if bad or notes else 0)
