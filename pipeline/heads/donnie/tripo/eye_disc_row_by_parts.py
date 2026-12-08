#!/usr/bin/env python3
"""B3015: the faces' row tests/faces.eye-disc-drawn "Donnie (tier)" read by parts on a given head pair.

Takes a COPY of the faces' test file (never edits src/faces or the faces' test in the repo), writes a changed
copy of it into a scratch tree, puts the given pair into that tree's public/assets/men, runs it there and puts
back what it changed. The changed copy reads, beside the row as it stands (the look on You from the seat):
  - each ball's ray (the ball's middle through its painted disc's middle) against the line to the seat's eye,
    in degrees, in the head mount's own frame (the test's own gaze block, which stands for Vince alone);
  - where the painted disc's middle and the ball's middle fall across the picture, px;
  - the same row with no look laid, the camera 1.232 m straight before the head mount (the test's Vince row A).
No bar here: the bar is the faces' (2.5 px). Prints one line a tier a read; writes --out.

  python3 -B eye_disc_row_by_parts.py --test T.test.ts --tree /tmp/w/j2 --film F.glb --rough R.glb --out o.json
"""
import argparse, hashlib, json, os, re, shutil, subprocess, sys

def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()

def swap(src, old, new, count=None):
    n = src.count(old)
    if n == 0 or (count is not None and n != count):
        sys.exit(f"the test no longer carries what this reader changes: {old[:60]!r} found {n}")
    return src.replace(old, new)

ap = argparse.ArgumentParser()
ap.add_argument("--test", required=True); ap.add_argument("--tree", required=True)
ap.add_argument("--film", required=True); ap.add_argument("--rough", required=True)
ap.add_argument("--out", required=True); ap.add_argument("--timeout", type=int, default=420)
ap.add_argument("--over", help="a folder of files of another commit (same paths as the tree) laid over the tree for this read and taken off after")
ap.add_argument("--over-of", default="", help="says which commit the --over folder is of")
a = ap.parse_args()

src = open(a.test).read()
src = swap(src, 'if (manName === "Vince" && !useLook) {', "if (!useLook) {", 1)
src = swap(src, 'if (manName === "Vince") {', "if (true) {", 1)
src = swap(src, 'o.name === "vince_head_mount"', "o.name === `${manName.toLowerCase()}_head_mount`", 2)
src = swap(src, "projPicRightX: projX(dL),", "projPicRightX: projX(dL), ballPicLeftX: projX(cR), ballPicRightX: projX(cL),", 1)
src = swap(src, 'donnie = await measureMan("Donnie", donnieTick, true);', '''donnie = await measureMan("Donnie", donnieTick, true);
          const donnieOff = await measureMan("Donnie", donnieTick, false);
          for (const [say, d] of [["lookOnYou", donnie], ["noLook", donnieOff]] as const) {
            const g = (d as any).gaze;
            console.log("BYPARTS " + JSON.stringify({ tier, read: say,
              picL: [d.picLeft.openLeft, d.picLeft.openRight, d.picLeft.discLeft, d.picLeft.discRight, d.picLeft.openMid, d.picLeft.discMid],
              picR: [d.picRight.openLeft, d.picRight.openRight, d.picRight.discLeft, d.picRight.discRight, d.picRight.openMid, d.picRight.discMid],
              noseSumPx: d.noseSumPx, gaze: g }));
          }''', 1)

# Donnie's balls carry no colour picture the test's gaze block can read in the page (its `mat.map` is null there),
# so each painted disc's middle against its ball's middle is read from the two files by disc_against_his.py.
here = os.path.dirname(os.path.abspath(__file__))
dj = a.out + ".discs.json"
subprocess.run([sys.executable, "-B", os.path.join(here, "disc_against_his.py"), "--heads", f"film={a.film},rough={a.rough}",
                "--his-from", os.path.join(here, "donnie-head.film.json"), "--out", dj], check=True, capture_output=True, cwd=here)
dd = json.load(open(dj))["heads"]; os.remove(dj)
def local(t, eye):
    e = dd[t]["eyes"][eye]
    return [round((e["discsMiddleMm"][i] - e["ballsMiddleMm"][i]) / 1000.0, 6) for i in range(3)]
