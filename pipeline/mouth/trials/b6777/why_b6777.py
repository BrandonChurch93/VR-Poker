#!/usr/bin/env python3
"""B6777 (1): gives, by file, the numbers and the quoted lines of the paper WHY_b6777.md, and checks the paper holds them.

No page, no run of the page, no draw. It reads: K's pushed print.json; RESULT_b6697.md, RESULT_A_b6724.md,
RESULT_B_b6724.md, RESULT_K_b6754.md and r2_b6696.py as pushed; the head's file as the page got it by route (the copy
under /dev/shm, its sha256 said); b6537's probe.json and b6697's print.json under /dev/shm (if there); and the tip's
src by `git grep` in /dev/shm/c79 (read only; no src line is changed).

  python3 -B why_b6777.py                 prints "why_b6777.py | <key> | <string>"
  python3 -B why_b6777.py --paper FILE    also says for each string whether the paper holds it as printed

Ends 1 if a NOTE was printed or the paper does not hold a string.
"""
import hashlib
import json
import os
import re
import struct
import subprocess
import sys

ME = "why_b6777.py"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))))
T = os.path.join(ROOT, "pipeline/mouth/trials")
TIP = "0743e0b4e5e8990add0835022de9bcdd1b7c9ec5"
C79 = "/dev/shm/c79"
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"
PROBE = "/dev/shm/mi/b6537/draw/probe.json"
P97 = os.path.join(T, "b6697/out/print.json")

out, notes = [], 0


def give(key, text):
    out.append((key, text))
    print(f"{ME} | {key} | {text}")


def note(text):
    global notes
    notes += 1
    print(f"{ME} | NOTE | {text}")


def read(rel):
    return open(os.path.join(T, rel), encoding="utf-8").read()


def grep(pattern):
    env = dict(os.environ, GIT_NO_LAZY_FETCH="1")
    r = subprocess.run(["git", "-C", C79, "grep", "-n", "-E", pattern, TIP, "--", "src/*.ts"], capture_output=True,
                       text=True, env=env)
    lines = [l[len(TIP) + 1:] for l in r.stdout.splitlines()]
    files = sorted({l.split(":")[0] for l in lines})
    return lines, files


# ---- 1. the page's own state while it drew the head (K's pushed print) ----
K = json.load(open(os.path.join(T, "b6754/out/k/print.json")))
h = K["head"]
give("p.head", f"meshes named head under the mount {h['headMeshesUnderTheMount']}; material {h['material']}; skinned "
     f"{str(h['skinned']).lower()}; shapes {h['shapes']}; points {h['points']:,}")
states = {}
for cam, c in K["cams"].items():
    s = (c.get("hook") or {}).get("head")
    if s:
        states[cam] = s
if not states:
    note("K's print holds no state read at the head")
else:
    first = json.dumps(list(states.values())[0], sort_keys=True)
    same = sum(1 for s in states.values() if json.dumps(s, sort_keys=True) == first)
    s = list(states.values())[0]
    give("p.state", f"depthTest {str(s['depthTest']).lower()}, depthFunc {s['depthFunc']}, depthWrite "
         f"{str(s['depthWrite']).lower()}, blend {str(s['blend']).lower()}, cullFace {str(s['cullFace']).lower()}, "
         f"materialSide {s['materialSide']}, renderOrder {s['renderOrder']}; the same at {same} of {len(states)} cameras "
         f"({', '.join(states)})")

# ---- 2. the lines of pushed papers the paper quotes ----
r97 = read("b6697/RESULT_b6697.md")
QUOTES = [
    ("q.state1", "At the head's: depth test True, LEQUAL (515), depth write True, range [0, 1], BLEND False, cull True BACK (1029), front CCW (2305),"),
    ("q.state2", "polygon offset False, alpha to coverage False, sample coverage False, scissor False, stencil False, samples 4, depth bits 24."),
    ("q.weights", "Weights: 68 asked, 68 held by both"),
    ("q.glpos", "gl_Position lines: the head's [\"gl_Position = projectionMatrix * mvPosition;\"]"),
]
norm97 = " ".join(r97.split())
for key, q in QUOTES:
    n = norm97.count(" ".join(q.split()))
    if n == 0:
        note(f"RESULT_b6697.md does not hold: {q}")
    give(key, q)
    give(key + ".n", f"RESULT_b6697.md holds that line {n} time(s)")
