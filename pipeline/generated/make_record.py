#!/usr/bin/env python3
"""Gathers the pass's numbers into <out>/metrics.json and <out>/meta.json. Reads only; makes no picture.

  python3 pipeline/generated/make_record.py <gen seat dir> <gen side dir> <hand seat dir> <hand side dir> <gen rough dir> <hand rough dir>
                                            <build dir> <base dir> <out dir>
"""
import sys, os, json, hashlib, subprocess
GS, GD, HS, HD, GR, HR, BUILD, BASE, OUT = sys.argv[1:10]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
cap = lambda d: json.load(open(os.path.join(d, "capture.json")))
git = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
def stills(d):
    c = cap(d); return {k: dict(draws=v["draws"], frameTriangles=v["triangles"], salBodyTriangles=v["sceneInfo"]["bodyTris"], salHeadTriangles=v["sceneInfo"]["headTris"], camera=v["camera"], clip=v["clip"], step=v["step"], hidden=v.get("hiddenForThisStill")) for k, v in c["stills"].items()}
caps = {"generated seat (film, 2720x1530)": GS, "generated side (film, 1360x765)": GD, "hand-built seat (film, 2720x1530)": HS, "hand-built side (film, 1360x765)": HD, "generated seat (rough, 2720x1530)": GR, "hand-built seat (rough, 2720x1530)": HR}
meta = dict(pass_="generated_men_pass1", standing="Hunyuan mesh: stand-in, never shipped (Tencent Hunyuan 3D 2.0 Community License). Made from a derived working input (lead, Dec 4, 3:00 PM MT). Colour projected, not generated.",
            captures={k: dict(code=cap(d)["code"], siteTree=cap(d)["siteTree"], files=cap(d)["files"], tier=cap(d)["tier"], size=cap(d)["size"], seed=cap(d)["seed"], preset=cap(d)["preset"], pageErrors=cap(d).get("pageErrors")) for k, d in caps.items()},
            recordWrittenAt=dict(commit=git("rev-parse", "HEAD"), note="sheets and stills were made at the code commit named in captures; this record and the sheets are added by the proof commit"),
            handBuiltMoments="sip3_worst, deal3_worst, push3_worst .film.png of pipeline/look/bench/sal_body_pass26 on agent/blender-sal 2a7d9c65 (same flow; this unit's hand-built rest still equals that folder's v1_rest.film.png pixel for pixel, MEASURED)",
            pictures={f: dict(bytes=os.path.getsize(os.path.join(r, f)), sha256=sha(os.path.join(r, f))) for r, _, fs in os.walk(OUT) for f in sorted(fs) if f.endswith(".png")})
bf = lambda p: dict(bytes=os.path.getsize(p), sha256=sha(p))
rec = lambda t: json.load(open(os.path.join(BUILD, f"record.{t}.json")))
metrics = dict(
    files=dict(generated=dict(film=dict(**bf(os.path.join(BUILD, "sal-body.gen.film.glb")), triangles=rec("film")["triangles"], trianglesTotal=rec("film")["trianglesTotal"], texture=rec("film")["texture"]),
                              rough=dict(**bf(os.path.join(BUILD, "sal-body.gen.rough.glb")), triangles=rec("rough")["triangles"], trianglesTotal=rec("rough")["trianglesTotal"], texture=rec("rough")["texture"]),
                              secondBuildSameBytes=dict(film=sha(os.path.join(BUILD, "sal-body.gen.film.glb")) == sha(os.path.join(BUILD, "again", "sal-body.gen.film.glb")), rough=sha(os.path.join(BUILD, "sal-body.gen.rough.glb")) == sha(os.path.join(BUILD, "again", "sal-body.gen.rough.glb"))),
                              skeletonAndPerformancesSameAsHandBuilt=rec("film")["sameAsBase"], performances=rec("film")["performances"]),
               handBuilt=dict(film=bf(os.path.join(BASE, "sal-body.film.glb")), rough=bf(os.path.join(BASE, "sal-body.rough.glb")), trianglesFilm=55038, trianglesRough=22494),
               head=dict(film=bf(os.path.join(BASE, "sal-head.film.glb")), rough=bf(os.path.join(BASE, "sal-head.rough.glb")), note="the Pass 26 head, the same file under both bodies")),
    budgets=dict(bodyFilmTriangles=55038, headFilmTriangles=35568, fileBytes=10_000_000, roughFrameTriangles=200_000, roughFrameDraws=100),
    stills={k: stills(d) for k, d in caps.items()},
    performances=dict(generated=json.load(open(os.path.join(OUT, "performances.generated.film.json"))), handBuilt=json.load(open(os.path.join(OUT, "performances.handbuilt.film.json")))),
    pictures=json.load(open(os.path.join(OUT, "picture_metrics.json"))))
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1); json.dump(metrics, open(os.path.join(OUT, "metrics.json"), "w"), indent=1)
for k, v in metrics["stills"].items(): print(k, {a: (b["draws"], b["frameTriangles"]) for a, b in v.items()})
