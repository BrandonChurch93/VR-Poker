"""ways_table2.py -- the second form of ways_table.py (ways_table_words.txt; the lead's B6055 (2), (4), (7)). It reads kept json records alone:
no picture, no page, no bar of its own. New against the first form: the row B4816 on the ways boxz and both (four runs by boxz_still.sh), the
rungs of the trial W5 where their records exist, the margin said beside every lipsRG and faceRedPx, and for every way whether it stands inside
lines 12 and 11 and inside the row on both tiers. The sha256 of each still is CUT to its first 12 characters (said here); no other line or
number is cut."""
import json, os
U = "/tmp/vh/u2"; B2 = "/dev/shm/vh_w2"; B5 = "/dev/shm/vh_w5"
WAYS = (("asis", U, B5, "the page as it stands (part_fall's draw; the row read again at W5's rung asis)"), ("cap0", U, None, "part_fall: downCap 0"), ("boxz", U, B2, "part_fall: the mouth's box at z 0.059"), ("both", U, B2, "part_fall: cap 0 and the box"),
        ("s00", U + "/w2", B2, "W2 control: the page as it stands, drawn again"), ("s05", U + "/w2", B2, "W2: the grade's keep over the lips, S 0.05"), ("s10", U + "/w2", B2, "W2: S 0.10"), ("s20", U + "/w2", B2, "W2: S 0.20"),
        ("k00", U + "/w5", B5, "W5 control: the band's cap with K 0"), ("k15", U + "/w5", B5, "W5: the band's cap on the fill, K 0.15"), ("k25", U + "/w5", B5, "W5: K 0.25"), ("k35", U + "/w5", B5, "W5: K 0.35"))
print("ways_table2.py: lines 12 and 11 for the placed pair by the tools of record and the light's row B4816 by its own code, every way drawn tonight, from the kept records. No bar of its own.")
print("Bars of the tools, as they stand: R1 no less than 0.51; R2 no more than 20; U1 no more than 4; U2 2.0 to 4.0; U3 none no more than 2 and middle no less than 1.0; U4 middle 1.0 and greatest no more than 9.")
lines = {}; row = {}; sh = {}
for t in ("film", "rough"):
    print("== %s" % t)
    for w, d, bd, what in WAYS:
        pa = "%s/lips_line_rest.%s.json" % (d, w); pb = "%s/upper_lip_red_row.%s.json" % (d, w)
        if not (os.path.exists(pa) and os.path.exists(pb)):
            print("   %s %-4s | NO RECORD of lines 12 and 11 (not drawn or not read) | %s" % (t, w, what)); lines[(w, t)] = None; continue
        a = json.load(open(pa))["rows"][t]; b = json.load(open(pb))["rows"][t]
        assert a["still"]["sha256"] == b["still"]["sha256"], (w, t); sh[(w, t)] = a["still"]["sha256"]
        marks = [a["R1"], a["R2"], b["U1"], b["U2"], b["U3"], b["U4"]]; lines[(w, t)] = [n for n, m in zip(("R1", "R2", "U1", "U2", "U3", "U4"), marks) if m != "MET"]
        print("   %s %-4s | still %s | R1 %.3f %s | R2 %.0f %s | U1 %d %s | U2 %.1f %s | U3 %d none, middle %.1f %s | U4 middle %.1f, greatest %d %s | %s" % (
            t, w, a["still"]["sha256"][:12], a["R1_shareOverThe11MiddleColumns"], a["R1"], a["R2_greatestOverTheMiddleValueOnTheLinesRow"], a["R2"],
            b["U1_columnsWithNoUpperLipOfThe28"], b["U1"], b["U2_upperLipsMiddlePxHighOverThe28"], b["U2"], b["U3_columnsWithNoUpperLipOfThe11Middle"], b["U3_middlePxHighOverThe11Middle"], b["U3"],
            b["U4_lowerLipsMiddlePxHighOverThe28"], b["U4_lowerLipsGreatestOverThe28"], b["U4"], what))
    for x, y in (("asis", "s00"), ("asis", "k00")):
        if (x, t) in sh and (y, t) in sh: print("   %s: %s and %s hold the same still by sha256: %s" % (t, x, y, "yes" if sh[(x, t)] == sh[(y, t)] else "NO"))
print("== the light's row B4816 (world.vince.crease-seam) by its own code; limits: mouthRedPx no more than 20, faceRedPx no more than 500, lipsRG no more than cheekRG + 0.15, lidMaxRG no more than 2.7. The margin (limit less number; under 0 is NOT MET) is said beside each.")
for t in ("film", "rough"):
    for w, d, bd, what in WAYS:
        p = None if bd is None else "%s/B_%s_%s/b4816_%s.json" % (bd, w, t, t)
        if p is None or not os.path.exists(p):
            print("   %s %-4s | B4816 UNKNOWN (not read on this way)" % (t, w)); row[(w, t)] = None; continue
        r = json.load(open(p))["res"]; o = []; bad = []
        for k in ("rest", "f11"):
            q = r[k]; lim = q["cheekRG"] + 0.15
            c = (("mouthRedPx", q["mouthRedPx"] <= 20), ("faceRedPx", q["faceRedPx"] <= 500), ("lipsRG", q["lipsRG"] <= lim), ("lidMaxRG", q["lidMaxRG"] <= 2.7)); nb = [n for n, ok in c if not ok]; bad += ["%s at %s" % (n, k) for n in nb]
            o.append("%s: mouthRedPx %d (margin %d), faceRedPx %d (margin %d), lipsRG %.4f against %.4f (margin %.4f), lidMaxRG %.4f (margin %.4f): %s" % (k, q["mouthRedPx"], 20 - q["mouthRedPx"], q["faceRedPx"], 500 - q["faceRedPx"], q["lipsRG"], lim, lim - q["lipsRG"], q["lidMaxRG"], 2.7 - q["lidMaxRG"], "all four MET" if not nb else "NOT MET: " + ", ".join(nb)))
        row[(w, t)] = bad; print("   %s %-4s | %s" % (t, w, " | ".join(o)))
print("== every way: inside lines 12 and 11 (R1, R2, U1 to U4) and inside the row (its eight), on both tiers")
n_both = 0
for w, d, bd, what in WAYS:
    L = [lines.get((w, t)) for t in ("film", "rough")]; R = [row.get((w, t)) for t in ("film", "rough")]
    sl = "NO RECORD" if None in L else ("INSIDE" if not (L[0] or L[1]) else "NOT INSIDE (film: %s; rough: %s)" % (", ".join(L[0]) or "none", ", ".join(L[1]) or "none"))
    sr = "UNKNOWN" if None in R else ("INSIDE" if not (R[0] or R[1]) else "NOT INSIDE (film: %s; rough: %s)" % (", ".join(R[0]) or "none", ", ".join(R[1]) or "none"))
    if sl == "INSIDE" and sr == "INSIDE": n_both += 1
    print("   %-4s | lines 12 and 11: %s | the row B4816: %s" % (w, sl, sr))
print("   ways that stand inside lines 12 and 11 AND inside the row on both tiers: %d of %d" % (n_both, len(WAYS)))
print("== the sentence of Report 297 (10:46 PM MT, before the rungs of W5 were read), set here as it was written, by the lead's B6055 (2):")
print("   the way that carries line 12's R1 and line 11's U1 to U3 is the way that breaks the light's row; no way read tonight stands inside both.")
print("ended")