m = re.findall(r"not 0: (\d+) in the head's", r97)
give("q.not0", f"weights not 0 in the head's program, by RESULT_b6697.md: {', '.join(m) if m else 'not found'}")

rows = [l for l in r97.splitlines() if re.match(r"\| [1-4] \| (9462|8765|8772|11358) \| [0-9.]+ \| [0-9.]+ \| [0-9.]+ \| (yes|no) \| \[", l)]
if len(rows) != 4:
    note(f"RESULT_b6697.md: rows of the lay's table for cells 1 to 4 found: {len(rows)}")
spans = []
for l in rows:
    give("t.row" + l.split("|")[1].strip(), l.strip())
    d = json.loads(re.search(r"\[[0-9., ]+\]", l).group(0))
    spans.append((max(d) - min(d)) * 1000)
give("t.span", "from the nearest corner to the farthest, by sum from those rows: " + ", ".join(f"{s:.2f}" for s in spans) + " mm")

rK = read("b6754/RESULT_K_b6754.md")
give("k.groups", f"RESULT_K_b6754.md holds '\"groups\": 0' {rK.count(chr(34) + 'groups' + chr(34) + ': 0')} time(s) and "
     f"'\"indexCount\": 37938' {rK.count(chr(34) + 'indexCount' + chr(34) + ': 37938')} time(s)")
rA, rB = read("b6724/RESULT_A_b6724.md"), read("b6724/RESULT_B_b6724.md")
give("a.mm", "lines of RESULT_A_b6724.md holding 12.25, 15.07, 15.85, 13.19: " +
     ", ".join(str(sum(1 for l in rA.splitlines() if v in l)) for v in ("12.25", "15.07", "15.85", "13.19")))
give("b.mm", f"lines of RESULT_B_b6724.md holding 0.75: {sum(1 for l in rB.splitlines() if '0.75' in l)}")

# ---- 3. the head's file as the page got it ----
if not os.path.exists(GLB):
    note(f"{GLB} is not there")
else:
    b = open(GLB, "rb").read()
    clen = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + clen])
    mesh = [x for x in j["meshes"] if x.get("name") == "head"][0]
    prim = mesh["primitives"][0]
    mat = j["materials"][prim["material"]]
    give("f.glb", f"sha256 {hashlib.sha256(b).hexdigest()[:16]}, {len(b):,} bytes; skins {len(j.get('skins', []))}; nodes with a "
         f"skin {sum(1 for n in j['nodes'] if 'skin' in n)}; the mesh head: {len(mesh['primitives'])} list of triangles, "
         f"material {mat.get('name')}, shapes {len(prim.get('targets', []))}, _PART on its points: "
         f"{'yes' if '_PART' in prim['attributes'] else 'no'}")
    give("f.mat", f"in that material: doubleSided {mat.get('doubleSided', 'not set')}; alphaMode {mat.get('alphaMode', 'not set')}; "
         f"alphaCutoff {mat.get('alphaCutoff', 'not set')}; extensions {sorted(mat.get('extensions', {})) or 'none'}")
    names = mesh.get("extras", {}).get("targetNames", [])
    if os.path.exists(PROBE):
        pr = json.load(open(PROBE))
        d = [x for x in pr["draws"] if x["name"] == "head"][0]
        w = d["weights"]
        give("l.probe", f"b6537's probe at the head: weights printed {len(w)}, not 0 {sum(1 for v in w.values() if v != 0)}; "
             f"names of the file's {len(names)} shapes met in it {sum(1 for n in names if n in w)}; jawOpen {w.get('jawOpen')}; "
             f"bones {json.dumps(d.get('bones'))}; relative {json.dumps(d.get('relative'))}; shapes {json.dumps(d.get('shapes'))}")
        if os.path.exists(P97):
            J97 = json.load(open(P97))
            found = []

            def walk(o, path):
                if isinstance(o, dict):
                    if "jawOpen" in o and all(isinstance(v, (int, float)) for v in o.values()):
                        found.append((path, o))
                    for k, v in o.items():
                        walk(v, path + "/" + str(k))
                elif isinstance(o, list):
                    for i, v in enumerate(o):
                        walk(v, path + "/" + str(i))
            walk(J97, "")
            if not found:
                give("l.same", "b6697's print.json holds no list of weights by name: the probe's against the page's at b6697, number for number: NOT READ")
            else:
                worst = 0.0
                for path, o in found:
                    for n in set(o) | set(w):
                        worst = max(worst, abs(float(o.get(n, 0.0)) - float(w.get(n, 0.0))))
                give("l.same", f"b6697's print.json holds {len(found)} list(s) of weights by name; against the probe's, name for "
                     f"name (a name not in a list taken as 0), greatest apart {worst:.3g}")
        else:
            note("b6697's print.json is not there")
    else:
        note(f"{PROBE} is not there")

