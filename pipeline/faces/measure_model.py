#!/usr/bin/env python3
"""Measure the speed and the inputs/outputs of the "model" mouth candidate (wav2arkit_cpu).

HOW TO RUN (from the repo root; nothing here needs root, a GPU or a paid call)

  1. A virtual environment under .tools/ (git-ignored) with two packages. The record in
     records/model_speed.json was made on Python 3.12.15; the machine's own Python 3.14.8 also
     has wheels for both and gave the same output and the same speed on the short clip (MEASURED):
       uv venv --python 3.12 .tools/venv-faces
       uv pip install --python .tools/venv-faces/bin/python onnxruntime==1.32.0 numpy==2.5.5

  2. The model, into the git-ignored folder (402 MB; never committed). Revision pinned:
       REV=48b7d27a147d4dfcce4c8225b11209ce4cd76e05
       mkdir -p .tools/models/wav2arkit_cpu
       for f in wav2arkit_cpu.onnx wav2arkit_cpu.onnx.data config.json README.md; do
         curl -sL -o .tools/models/wav2arkit_cpu/$f \
           https://huggingface.co/myned-ai/wav2arkit_cpu/resolve/$REV/$f; done
     sha256 of both model files is in pipeline/faces/licences/wav2arkit_cpu/NOTICE.md.

  3. Speech, free to use, kept out of the repo. Used here: LibriVox "The Gettysburg Address"
     (public domain), cut to 16 kHz mono 16-bit WAV with ffmpeg:
       mkdir -p .tools/speech && cd .tools/speech
       curl -sL -O https://archive.org/download/gettysburg_address_librivox/gettysburg_address_lincoln.mp3
       ffmpeg -ss 20   -t 30 -i gettysburg_address_lincoln.mp3 -ac 1 -ar 16000 -c:a pcm_s16le long_30s_16k.wav
       ffmpeg -ss 36.1 -t 3  -i gettysburg_address_lincoln.mp3 -ac 1 -ar 16000 -c:a pcm_s16le short_3s_16k.wav

  4. Measure (writes pipeline/faces/records/model_speed.json; about one minute):
       .tools/venv-faces/bin/python pipeline/faces/measure_model.py --drop-caches
     (--drop-caches is how the committed record was made; leave it off where sudo is not allowed)

     Options: --model PATH --long WAV --short WAV --warm N (default 5) --threads N (0 = runtime default)
              --drop-caches   also time a run with the operating system's file cache emptied first
                              (needs password-less sudo; skipped with a note when it is refused)
              --out PATH

WHAT IT MEASURES
  For each clip, in a fresh process each time:
    cold  = import onnxruntime + create the session (load the model) + the first run, added up
    warm  = N more runs in the same process; each one and the median
  All as seconds of computing per second of sound. Also: input and output names and shapes,
  frames per second of output, whether the length may vary, the value range, and the output
  names against faces.shapes.arkit in config/showcase.json.

WAV files must be 16 kHz, mono, 16-bit PCM (the script refuses anything else rather than resample).
"""
import argparse
import json
import os
import platform
import statistics
import subprocess
import sys
import time
import wave
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[2]
DEF_MODEL = ROOT / ".tools/models/wav2arkit_cpu/wav2arkit_cpu.onnx"
DEF_LONG = ROOT / ".tools/speech/long_30s_16k.wav"
DEF_SHORT = ROOT / ".tools/speech/short_3s_16k.wav"
DEF_OUT = ROOT / "pipeline/faces/records/model_speed.json"
RATE = 16000


def read_wav(path):
    import numpy as np
    with wave.open(str(path), "rb") as w:
        if w.getframerate() != RATE or w.getnchannels() != 1 or w.getsampwidth() != 2:
            raise SystemExit(f"{path}: need 16 kHz mono 16-bit PCM, got "
                             f"{w.getframerate()} Hz, {w.getnchannels()} ch, {w.getsampwidth()*8} bit")
        pcm = w.readframes(w.getnframes())
    return (np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768.0).reshape(1, -1)


