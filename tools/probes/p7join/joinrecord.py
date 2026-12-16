# scratch (B8533): the record of a joined file. It says what the file is (a join of drawn quarters, not one clip)
# and holds what was measured of it. It does not stand in for a clip's record.
#   python3 tools/probes/p7join/joinrecord.py OUT.mp4 ASSEMBLE.log WHOLE.wav Q1.mp4:KEEP Q2.mp4:KEEP ...
import sys, json, hashlib, subprocess, os, re, datetime
def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()
out, log, wav, *parts = sys.argv[1:]
probe = json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_entries", "stream=codec_type,codec_name,profile,level,pix_fmt,width,height,r_frame_rate,nb_read_packets,duration,sample_rate,channels:format=duration,format_name,size", "-of", "json", out], capture_output=True, text=True, check=True).stdout)
rows, at = [], 0
for p in parts:
    f, keep = p.rsplit(":", 1); keep = int(keep)
    r = json.load(open(f + ".record.json"))
    rows.append({"file": f, "sha256": sha(f), "bytes": os.path.getsize(f), "recordSha256": sha(f + ".record.json"), "recordWhat": r.get("what"), "machine": r.get("machine", {}).get("host"), "agent": r.get("agent"), "commit": r.get("commit"),
                 "take": r["take"]["sha256"], "tier": r.get("tier"), "samples": r.get("samples"), "view": r.get("view"), "captions": r.get("captions"), "drawnAlone": r.get("drawnAlone"), "firstFrameSha256": (r.get("drawnAloneMeasured") or {}).get("firstSha256"),
                 "drawnFrames": [r["from"], r["from"] + r["frames"] - 1], "keptFrames": [r["from"], r["from"] + keep - 1], "joinedAt": [at, at + keep - 1], "standIns": r.get("standIns")})
    at += keep
text = open(log).read()
w = json.load(open(wav + ".record.json"))
rec = {
    "what": "join",
    "words": "Four quarters of one take, each drawn alone as its own clip (two machines), joined without redrawing: the pictures stream-copied (no re-encode), the first frames of each quarter kept up to the next quarter's first, one mix of the whole take laid under. This is not a clip's record and the tier of the quarters is the tier of this file.",
    "made": datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-7))).strftime("%b %d, %Y, %-I:%M %p MT"),
    "agent": "gates_builder",
    "commit": subprocess.run(["git", "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip(),
    "take": {"sha256": rows[0]["take"], "oneTake": len({r["take"] for r in rows}) == 1, "ticks": w["take"]["ticks"], "tickHz": w["take"]["tickHz"], "preset": w["take"]["preset"], "seed": w["take"]["seed"]},
    "tier": rows[0]["tier"] if len({r["tier"] for r in rows}) == 1 else [r["tier"] for r in rows],
    "frames": at, "fps": 30, "seconds": at / 30,
    "parts": rows,
    "sound": {"what": w["what"], "wav": w["wav"], "mixedFrom": w["mixedFrom"], "played": w["stats"]["played"], "skipped": w["skipped"], "lufs": w["stats"]["lufs"], "truePeakDb": w["stats"]["truePeakDb"], "coded": "AAC LC 192k, 48 kHz, 2 channels, once, at the join"},
    "measured": {
        "decodedFramesEqualTheQuarters": bool(re.search(r"decoded frames equal to the quarters': yes", text)),
        "unevenSteps": int(re.search(r"uneven steps: (\d+)", text).group(1)) if re.search(r"uneven steps: (\d+)", text) else None,
        "seamChecksFailed": int(re.search(r"seam checks failed: (\d+)", text).group(1)) if re.search(r"seam checks failed: (\d+)", text) else None,
        "log": {"path": log, "sha256": sha(log)},
    },
    "probe": probe,
    "output": {"path": out, "bytes": os.path.getsize(out), "sha256": sha(out)},
    "notMeasured": ["plays on a phone", "heard by nobody", "looked at by nobody unless the sender says so"],
}
json.dump(rec, open(out + ".record.json", "w"), indent=1)
print(f"record {out}.record.json: {at} frames, tier {rec['tier']}, one take {rec['take']['oneTake']}, sha256 {sha(out + '.record.json')}")
