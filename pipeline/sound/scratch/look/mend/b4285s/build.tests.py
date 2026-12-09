#!/usr/bin/env python3
# SCRATCH (B3599): builds the two livesound tests as they stand on the merge of the sound's tip with the joiner's.
# The loader test is the JOIN's file with the sound's three hunks laid in; the played test is the SOUND's file
# with the join's counts (money.drop is played on the join, so the plan holds 68 entries). Every replaced string
# must be found exactly once, or the tool stops. Mode "print": the loader's pins print what the merge gives
# instead of asserting. Mode "final": the pins are the numbers given on the command line (read from the print).
import subprocess, sys
J = "bacbade66b4f63156c4f7c8211578025d28601bd"; S = "739f24f66a3529be160c6285d09d92c7500f8f44"
def show(rev, path): return subprocess.run(["git", "--no-pager", "show", f"{rev}:{path}"], capture_output=True, text=True, check=True, cwd="/home/user/workspace/VR-Poker").stdout
def rep(t, a, b):
    if t.count(a) != 1: sys.exit(f"found {t.count(a)} times, not once: {a[:90]}")
    return t.replace(a, b)
mode = sys.argv[1]; out = sys.argv[2]
if mode in ("print", "final"):
    t = show(J, "tests/livesound.loader.test.ts")
    t = rep(t, "    expect(own.length).toBe(82);", "    expect(own.length).toBe(83); // 82 until the lead's B4285 (3), Dec 8, 2026: the row table.fingertap")
    t = rep(t, "    expect([beds, ahead.length]).toEqual([8, 48]);", "    // 49 since the lead's B4285 (3), Dec 8, 2026: the one file of table.fingertap. 48 before.\n    expect([beds, ahead.length]).toEqual([8, 49]);")
    pin = "    expect(Math.round(askedMs.get(last) as number)).toBe(174286);\n    expect(place(last)).toBe(65);\n"
    first = '    expect(place(order.find((f) => f.startsWith("voice/") && !opening.includes(f)) as string)).toBe(66);'
    street = '    expect(["sfx/street.car_pass.1", "sfx/street.car_pass.2", "sfx/street.horn_far", "sfx/street.siren_pass"].map(place)).toEqual([57, 58, 59, 60]);'
    if mode == "print":
        t = rep(t, pin, '    console.log("MERGE last " + Math.round(askedMs.get(last) as number) + " " + place(last) + " " + last);\n')
        t = rep(t, first, '    console.log("MERGE first " + place(order.find((f) => f.startsWith("voice/") && !opening.includes(f)) as string));')
        t = rep(t, street, '    console.log("MERGE street " + ["sfx/street.car_pass.1", "sfx/street.car_pass.2", "sfx/street.horn_far", "sfx/street.siren_pass"].map(place).join(" "));')
    else:
        ms, place, firstline = int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]); st = [int(x) for x in sys.argv[6:10]]
        f = lambda n: f"{n:,}"
        t = rep(t, "the last of them is asked for 174,286 ms after the first file", f"the last of them is asked for {f(ms)} ms after the first file")
        t = rep(t, pin, "    //   expect(Math.round(askedMs.get(last) as number)).toBe(174286); expect(place(last)).toBe(65);\n"
            "    //   and the first line that is not of the opening was the 66th.\n"
            f"    // SINCE THE TAP (the lead's B4285 (3), Dec 8, 2026): one file more, table.fingertap's, so the last played\n"
            f"    // file is the {place}th, asked for {f(ms)} ms after the first file, {f(ms - 174286)} ms later.\n"
            f"    expect(Math.round(askedMs.get(last) as number)).toBe({ms});\n    expect(place(last)).toBe({place});\n")
        t = rep(t, first, first.replace("toBe(66)", f"toBe({firstline})"))
        if st != [57, 58, 59, 60]: t = rep(t, street, street.replace("[57, 58, 59, 60]", "[" + ", ".join(map(str, st)) + "]"))
elif mode == "played":
    t = show(S, "tests/livesound.played.test.ts")
    t = rep(t, "all 69 entries are RULED, 68 by B234 and peanut.head by B267", "all 68 entries are RULED, 67 by B234 and peanut.head by B267")
    t = rep(t, "    expect(plan.entries.length).toBe(69);", "    // 69 until the table played money.drop (src/scenes/table/moneydrop.ts, the lead's B3724 (3)): its entry left the plan.\n    expect(plan.entries.length).toBe(68);")
    t = rep(t, "{ entries: 69, ruled: 69, proposed: 0, unknown: 0 }", "{ entries: 68, ruled: 68, proposed: 0, unknown: 0 }")
    t = rep(t, "[string, number]) => a + n, 0)).toBe(69);", "[string, number]) => a + n, 0)).toBe(68);")
    t = rep(t, "Rows planned: 69.`);", "Rows planned: 68.`);")
else: sys.exit("mode?")
open(out, "w").write(t)
