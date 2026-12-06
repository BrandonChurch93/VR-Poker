"""pick_sheet.py <work dir> <out dir> <the commit before> <copy of F2, outside the tree>: the toothpick's sheets, one a tier.
Rows laugh at jawOpen 0.50, rest, scowl, sideEye; columns the build before | this commit's build | F2's cell at the same
scale by the eyes' distance. From the seat at 6x on the mouth. No word is drawn on a sheet. A record goes beside each."""
import json, subprocess, sys
from PIL import Image
work, out, before, f2path = sys.argv[1:5]
def git(*a): return subprocess.run(["git", *a], capture_output=True, text=True).stdout.strip()
now = git("rev-parse", "HEAD"); changes = len(git("status", "--porcelain").splitlines())
T = json.load(open("pipeline/heads/vince/tripo/tripo.json")); P = T["toothpick"]["proof"]
game = json.load(open(f"{work}/pick/game.json")); S = 560; rows = ("laugh", "rest", "scowl", "sideEye")
f2 = Image.open(f2path).convert("RGB"); half = round(960 * P["mmPerPx6x"] / P["f2MmPerPx"] / 2)
for t in ("film", "rough"):
    sh = Image.new("RGB", (3 * S + 16, 4 * S + 24), (255, 255, 255))
    for r, f in enumerate(rows):
        for c, b in enumerate(("before", "shell")):
            sh.paste(Image.open(f"{work}/{b}/pick/{t}/{t}.{f}.mouth6x.lit.png").convert("RGB").resize((S, S), Image.LANCZOS), (c * (S + 8), r * (S + 8)))
        cx, cy = P["f2MouthPx"][f]; sh.paste(f2.crop((cx - half, cy - half, cx + half, cy + half)).resize((S, S), Image.LANCZOS), (2 * (S + 8), r * (S + 8)))
    name = f"{out}/vince_tripo_pick_{t}"; sh.save(name + ".jpg", quality=90)
    ride = {}
    for b in ("before", "shell"):
        R = json.load(open(f"{work}/{b}/pick/{t}/{t}.seat3x.rows.json")); R = R if isinstance(R, list) else R.get("rows", R)
        ride[b] = {(x.get("face") or x.get("name")): x.get("theToothpicksRide") for x in R} if isinstance(R, list) else R
    json.dump({"picture": name + ".jpg", "commit": now, "changes": "+%d changes" % changes if changes else "zero +changes", "tier": t, "headMirrored": False,
               "columns": ["the build of %s" % before, "the build of this commit", "F2's cell, scaled by the eyes' distance (%.4f mm a pixel)" % P["f2MmPerPx"]],
               "rows": {"laugh": T["toothpick"]["faces"]["laughAtJaw050"], "rest, scowl, sideEye": "pipeline/heads/vince/presets.json"},
               "camera": {"placeM": [0, 1.2, 0.9], "aimInHeadM": T["lowerRowProof"]["aimHeadM"], "fovDeg": T["lowerRowProof"]["fovDeg"], "follows": True, "turn": {"yawDeg": T["openingProof"]["turnDeg"], "neckShare": T["openingProof"]["neckShare"]}},
               "laugh": {"startTick": None, "noTickRuns": True, "weights": "fixed, set on the head as given", "blinkStandsInIt": False, "dart": 0},
               "theToothpicksRide": {"asked": "file", "note": "holes.mjs --ride file: the stick is laid at its rest plus the sum of weight x extras.rideM of the head's own file in BOTH columns, whatever OWN_THING of the scratch worktree names; the page lays it so only once src/faces/names.ts names Vince's toothpick (the faces' owner's, his B1699 (2))", "rows": ride},
               "theHeadsCommitDrawnOn": game["scratchWorktreeCommit"], "game": game, "f2": {"file": T["arcProof"]["f2"]["file"], "mouthPx": P["f2MouthPx"]}},
              open(name + ".record.json", "w"), indent=1)
    print(name + ".jpg", sh.size)
