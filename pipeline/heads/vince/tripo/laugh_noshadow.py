"""laugh_noshadow.py copy <the mouth's builder's proofb29.mjs> <the copy to write>
laugh_noshadow.py record <his drawer> <the copy> <work> <pair> <out json> <commit> <changes> <game commit>

The laugh's still with the lamps' shadows off (lead's B3447 (4) d). The mouth's builder's drawer is not edited: copy
writes a copy of it with three lines put in, each beside a line of his that stands in his file exactly once (the run
stops where it does not): before the page is loaded again, a hook that keeps every drawer three.js tells its tools of;
after the page says it is ready, the shadow pass of each such drawer turned off (the run stops if there was none);
after a still is written, a check that no shadow pass stands on. No light moves, no colour, no strength, and no file of
the tree is touched. record writes what was done beside the stills (lit/noshadow.json) and as the record: both files'
sha256, the lines put in, how many drawers each tier's run turned, the stills' sha256. A print beside the still with
the shadows on; it names no pair as met."""
import hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PUT = [
    ("before", '    await page.reload({ waitUntil: "domcontentloaded" });\n',
     '    await page.addInitScript(() => { const seen = []; window.__noShadowDrawers = seen; const t = new EventTarget(); window.__THREE_DEVTOOLS__ = t; t.addEventListener("observe", (e) => { if (e.detail && e.detail.isWebGLRenderer) seen.push(e.detail); }); });\n'),
    ("after", '    await page.evaluate(() => window.vrPoker.ready);\n',
     '    { const n = await page.evaluate(() => { const r = window.__noShadowDrawers || []; for (const x of r) { x.shadowMap.enabled = false; x.shadowMap.needsUpdate = true; } return r.length; }); if (!n) throw new Error("the page gave no drawer to turn the shadow pass off on"); console.log("NOSHADOW drawers turned " + n); }\n'),
    ("after", '        writeFileSync(file, pngOf(url));\n',
     '        if (await page.evaluate(() => window.__noShadowDrawers.some((x) => x.shadowMap.enabled))) throw new Error("a drawer\'s shadow pass stands on after the still");\n'),
]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()

def copy(src, dst):
    s = open(src).read()
    for where, line, put in PUT:
        if s.count(line) != 1: sys.exit("laugh_noshadow: his drawer does not hold this line exactly once: %r" % line)
        s = s.replace(line, put + line if where == "before" else line + put)
    open(dst, "w").write(s)

if __name__ == "__main__":
    if sys.argv[1] == "copy": copy(sys.argv[2], sys.argv[3]); sys.exit(0)
    src, dst, work, pair, outp, now, ch, game = sys.argv[2:10]
    spec = json.load(open(os.path.join(HERE, "lip_crest_lit.json")))["still"]; bad = []; tiers = {}
    for t in ("film", "rough"):
        log = open(os.path.join(work, "%s.noshadow.log" % t)).read(); m = re.search(r"NOSHADOW drawers turned (\d+)", log)
        png = os.path.join(work, "lit", "vince_%s_cam_laugh.png" % t)
        tiers[t] = {"drawersWithTheShadowPassTurnedOff": int(m.group(1)) if m else 0, "still": os.path.basename(png), "stillSha256": sha(png) if os.path.exists(png) else None,
                    "head": subprocess.run(["git", "hash-object", os.path.join(pair, "vince-head.%s.glb" % t)], capture_output=True, text=True).stdout.strip()}
        if not m or not tiers[t]["stillSha256"]: bad.append("%s: no drawer turned or no still written" % t)
    said = {"shadows": "off", "how": "the shadow pass of the page's own drawer turned off before the still; every light keeps its place, colour and strength; no file of the tree is touched", "tiers": tiers}
    json.dump(said, open(os.path.join(work, "lit", "noshadow.json"), "w"), indent=1)
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": now, "changes": "zero +changes" if int(ch) == 0 else "+changes", "headMirrored": False, "gamesCommit": game, "still": spec,
           "laugh": "starts at tick 1,200, the still stands 60 ticks on; a blink of 0.053 stands in it, as in the still with the shadows on (the same drawer, the same line and tick)",
           "drawer": {"his": "the mouth's builder's proofb29.mjs, as mailed", "hisSha256": sha(src), "theCopy": "proofb29.noshadow.mjs in the scratch worktree's pipeline/mouth", "theCopysSha256": sha(dst),
                      "linesPutIn": [{"where": w + " his line", "hisLine": l.strip(), "put": p.strip()} for w, l, p in PUT]},
           "shadows": "off", "tiers": tiers, "says": "a print beside the still with the shadows on; no pair is met by it", "notDrawn": bad}
    json.dump(rec, open(outp, "w"), indent=1)
    for t in ("film", "rough"): print("laugh_noshadow", t, json.dumps(tiers[t]))
    print("laugh_noshadow:", "NOT DRAWN: " + "; ".join(bad) if bad else "drawn")
    sys.exit(2 if bad else 0)
