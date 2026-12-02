#!/usr/bin/env python3
"""Run the "model" mouth candidate (wav2arkit_cpu) on one sound file and write its curves.

  .tools/venv-faces/bin/python pipeline/faces/run_model.py <16 kHz mono 16-bit WAV> <out.json>

Called by `npm run faces -- --route model|hybrid` and by `npm run faces -- choice`; how to fetch the
model and make the venv stands at the top of measure_model.py. The whole file goes through in one
run, one clip at a time. The shape names are read from the model's own config.json and written
beside the numbers, so the reader maps them by NAME. Nothing here is committed or shipped: the
output goes under .tools/.
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np
import onnxruntime as ort

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / ".tools/models/wav2arkit_cpu/wav2arkit_cpu.onnx"


def main():
    wav, out = sys.argv[1], sys.argv[2]
    with wave.open(wav, "rb") as w:
        if w.getframerate() != 16000 or w.getnchannels() != 1 or w.getsampwidth() != 2:
            raise SystemExit(f"{wav}: must be 16 kHz, mono, 16-bit")
        audio = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768.0
    names = json.loads(MODEL.with_name("config.json").read_text())["blendshape_names"]
    so = ort.SessionOptions()
    so.intra_op_num_threads = 1  # one thread: the same numbers on any machine
    so.inter_op_num_threads = 1
    sess = ort.InferenceSession(str(MODEL), so, providers=["CPUExecutionProvider"])
    frames = sess.run(None, {"audio_waveform": audio[None, :]})[0][0]
    if frames.shape[1] != len(names):
        raise SystemExit(f"the model gave {frames.shape[1]} curves, its config names {len(names)}")
    Path(out).write_text(json.dumps({
        "model": "myned-ai/wav2arkit_cpu, revision 48b7d27a147d4dfcce4c8225b11209ce4cd76e05",
        "hz": 30, "names": names, "samples": int(audio.shape[0]),
        "frames": [[round(float(v), 4) for v in row] for row in frames],
    }))


if __name__ == "__main__":
    main()
