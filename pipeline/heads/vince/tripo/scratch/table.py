# table.py <out json>: the hole check's table from the runs' rows
import json, sys, os
def rows(p):
    if p.endswith('.jsonl'): return [json.loads(l) for l in open(p) if l.startswith('{')]
    return json.load(open(p))
def slim(r, solo=None):
    o = {"face": r["face"], "place": r["place"], "placeM": r["placeM"], "headPixels": r["headPixels"], "backFirst": r["backFirst"], "ofThoseNothingOfTheHeadBehind": r["nothingOfTheHeadBehind"]}
    if "backFirstWhenATieGoesToTheFront" in r: o["backFirstWhenATieGoesToTheFront"] = r["backFirstWhenATieGoesToTheFront"]; o["ofThoseNothingBehind"] = r["ofThoseNothingBehind"]
    if solo is not None:
        q = solo.get(r["face"] + "." + r["place"], {}); o["headAloneEnclosedGapPixels"] = q.get("enclosedPixels"); o["backFirstWithNoHeadFrontBehindInTheHeadAlonePass"] = q.get("backFirstWithNoHeadFrontInTheHeadAlonePass")
    o["byMesh"] = r.get("byMesh", {}); o["materialSidesAsTheGameDrewThem"] = sorted(set(r.get("sides", [])))
    return o
def tot(rs):
    t = {"views": len(rs), "backFirst": sum(r["backFirst"] for r in rs), "ofThoseNothingOfTheHeadBehind": sum(r["ofThoseNothingOfTheHeadBehind"] for r in rs), "mostBackFirstInOneView": max(r["backFirst"] for r in rs)}
    if all("backFirstWhenATieGoesToTheFront" in r for r in rs): t["backFirstWhenATieGoesToTheFront"] = sum(r["backFirstWhenATieGoesToTheFront"] for r in rs); t["ofThoseNothingBehind"] = sum(r["ofThoseNothingBehind"] for r in rs)
    if all(r.get("headAloneEnclosedGapPixels") is not None for r in rs): t["headAloneEnclosedGapPixels"] = sum(r["headAloneEnclosedGapPixels"] for r in rs); t["backFirstWithNoHeadFrontBehindInTheHeadAlonePass"] = sum(r["backFirstWithNoHeadFrontBehindInTheHeadAlonePass"] for r in rs)
    return t
T = {}
def put(name, rs, solo=None, note=None):
    rs = [slim(r, solo) for r in rs]; T[name] = {"totals": tot(rs), "rows": rs}
    if note: T[name]["note"] = note
put("rough, file of ac3fbe9e (before the cap and the brow rims)", rows('/tmp/vh/holes_before_rough/rough.rows.json'))
put("film, file of ac3fbe9e (before), 8 views only", rows('/tmp/vh/holes_before_film_partial.jsonl'))
put("rough, file of ff1cffb9 (after)", rows('/tmp/vh/holes_after2/rough.rows.json'), json.load(open('/tmp/vh/holes_after2/rough.solo.json')))
fa = [r for r in rows('/tmp/vh/holes_after_film_partial.jsonl') if 'xminus30' in r['place']]
for r in fa: r["sides"] = []
put("film, file of ff1cffb9 (after), the four corners at x -0.30", fa, None, "no head-alone pass in this run: the gap count there is UNKNOWN; the materials' sides were read after the measuring colours were set in this run, so they are left out")
if os.path.exists('/tmp/vh/hf3/film.seat3x.part.rows.json'):
    fb = [r for r in rows('/tmp/vh/hf3/film.seat3x.part.rows.json') if r['place'] != 'seat3x']
    put("film, file of 8800f7be (points those of ff1cffb9), the seat and the four corners at x +0.30", fb, json.load(open('/tmp/vh/hf3/film.solo.json')))
json.dump(T, open(sys.argv[1], 'w'), indent=1)
for k, v in T.items(): print(k, v["totals"])
