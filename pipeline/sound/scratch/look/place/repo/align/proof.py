# The proofs of the lead's mail B1165 (3) on every placement of a row's words that this machine holds, and one
# picture of the spans over the sound's envelope. No call. Needs numpy and matplotlib (the machine's own python3; the
# aligner's venv has no matplotlib). Usage, from the repo's root:
#   python3 pipeline/sound/align/proof.py <id> . <outdir>
# <outdir> holds <id>.<model>.json as pipeline/sound/stt/place.py printed them, and gets <id>.proof.json and
# <id>.spans.png. The sound is MEASURED; every span is a tool's (STATED).
import sys, json, wave, hashlib
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

rid, repo, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
wav = f"{repo}/audio/voice/cuts/{rid}.wav"
w = wave.open(wav); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
if w.getnchannels() > 1: x = x.reshape(-1, w.getnchannels()).mean(1)
peak = np.abs(x).max(); sl = int(round(sr * 0.01)); k = len(x) // sl
pk = np.array([np.abs(x[i*sl:(i+1)*sl]).max() for i in range(k)])
db = 20 * np.log10(np.maximum(pk, 1e-9) / peak)
snd = db > -40
runs = []; i = 0
while i < k:
    if snd[i]:
        j = i
        while j < k and snd[j]: j += 1
        runs.append((round(i * 0.01, 2), round(j * 0.01, 2))); i = j
    else: i += 1
sfrom, sto = runs[0][0], runs[-1][1]
cut = json.load(open(f"{repo}/audio/voice/cuts/{rid}.json"))
sha = hashlib.sha256(open(wav, "rb").read()).hexdigest()
al = json.load(open(f"{repo}/audio/records/aligned.json"))["files"]
alk = [key for key in al if key.startswith(sha)]
heard = json.load(open(f"{repo}/audio/records/words-heard.json")); heard = heard.get("heard", heard)
ways = []
ways.append(("the service's letter times as they came (the last end moved to the sound, M33)", [(v["w"], v["start"], v["end"]) for v in cut["wordTimes"]]))
if alk: ways.append(("the forced aligner (wav2vec2 base), each word from its first letter to its last", [(v["w"], v["start"], v["end"]) for v in al[alk[0]]["words"]]))
for m in ("small.en", "medium.en"):
    h = heard.get(f"{sha}:{m}")
    if h: ways.append((f"the hearing {m}, its own words and times", [(v["w"], v["start"], v["end"]) for v in h["words"]]))
for m in ("small.en", "medium.en"):
    try:
        f = json.load(open(f"{outdir}/{rid}.{m}.json"))
        ways.append((f"the row's words forced on the file by {m} (word starts; each end is the next start)", [(v["w"], v["start"], v["end"]) for v in f["words"]]))
    except Exception as e: pass

def on(t): return any(a - 0.02 - 1e-9 <= t <= b + 0.02 + 1e-9 for a, b in runs)
def silent_inside(a, b):
    tot = 0.0; worst = 0.0; where = None
    edges = [(-1e9, sfrom)] + [(runs[i][1], runs[i+1][0]) for i in range(len(runs) - 1)] + [(sto, 1e9)]
    for g0, g1 in edges:
        lo, hi = max(a, g0), min(b, g1)
        if hi - lo > 1e-9:
            tot += hi - lo
            if hi - lo > worst: worst, where = hi - lo, (round(lo, 2), round(hi, 2))
    return round(tot, 3), round(worst, 3), where
