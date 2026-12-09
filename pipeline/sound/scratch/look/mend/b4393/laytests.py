#!/usr/bin/env python3
"""
laytests.py: lays the sound's two tests and PLAYED.md as they must stand ON THE MERGE of the sound's tip
(agent/pipeline-sound, the tap of Donnie's drumming, the lead's B4285 (3)) with the joiner's tip
(agent/whole-game-upper, which plays money.drop, the lead's B3724 (3)). The lead's B4393 (2): the sound writes
the numbers, the joiner lays them in his merge commit and reads the four files before he pushes.

RUN IT in the repo's root, INSIDE the merge, while the conflicts stand (HEAD = the join's tip, MERGE_HEAD = the
sound's tip):
    python3 pipeline/sound/scratch/look/mend/b4393/laytests.py
then read the four files:
    npx vitest run --project unit tests/livesound.loader tests/livesound.played tests/sound.businessmark tests/sound.headcut

WHAT IT DOES, and nothing else:
 1. tests/livesound.loader.test.ts = the JOIN's file (HEAD) with the sound's hunks laid in (below).
 2. tests/livesound.played.test.ts = the SOUND's file (MERGE_HEAD) with the join's counts laid in (below).
 3. src/sound/PLAYED.md = the sound's file, then MADE AGAIN by its tool (node src/sound/testing/played.mjs).
 4. git add of those three. It commits nothing and touches no other file.
Every string it replaces must be found EXACTLY ONCE; if the join's file or the sound's has moved, it stops with
the string it missed and writes nothing. No number here was worked out: each was MEASURED on the merge (see PINS).

    --print   lays the loader test so that its pins PRINT what the merge gives ("MERGE last <ms> <place> <file>",
              "MERGE first <place>", "MERGE street <four places>") instead of asserting. For measuring again when
              either tip has moved. Run tests/livesound.loader alone after it, read the three lines, lay again.
    --pins MS PLACE FIRST S1 S2 S3 S4   lays with these numbers in place of PINS (numbers read from --print only).

THE CHANGED LINES AND THEIR CAUSE
 loader:
  - own.length 83, not 82: the row table.fingertap is one more of the game's own on the list (the sound's line).
  - [beds, ahead.length] = [8, 49], not the join's [8, 48] nor the sound's [8, 45]: the join's 48 played files
    (44 and money.drop's four) and the tap's one.
  - the last played file is asked for PINS.ms after the first file and is the PINS.place-th file; the first
    line that is not of the opening is the PINS.first-th; the street's four files stand at PINS.street. The
    title's time is the same number.
 played:
  - "all 68 entries are RULED, 67 by B234 and peanut.head by B267", plan.entries.length 68, { entries: 68,
    ruled: 68 }, byPhase's sum 68, "Rows planned: 68.": the join plays money.drop and took its entry out of
    src/sound/plan.json. The split of who ruled the 68 that are left, MEASURED on the join's plan.json:
    67 "RULED B234", 1 "RULED B267" (peanut.head).
  - 89 rows, the tap's two lines, and played + ruled = 89 stand as the sound wrote them (the merge plays 21 rows:
    the join's 20 and the tap; 21 + 68 = 89).
"""
import subprocess, sys

# PINS: MEASURED on the merge of the sound's 739f24f66a3529be160c6285d09d92c7500f8f44 with the join's
# bacbade66b4f63156c4f7c8211578025d28601bd, Dec 8, 2026, 7:04 to 7:05 PM MT, by the --print road:
# "MERGE last 177143 66 sfx/beads.click.4", "MERGE first 67", "MERGE street 57 58 59 60".
PINS = dict(ms=177143, place=66, first=67, street=[57, 58, 59, 60])
JOIN = dict(ms=174286, place=65, first=66, street=[57, 58, 59, 60], ahead=48)  # what the join's own file pins

LOADER = "tests/livesound.loader.test.ts"; PLAYED = "tests/livesound.played.test.ts"; MD = "src/sound/PLAYED.md"

def git(*a):
    r = subprocess.run(["git", "--no-pager", *a], capture_output=True, text=True)
    if r.returncode != 0: sys.exit(f"git {' '.join(a)} failed: {r.stderr.strip()[:300]}")
    return r.stdout

def rep(t, a, b, where):
    if t.count(a) != 1: sys.exit(f"NOTHING WRITTEN. In {where} this is found {t.count(a)} times, not once:\n{a}")
    return t.replace(a, b)

def th(n):
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"

