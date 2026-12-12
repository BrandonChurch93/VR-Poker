#!/usr/bin/env python3
# colour_b7138.py (B7138 (1); WORDS_b7138.md pushed first): by file, no page, no start. It reads the rough head's file and the tip 0743e0b4's
# .py files under pipeline/heads/vince and pipeline/mouth through the scratch clone's git (ls-tree, show; nothing written), and prints rows
# (E1) and (E3) and the lines for (E2). With `--show file:lo:hi` (any number) it prints those lines of the tip's file and stops. It names no cause.
import json, struct, subprocess, sys, re, hashlib, numpy as np
C = "/dev/shm/c79"; TIP = "0743e0b4e5e8990add0835022de9bcdd1b7c9ec5"; H = "/dev/shm/mi/b6374/draw/vince_tip.rough.glb"
git = lambda *a: subprocess.run(["git", "-C", C, *a], capture_output=True, text=True, errors="replace").stdout
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
if "--show" in sys.argv:
    for a in sys.argv[sys.argv.index("--show") + 1:]:
        f, lo, hi = a.rsplit(":", 2); L = git("show", f"{TIP}:{f}").split("\n"); print(f"---- {f} at the tip, lines {lo} to {hi} of {len(L)}; its last commit: {git('log', '-1', '--format=%h | %an | %ad | %s', '--date=format:%b %-d %H:%M', TIP, '--', f).strip()[:140]}")
        for i in range(int(lo), min(int(hi), len(L)) + 1): print(f"{i}: {L[i - 1][:260]}")
    raise SystemExit(0)
b = open(H, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[20 + n + 8:]
def acc(i):
    a = J["accessors"][i]; v = J["bufferViews"][a["bufferView"]]; dt = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}[a["componentType"]]; k = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    st = v.get("byteStride", 0); assert not st or st == np.dtype(dt).itemsize * k, st
    return np.frombuffer(B, dt, a["count"] * k, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(a["count"], k), a
print(f"the head's file {H}: sha256 {hashlib.sha256(b).hexdigest()[:16]}; asset {J['asset']}; meshes {[m.get('name') for m in J['meshes']]}")
hp = [(m.get("name"), p) for m in J["meshes"] for p in m["primitives"] if any(re.fullmatch(r"_?PART", k, re.I) for k in p["attributes"])]
name, p = hp[0]; key = [k for k in p["attributes"] if re.fullmatch(r"_?PART", k, re.I)][0]; P, _ = acc(p["attributes"]["POSITION"]); part, pa = acc(p["attributes"][key]); part = np.rint(part[:, 0]).astype(int); Cc, ca = acc(p["attributes"]["COLOR_0"]); F = acc(p["indices"])[0].reshape(-1, 3)
print(f"the mesh with a part attribute: {name} ({len(hp)} such); attributes {list(p['attributes'])}; points {len(P)}, triangles {len(F)}; COLOR_0: componentType {ca['componentType']}, {ca['type']}, normalized {ca.get('normalized')}; the mesh's extras {json.dumps([m.get('extras') for m in J['meshes'] if m.get('name') == name])[:500]}")
NAME = {0: "skin", 1: "upper teeth", 2: "lower teeth", 3: "tongue", 4: "gums", 5: "lining", 6: "hair", 7: "brow"}
for k in sorted(set(part.tolist())):
    m = part == k; u, cnt = np.unique(Cc[m], axis=0, return_counts=True); o = np.argsort(-cnt); tri = int((part[F] == k).all(axis=1).sum()); lo, hi = P[m].min(0) * 1000, P[m].max(0) * 1000
    print(f"   part {k} ({NAME.get(k)}): points {int(m.sum())}, triangles {tri}; colours {len(u)}, the most met {[(np.round(u[i], 4).tolist(), int(cnt[i])) for i in o[:2]]}; box at rest, mm: x {lo[0]:.1f}..{hi[0]:.1f}, y {lo[1]:.1f}..{hi[1]:.1f}, z {lo[2]:.1f}..{hi[2]:.1f}")
m5 = part == 5; u5 = np.unique(Cc[m5], axis=0); as255 = (u5[0][:3] * (255 if Cc.dtype.kind == "f" else 1)).round().astype(int).tolist()
row("E1", int(m5.sum()) == 419 and len(u5) == 1 and as255 == [10, 2, 2], "part 5 is 419 points, one colour, 10, 2, 2 of 255", f"{int(m5.sum())} points, {len(u5)} colour(s), {np.round(u5[0], 4).tolist()} = {as255} of 255")
bx = lambda k: (P[part == k].min(0) * 1000, P[part == k].max(0) * 1000); b5 = bx(5); teeth = [bx(k) for k in (1, 2)]; tg = [bx(k) for k in (3, 4)]
row("E3", all(b5[0][2] < t[0][2] for t in teeth) and all((b5[0] <= t[0] + 1).all() and (b5[1] >= t[1] - 1).all() for t in tg), "part 5's box reaches farther back (lesser z) than the teeth's and holds the tongue's and the gums' boxes within 1 mm", f"part 5 z {b5[0][2]:.1f}..{b5[1][2]:.1f} mm; the teeth's least z {[round(float(t[0][2]), 1) for t in teeth]}; the tongue's and gums' boxes within part 5's: {[bool((b5[0] <= t[0] + 1).all() and (b5[1] >= t[1] - 1).all()) for t in tg]}; the points of part 5 on triangles shared with skin: {len(set(F[(part[F] == 5).any(axis=1) & (part[F] == 0).any(axis=1)].ravel().tolist()) & set(np.where(m5)[0].tolist()))}")
files = [f for f in git("ls-tree", "-r", "--name-only", TIP, "--", "pipeline/heads/vince", "pipeline/mouth").split("\n") if f.endswith(".py") and "/trials/" not in f]
print(f"(E2) the tip's .py files read: {len(files)} (pipeline/heads/vince: {sum(f.startswith('pipeline/heads/vince') for f in files)}, pipeline/mouth: {sum(f.startswith('pipeline/mouth') for f in files)})")
r1 = re.compile(r"mouth_interior|\blining\b|part\s*==\s*5\b|PART.{0,12}\b5\b", re.I); r2 = re.compile(r"colou?r|\bcol\b|rgb|albedo|COLOR_0|\btint\b", re.I); r3 = re.compile(r"0\.039\d*|0\.04\d*\s*,\s*0\.00\d+|\b10\s*,\s*2\s*,\s*2\b|0\.22\d*\s*,\s*0\.0[89]\d*")
for f in files:
    L = git("show", f"{TIP}:{f}").split("\n"); a = [i + 1 for i, l in enumerate(L) if r1.search(l) and r2.search(l)]; c = [i + 1 for i, l in enumerate(L) if r3.search(l)]; nm = sum(1 for l in L if "mouth_interior" in l)
    if a or c or nm: print(f"   {f} ({len(L)} lines): names mouth_interior on {nm} lines; lines that name the part and a colour word: {a[:30]}; lines with a number of the colour's kind: {c[:30]}")
    for i in sorted(set(a[:14] + c[:14])): print(f"      {i}: {L[i - 1].strip()[:230]}")
