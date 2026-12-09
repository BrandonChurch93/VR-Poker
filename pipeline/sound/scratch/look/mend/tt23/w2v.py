# SCRATCH: a second free reading: the forced aligner's own model (WAV2VEC2_ASR_BASE_960H), greedy CTC, no text handed to it.
import sys, json, subprocess
import numpy as np, torch, torchaudio
b = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
model = b.get_model().eval(); labels = b.get_labels()
out = {}
for p in sys.argv[1:]:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], check=True, capture_output=True).stdout
    x = torch.from_numpy(np.frombuffer(raw, dtype=np.float32).copy()).unsqueeze(0)
    with torch.inference_mode():
        em, _ = model(x)
    ids = em[0].argmax(-1).tolist()
    s, prev = [], None
    for i in ids:
        if i != prev and labels[i] != "-": s.append(labels[i])
        prev = i
    out[p] = "".join(s).replace("|", " ").strip().lower()
print(json.dumps({"tool": f"torchaudio {torchaudio.__version__} on torch {torch.__version__}", "model": "WAV2VEC2_ASR_BASE_960H, greedy CTC, CPU, one channel at 16 kHz", "files": out}, indent=1))