def loader(text, mode, pins):
    w = f"the join's {LOADER}"; f = lambda n: f"{n:,}"
    t = rep(text, "    expect(own.length).toBe(82);",
            "    expect(own.length).toBe(83); // 82 until the lead's B4285 (3), Dec 8, 2026: the row table.fingertap", w)
    t = rep(t, f"    expect([beds, ahead.length]).toEqual([8, {JOIN['ahead']}]);",
            f"    // {JOIN['ahead'] + 1} since the lead's B4285 (3), Dec 8, 2026: the join's {JOIN['ahead']} and the one file of table.fingertap.\n"
            f"    expect([beds, ahead.length]).toEqual([8, {JOIN['ahead'] + 1}]);", w)
    pin = f"    expect(Math.round(askedMs.get(last) as number)).toBe({JOIN['ms']});\n    expect(place(last)).toBe({JOIN['place']});\n"
    first = f'    expect(place(order.find((f) => f.startsWith("voice/") && !opening.includes(f)) as string)).toBe({JOIN["first"]});'
    files = '["sfx/street.car_pass.1", "sfx/street.car_pass.2", "sfx/street.horn_far", "sfx/street.siren_pass"].map(place)'
    street = f"    expect({files}).toEqual([{', '.join(map(str, JOIN['street']))}]);"
    if mode == "print":
        t = rep(t, pin, '    console.log("MERGE last " + Math.round(askedMs.get(last) as number) + " " + place(last) + " " + last);\n', w)
        t = rep(t, first, '    console.log("MERGE first " + place(order.find((f) => f.startsWith("voice/") && !opening.includes(f)) as string));', w)
        t = rep(t, street, f'    console.log("MERGE street " + {files}.join(" "));', w)
        return t
    t = rep(t, f"the last of them is asked for {f(JOIN['ms'])} ms after the first file",
            f"the last of them is asked for {f(pins['ms'])} ms after the first file", w)
    t = rep(t, pin,
            f"    //   expect(Math.round(askedMs.get(last) as number)).toBe({JOIN['ms']}); expect(place(last)).toBe({JOIN['place']});\n"
            f"    //   and the first line that is not of the opening was the {th(JOIN['first'])}.\n"
            f"    // SINCE THE TAP (the lead's B4285 (3), Dec 8, 2026): one played file more, table.fingertap's, so the last\n"
            f"    // played file is the {th(pins['place'])}, asked for {f(pins['ms'])} ms after the first file, {f(pins['ms'] - JOIN['ms'])} ms later.\n"
            f"    expect(Math.round(askedMs.get(last) as number)).toBe({pins['ms']});\n    expect(place(last)).toBe({pins['place']});\n", w)
    t = rep(t, first, first.replace(f"toBe({JOIN['first']})", f"toBe({pins['first']})"), w)
    if pins["street"] != JOIN["street"]:
        t = rep(t, street, street.replace(f"[{', '.join(map(str, JOIN['street']))}]", f"[{', '.join(map(str, pins['street']))}]"), w)
    else:
        rep(t, street, street, w)  # it must still be there, once
    return t

def played(text):
    w = f"the sound's {PLAYED}"
    t = rep(text, "all 69 entries are RULED, 68 by B234 and peanut.head by B267", "all 68 entries are RULED, 67 by B234 and peanut.head by B267", w)
    t = rep(t, "    expect(plan.entries.length).toBe(69);",
            "    // 69 until the table played money.drop (src/scenes/table/moneydrop.ts, the lead's B3724 (3)): its entry left the plan.\n"
            "    expect(plan.entries.length).toBe(68);", w)
    t = rep(t, "{ entries: 69, ruled: 69, proposed: 0, unknown: 0 }", "{ entries: 68, ruled: 68, proposed: 0, unknown: 0 }", w)
    t = rep(t, "[string, number]) => a + n, 0)).toBe(69);", "[string, number]) => a + n, 0)).toBe(68);", w)
    t = rep(t, "Rows planned: 69.`);", "Rows planned: 68.`);", w)
    return t

def main():
    a = sys.argv[1:]; mode = "print" if "--print" in a else "final"; pins = dict(PINS)
    if "--pins" in a:
        v = [int(x) for x in a[a.index("--pins") + 1:a.index("--pins") + 8]]
        if len(v) != 7: sys.exit("--pins MS PLACE FIRST S1 S2 S3 S4")
        pins = dict(ms=v[0], place=v[1], first=v[2], street=v[3:7])
    join = git("rev-parse", "HEAD").strip(); sound = git("rev-parse", "MERGE_HEAD").strip()
    # Everything is built first, so that a miss writes nothing.
    lo = loader(git("show", f"HEAD:{LOADER}"), mode, pins)
    pl = played(git("show", f"MERGE_HEAD:{PLAYED}"))
    md = git("show", f"MERGE_HEAD:{MD}")
    open(LOADER, "w").write(lo); open(PLAYED, "w").write(pl); open(MD, "w").write(md)
    r = subprocess.run(["node", "src/sound/testing/played.mjs"], capture_output=True, text=True)
    if r.returncode != 0: sys.exit(f"src/sound/testing/played.mjs: exit {r.returncode}: {(r.stderr or r.stdout).strip()[-400:]}")
    git("add", LOADER, PLAYED, MD)
    counts = next((l for l in open(MD) if l.startswith("Rows: ")), "").strip()
    print(f"laid on the merge of the sound's {sound} on the join's {join} ({'the pins PRINT, nothing is asserted' if mode == 'print' else 'pins ' + str(pins)}):")
    print(f"  {LOADER}: the join's file with the sound's hunks")
    print(f"  {PLAYED}: the sound's file with the join's counts")
    print(f"  {MD}: made again by its tool: {counts}")
    print("  the three are staged; nothing is committed. Read: npx vitest run --project unit tests/livesound.loader tests/livesound.played tests/sound.businessmark tests/sound.headcut")

if __name__ == "__main__":
    main()
