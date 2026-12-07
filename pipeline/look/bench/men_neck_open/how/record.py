# record.py: the record beside the sheets, from the numbers files and the stills' own records
import json, os, glob, hashlib
D = '/tmp/gen/neck/cc'
def sha(f): return hashlib.sha256(open(f,'rb').read()).hexdigest()
rec = {
  "what": "Donnie's neck and collar before and after the collar was opened (2e4cedee: jacket.collar.openHalfDeg 42 -> 64, tee.lidSinkM 0.07), 8 poses, both tiers, from the seat and from the side beside P3 (B1753 (1)). Derived pictures, not approved.",
  "commit": "2fbdb30f130360a4d0f5bbc3d6030b22dfc83b57",
  "tree": "a clean detached tree of the commit (git status --porcelain: 0 lines), pages served by vite from it",
  "head": {"rough": {"blob": "ef5ea05b27", "sha256": sha('/tmp/gen/h19/public/assets/men/donnie-head.rough.glb')}, "film": {"blob": "44f8e93c04", "sha256": sha('/tmp/gen/h19/public/assets/men/donnie-head.film.glb')}},
  "bodyAfter": {"rough": {"blob": "1873f700fb", "sha256": 'cd31fd21aa546b46fe8c634250768e0378d3e77a11da4f6f666f9d8c3314a939'}, "film": {"blob": "d8aee36bdf", "sha256": 'e25e4504aa2e47642e480cc71a1b4429e14d9a851be1587fe2169e68e0ba37f5'}},
  "bodyBefore": {"of": "c351c53b8, served over the page's request for the body", "rough": {"blob": "cf3b9eb3e3", "sha256": sha('/tmp/gen/neck/before/donnie-body.rough.glb')}, "film": {"blob": "98e8328c74", "sha256": sha('/tmp/gen/neck/before/donnie-body.film.glb')}},
  "views": {"seat": {"placeM": [0, 1.25, 0.898], "aimM": [0.827, 1.205, 0.0], "fovUprightDeg": 26.3, "note": "26.3 degrees upright handed to setCamera, which sets three.js camera.fov (upright); the seat's 70 magnified 3x by tangent"},
            "side": {"placeM": [0.827, 1.205, 1.22], "aimM": [0.827, 1.205, 0.0], "fovUprightDeg": 26.3, "note": "his left side, 1.22 m away, the side P3 shows"}},
  "tool": "pipeline/heads/donnie/tripo/neck_probe.mjs (the head's builder's, read from agent/head-donnie), --stills rest,laugh,lineE1_10_frame17,widestSpeech,you,sal,you+widestSpeech,sal+widestSpeech",
  "howCounted": "px of the 1280 by 720 still inside the crop that differ by more than 12 of 255 in a channel between before and after, and of those the px skin-coloured after and not before (r > 90, r - g > 25, g - b > 5, 45 < r - b < 170) and the reverse; columns = how many px columns hold such px; tallest = the most in one column. PNG stills, read before any JPEG.",
  "numbers": {},
}
for f in sorted(glob.glob(f'{D}/out/numbers.*.json')):
    n = json.load(open(f)); rec["numbers"][f"{n['tier']}.{n['view']}"] = n
extra = f'{D}/out/extra.json'
if os.path.exists(extra): rec.update(json.load(open(extra)))
json.dump(rec, open(f'{D}/out/donnie_neck_open.record.json', 'w'), indent=1)
print(os.path.getsize(f'{D}/out/donnie_neck_open.record.json'))
