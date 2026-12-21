"""Two independent, offline, gapless decoders. No file writes or network."""
import array
import ctypes as C
import hashlib
import math
import pathlib
import subprocess
import sys

class Info(C.Structure):
    _fields_ = [("frames", C.c_longlong)] + [(k, C.c_int) for k in
        ("samplerate", "channels", "format", "sections", "seekable")]

lib = C.CDLL("libsndfile.so.1")
lib.sf_version_string.restype = C.c_char_p
lib.sf_open.argtypes = (C.c_char_p, C.c_int, C.POINTER(Info))
lib.sf_open.restype = C.c_void_p
lib.sf_readf_float.argtypes = (C.c_void_p, C.POINTER(C.c_float), C.c_longlong)
lib.sf_readf_float.restype = C.c_longlong
lib.sf_close.argtypes = (C.c_void_p,)
print(lib.sf_version_string().decode(), subprocess.check_output(
    ["ffmpeg", "-version"], text=True).splitlines()[0])

def report(label, samples):
    assert len(samples) == 30240 and all(map(math.isfinite, samples))
    peak = 20 * math.log10(max(map(abs, samples)))
    assert -11 < peak < -7
    print(label, "frames", len(samples), "seconds", len(samples) / 48000,
          "peak dBFS", round(peak, 5), "float32 SHA256", hashlib.sha256(bytes(samples)).hexdigest())

assert sys.byteorder == "little" and not sys.flags.optimize
root = pathlib.Path(sys.argv[1])
for codec, ext, decoder in [("opus", "ogg", "opus"), ("mp3", "mp3", "mp3float")]:
    file, = (root / "public/audio" / codec / "voice").glob("F1.43.*." + ext)
    info = Info()
    snd = lib.sf_open(bytes(file), 0x10, C.byref(info))
    assert snd
    try:
        assert (info.channels, info.samplerate, info.frames) == (1, 48000, 30240)
        buf = (C.c_float * (info.frames + 1))()
        assert lib.sf_readf_float(snd, buf, len(buf)) == info.frames
        a = array.array("f", buf[:-1])
    finally:
        assert lib.sf_close(snd) == 0
    b = array.array("f", subprocess.check_output(["ffmpeg", "-v", "error", "-nostdin",
        "-c:a", decoder, "-i", str(file), "-f", "f32le", "-"]))
    report(codec + " libsndfile", a)
    report(codec + " FFmpeg native", b)
    delta = max(abs(x-y) for x, y in zip(a, b))
    print("max absolute difference", delta)
    assert delta < 0.001
