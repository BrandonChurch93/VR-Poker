"""The speech-to-text hearing of kit/addenda/009, section 5 (M24). A tool of the build: nothing of it ships.

    python hear.py <model> <file.wav> [<file.wav> ...]

Prints one JSON object: { tool, model, device, compute_type, files: { <path>: { text, words: [{ w, start, end, p }] } } }.
Each file is handed over as one channel at 16 kHz (ffmpeg), on the CPU with int8. No account, no credits, no network
once the model is on the machine. What it prints is a tool's word, never a claim about how a take sounds.
"""
import json
import subprocess
import sys

import numpy as np
import ctranslate2
import faster_whisper
from faster_whisper import WhisperModel


def mono16k(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def main():
    model_name, files = sys.argv[1], sys.argv[2:]
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    out = {}
    for path in files:
        segments, _ = model.transcribe(mono16k(path), language="en", beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=False, temperature=0.0)
        words, text = [], []
        for s in segments:
            text.append(s.text.strip())
            for w in s.words or []:
                words.append({"w": w.word.strip(), "start": round(float(w.start), 3), "end": round(float(w.end), 3), "p": round(float(w.probability), 3)})
        out[path] = {"text": " ".join(t for t in text if t), "words": words}
    print(json.dumps({"tool": f"faster-whisper {faster_whisper.__version__} on CTranslate2 {ctranslate2.__version__}", "model": model_name, "device": "cpu", "compute_type": "int8", "audio": "one channel at 16 kHz", "files": out}))


if __name__ == "__main__":
    main()
