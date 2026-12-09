"""upper_lip_red_row.py <film still.png> <rough still.png> <out record json> <commit> <changes>
The row of the upper lip's red at rest: bars U1 to U4 of scratch/upper_lip_red_rest.bars.txt (in force by the lead's B5358 (4)
and B5365 (1)), both tiers. Red (exit 1) while a number is on the wrong side of its bar.

The still: the page's lit still at rest from seat1, ONE draw a tier, nothing beside it (lips_line_rest.py's own still):
  node pipeline/mouth/proofb29.mjs --man Vince --tiers <tier> --faces rest --views cam --preset hand.before-draw
       --cam 0,1.25,0.898,-0.859,1.23,0,70 --w 1280 --h 720 --head <vince-head.<tier>.glb> --out <folder>
The reader is lips_rest_outline.py, beside this file, byte for byte as it stood on scratch (its recipe was written before any px
was read); this tool runs it as  lips_rest_outline.py <still> <tier> 624 363 369  and judges two of its printed lines. It
changes no recipe and reads no px itself.
U1: of the 28 columns free of the stick (x 624..651) the columns with no upper lip read are no more than 4 (the copy: 0; the 4
    is the lead's allowance with no measured basis beyond the copy's 0, B5358).
U2: the middle value of the upper lip's px high over those 28 columns is no less than 2.0 and no more than 4.0.
U3: of the 11 middle columns (x 637..647) the columns with no upper lip read are no more than 2 (the copy: 0; the 2 is the
    lead's allowance, as U1's) and their middle value is no less than 1.0.
U4: the lower lip's middle value over the 28 columns is 1.0 and its greatest no more than 9.
U5 is lips_line_rest.py's to read on the same two stills; U6 to U10 are other tools'. Written at 2:21:02 PM MT, Dec 9, 2026,
after the bars (88113c80); the placed pair's numbers by lips_rest_outline.py were read before the bars and are said in them.
No picture inside references/approved/ is ever named to it.
"""
import sys, os, re, json, hashlib, subprocess
film, rough, outp, commit, changes = sys.argv[1:6]
HERE = os.path.dirname(os.path.abspath(__file__)); rows = {}; red = []
PAT = r"upper lip px high: middle ([\d.]+), least (\d+), greatest (\d+), columns with none (\d+); lower lip px high: middle ([\d.]+), least (\d+), greatest (\d+), columns with none (\d+)"
for tier, path in (("film", film), ("rough", rough)):
    assert "references/approved" not in path
    raw = open(path, "rb").read()
    out = subprocess.run([sys.executable, "-B", os.path.join(HERE, "lips_rest_outline.py"), path, tier, "624", "363", "369"], capture_output=True, text=True, check=True).stdout
    row = int(re.search(r"the line's row is y (\d+)", out).group(1))
    a = [float(v) for v in re.search(r"the 28 columns free of the stick: " + PAT, out).groups()]; b = [float(v) for v in re.search(r"the 11 middle columns: " + PAT, out).groups()]
    r = {"still": {"sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}, "theLinesRowY": row,
         "U1_columnsWithNoUpperLipOfThe28": int(a[3]), "U1_bar": "no more than 4 (the lead's allowance, B5358)", "U1": "MET" if a[3] <= 4 else "NOT MET",
         "U2_upperLipsMiddlePxHighOverThe28": a[0], "U2_bar": "no less than 2.0 and no more than 4.0", "U2": "MET" if 2.0 <= a[0] <= 4.0 else "NOT MET",
         "U3_columnsWithNoUpperLipOfThe11Middle": int(b[3]), "U3_middlePxHighOverThe11Middle": b[0], "U3_bar": "no more than 2 (the lead's allowance, B5358) and no less than 1.0", "U3": "MET" if b[3] <= 2 and b[0] >= 1.0 else "NOT MET",
         "U4_lowerLipsMiddlePxHighOverThe28": a[4], "U4_lowerLipsGreatestOverThe28": int(a[6]), "U4_bar": "1.0 and no more than 9", "U4": "MET" if a[4] == 1.0 and a[6] <= 9 else "NOT MET",
         "upperLipLeastAndGreatestOverThe28_noBar": [int(a[1]), int(a[2])]}
    rows[tier] = r
    for k in ("U1", "U2", "U3", "U4"):
        if r[k] != "MET": red.append("%s %s" % (tier, k))
    print("upper_lip_red_row", tier, "row y", row, "| U1 columns with none %d against no more than 4" % a[3], r["U1"], "| U2 middle %.1f against 2.0 to 4.0" % a[0], r["U2"],
          "| U3 %d with none and middle %.1f against no more than 2 and no less than 1.0" % (b[3], b[0]), r["U3"], "| U4 lower lip middle %.1f, greatest %d against 1.0 and no more than 9" % (a[4], a[6]), r["U4"])
json.dump({"what": __doc__.split("\n", 1)[1].strip().replace("\n", " "), "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "rows": rows, "notMet": red}, open(outp, "w"), indent=1)
print("NOT MET:", "; ".join(red) if red else "none")
sys.exit(1 if red else 0)
