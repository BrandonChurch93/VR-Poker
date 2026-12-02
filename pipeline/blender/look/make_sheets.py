#!/usr/bin/env python3
"""Sheets for the "which starting head" choice (kit/14-FACES.md, section 7).

    python3 pipeline/blender/look/make_sheets.py config/showcase.json out/work/look Sal

Plain Python and Pillow; no Blender. It reads the stills that build_head.py
drew into <work>/<template id>/stills and each head's record.json, and writes
into <work>/sheets:

  <letter>_presets_vs_F1.png   the four panels of F1 over the four presets
  presets_<X>_<Y>.png          F1 and every candidate, one row each; one sheet for
                               every order of the candidates, so each is once on top
  mouths_<code>.png            the 15 mouth shapes of one head in one set (units:
                               the one recipe of speech_from_units.json; template:
                               what the template brought), shuffled, numbered 1 to 15
  <letter>_stretch_worst.png   the worst stretch cases, at rest and at full value
  <letter>_rough_vs_film.png   the presets on the film head and on the rough head
  <letter>_eyes.png            open, closed, up, down, to his left, wide
  <letter>_stretch.md          the stretch measure for every shape
  numbers.md                   sizes, points, seconds, the stretch summary with the
                               five worst shapes, and the minutes each head cost
                               (read from <work>/minutes.json, when it is there)

The pictures carry only letters. A head has one letter; a mouth sheet has a
letter of its own (its code), so that a sheet tells neither the head nor the
set. Which template is which letter, which code is which head and set, and
which number is which sound, is in <work>/key.json: that file is the record and
is never put on a sheet nor committed. If it is not there it is drawn by lot;
the letters of an earlier round (--not=AB) are left out of the lot.
F1 is read from <work>/ref/F1.png, a copy; nothing under references/approved
is opened here.
"""
import itertools
import json
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
CONFIG, WORK, MAN = sys.argv[1:4]
NOT = "".join(a.split("=", 1)[1] for a in sys.argv[4:] if a.startswith("--not="))
CFG = json.load(open(CONFIG))
LOOK = json.load(open(os.path.join(HERE, "look.json")))
FACES = CFG["faces"]
ORDER = FACES["expressions"]["order"]
VISEMES = FACES["shapes"]["visemes"]
CANDIDATES = [c["id"] if isinstance(c, dict) else c for c in FACES["templates"]["candidates"]]
OUT = os.path.join(WORK, "sheets")
os.makedirs(OUT, exist_ok=True)
PW, PH = LOOK["render"]["panel"]
BG = (255, 255, 255)


def font(size):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def tag(im, text, size=30):
    d = ImageDraw.Draw(im)
    f = font(size)
    w = d.textlength(text, font=f)
    d.rectangle([8, 8, 24 + w, 18 + size + 6], fill=(255, 255, 255), outline=(0, 0, 0))
    d.text((16, 10), text, fill=(0, 0, 0), font=f)
    return im


def key():
    path = os.path.join(WORK, "key.json")
    if os.path.exists(path):
        return json.load(open(path))
    rng = random.SystemRandom()
    ids = [c for c in CANDIDATES if os.path.exists(os.path.join(WORK, c, "record.json"))]
    rng.shuffle(ids)
    # F and P are the names of the approved sheets; I and O read as digits
    pool = [c for c in "CDEGHJKLMNQRSTUVWXYZ" if c not in NOT]
    rng.shuffle(pool)
    k = {"letters": {pool.pop(): c for c in ids}, "mouth_sheets": {}}
    sheets = []
    for letter, template in k["letters"].items():
        rec = json.load(open(os.path.join(WORK, template, "record.json")))
        for st in rec.get("speech_sets_built", ["units"]):
            if os.path.exists(os.path.join(WORK, template, "stills", f"speech_{st}_{VISEMES[0]}.png")):
                sheets.append((letter, template, st))
    rng.shuffle(sheets)
    for letter, template, st in sheets:
        names = list(VISEMES)
        rng.shuffle(names)
        k["mouth_sheets"][pool.pop()] = {"head": letter, "template": template, "set": st,
                                         "numbers": {str(i + 1): n for i, n in enumerate(names)}}
    json.dump(k, open(path, "w"), indent=1)
    return k


def f1_panels():
    im = Image.open(os.path.join(WORK, "ref", "F1.png")).convert("RGB")
    w, h = im.size[0] // 2, im.size[1] // 2
    return [im.crop((x * w, y * h, (x + 1) * w, (y + 1) * h)).resize((PW, PH), Image.LANCZOS) for y in (0, 1) for x in (0, 1)]


def still(template, name, size=None):
    im = Image.open(os.path.join(WORK, template, "stills", name)).convert("RGB")
    return im.resize(size, Image.LANCZOS) if size and im.size != tuple(size) else im


def grid(rows, gap=6):
    w = max(sum(i.size[0] for i in r) + gap * (len(r) - 1) for r in rows)
    h = sum(r[0].size[1] for r in rows) + gap * (len(rows) - 1)
    s = Image.new("RGB", (w, h), BG)
    y = 0
    for r in rows:
        x = 0
        for i in r:
            s.paste(i, (x, y))
            x += i.size[0] + gap
        y += r[0].size[1] + gap
    return s