def make_session(model, threads):
    import onnxruntime as ort
    so = ort.SessionOptions()
    so.log_severity_level = 4  # the length test below feeds inputs that are too short on purpose
    if threads:
        so.intra_op_num_threads = threads
    return ort.InferenceSession(str(model), so, providers=["CPUExecutionProvider"])


def worker(args):
    """One fresh process: cold timings, then warm runs. Prints one JSON object."""
    t0 = time.perf_counter()
    import numpy as np
    import onnxruntime as ort  # noqa: F401
    t1 = time.perf_counter()
    sess = make_session(args.model, args.threads)
    t2 = time.perf_counter()
    audio = read_wav(args.worker)
    seconds = audio.shape[1] / RATE
    t3 = time.perf_counter()
    out = sess.run(None, {"audio_waveform": audio})[0]
    t4 = time.perf_counter()
    warm = []
    for _ in range(args.warm):
        a = time.perf_counter()
        sess.run(None, {"audio_waveform": audio})
        warm.append(time.perf_counter() - a)
    cold_total = (t1 - t0) + (t2 - t1) + (t4 - t3)
    import resource
    peak_mb = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0  # Linux reports kB
    print(json.dumps({
        "clip": os.path.relpath(args.worker, ROOT),
        "sound_seconds": round(seconds, 4),
        "samples": int(audio.shape[1]),
        "output_shape": list(out.shape),
        "frames_per_second_of_sound": round(out.shape[1] / seconds, 4),
        "cold": {
            "import_seconds": round(t1 - t0, 4),
            "load_model_seconds": round(t2 - t1, 4),
            "first_run_seconds": round(t4 - t3, 4),
            "total_seconds": round(cold_total, 4),
            "seconds_per_second_of_sound": round(cold_total / seconds, 4),
            "first_run_only_seconds_per_second_of_sound": round((t4 - t3) / seconds, 4),
        },
        "warm": ({
            "runs_seconds": [round(x, 4) for x in warm],
            "runs_seconds_per_second_of_sound": [round(x / seconds, 4) for x in warm],
            "median_seconds": round(statistics.median(warm), 4),
            "median_seconds_per_second_of_sound": round(statistics.median(warm) / seconds, 4),
        } if warm else None),
        "values": {"min": float(out.min()), "max": float(out.max()),
                   "all_within_0_and_1": bool(out.min() >= 0.0 and out.max() <= 1.0)},
        "peak_memory_mb": round(peak_mb, 1),
    }))


def run_worker(args, clip, threads, warm):
    cmd = [sys.executable, __file__, "--worker", str(clip), "--model", str(args.model),
           "--threads", str(threads), "--warm", str(warm)]
    return json.loads(subprocess.run(cmd, check=True, capture_output=True, text=True).stdout)


def drop_caches():
    try:
        r = subprocess.run(["sudo", "-n", "sh", "-c", "sync; echo 3 > /proc/sys/vm/drop_caches"],
                           capture_output=True, text=True, timeout=60)
        return r.returncode == 0
    except Exception:
        return False


def cpu_model():
    try:
        for line in open("/proc/cpuinfo"):
            if line.startswith("model name"):
                return line.split(":", 1)[1].strip()
    except OSError:
        pass
    return platform.processor() or "UNKNOWN"