# ---- 4. the lay's own lines ----
r2 = read("b6696/r2_b6696.py")
LAY = ['w = float(d["weights"].get(names[k], 0.0))', 'if w != 0: MOVE += acc(tg["POSITION"], 3).astype(float) * w; used += 1',
       'V = (R0 + MOVE) @ M[:3, :3].T + M[:3, 3]', 'M = np.array(d["matrixWorld"], float).reshape(4, 4).T']
give("l.lines", f"of these {len(LAY)} lines of the lay, r2_b6696.py holds {sum(1 for q in LAY if q in r2)}: " + " ;; ".join(LAY))

# ---- 5. the tip's src ----
for key, pat in (("s.offset", "polygonOffset"), ("s.depth", "depthWrite|depthTest|depthFunc"), ("s.order", "renderOrder"),
                 ("s.blend", r"transparent|blending|alphaTest|alphaToCoverage"), ("s.side", r"DoubleSide|BackSide|FrontSide"),
                 ("s.part", r"_PART|\"_part\""), ("s.compile", "onBeforeCompile"), ("s.skin", "SkinnedMesh|skeleton"),
                 ("s.morph", "morphTargetInfluences")):
    lines, files = grep(pat)
    give(key, f"lines of the tip's src/*.ts that name {pat}: {len(lines)}, in {len(files)} file(s)" +
         (": " + ", ".join(files[:12]) + (" and more" if len(files) > 12 else "") if files else ""))
r = subprocess.run(["git", "-C", C79, "show", f"{TIP}:package.json"], capture_output=True, text=True,
                   env=dict(os.environ, GIT_NO_LAZY_FETCH="1"))
give("s.three", "; ".join(l.strip().rstrip(",") for l in r.stdout.splitlines() if '"three"' in l) or "not found")

# ---- 6. the head's programs as the page compiled them (b6697's pushed files) ----
DEFINE, WORD_END, DISCARD = r"\s*#define ", r"\b", r"\bdiscard\b"
for key, name in (("v", "headVertex.glsl"), ("g", "headFragment.glsl")):
    raw = open(os.path.join(T, "b6697/out", name), "rb").read()
    src = raw.decode("utf-8", "replace").splitlines()
    give(key + ".file", f"{name}: {len(raw):,} bytes, sha256 {hashlib.sha256(raw).hexdigest()[:16]}, {len(src):,} lines")
    defs = ("USE_SKINNING", "USE_DISPLACEMENTMAP", "USE_MORPHTARGETS", "USE_INSTANCING", "USE_BATCHING",
            "USE_LOGDEPTHBUF", "USE_LOGARITHMIC_DEPTH_BUFFER", "USE_ALPHATEST", "ALPHA_TO_COVERAGE", "DOUBLE_SIDED", "FLIP_SIDED")
    ndef = [sum(1 for l in src if re.match(DEFINE + d + WORD_END, l)) for d in defs]
    give(key + ".defs", f"{name}, lines that are '#define NAME' for: " + ", ".join(f"{d} {n}" for d, n in zip(defs, ndef)))
    if key == "v":
        cnt = [l.strip() for l in src if re.match(r"\s*#define MORPHTARGETS_COUNT\b", l)]
        give("v.count", f"{name}: {'; '.join(cnt) or 'no MORPHTARGETS_COUNT'}")
        part = [f"{i + 1}: {l.strip()}" for i, l in enumerate(src) if "_part" in l]
        give("v.part", f"{name}, lines that name _part: {len(part)}: {' ;; '.join(part)}")
        sets = [f"{i + 1}: {l.strip()}" for i, l in enumerate(src) if re.search(r"\btransformed\s*(\+=|\*=|=)", l)]
        give("v.sets", f"{name}, lines that set the point's place (transformed): {len(sets)}: {' ;; '.join(sets)}")
    else:
        nfd = sum(1 for l in src if "gl_FragDepth" in l)
        ndis = sum(1 for l in src if re.search(DISCARD, l))
        give("g.depth", f"{name}, lines that name gl_FragDepth: {nfd}; lines that name discard: {ndis}")

# ---- the paper ----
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