def main():
    K = key()
    ref = [tag(p, "F1") for p in f1_panels()]
    recs, every = {}, [ref]
    for letter, template in sorted(K["letters"].items()):
        rec = recs[letter] = json.load(open(os.path.join(WORK, template, "record.json")))
        row = [tag(still(template, f"preset_{i + 1}.png", (PW, PH)), letter) for i in range(len(ORDER))]
        grid([ref, row]).save(os.path.join(OUT, f"{letter}_presets_vs_F1.png"))
        every.append(row)
        # the worst stretch: at rest over at full value
        cw, ch = LOOK["render"]["crop"]
        crops = rec.get("stretch_crops", [])
        if crops:
            top = [tag(still(template, f"stretch_{c['rank']}_rest.png", (cw, ch)), f"{letter} {c['rank']} rest", 18) for c in crops]
            bot = [tag(still(template, f"stretch_{c['rank']}_full.png", (cw, ch)), f"{c['shape']} {c['stretch_p99']}", 14) for c in crops]
            grid([top, bot]).save(os.path.join(OUT, f"{letter}_stretch_worst.png"))
        ep = sorted(LOOK["render"].get("eyePoses", {}))
        if ep and os.path.exists(os.path.join(WORK, template, "stills", f"eyes_{ep[0]}.png")):
            ew, eh = LOOK["render"]["eyes"]
            cells = [tag(still(template, f"eyes_{e}.png", (ew, eh)), f"{letter} {e.split('_', 1)[1].replace('_', ' ')}", 20) for e in ep]
            grid([cells[i:i + 2] for i in range(0, len(cells), 2)]).save(os.path.join(OUT, f"{letter}_eyes.png"))
        if os.path.exists(os.path.join(WORK, template, "stills", "rough_preset_1.png")):
            film = [tag(still(template, f"preset_{i + 1}.png", (PW, PH)), f"{letter} film") for i in range(len(ORDER))]
            rough = [tag(still(template, f"rough_preset_{i + 1}.png", (PW, PH)), f"{letter} rough") for i in range(len(ORDER))]
            grid([film, rough]).save(os.path.join(OUT, f"{letter}_rough_vs_film.png"))
        with open(os.path.join(OUT, f"{letter}_stretch.md"), "w") as f:
            lim = LOOK["stretch"]
            f.write(f"# {letter}: surface stretch, every shape at value 1 (film head)\n\n")
            f.write(f"Stretched: longest principal stretch over {lim['stretchedOver']}. Squeezed: shortest under {lim['squeezedUnder']}. "
                    "p99 and p01 are over the triangles the shape moves.\n\n")
            f.write("| shape | triangles moved | moved cm2 | stretch p99 | stretch max | squeeze p01 | squeeze min | stretched cm2 | squeezed cm2 |\n")
            f.write("| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n")
            for r in rec["stretch"]:
                if r.get("triangles_moved"):
                    f.write(f"| {r['shape']} | {r['triangles_moved']} | {r['moved_area_cm2']} | {r['stretch_p99']} | {r['stretch_max']} | "
                            f"{r['squeeze_p01']} | {r['squeeze_min']} | {r['area_stretched_cm2']} | {r['area_squeezed_cm2']} |\n")
                else:
                    f.write(f"| {r['shape']} | 0 | | | | | | | |\n")
    for order in itertools.permutations(range(1, len(every))):
        name = "presets_" + "_".join(sorted(K["letters"])[i - 1] for i in order) + ".png"
        grid([every[0]] + [every[i] for i in order]).save(os.path.join(OUT, name))
    # the mouth shapes, numbered; neither the code nor the numbers mean anything without the key
    sw, sh = LOOK["render"]["mouth"]
    for code, m in sorted(K["mouth_sheets"].items()):
        cells = [tag(still(m["template"], f"speech_{m['set']}_{m['numbers'][str(n + 1)]}.png", (sw, sh)), f"{code} {n + 1}", 24) for n in range(len(VISEMES))]
        grid([cells[i:i + 5] for i in range(0, len(cells), 5)]).save(os.path.join(OUT, f"mouths_{code}.png"))
    host = CFG["repo"]["hostedFileMaxMb"]
    with open(os.path.join(OUT, "numbers.md"), "w") as f:
        f.write(f"# {MAN}: the two starting heads in numbers (letters only; the key is in key.json)\n\n")
        f.write("## Exports (sparse shapes, no shape normals)\n\n"
                "| head | file | head points | budget | shapes | came with the starting head | made by the builder | MB | limit MB | how |\n"
                "| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | --- |\n")
        for letter, rec in recs.items():
            # a shape is the builder's when its note in the record starts with "builder"
            made = [n for n, why in rec["shapes_made_by_builder"].items() if why.startswith("builder")]
            for e in rec.get("exports", []):
                names = rec["rough_shape_names"] if e["shapes"] == len(rec["rough_shape_names"]) else None
                mine = [n for n in made if names is None or n in names]
                f.write(f"| {letter} | {e['file']} | {e['head_points']} | {e['budget']} | {e['shapes']} | {e['shapes'] - len(mine)} | "
                        f"{len(mine)}: {', '.join(mine)} | {e['mb']} | {host} | {e.get('how', rec['film_layout'])} |\n")
        f.write("\n## Surface stretch, summed over every shape (film head)\n\n"
                "| head | shapes | median p99 | worst p99 (shape) | shapes with p99 over the limit | stretched cm2, all shapes | squeezed cm2, all shapes |\n| --- | ---: | ---: | --- | ---: | ---: | ---: |\n")
        for letter, rec in recs.items():
            rows = [r for r in rec["stretch"] if r.get("triangles_moved")]
            p = sorted(r["stretch_p99"] for r in rows)
            w = max(rows, key=lambda r: r["stretch_p99"])
            f.write(f"| {letter} | {len(rows)} | {p[len(p) // 2]} | {w['stretch_p99']} ({w['shape']}) | "
                    f"{sum(r['stretch_p99'] > LOOK['stretch']['stretchedOver'] for r in rows)} | "
                    f"{round(sum(r['area_stretched_cm2'] for r in rows), 1)} | {round(sum(r['area_squeezed_cm2'] for r in rows), 1)} |\n")
        f.write("\n## The five worst shapes of each head (stretch p99 at value 1, film head)\n\n| head | 1 | 2 | 3 | 4 | 5 |\n| --- | --- | --- | --- | --- | --- |\n")
        for letter, rec in recs.items():
            rows = sorted((r for r in rec["stretch"] if r.get("triangles_moved")), key=lambda r: -r["stretch_p99"])[:5]
            f.write(f"| {letter} | " + " | ".join(f"{r['shape']} {r['stretch_p99']}" for r in rows) + " |\n")
        if any(rec.get("stretch_mixes") for rec in recs.values()):
            f.write("\n## Shapes meant to be used together, measured together (stretch p99, film head)\n\n| head | mix | p99 of the mix | p99 of each shape alone | largest triangle | farthest mm |\n| --- | --- | ---: | --- | ---: | ---: |\n")
            for letter, rec in recs.items():
                alone = {r["shape"]: r.get("stretch_p99") for r in rec["stretch"]}
                for m in rec.get("stretch_mixes", []):
                    f.write(f"| {letter} | {m['shape']} | {m['stretch_p99']} | " + ", ".join(f"{k} {alone.get(k)}" for k in m.get("weights", {}))
                            + f" | {m['stretch_max']} | {m['farthest_mm']} |\n")
            f.write("\nHow `mouthClose` is meant to be used (STATED, from the ARKit set it belongs to): it is never driven alone; it shuts the lips "
                    "over a jaw that `jawOpen` has opened, so its number alone is the lips pulled through a jaw that has not moved and is not a "
                    "fault of the head. The number to judge it by is the mix.\n")
        f.write("\nThe 15 speech names in the files and in the tables here are the set called "
                + ", ".join(sorted({rec.get("speech_set_in_files", "units") for rec in recs.values()})) + " on every head.\n")
        mpath = os.path.join(WORK, "minutes.json")
        if os.path.exists(mpath):
            M = json.load(open(mpath))
            f.write(f"\n## Minutes of the builder, round {M['round']}\n\n{M['note']}\n\n| head | minutes on this head alone | share of the common minutes | sum |\n| --- | ---: | ---: | ---: |\n")
            for letter, template in sorted(K["letters"].items()):
                own, share = M["byTemplate"].get(template, 0), round(M["common"] / len(K["letters"]), 1)
                f.write(f"| {letter} | {own} | {share} | {round(own + share, 1)} |\n")
            f.write(f"\nCommon minutes (one recipe, both heads): {M['common']}.\n")
        f.write("\nNo number in this file was made with a voice file's letter times: the sheets judge still mouth shapes and presets only "
                "(kit/addenda/009, section 4, does not touch them).\n")
        f.write("\n## How far each speech shape moves the skin (farthest point, mm, at value 1)\n\n| shape | " + " | ".join(recs) + " |\n| --- |" + " ---: |" * len(recs) + "\n")
        far = {l: {r["shape"]: r.get("farthest_mm", 0) for r in rec["stretch"]} for l, rec in recs.items()}
        for v in VISEMES:
            f.write(f"| {v} | " + " | ".join(str(far[l].get(v, "")) for l in recs) + " |\n")
        f.write("\n## Seconds (one run, both heads building side by side)\n\n| head | " + " | ".join(next(iter(recs.values()))["seconds"]) + " |\n")
        f.write("| --- |" + " ---: |" * len(next(iter(recs.values()))["seconds"]) + "\n")
        for letter, rec in recs.items():
            f.write(f"| {letter} | " + " | ".join(str(v) for v in rec["seconds"].values()) + " |\n")
    print("sheets in", OUT, "for", sorted(K["letters"]))


main()
