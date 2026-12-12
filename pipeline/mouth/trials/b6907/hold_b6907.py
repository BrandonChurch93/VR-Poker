#!/usr/bin/env python3
# hold_b6907.py (B6907 (1), (2)): a lister. It prints what the files on hand CARRY of the things the page draws: names, counts and keys alone.
# No page, no draw, no sum of a depth. Pushed before it runs. It answers one question of B6907 (2): do the files carry the other drawn things
# (their points and their place) at frame 20, and do they carry a stored depth by sample at the four px of frame 46.
import json, struct, os, hashlib
here = os.path.dirname(os.path.abspath(__file__))
def say(s): print("hold_b6907.py | " + s)
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()[:16]
def keys(o, depth=0, cap=40):
    if isinstance(o, dict): return "{" + ", ".join(f"{k}: {keys(v, depth + 1)}" if depth < 1 else str(k) for k, v in list(o.items())[:cap]) + ("" if len(o) <= cap else ", ...") + "}"
    if isinstance(o, list): return f"list of {len(o)}" + (f" of {keys(o[0], depth + 1)}" if o and isinstance(o[0], dict) and depth < 2 else "")
    return type(o).__name__
# 1. the GLB
GLB = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"; b = open(GLB, "rb").read(); clen = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + clen])
say(f"the GLB {GLB} (sha {sha(GLB)}): meshes {len(j.get('meshes', []))}, nodes {len(j.get('nodes', []))}, scenes {len(j.get('scenes', []))}")
for i, m in enumerate(j.get("meshes", [])):
    say(f"  mesh {i} name {m.get('name')!r}: primitives {len(m['primitives'])}; points " + ", ".join(str(j["accessors"][p["attributes"]["POSITION"]]["count"]) for p in m["primitives"])
        + "; triangles " + ", ".join(str(j["accessors"][p["indices"]]["count"] // 3) if "indices" in p else "no index" for p in m["primitives"]) + f"; targets {len(m['primitives'][0].get('targets', []))}")
say("  nodes by name: " + ", ".join(f"{n.get('name')!r}" + (f" (mesh {n['mesh']})" if "mesh" in n else "") for n in j.get("nodes", [])))
# 2. the probe of B6537 (frame 46)
PR = "/dev/shm/mi/b6537/draw/probe.json"; pr = json.load(open(PR))
say(f"the probe {PR} (sha {sha(PR)}): top keys {keys(pr)}")
for d in pr.get("draws", []):
    say(f"  draw name {d.get('name')!r}: keys {sorted(d.keys())}; points {d.get('points')}")
# 3. frame 20's file
H20 = "/dev/shm/mi/b6803/draw2/frame20_head.json"; h = json.load(open(H20)); say(f"frame 20's file {H20} (sha {sha(H20)}): {keys(h)}")
# 4. the run of B6889: what its print carries at frame 20 beside the head, and of frame 46
P = os.path.join(here, "..", "b6889", "out", "print.json"); doc = json.load(open(P)); say(f"the run's print b6889/out/print.json (sha {sha(P)}): top keys {sorted(doc.keys())}")
for c in doc.get("w6", []):
    say(f"  cell {c.get('key')}: frame {c.get('frame')}, px {c.get('px')}; keys {sorted(c.keys())}")
    say(f"    its read at the plain still: {keys(c.get('read'))}")
    o = c.get("depthRead", {}).get("out", {}); say(f"    its depth read: keys {sorted(o.keys())}; px read by sample {len(o.get('depth', {}).get('px', []))}; samples {len(o.get('depth', {}).get('bySample', []))}")
say(f"  cells of the run's print by frame: " + ", ".join(f"frame {c.get('frame')} {c.get('cell')}" for c in doc.get("w6", [])) + f"; a depth read by sample at frame 46: {sum(1 for c in doc.get('w6', []) if c.get('frame') == 46 and c.get('depthRead'))}")
# 5. other prints on hand that hold a depth read by sample
import glob
found = []
for g in sorted(glob.glob("/dev/shm/mi/*/draw*/print.json")) + sorted(glob.glob(os.path.join(here, "..", "*", "out", "print.json"))):
    try: t = open(g, encoding="utf-8").read()
    except Exception as e: found.append(f"{g}: not read ({e})"); continue
    found.append(f"{g}: 'bySample' {t.count('bySample')}, 'depthRead' {t.count('depthRead')}")
say("prints on hand and the times each holds the keys of a depth read by sample: " + "; ".join(found))
