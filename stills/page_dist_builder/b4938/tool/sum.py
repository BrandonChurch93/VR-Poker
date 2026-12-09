# Outside the repo. Reads the eleventh job's record and files, prints the tables.
import json, zlib, glob, os, sys
S = json.load(open("/home/user/workspace/brand/gpu/eleven20.json"))
D = "/dev/shm/b4938k"; os.makedirs(D + "/j", exist_ok=True)
F = {}
for p in sorted(glob.glob(D + "/*.json.z")):
    n = os.path.basename(p)[:-2]; b = zlib.decompress(open(p, "rb").read()); open(D + "/j/" + n, "wb").write(b); F[n.replace("eleven.", "").replace(".json", "")] = json.loads(b)
print("seconds on the card", S.get("secondsOnTheCard"), "with cleanup", S.get("secondsOnTheCardWithCleanup"), "| started", S.get("startedUtc"), "ended", S.get("endedUtc"))
print("machine", S["machine"].get("nvidia"), "|", S["machine"].get("cpu", "").replace("\n", " ")[:70], "|", S["machine"].get("folder", "").replace("\n", " ")[:60])
print("volume after", S.get("volumeAfter"), "removed", S.get("volumeRemoved"), S.get("volumeRemoveFailed"))
for r in S["loads"]:
    l = r.get("line") or {}
    print("LOAD", r["load"], "at min", r.get("atMinute"), "s", r.get("seconds"), "card", r.get("cardAfter"), "|", (r.get("skipped") or r.get("runError") or l.get("error") or (l.get("noLine") or "")[-200:] or "ok"))
print()
for r in S["loads"]:
    l = r.get("line") or {}
    if l.get("mode") == "reload":
        print("RELOAD", r["load"], [(x.get("tier"), x.get("commitS"), "sit", x.get("sitOfferedS"), x.get("error")) for x in l.get("reloads", [])], (l.get("reloads") or [{}])[0].get("drawer", "")[:70]); continue
    if "tier" not in l: continue
    a = [k for k in l if k.startswith("mapsAfter")]
    print("SEAT", r["load"], l.get("tier"), "top", l.get("top"), "| sit", l.get("sitOfferedS"), "| given before the seat", l.get("givenBeforeTheSeat"), "| frames", l.get("framesAtTheSeat"), "|", (l.get("drawer") or "")[:60])
    for s in l.get("sets") or []: print("    set", s)
    for k in a:
        m = l[k]
        print("   ", k, [(t.get("who"), t.get("size"), "px0", t.get("px0"), "over0", t.get("pxOver0")) for t in m] if isinstance(m, list) else m)
    for k in ("first", "steady", "steadyLessItsFirst"):
        v = l.get(k)
        if v: print("   ", k, v["frames"], "n", v["n"], "middle", v["middleMs"], "worst", v["worstMs"], "at frame", v["worstIsFrame"], "least", v["leastMs"], "| page's own middle", v["pageOwnMiddleMs"], "worst", v["pageOwnWorstMs"])
    print("    read s", l.get("readS"))
# the settings
for n, d in F.items():
    if "settings" in d:
        St = d["settings"]; print("\nSETTINGS from", n, "error", St.get("error")); print(" renderer", json.dumps(St.get("renderer")))
        for r in St.get("lightsInOrder", []): print("  light", r)
        L = {r["who"]: r for r in St.get("lights", [])}
        if all(w in L for w in ("vince", "sal", "donnie")):
            keys = list(L["vince"].keys()); same = []; 
            for w in ("sal", "donnie"):
                for k in L[w]:
                    if k not in keys: keys.append(k)
            for k in keys:
                v = [str(L[w].get(k)) for w in ("vince", "sal", "donnie")]
                if len(set(v)) > 1: print("  DIFFERS", k, "| vince", v[0][:90], "| sal", v[1][:90], "| donnie", v[2][:90])
                else: same.append(f"{k}={v[0][:40]}")
            print("  THE SAME in all three (%d of %d):" % (len(same), len(keys)), "; ".join(same))
        else: print("  lights", list(L))
print("\nbrowser stderr:", (S.get("browserStderr") or "")[:600])
