# Scratch, never committed: a hearing of D1.157 by a model of many languages, told the line is Swedish; and the row's own words forced on the file.
import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
from faster_whisper.audio import pad_or_trim
from faster_whisper.tokenizer import Tokenizer
name, wav, text, lang = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
model = WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=2, download_root="/tmp/look/hf_trial")
audio = np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",wav,"-ac","1","-ar","16000","-f","f32le","-"],check=True,capture_output=True).stdout,dtype=np.float32)
out = {"model": name, "lang": lang, "file": wav}
segs, info = model.transcribe(audio, language=lang, beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=False, temperature=0.0)
out["heard"] = [{"w": w.word.strip(), "start": round(float(w.start),3), "end": round(float(w.end),3), "p": round(float(w.probability),3)} for s in segs for w in (s.words or [])]
segs2, info2 = model.transcribe(audio, beam_size=5, word_timestamps=False, condition_on_previous_text=False, vad_filter=False, temperature=0.0)
out["languageGuessed"] = [info2.language, round(float(info2.language_probability),3), " ".join(s.text.strip() for s in segs2)]
f = model.feature_extractor(audio); nf = f.shape[-1]
enc = model.encode(pad_or_trim(f[..., :model.feature_extractor.nb_max_frames]))
tok = Tokenizer(model.hf_tokenizer, model.model.is_multilingual, task="transcribe", language=lang)
al = model.find_alignment(tok, [tok.encode(" " + text.strip())], enc, nf)[0]
out["forced"] = [{"w": w["word"], "start": round(float(w["start"]),3), "end": round(float(w["end"]),3), "p": round(float(w["probability"]),3)} for w in al]
print(json.dumps(out, ensure_ascii=False))