out = {"id": rid, "file": wav, "seconds": round(len(x) / sr, 3), "sound": {"from": sfrom, "to": sto, "runs": runs, "rule": "slices of 0.01 s whose loudest sample is within 40 dB of the file's peak"}, "ways": []}
for name, words in ways:
    rows = []
    for (wd, a, b) in words:
        tot, worst, where = silent_inside(a, b)
        rows.append({"w": wd, "start": a, "end": b, "span": round(b - a, 3), "startOnSound": on(a), "endOnSound": on(b), "silentInside": tot, "longestSilenceInside": worst, "where": where})
    last = rows[-1]
    out["ways"].append({"way": name, "words": rows,
        "p1_everySpanWhollyOnSound": all(r["silentInside"] <= 0.02 + 1e-9 for r in rows),
        "p1_notWhollyOnSound": [f'{r["w"]} ({r["start"]} to {r["end"]} s): {r["silentInside"]} s silent, longest {r["longestSilenceInside"]} s at {r["where"]}' for r in rows if r["silentInside"] > 0.02 + 1e-9],
        "p1_startOrEndOffSound": [r["w"] for r in rows if not (r["startOnSound"] and r["endOnSound"])],
        "p2_lastEndToSoundEnd": round(last["end"] - sto, 3), "p2_within80ms": abs(last["end"] - sto) <= 0.08 + 1e-9,
        "p3_shortest": min(rows, key=lambda r: r["span"])["w"] + " " + str(min(r["span"] for r in rows)) + " s", "p3_noneUnder60ms": min(r["span"] for r in rows) >= 0.06 - 1e-9})
json.dump(out, open(f"{outdir}/{rid}.proof.json", "w"), indent=1)

fig, ax = plt.subplots(figsize=(16, 2.2 + 0.62 * len(ways)), dpi=110)
t = (np.arange(k) + 0.5) * 0.01
ax.fill_between(t, np.maximum(db, -60), -60, color="#9aa7b4", step="mid", linewidth=0)
ax.axhline(-40, color="#b33", linewidth=0.8, linestyle="--")
ax.text(0.01, -39, "the silence line: 40 dB under the file's peak", color="#b33", fontsize=8, va="bottom")
for a, b in runs: ax.plot([a, b], [1.5, 1.5], color="#222", linewidth=3, solid_capstyle="butt")
ax.text(0.01, 3.2, "black bars: MEASURED sounding runs", fontsize=8)
cols = ["#1f77b4", "#d62728", "#2ca02c", "#9467bd", "#ff7f0e", "#8c564b"]
y = -62
for wi, (name, words) in enumerate(ways):
    y0 = -66 - wi * 9
    ax.text(0.01, y0 + 3.4, name, fontsize=8, color=cols[wi % 6])
    for (wd, a, b) in words:
        ax.add_patch(plt.Rectangle((a, y0 - 3), max(b - a, 0.004), 5.5, facecolor=cols[wi % 6], alpha=0.35, edgecolor=cols[wi % 6], linewidth=0.8))
        ax.text((a + b) / 2, y0 - 0.2, wd, fontsize=7, ha="center", va="center")
        ax.plot([a, a], [y0 + 2.5, 0], color=cols[wi % 6], linewidth=0.3, alpha=0.35)
ax.set_xlim(0, len(x) / sr); ax.set_ylim(-66 - len(ways) * 9 + 4, 6)
ax.set_xticks(np.arange(0, len(x) / sr + 0.001, 0.25)); ax.tick_params(labelsize=7)
ax.set_yticks([0, -20, -40, -60]); ax.set_ylabel("dB under the file's peak", fontsize=8); ax.set_xlabel("seconds from the file's start", fontsize=8)
ax.set_title(f"{rid}: \"{cut.get('words') if isinstance(cut.get('words'), str) else ' '.join(v['w'] for v in cut['wordTimes'])}\"  (audio/voice/cuts/{rid}.wav, {len(x)/sr:.2f} s). Grey: the loudest sample of each 0.01 s. MEASURED sound; the spans are tools' (STATED). Nobody has heard it.", fontsize=8)
fig.tight_layout(); fig.savefig(f"{outdir}/{rid}.spans.png")
for wy in out["ways"]:
    print(wy["way"]); print("   P1 every span wholly on sound:", wy["p1_everySpanWhollyOnSound"], "|", "; ".join(wy["p1_notWhollyOnSound"]) or "-", "| start or end off sound:", wy["p1_startOrEndOffSound"] or "-")
    print("   P2 last end less the sound's end:", wy["p2_lastEndToSoundEnd"], "s, within 80 ms:", wy["p2_within80ms"], "| P3 shortest:", wy["p3_shortest"], "none under 60 ms:", wy["p3_noneUnder60ms"])
print("sound", sfrom, sto, runs)
