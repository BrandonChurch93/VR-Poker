# A second way to place a row's words, at no call (the lead's mail B1165 (3), Dec 5, 2026): the row's OWN words
# are forced onto the cut file by a speech model's cross-attention (faster-whisper's `find_alignment`, the same
# model family as the hearings, but here it is given the script's words and asked only where they lie).
# Prints JSON: { tool, model, file, text, words: [{ w, start, end, p }] }.
# Run from the repo's root with the hearing's own python (pipeline/sound/stt/requirements.txt), offline:
#   HF_HUB_OFFLINE=1 out/work/stt/venv/bin/python pipeline/sound/stt/place.py small.en audio/voice/cuts/B3.05.wav "Ohh, that one stung. I felt it from here."
# Coarse by its making: each word ends where the next starts, so its spans cover the silences between words.
# What a tool writes is STATED, not heard: nobody in the build can hear.
import sys, json, subprocess
import numpy as np
import faster_whisper, ctranslate2
from faster_whisper import WhisperModel
from faster_whisper.audio import pad_or_trim
from faster_whisper.tokenizer import Tokenizer

model_name, wav, text = sys.argv[1], sys.argv[2], sys.argv[3]
model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=2, local_files_only=True)
audio = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], check=True, capture_output=True).stdout, dtype=np.float32)
features = model.feature_extractor(audio)
num_frames = features.shape[-1]
segment = pad_or_trim(features[..., :model.feature_extractor.nb_max_frames])
enc = model.encode(segment)
tok = Tokenizer(model.hf_tokenizer, model.model.is_multilingual, task="transcribe", language="en")
tokens = tok.encode(" " + text.strip())
out = model.find_alignment(tok, [tokens], enc, num_frames)[0]
words = []
for w in out:
    s = w["word"]
    if not s.strip():
        continue
    if words and not s.startswith(" ") :
        # a piece with no space before it belongs to the word before (punctuation)
        words[-1]["w"] += s
        words[-1]["end"] = float(w["end"])
        continue
    words.append({"w": s.strip(), "start": float(w["start"]), "end": float(w["end"]), "p": float(w["probability"])})
print(json.dumps({"tool": f"faster-whisper {faster_whisper.__version__} on CTranslate2 {ctranslate2.__version__}, find_alignment (the script's words forced on the file), CPU, int8, one channel at 16 kHz", "model": model_name, "file": wav, "text": text, "seconds": len(audio) / 16000, "words": [{**w, "start": round(w["start"], 3), "end": round(w["end"], 3), "p": round(w["p"], 3)} for w in words]}))
