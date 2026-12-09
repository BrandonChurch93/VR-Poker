# Outside the repo. Reads the twelfth job's returned files (B4971) and prints the tables. No judgement words.
import json, zlib, glob, os, sys, collections
K = sys.argv[1] if len(sys.argv) > 1 else "/dev/shm/b4971k"
S = json.load(open(sys.argv[2] if len(sys.argv) > 2 else "/home/user/workspace/brand/gpu/twelve21.json"))
def ld(tag):
    p = f"{K}/twelve.{tag}.json.z"
    return json.loads(zlib.decompress(open(p, "rb").read())) if os.path.exists(p) else None
tags = [r["load"] for r in S["loads"] if r["load"] != "the row file"]
WHO = ["sal", "vince", "donnie"]
def runs(vals):
    # [(value, first frame, last frame, n)]
    out = []
    for fr, v in vals:
        if out and out[-1][0] == v: out[-1][2] = fr; out[-1][3] += 1
        else: out.append([v, fr, fr, 1])
    return out
rows = []; detail = {}
for tag in tags:
    d = ld(tag); srow = next(r for r in S["loads"] if r["load"] == tag)
    if not d or "twelve" not in d:
        print(f"{tag}: no reader's report; {json.dumps({k: srow.get(k) for k in ('skipped','runError','seconds')})} {str((d or {}).get('error'))[:200]}"); continue
    X = d["twelve"]; base = X["givenBeforeTheSeat"] or 0; rd = d["reads"][0]["read"] if d.get("reads") else {}; rd2 = d["reads"][1]["read"] if len(d.get("reads", [])) > 1 else {}
    tops = {t["who"]: t for t in rd.get("tops", [])}; tops2 = {t["who"]: t for t in rd2.get("tops", [])}
    snaps = X["snaps"]
    def snap_at(pred):
        for s in snaps:
            if pred(s): return s
        return None
    def last_before(g):
        c = None
        for s in snaps:
            if s["at"] <= g: c = s
        return c
    for who in WHO:
        fb = next((f for f in X["fbs"] if f["who"] == who), None); t = tops.get(who, {})
        r = {"load": tag, "who": who, "px0": t.get("tex", [None])[0] if isinstance(t.get("tex"), list) else t.get("map"), "tex": t.get("tex"), "lit": t.get("lit")}
        if fb:
            fr = [f for f in fb["frames"] if f[0] - base <= 120]
            r.update(fbid=fb["id"], made=fb["attach"][0][0] - base if fb["attach"] else None, attaches=len(fb["attach"]), firstClear=None if fb["firstDepthClear"] is None else fb["firstDepthClear"] - base, firstDraw=None if fb["firstDraw"] is None else fb["firstDraw"] - base,
                     working=len(fr), clears=runs([(f[0] - base, f[2]) for f in fr]), cannotClears=sum(f[3] for f in fr), draws=runs([(f[0] - base, f[4]) for f in fr]), zero=sum(f[5] for f in fr), cannotDraws=sum(f[7] for f in fr), outside=sum(f[8] for f in fr),
                     verts=runs([(f[0] - base, f[6]) for f in fr]), keys=fb["keys"], scis=fb["scissoredDepthClears"], log=fb["log"][:6], frames=[[f[0] - base] + f[1:] for f in fr], deleted=fb.get("deletedAt"))
            s1 = snap_at(lambda s: s["why"] == f"at the first draw into framebuffer {fb['id']}")
            if s1:
                L = s1["L"].get(who, {}); M = s1["M"].get(who, {})
                r["atFirstDraw"] = {"cast": L.get("cast"), "shown": L.get("shown"), "auto": L.get("auto"), "needs": L.get("needs"), "fbDepthIsTex": L.get("fbDepthIs") == L.get("tex"), "sm": s1["sm"], "root": M.get("root"), "mount": M.get("mount"), "head": M.get("head"), "body": M.get("body"), "scenes": s1["scenes"], "inRaf": s1["inRaf"]}
            for n in (21, 120):
                sn = snap_at(lambda s: s["seat"] == n and s["why"].startswith("after frame")) or last_before(base + n)
                if sn: L = sn["L"].get(who, {}); r[f"at{n}"] = [L.get("auto"), L.get("needs"), L.get("cast")]
        r["texStore"] = t.get("textureAsThePageMadeIt"); r["three"] = t.get("textureAsTheLibraryHoldsIt"); r["drawer"] = t.get("framebufferAsTheDrawerSaysIt"); r["copies"] = t.get("copies")
        r["afterClear"] = t.get("afterAClearOfTheReaders"); r["afterHalf"] = t.get("afterAHalfDrawnByTheReader"); r["later"] = tops2.get(who, {}).get("tex"); r["errors"] = [t.get("errors"), t.get("probeErrors"), t.get("framebufferErrors")]
        rows.append(r)
    detail[tag] = {"base": base, "given": X["given"], "seat": X["seat"], "faults": X["faults"], "hooks": X["hooks"], "compiles": X["compiles"], "renders": X["rendersByFrame"], "rs": X["renderStates"], "pageErrors": rd.get("pageErrorsBefore"), "own": rd.get("ofTheReadersOwnPicture"), "fbs": [(f["id"], f["who"], f["firstDraw"], f["totals"]) for f in X["fbs"]], "wrapped": X["wrappedAtFrame"], "multi": X["multiDraws"], "seconds": srow.get("seconds"), "drawer": d.get("drawer"), "nsnaps": len(snaps), "error": d.get("error"), "readError": rd.get("error")}
json.dump({"rows": rows, "detail": detail}, open(f"{K}/sum.json", "w"))
def rr(x):  # runs, short
    return " ".join(f"{v}x{n}" if a != b else f"{v}" for v, a, b, n in x) if x else "-"
print("LOAD WHO | px at 0 at 120 | map made, first depth clear, first draw (seat frame) | working frames to 120 | depth clears a working frame | draws over 0 a working frame | 0-count draws, draws that cannot write, clears that cannot write, outside a callback | auto,needs,cast at first draw / 21 / 120 | head [shapes, shown, casting, hooked, shown and casting] root mount")
for r in rows:
    a = r.get("atFirstDraw") or {}
    print(f"{r['load']} {r['who']} | {r['px0']} | {r.get('made')}, {r.get('firstClear')}, {r.get('firstDraw')} | {r.get('working')} | {rr(r.get('clears'))} | {rr(r.get('draws'))} | {r.get('zero')}, {r.get('cannotDraws')}, {r.get('cannotClears')}, {r.get('outside')} | {a.get('auto')},{a.get('needs')},{a.get('cast')} / {r.get('at21')} / {r.get('at120')} | {a.get('head')} {a.get('root')} {a.get('mount')}")
print()
for tag, d in detail.items():
    print(tag, json.dumps({k: d[k] for k in ("base", "seat", "faults", "pageErrors", "seconds", "wrapped", "multi", "nsnaps", "error", "readError")}), "compiles", d["compiles"][:3])
