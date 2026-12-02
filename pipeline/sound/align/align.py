"""The forced aligner of kit/addenda/009, section 4 (M23). A tool of the build: nothing of it ships.

    python align.py <model> < jobs.json

jobs.json: { "files": [ { "id": ..., "wav": <path>, "words": ["Ante", "up,", "gentlemen."] } ] }
Prints one JSON object: { tool, model, files: { <id>: { seconds, frame, words: [ { w, start, end, score,
letters: [ { c, start, end } ] } ] } } }.

How: the file is handed over as one channel at 16 kHz (ffmpeg). A wav2vec2 model trained with CTC gives, for every
slice of 0.02 s, how likely each letter is. The words that are known to be said are laid over those slices by the
one best path (torchaudio.functional.forced_align). A word runs from the first slice of its first letter to the
last slice of its last letter. Times are seconds from the start of the file. On the CPU, no account, no credits,
no network once the model is on the machine. What it prints is a tool's word, never a claim about how a take sounds.
"""
import contextlib
import json
import re
import subprocess
import sys
import warnings

import numpy as np
import torch
import torchaudio
import torchaudio.functional as F

MODELS = {"WAV2VEC2_ASR_BASE_960H": torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H, "WAV2VEC2_ASR_LARGE_960H": torchaudio.pipelines.WAV2VEC2_ASR_LARGE_960H}


def mono16k(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def letters_of(word):
    """The letters of a written word that the model knows, each with its place in the word. A dash inside a word parts it."""
    out = []
    for i, ch in enumerate(word.replace("\u2019", "'")):
        up = ch.upper()
        if re.fullmatch(r"[A-Z']", up):
            out.append((i, up))
        elif out and out[-1][1] != "|":
            out.append((i, "|"))
    while out and out[-1][1] == "|":
        out.pop()
    # An apostrophe that stands alone at an edge of a word is a quote mark, not a letter.
    while out and out[0][1] == "'":
        out.pop(0)
    while out and out[-1][1] == "'":
        out.pop()
    return out


def align(model, labels, wave, words):
    index = {c: i for i, c in enumerate(labels)}
    tokens, owner = [], []  # owner: (word number, place in the word) or None for a word break
    for n, w in enumerate(words):
        ls = letters_of(w)
        if not ls:
            continue
        if tokens:
            tokens.append(index["|"])
            owner.append(None)
        for place, c in ls:
            tokens.append(index[c])
            owner.append(None if c == "|" else (n, place))
    seconds = len(wave) / 16000
    if not tokens or len(wave) < 400:
        return {"seconds": seconds, "frame": None, "words": []}
    with torch.inference_mode():
        emission, _ = model(torch.from_numpy(wave).unsqueeze(0))
        emission = torch.log_softmax(emission, dim=-1)
    frames = emission.shape[1]
    if frames < len(tokens):
        return {"seconds": seconds, "frame": seconds / max(frames, 1), "words": [], "fault": f"{len(tokens)} letters and only {frames} slices"}
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")  # the pinned version says the function leaves in a later one; it is pinned
        path, scores = F.forced_align(emission, torch.tensor([tokens], dtype=torch.int32), blank=0)
    path, scores = path[0].tolist(), scores[0].exp().tolist()
    frame = seconds / frames
    # Walk the path: each token of the list owns a run of slices.
    spans, k, prev = [], -1, 0
    for t, lab in enumerate(path):
        if lab != 0 and (lab != prev or (k + 1 < len(tokens) and k >= 0 and tokens[k] != lab)):
            k += 1
            spans.append([t, t, [scores[t]]])
        elif lab != 0:
            spans[-1][1] = t
            spans[-1][2].append(scores[t])
        prev = lab
    if len(spans) != len(tokens):
        return {"seconds": seconds, "frame": frame, "words": [], "fault": f"the path holds {len(spans)} letters, the words {len(tokens)}"}
    out = {}
    for (a, b, sc), own in zip(spans, owner):
        if own is None:
            continue
        n, place = own
        w = out.setdefault(n, {"w": words[n], "letters": [], "scores": []})
        w["letters"].append({"c": words[n][place], "at": place, "start": round(a * frame, 3), "end": round((b + 1) * frame, 3)})
        w["scores"].extend(sc)
    res = []
    for n in sorted(out):
        w = out[n]
        res.append({"n": n, "w": w["w"], "start": w["letters"][0]["start"], "end": w["letters"][-1]["end"], "score": round(float(np.mean(w["scores"])), 3), "letters": w["letters"]})
    return {"seconds": round(seconds, 3), "frame": round(frame, 5), "words": res}


def main():
    name = sys.argv[1] if len(sys.argv) > 1 else "WAV2VEC2_ASR_BASE_960H"
    jobs = json.load(sys.stdin)
    torch.manual_seed(0)
    torch.set_num_threads(max(1, min(4, torch.get_num_threads())))
    bundle = MODELS[name]
    with contextlib.redirect_stdout(sys.stderr):  # the first run fetches the model and says so: keep that out of the JSON
        model = bundle.get_model().eval()
    labels = bundle.get_labels()
    files = {}
    for job in jobs["files"]:
        files[job["id"]] = align(model, labels, mono16k(job["wav"]), job["words"])
    print(json.dumps({"tool": f"torchaudio {torchaudio.__version__} on torch {torch.__version__}, forced_align", "model": name, "device": "cpu", "audio": "one channel at 16 kHz", "files": files}))


if __name__ == "__main__":
    main()