discs = {t: {eye: local(t, eye) for eye in ("eyeball_L", "eyeball_R")} for t in ("film", "rough")}
for side, eye in (("L", "eyeball_L"), ("R", "eyeball_R")):
    src = swap(src, f"const d{side} = xform(m{side}, discLocalOf(mesh{side}));",
               f'const d{side} = xform(m{side}, (manName === "Donnie" ? (location.search.includes("tier=film") ? {json.dumps(discs["film"][eye])} : {json.dumps(discs["rough"][eye])}) : discLocalOf(mesh{side})) as any);', 1)

tree = os.path.abspath(a.tree)
rel = ["tests/faces.eye-disc-drawn.test.ts", "public/assets/men/donnie-head.film.glb", "public/assets/men/donnie-head.rough.glb"]
keep = {}
for r in rel:
    p = os.path.join(tree, r); keep[r] = p + ".kept_by_parts"; shutil.copy2(p, keep[r])
over, made = [], []
if a.over:
    for d, _, fs in os.walk(a.over):
        for f in fs:
            r = os.path.relpath(os.path.join(d, f), a.over)
            if r in rel:
                continue
            over.append(r); p = os.path.join(tree, r)
            if os.path.exists(p):
                keep[r] = p + ".kept_by_parts"; shutil.copy2(p, keep[r])
            else:
                made.append(r)
try:
    for r in over:
        os.makedirs(os.path.dirname(os.path.join(tree, r)), exist_ok=True); shutil.copy2(os.path.join(a.over, r), os.path.join(tree, r))
    open(os.path.join(tree, rel[0]), "w").write(src)
    shutil.copy2(a.film, os.path.join(tree, rel[1])); shutil.copy2(a.rough, os.path.join(tree, rel[2]))
    run = subprocess.run(["timeout", str(a.timeout), "npx", "vitest", "run", rel[0]], cwd=tree, capture_output=True, text=True)
finally:
    for r in keep:
        shutil.move(keep[r], os.path.join(tree, r))
    for r in made:
        os.remove(os.path.join(tree, r))
text = re.sub(r"\x1b\[[0-9;]*m", "", run.stdout + run.stderr)
reads = [json.loads(m) for m in re.findall(r"BYPARTS (\{.*\})", text)]
out = {"tool": "eye_disc_row_by_parts.py", "whoseBar": "the faces' (noseSum <= 2.5 px); none here",
       "test": {"file": os.path.basename(a.test), "sha256": sha(a.test)},
       "treeCommit": subprocess.run(["git", "rev-parse", "HEAD"], cwd=tree, capture_output=True, text=True).stdout.strip(),
       "film": {"sha256": sha(a.film), "bytes": os.path.getsize(a.film)},
       "rough": {"sha256": sha(a.rough), "bytes": os.path.getsize(a.rough)},
       "px": "640x480 at 13.3 degrees", "laidOverTheTree": {"of": a.over_of, "files": len(over)}, "discsMiddleFromTheBallsMiddleM": discs, "exit": run.returncode, "reads": reads,
       "rowsAsTheTestSaysThem": re.findall(r"MEASURED B2295 \(2\) Donnie[^\n]*", text)}
json.dump(out, open(a.out, "w"), indent=1)
for r in reads:
    g = r.get("gaze") or {}
    print(r["tier"], r["read"], "| picL open", r["picL"][0], r["picL"][1], "disc", r["picL"][2], r["picL"][3],
          "| picR open", r["picR"][0], r["picR"][1], "disc", r["picR"][2], r["picR"][3], "| noseSum", r["noseSumPx"],
          "| miss deg L", round(g.get("missLDeg", -1), 2), "R", round(g.get("missRDeg", -1), 2),
          "| ray yaw L", round(g.get("rayLYawDeg", 0), 2), "want", round(g.get("wantLYawDeg", 0), 2),
          "| ray yaw R", round(g.get("rayRYawDeg", 0), 2), "want", round(g.get("wantRYawDeg", 0), 2),
          "| disc px", round(g.get("projPicLeftX", 0), 1), round(g.get("projPicRightX", 0), 1),
          "| ball px", round(g.get("ballPicLeftX", 0), 1), round(g.get("ballPicRightX", 0), 1))
if not reads:
    print("no read; exit", run.returncode, text[-600:])