def describe_io(args):
    """Names, shapes, length rules, value range and context effects. Runs in this process."""
    import numpy as np
    import onnxruntime as ort
    sess = make_session(args.model, args.threads)
    cfg_path = Path(args.model).with_name("config.json")
    model_names = json.loads(cfg_path.read_text())["blendshape_names"] if cfg_path.exists() else None
    want = json.loads((ROOT / "config/showcase.json").read_text())["faces"]["shapes"]["arkit"]

    long = read_wav(args.long)
    short = read_wav(args.short)

    # does the length have to be fixed? try many lengths, including odd ones
    lengths = {}
    for n in (1, 399, 400, 533, 534, 1600, 8000, 16000, 16001, 23456, 48000, 100000):
        try:
            o = sess.run(None, {"audio_waveform": long[:, :n]})[0]
            lengths[str(n)] = {"frames": int(o.shape[1]), "ceil_30n_over_16000": -(-30 * n // RATE)}
        except Exception as e:  # too short for the encoder's first filters, most likely
            lengths[str(n)] = {"error": str(e).splitlines()[0][:160]}
    ok = [v for v in lengths.values() if "frames" in v]
    formula_holds = all(v["frames"] == v["ceil_30n_over_16000"] for v in ok)
    shortest = None                      # the shortest input that runs at all
    for n in range(1, 2001):
        try:
            sess.run(None, {"audio_waveform": long[:, :n]})
            shortest = n
            break
        except Exception:
            continue

    # batch of two, and a two-channel layout
    extras = {}
    try:
        o = sess.run(None, {"audio_waveform": np.concatenate([short, short], axis=0)})[0]
        extras["batch_of_2"] = {"output_shape": list(o.shape)}
    except Exception as e:
        extras["batch_of_2"] = {"error": str(e).splitlines()[0][:200]}

    full = sess.run(None, {"audio_waveform": long})[0][0]            # (frames, 52)
    again = sess.run(None, {"audio_waveform": long})[0][0]
    deterministic = bool(np.array_equal(full, again))

    # does a piece cut out of a longer sound give the same curves as that span inside the long run?
    a, b = 10 * RATE, 13 * RATE
    piece = sess.run(None, {"audio_waveform": long[:, a:b]})[0][0]
    span = full[10 * 30:13 * 30]
    n = min(len(piece), len(span))
    diff = np.abs(piece[:n] - span[:n])

    # does the jaw follow the loudness? (raw model output, not the mesh the build's check uses)
    jaw_loudness = None
    if model_names:
        hop = RATE / 30.0
        rms = np.array([np.sqrt(np.mean(long[0, int(i * hop):int((i + 1) * hop)] ** 2) + 1e-12)
                        for i in range(full.shape[0])])
        jaw = full[:, model_names.index("jawOpen")]
        best = max(((float(np.corrcoef(jaw[max(0, k):len(jaw) + min(0, k)],
                                        rms[max(0, -k):len(rms) - max(0, k)])[0, 1]), k)
                    for k in range(-6, 7)))
        jaw_loudness = {
            "what": "Pearson correlation of jawOpen with the loudness (RMS of each 1/30 s) over the 30 s clip; "
                    "raw model output, not measured on a mesh",
            "at_zero_shift": round(float(np.corrcoef(jaw, rms)[0, 1]), 4),
            "best": round(best[0], 4),
            "best_shift_frames_jaw_later_than_sound": best[1],
            "jawOpen_max": round(float(jaw.max()), 4),
        }

    # loud and quiet input, silence and noise: do values stay inside 0..1?
    ranges = {}
    rng = np.random.default_rng(0)
    for label, sig in (
        ("speech_30s", long),
        ("speech_3s", short),
        ("speech_30s_gain_x4_clipped", np.clip(long * 4.0, -1.0, 1.0)),
        ("speech_30s_gain_x0.1", long * 0.1),
        ("silence_3s", np.zeros((1, 3 * RATE), np.float32)),
        ("white_noise_3s_amplitude_1", rng.uniform(-1, 1, (1, 3 * RATE)).astype(np.float32)),
    ):
        o = sess.run(None, {"audio_waveform": sig.astype(np.float32)})[0]
        ranges[label] = {"min": float(o.min()), "max": float(o.max()),
                         "all_within_0_and_1": bool(o.min() >= 0 and o.max() <= 1)}

    # does the input level matter? (the same speech at a tenth of the level, and scaled to unit variance)
    quiet = sess.run(None, {"audio_waveform": (long * 0.1).astype(np.float32)})[0][0]
    unit = sess.run(None, {"audio_waveform": ((long - long.mean()) / long.std()).astype(np.float32)})[0][0]
    level = {
        "what": "the 30 s clip against itself at a tenth of the level, and scaled to zero mean and unit variance",
        "input_peak": round(float(np.abs(long).max()), 4), "input_rms": round(float(long.std()), 4),
        "tenth_level_mean_abs_difference": round(float(np.abs(quiet - full).mean()), 5),
        "tenth_level_max_abs_difference": round(float(np.abs(quiet - full).max()), 5),
        "unit_variance_mean_abs_difference": round(float(np.abs(unit - full).mean()), 5),
        "unit_variance_max_abs_difference": round(float(np.abs(unit - full).max()), 5),
    }

    per_shape = None
    names_cmp = None
    moving, still = {}, []
    if model_names:
        per_shape = {nm: {"min": round(float(full[:, i].min()), 4),
                          "max": round(float(full[:, i].max()), 4),
                          "mean": round(float(full[:, i].mean()), 4)}
                     for i, nm in enumerate(model_names)}
        moving = {nm: v["max"] for nm, v in per_shape.items() if v["max"] - v["min"] >= 0.02}
        still = [nm for nm in model_names if nm not in moving]
        ms, ws = set(model_names), set(want)
        lower_m = {x.lower(): x for x in model_names}
        lower_w = {x.lower(): x for x in want}
        names_cmp = {
            "model_count": len(model_names),
            "config_count": len(want),
            "missing_from_model": sorted(ws - ms),
            "extra_in_model": sorted(ms - ws),
            "differ_only_in_capitals": sorted(
                [lower_w[k], lower_m[k]] for k in lower_w if k in lower_m and lower_w[k] != lower_m[k]),
            "same_set": ms == ws,
            "same_order": model_names == want,
            "positions_that_differ": sum(1 for x, y in zip(model_names, want) if x != y),
            "model_index_for_each_config_name": [model_names.index(x) if x in ms else None for x in want],
            "note": "The model file itself carries no names (one tensor, last axis 52). The names and "
                    "their order are STATED in the model repo's config.json and README. Map by name, never by position.",
        }

    return {
        "inputs": [{"name": i.name, "type": i.type, "shape": [str(d) for d in i.shape]} for i in sess.get_inputs()],
        "outputs": [{"name": o.name, "type": o.type, "shape": [str(d) for d in o.shape]} for o in sess.get_outputs()],
        "sample_rate_hz": {"value": RATE, "label": "STATED (config.json preprocessing.sample_rate, README); "
                           "the graph's own output-length formula divides by 16000 (MEASURED from the output shape)"},
        "channels": "one: a float32 tensor [batch, samples], samples in -1..1, no normalising (STATED config.json normalize=false)",
        "length": {"tried_samples": lengths, "frames_equal_ceil_30_times_samples_over_16000": formula_holds,
                   "fixed_length_chunks_needed": False if len(ok) > 3 else None,
                   "shortest_input_that_runs_samples": shortest,
                   "shortest_input_that_runs_seconds": round(shortest / RATE, 4) if shortest else None},
        "output_frames_per_second": 30,
        "other_layouts": extras,
        "deterministic_same_input_twice": deterministic,
        "context": {
            "what": "seconds 10-13 of the long clip run alone, against frames 300-389 of the whole 30 s run",
            "mean_abs_difference": round(float(diff.mean()), 5),
            "max_abs_difference": round(float(diff.max()), 5),
            "jawOpen_max_abs_difference": (round(float(diff[:, model_names.index("jawOpen")].max()), 5)
                                           if model_names else None),
        },
        "jaw_against_loudness": jaw_loudness,
        "input_level": level,
        "value_ranges": ranges,
        "shapes_that_move_on_speech_30s": (
            {"rule": "max minus min at least 0.02 over the 30 s of speech",
             "moving": dict(sorted(moving.items(), key=lambda kv: -kv[1])) if model_names else None,
             "still": still if model_names else None}),
        "per_shape_on_speech_30s": per_shape,
        "output_names_in_model_order": model_names,
        "names_against_config_faces_shapes_arkit": names_cmp,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default=str(DEF_MODEL))
    ap.add_argument("--long", default=str(DEF_LONG))
    ap.add_argument("--short", default=str(DEF_SHORT))
    ap.add_argument("--warm", type=int, default=5)
    ap.add_argument("--threads", type=int, default=0)
    ap.add_argument("--drop-caches", action="store_true")
    ap.add_argument("--out", default=str(DEF_OUT))
    ap.add_argument("--worker", help=argparse.SUPPRESS)
    args = ap.parse_args()
    if args.worker:
        return worker(args)

    import numpy
    import onnxruntime as ort
    started = datetime.now(ZoneInfo("America/Boise"))
    cores = os.cpu_count()
    try:
        usable = len(os.sched_getaffinity(0))
    except AttributeError:
        usable = cores

    record = {
        "what": "Phase 0: speed and inputs/outputs of the 'model' mouth candidate. Every number here is "
                "MEASURED on this machine by pipeline/faces/measure_model.py unless a field says STATED.",
        "measured_at_mountain_time": started.strftime("%Y-%m-%d %I:%M %p %Z"),
        "model": {"repo": "https://huggingface.co/myned-ai/wav2arkit_cpu",
                  "file": os.path.relpath(args.model, ROOT),
                  "bytes": {p.name: p.stat().st_size for p in sorted(Path(args.model).parent.glob("wav2arkit_cpu.onnx*"))}},
        "machine": {"processor": cpu_model(), "logical_cores": cores, "cores_usable_by_this_process": usable,
                    "platform": platform.platform()},
        "runtime": {"name": "onnxruntime (Python), CPUExecutionProvider only", "onnxruntime": ort.__version__,
                    "numpy": numpy.__version__, "python": platform.python_version(),
                    "available_providers": ort.get_available_providers(),
                    "threads": {"intra_op_num_threads_asked": args.threads,
                                "meaning": "0 = onnxruntime's default, one thread per physical core "
                                           f"({usable} here)" if not args.threads else "set by --threads"}},
        "unit": "seconds of computing per second of sound (lower is faster; 1.0 is real time)",
    }

    runs = {}
    for label, clip in (("long", args.long), ("short", args.short)):
        entry = {}
        if args.drop_caches:
            if drop_caches():
                entry["cold_disk"] = run_worker(args, clip, args.threads, 0)
                entry["cold_disk"]["note"] = "operating system file cache emptied first, so the 402 MB of weights are read from disk"
            else:
                entry["cold_disk"] = {"skipped": "sudo refused; file cache could not be emptied"}
        entry["fresh_process"] = run_worker(args, clip, args.threads, args.warm)
        entry["fresh_process"]["note"] = "new process, model files already in the operating system's file cache"
        runs[label] = entry
        print(label, json.dumps(entry, indent=1), file=sys.stderr)
    record["speed"] = runs

    # how the warm speed moves with the number of threads (long clip)
    scaling = {}
    for t in sorted({1, 2, usable}):
        r = run_worker(args, args.long, t, 3)
        scaling[str(t)] = {"warm_runs_seconds_per_second_of_sound": r["warm"]["runs_seconds_per_second_of_sound"],
                           "median": r["warm"]["median_seconds_per_second_of_sound"]}
    record["threads_scaling_long_clip"] = scaling

    record["io"] = describe_io(args)
    record["speech_used"] = {
        "source": "LibriVox, 'The Gettysburg Address' by Abraham Lincoln, https://archive.org/details/gettysburg_address_librivox",
        "licence": "public domain (STATED: the item's licence link is http://creativecommons.org/licenses/publicdomain/ ; "
                   "LibriVox recordings are dedicated to the public domain)",
        "kept": "out of the repo, under .tools/speech/ (git-ignored)",
    }
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(record, indent=1) + "\n")
    print("wrote", os.path.relpath(args.out, ROOT))


if __name__ == "__main__":
    main()
