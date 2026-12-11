"""ways_table.py -- the gathering of ways_table_words.txt (pushed before this tool). It reads kept json records alone: no picture, no page, no bar
of its own. The sha256 of each still is CUT to its first 12 characters (said here and in the words); no other line or number is cut."""
import json, os
U = "/tmp/vh/u2"; B = "/dev/shm/vh_w2"
WAYS = (("asis", U, "the page as it stands (part_fall's draw)"), ("cap0", U, "part_fall: downCap 0"), ("boxz", U, "part_fall: the mouth's box at z 0.059"), ("both", U, "part_fall: cap 0 and the box"),
        ("s00", U + "/w2", "W2 control: the page as it stands, drawn again"), ("s05", U + "/w2", "W2: the grade's keep over the lips, S 0.05"), ("s10", U + "/w2", "W2: S 0.10"), ("s20", U + "/w2", "W2: S 0.20"))
print("ways_table.py: lines 12 and 11 for the placed pair by the tools of record, every way drawn tonight, from the kept records (ways_table_words.txt). No bar of its own.")
print("Bars of the tools, as they stand: R1 no less than 0.51; R2 no more than 20; U1 no more than 4; U2 2.0 to 4.0; U3 none no more than 2 and middle no less than 1.0; U4 middle 1.0 and greatest no more than 9.")
sh = {}
for t in ("film", "rough"):
    print("== %s" % t)
    for w, d, what in WAYS:
        a = json.load(open("%s/lips_line_rest.%s.json" % (d, w)))["rows"][t]; b = json.load(open("%s/upper_lip_red_row.%s.json" % (d, w)))["rows"][t]
        assert a["still"]["sha256"] == b["still"]["sha256"], (w, t); sh[(w, t)] = a["still"]["sha256"]
        print("   %s %-4s | still %s | R1 %.3f %s | R2 %.0f %s | U1 %d %s | U2 %.1f %s | U3 %d none, middle %.1f %s | U4 middle %.1f, greatest %d %s | %s" % (
            t, w, a["still"]["sha256"][:12], a["R1_shareOverThe11MiddleColumns"], a["R1"], a["R2_greatestOverTheMiddleValueOnTheLinesRow"], a["R2"],
            b["U1_columnsWithNoUpperLipOfThe28"], b["U1"], b["U2_upperLipsMiddlePxHighOverThe28"], b["U2"], b["U3_columnsWithNoUpperLipOfThe11Middle"], b["U3_middlePxHighOverThe11Middle"], b["U3"],
            b["U4_lowerLipsMiddlePxHighOverThe28"], b["U4_lowerLipsGreatestOverThe28"], b["U4"], what))
    print("   %s: asis and s00 hold the same still by sha256: %s" % (t, "yes" if sh[("asis", t)] == sh[("s00", t)] else "NO"))
print("== the light's row B4816 (world.vince.crease-seam) by its own code; limits: mouthRedPx no more than 20, faceRedPx no more than 500, lipsRG no more than cheekRG + 0.15, lidMaxRG no more than 2.7")
for t in ("film", "rough"):
    for w in ("cap0", "boxz", "both"): print("   %s %-4s | B4816 UNKNOWN (not read on this way)" % (t, w))
    for w in ("s00", "s05", "s10", "s20"):
        p = "%s/B_%s_%s/b4816_%s.json" % (B, w, t, t); r = json.load(open(p))["res"]; o = []
        for k in ("rest", "f11"):
            q = r[k]; lim = q["cheekRG"] + 0.15
            ok = q["mouthRedPx"] <= 20 and q["faceRedPx"] <= 500 and q["lipsRG"] <= lim and q["lidMaxRG"] <= 2.7
            o.append("%s: mouthRedPx %d, faceRedPx %d, lipsRG %.4f against %.4f, lidMaxRG %.4f: %s" % (k, q["mouthRedPx"], q["faceRedPx"], q["lipsRG"], lim, q["lidMaxRG"], "all four MET" if ok else "NOT ALL MET"))
        print("   %s %-4s | %s" % (t, w, " | ".join(o)))
print("ended")
