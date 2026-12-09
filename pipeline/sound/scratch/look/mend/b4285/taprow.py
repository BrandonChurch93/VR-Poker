# Machine-only (B3599). The lead's B4285 (3), Dec 8, 2026: the row table.fingertap written into sound/sounds.json after
# table.knock, the file's totals counted again by the file's own rule (seconds x credits_per_second x takes). No call.
# Run from the clone's root: python3 pipeline/sound/scratch/look/mend/b4285/taprow.py [--off]   (--off takes the row out again)
import json, sys
SRC = "sound/sounds.json"
text = open(SRC).read()
s = json.loads(text)
assert json.dumps(s, indent=1, ensure_ascii=False) == text, "the file does not come back letter for letter"
TAIL = " Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
row = {
  "id": "table.fingertap", "group": "cards", "order": 3, "kind": "one", "seconds": 0.5, "takes": 1, "keep": 1,
  "source": "Donnie's two fingers on the table",
  "when": "each knock of Donnie's drumming (the script's row F1.44, \"drumming on the table with two fingers\"; his business `drum the rail`): one tap on each of its six knock marks",
  "sounds_like": "one fingertip tapped once on the felt of a wooden card table: one light, dull tap",
  "must_not": "a knuckle knock, a drum, bare wood, a fingernail click, more than one tap",
  "prompt": "One fingertip tapping once on a thick felt-covered wooden card table, a single light, dull tap." + TAIL,
  "prompt_influence": 0.6, "loop": False}
cps = s["credits_per_second"]
row["credits"] = int(round(row["seconds"] * cps * row["takes"]))
def tot(rows):
    return {"count": len(rows), "calls": sum(x["takes"] for x in rows), "seconds": float(sum(x["seconds"] * x["takes"] for x in rows)), "credits": sum(x["credits"] for x in rows)}
def totals(rows, like):
    return {"all": tot(rows), "by_group": {g: tot([x for x in rows if x["group"] == g]) for g in like["by_group"]}, "by_order": {o: tot([x for x in rows if str(x["order"]) == o]) for o in like["by_order"]}}
assert totals(s["sounds"], s["totals"]) == s["totals"], "my count does not give the file's totals back"
before = dict(s["totals"]["all"])
if "--off" in sys.argv:
    assert any(x["id"] == row["id"] for x in s["sounds"]), "the row is not there"
    s["sounds"] = [x for x in s["sounds"] if x["id"] != row["id"]]
else:
    assert all(x["id"] != row["id"] for x in s["sounds"]), "the row is there already"
    assert list(row.keys()) == list(s["sounds"][0].keys()), "the row's fields are not the file's, in its order"
    i = next(i for i, x in enumerate(s["sounds"]) if x["id"] == "table.knock")
    s["sounds"].insert(i + 1, row)
s["totals"] = totals(s["sounds"], s["totals"])
open(SRC, "w").write(json.dumps(s, indent=1, ensure_ascii=False))
print("totals before", json.dumps(before)); print("totals after ", json.dumps(s["totals"]["all"]))
print("cards", json.dumps(s["totals"]["by_group"]["cards"]), "order 3", json.dumps(s["totals"]["by_order"]["3"]))
