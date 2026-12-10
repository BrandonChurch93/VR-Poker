"""toothpick_rest_place.py <folder with the pair> <folder to write, or - for the print alone> <x,y,z mm>

A trial on a pair that is already built (lead's B5511 (2)): the node "toothpick" has its translation moved by the three numbers, and nothing else of the
file is written: each of the three numbers is set down at the same count of characters as the one that stood, so the JSON part, the binary part and the
file keep their lengths. Printed a tier: the bytes before and after, the translation before and after, the bytes that differ and where, whether the binary
part is the same, the git blobs. With - nothing is written (the print before the make). Bars: scratch/toothpick_rest_place.bars.txt (T8)."""
import sys, os, re, json, struct, hashlib, subprocess


def blob(b): return hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()


def main():
    src, out, mv = sys.argv[1], sys.argv[2], [float(v) for v in sys.argv[3].split(",")]
    print("toothpick_rest_place: the move (%s) mm; %s" % (", ".join("%+.4f" % v for v in mv), "the print alone, nothing written" if out == "-" else "written to " + out))
    for t in ("film", "rough"):
        b = open("%s/vince-head.%s.glb" % (src, t), "rb").read(); n = struct.unpack("<I", b[12:16])[0]; js = b[20:20 + n].decode()
        hits = [m for m in re.finditer(r'"name":"toothpick","translation":\[([^\]]*)\]', js)]
        assert len(hits) == 1, (t, len(hits)); m = hits[0]; old = m.group(1).split(","); assert len(old) == 3
        new = []
        for o, d in zip(old, mv):
            v = float(o) + d / 1000; s = "%.*f" % (len(o) - (3 if v < 0 else 2), v); assert len(s) == len(o) and abs(float(s) - v) < 1e-12, (o, s); new.append(s)
        js2 = js[:m.start(1)] + ",".join(new) + js[m.end(1):]; nb = b[:20] + js2.encode() + b[20 + n:]
        assert len(nb) == len(b) and len(js2) == len(js)
        J0, J1 = json.loads(js), json.loads(js2); nd0 = [x for x in J0["nodes"] if x.get("name") == "toothpick"][0]; nd1 = [x for x in J1["nodes"] if x.get("name") == "toothpick"][0]
        moved = [round((a - c) * 1000, 4) for a, c in zip(nd1["translation"], nd0["translation"])]; nd1["translation"] = nd0["translation"]
        diff = [i for i in range(len(b)) if b[i] != nb[i]]
        print(" %s: %d B before, %d B after (%+d B) | translation [%s] -> [%s], moved by %s mm | bytes that differ %d, at %d..%d (the JSON part runs 20..%d) | the JSON the same but for that translation: %s | the binary part the same: %s | blob before %s, after %s"
              % (t, len(b), len(nb), len(nb) - len(b), ",".join(old), ",".join(new), moved, len(diff), diff[0], diff[-1], 20 + n - 1, J0 == J1, b[20 + n:] == nb[20 + n:], blob(b), blob(nb)))
        if out != "-":
            os.makedirs(out, exist_ok=True); open("%s/vince-head.%s.glb" % (out, t), "wb").write(nb)


if __name__ == "__main__":
    main()
