# The lead's B4155 (4b), Dec 8, 2026: the two things' sounds F1.28 and F1.44 as rows of sound/sounds.json, as a
# diff. No call, no credit, no key. sound/sounds.json is NOT edited: the file is read, the two rows are put into a
# copy after the last row of their group, the copy's totals are counted again by the file's own rule
# (seconds x credits_per_second x takes), and the diff of the two is written beside this tool.
# Run from the clone's root: python3 pipeline/sound/scratch/look/mend/b4057/soundrows.py
import json, subprocess, os, sys
SRC = "sound/sounds.json"
OUT = "pipeline/sound/scratch/look/mend/b4057/sounds.F1.28-F1.44.patch.txt"
text = open(SRC).read()
s = json.loads(text)
assert json.dumps(s, indent=1, ensure_ascii=False) == text, "the file does not come back letter for letter"
TAIL = " Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
ROWS = [
  {"after": "watch.button", "row": {
    "id": "vince.toothpick_click", "group": "small", "order": 3, "kind": "perf", "seconds": 2, "takes": 1, "keep": 3,
    "source": "Vince's mouth (the toothpick)",
    "when": "Vince's row F1.28 of the script (\"the toothpick clicking against his teeth\"); never while the toothpick is stopped by his tell",
    "sounds_like": "a wooden toothpick tapped lightly against front teeth: two or three small dry ticks, close",
    "must_not": "a voice, a breath, a tongue click, lip smacks, chewing, a pen or a clock",
    "prompt": "A thin wooden toothpick tapped lightly against front teeth, two or three small dry ticks." + TAIL,
    "prompt_influence": 0.6, "loop": False}},
  {"after": "table.knock", "row": {
    "id": "donnie.table_drum", "group": "cards", "order": 3, "kind": "one", "seconds": 1.5, "takes": 1, "keep": 1,
    "source": "Donnie's two fingers on the table",
    "when": "Donnie's row F1.44 of the script (\"drumming on the table with two fingers\"), with his business `drum the rail`",
    "sounds_like": "two fingertips drumming on the felt of a wooden card table: six quick, light, dull taps in about one second",
    "must_not": "knuckles knocking, a drum, bare wood, fingernails clicking, a beat that reads as music",
    "prompt": "Two fingertips drumming quickly on a thick felt-covered wooden card table, six light, quick, dull taps in a row within one second." + TAIL,
    "prompt_influence": 0.6, "loop": False}},
]
cps = s["credits_per_second"]
for r in ROWS:
    row = r["row"]; row["credits"] = int(round(row["seconds"] * cps * row["takes"]))
    assert all(x["id"] != row["id"] for x in s["sounds"]), row["id"]
    assert list(row.keys()) == list(s["sounds"][0].keys()), "the row's fields are not the file's, in its order"
    i = next(i for i, x in enumerate(s["sounds"]) if x["id"] == r["after"])
    s["sounds"].insert(i + 1, row)
def tot(rows):
    return {"count": len(rows), "calls": sum(x["takes"] for x in rows), "seconds": float(sum(x["seconds"] * x["takes"] for x in rows)), "credits": sum(x["credits"] for x in rows)}
old = json.loads(text)
# The count is trusted only if it gives the file's own totals back from the file's own rows.
chk = {"all": tot(old["sounds"]), "by_group": {g: tot([x for x in old["sounds"] if x["group"] == g]) for g in old["totals"]["by_group"]}, "by_order": {o: tot([x for x in old["sounds"] if str(x["order"]) == o]) for o in old["totals"]["by_order"]}}
assert chk == old["totals"], "my count does not give the file's totals back: " + json.dumps(chk)[:300]
s["totals"] = {"all": tot(s["sounds"]), "by_group": {g: tot([x for x in s["sounds"] if x["group"] == g]) for g in old["totals"]["by_group"]}, "by_order": {o: tot([x for x in s["sounds"] if str(x["order"]) == o]) for o in old["totals"]["by_order"]}}
tmp = "/tmp/look/mend/b4057/sounds.new.json"; os.makedirs(os.path.dirname(tmp), exist_ok=True)
open(tmp, "w").write(json.dumps(s, indent=1, ensure_ascii=False))
p = subprocess.run(["diff", "-u", "--label", "a/sound/sounds.json", "--label", "b/sound/sounds.json", SRC, tmp], capture_output=True, text=True)
open(OUT, "w").write(p.stdout)
print("totals before", json.dumps(old["totals"]["all"])); print("totals after ", json.dumps(s["totals"]["all"]))
print("lines of diff", len(p.stdout.splitlines()), "written", OUT)
