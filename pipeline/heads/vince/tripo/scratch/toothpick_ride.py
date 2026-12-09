#!/usr/bin/env python3
"""toothpick_ride.py: the tool of the trial "toothpick ride" (bars: scratch/toothpick_ride.bars.txt, K3 and K4).

It changes, in a head file's JSON list alone, on the node named `toothpick`, its translation and its
extras.rideM.jawOpen. The file's binary part is copied byte for byte. The list is not written again as a whole: the two
arrays' own characters are cut out of the list's text and the new numbers set in their place, so that no other
character of the list changes.

  toothpick_ride.py read <head.glb> [<head.glb> ...]
      prints, for each file: its bytes, its git blob, the list's length and padding, the binary part's length and
      sha256, the node's translation and every entry of its extras.rideM, as the file holds them.

  toothpick_ride.py make <in.glb> <out.glb> --translation x,y,z --jaw x,y,z [--most BYTES] [--record out.json]
      prints the list's length before and after, the padding, and the whole file's bytes BEFORE it writes; with --most
      it writes nothing if the file would be longer than BYTES. After writing it reads the written file back and says
      (K3) whether the binary part's sha256 is the read file's and whether the parsed list differs from the read
      file's in exactly the two places, and exits 1 if either is not so.

Reads and writes only the files named. Never run on a file inside references/approved/.
"""
import sys, json, struct, hashlib, subprocess, argparse


def parts(path):
    b = open(path, "rb").read()
    magic, version, total = struct.unpack_from("<4sII", b, 0)
    if magic != b"glTF" or total != len(b):
        raise SystemExit(f"{path}: not a whole glb ({magic!r}, {total} said, {len(b)} read)")
    jl, jt = struct.unpack_from("<I4s", b, 12)
    if jt != b"JSON":
        raise SystemExit(f"{path}: the first chunk is not the list")
    text = b[20:20 + jl]
    rest = b[20 + jl:]                       # the binary chunk with its own 8 bytes of header, byte for byte
    bl, bt = struct.unpack_from("<I4s", rest, 0)
    if bt != b"BIN\x00" or 8 + bl != len(rest):
        raise SystemExit(f"{path}: the second chunk is not the one binary part ({bt!r}, {bl}, {len(rest)})")
    return b, version, text, rest


def span_of_value(text, at):
    """text[at] is the first character of a JSON value: the index one past its last character."""
    c = text[at:at + 1]
    if c in (b"[", b"{"):
        depth = 0
        i = at
        in_string = False
        while True:
            ch = text[i:i + 1]
            if in_string:
                if ch == b"\\":
                    i += 1
                elif ch == b'"':
                    in_string = False
            elif ch == b'"':
                in_string = True
            elif ch in (b"[", b"{"):
                depth += 1
            elif ch in (b"]", b"}"):
                depth -= 1
                if depth == 0:
                    return i + 1
            i += 1
    if c == b'"':
        i = at + 1
        while text[i:i + 1] != b'"':
            i += 2 if text[i:i + 1] == b"\\" else 1
        return i + 1
    i = at
    while text[i:i + 1] not in (b",", b"]", b"}", b" ", b"\n", b"\r", b"\t", b""):
        i += 1
    return i


def skip_space(text, i):
    while text[i:i + 1] in (b" ", b"\n", b"\r", b"\t"):
        i += 1
    return i


def members(text, at):
    """text[at] == '{': yields (key, first index of its value, one past its value) for each member, in order."""
    i = skip_space(text, at + 1)
    while text[i:i + 1] != b"}":
        end = span_of_value(text, i)
        key = json.loads(text[i:end])
        i = skip_space(text, end)
        if text[i:i + 1] != b":":
            raise SystemExit("the list's text is not as expected at a key")
        v0 = skip_space(text, i + 1)
        v1 = span_of_value(text, v0)
        yield key, v0, v1
        i = skip_space(text, v1)
        if text[i:i + 1] == b",":
            i = skip_space(text, i + 1)


def items(text, at):
    """text[at] == '[': yields (first index, one past) of each item."""
    i = skip_space(text, at + 1)
    while text[i:i + 1] != b"]":
        end = span_of_value(text, i)
        yield i, end
        i = skip_space(text, end)
        if text[i:i + 1] == b",":
            i = skip_space(text, i + 1)


def find(text, start, path):
    """The (first, one past) of the value at `path` (keys and list indexes) under the value that begins at start."""
    v0, v1 = start, span_of_value(text, start)
    for step in path:
        if isinstance(step, int):
            v0, v1 = list(items(text, v0))[step]
        else:
            hits = [(a, b) for k, a, b in members(text, v0) if k == step]
            if len(hits) != 1:
                raise SystemExit(f"the key {step!r} stands {len(hits)} times where one is expected")
            v0, v1 = hits[0]
    return v0, v1


def node_index(g):
    hits = [i for i, n in enumerate(g["nodes"]) if n.get("name") == "toothpick"]
    if len(hits) != 1:
        raise SystemExit(f"{len(hits)} nodes are named toothpick")
    return hits[0]


def blob(path):
    return subprocess.run(["git", "hash-object", path], capture_output=True, text=True).stdout.strip()


def read(path):
    b, version, text, rest = parts(path)
    g = json.loads(text)
    i = node_index(g)
    n = g["nodes"][i]
    pad = len(text) - len(text.rstrip(b" "))
    t0, t1 = find(text, skip_space(text, 0), ["nodes", i, "translation"])
    j0, j1 = find(text, skip_space(text, 0), ["nodes", i, "extras", "rideM", "jawOpen"])
    return {
        "file": path, "bytes": len(b), "blob": blob(path), "listBytes": len(text), "listPadding": pad,
        "binaryBytes": len(rest) - 8, "binarySha256": hashlib.sha256(rest).hexdigest(),
        "node": i, "nodeKeys": list(n.keys()), "translation": n.get("translation"),
        "translationAsWritten": text[t0:t1].decode(), "rideM": n.get("extras", {}).get("rideM"),
        "rideMJawOpenAsWritten": text[j0:j1].decode(), "children": n.get("children"), "mesh": n.get("mesh"),
        "rotation": n.get("rotation"), "scale": n.get("scale"),
    }


def six(v):
    out = []
    for x in v:
        s = f"{x:.6f}".rstrip("0")
        s = s + "0" if s.endswith(".") else s
        out.append("0" if float(s) == 0 else s)
    return out


def written(v, like):
    sep = ", " if b", " in like else ","
    return ("[" + sep.join(six(v)) + "]").encode()


def differences(a, b, at=""):
    if type(a) is not type(b):
        return [at]
    if isinstance(a, dict):
        out = [f"{at}/{k}" for k in set(a) ^ set(b)]
        for k in set(a) & set(b):
            out += differences(a[k], b[k], f"{at}/{k}")
        return out
    if isinstance(a, list):
        if len(a) != len(b):
            return [at]
        out = []
        for i, (x, y) in enumerate(zip(a, b)):
            out += differences(x, y, f"{at}/{i}")
        return out
    return [] if a == b else [at]


def make(a):
    b, version, text, rest = parts(a.inp)
    g = json.loads(text)
    i = node_index(g)
    new_t = [float(x) for x in a.translation.split(",")]
    new_j = [float(x) for x in a.jaw.split(",")]
    if len(new_t) != 3 or len(new_j) != 3:
        raise SystemExit("three numbers each")
    body = text.rstrip(b" ")
    root = skip_space(body, 0)
    t0, t1 = find(body, root, ["nodes", i, "translation"])
    j0, j1 = find(body, root, ["nodes", i, "extras", "rideM", "jawOpen"])
    cuts = sorted([(t0, t1, written(new_t, body[t0:t1])), (j0, j1, written(new_j, body[j0:j1]))])
    out = body[:cuts[0][0]] + cuts[0][2] + body[cuts[0][1]:cuts[1][0]] + cuts[1][2] + body[cuts[1][1]:]
    pad = (-len(out)) % 4
    out_text = out + b" " * pad
    total = 12 + 8 + len(out_text) + len(rest)
    say = {
        "read": {"file": a.inp, "bytes": len(b), "blob": blob(a.inp), "listBytes": len(text), "listPadding": len(text) - len(body), "listWithoutPadding": len(body)},
        "translation": {"was": body[t0:t1].decode(), "is": cuts[0][2].decode() if cuts[0][0] == t0 else cuts[1][2].decode()},
        "rideM.jawOpen": {"was": body[j0:j1].decode(), "is": cuts[0][2].decode() if cuts[0][0] == j0 else cuts[1][2].decode()},
        "toWrite": {"listWithoutPadding": len(out), "listPadding": pad, "listBytes": len(out_text), "bytes": total, "bytesAgainstTheReadFile": total - len(b)},
    }
    print("BEFORE WRITING:", json.dumps(say))
    if a.most is not None:
        print(f"the bound: {a.most} B; to write {total} B; spare under the bound {a.most - total} B")
        if total > a.most:
            print("NOT WRITTEN: the file would be longer than the bound")
            return 1
    data = struct.pack("<4sII", b"glTF", version, total) + struct.pack("<I4s", len(out_text), b"JSON") + out_text + rest
    assert len(data) == total
    open(a.out, "wb").write(data)
    # K3, read back from the written file
    b2, _, text2, rest2 = parts(a.out)
    g2 = json.loads(text2)
    diff = sorted(differences(g, g2))
    want = sorted([f"/nodes/{i}/translation/{k}" for k in range(3)] + [f"/nodes/{i}/extras/rideM/jawOpen/{k}" for k in range(3)])
    inside = all(d.startswith(f"/nodes/{i}/translation") or d.startswith(f"/nodes/{i}/extras/rideM/jawOpen") for d in diff)
    same_binary = rest2 == rest
    got_t = g2["nodes"][i]["translation"]
    got_j = g2["nodes"][i]["extras"]["rideM"]["jawOpen"]
    exact = all(abs(x - y) < 5e-10 for x, y in zip(got_t + got_j, new_t + new_j))
    body2 = text2.rstrip(b" ")
    root2 = skip_space(body2, 0)
    u0, u1 = find(body2, root2, ["nodes", i, "translation"])
    w0, w1 = find(body2, root2, ["nodes", i, "extras", "rideM", "jawOpen"])
    (p0, p1), (q0, q1) = sorted([(u0, u1), (w0, w1)])
    other_text = (body[:cuts[0][0]], body[cuts[0][1]:cuts[1][0]], body[cuts[1][1]:]) == (body2[:p0], body2[p1:q0], body2[q1:])
    k3 = same_binary and inside and exact and other_text
    rec = {
        "what": "the trial \"toothpick ride\": a head file with the node toothpick's translation and its extras.rideM.jawOpen changed in the list's text, nothing else",
        **say,
        "written": {"file": a.out, "bytes": len(b2), "blob": blob(a.out), "sha256": hashlib.sha256(b2).hexdigest(), "listBytes": len(text2)},
        "K3": {"binarySha256Read": hashlib.sha256(rest).hexdigest(), "binarySha256Written": hashlib.sha256(rest2).hexdigest(), "binaryPartByteForByte": same_binary,
               "placesOfTheParsedListThatDiffer": diff, "allInsideTheTwoArrays": inside, "theSixNumbersAsAsked": exact, "translationRead": got_t, "rideMJawOpenRead": got_j,
               "everyOtherCharacterOfTheListEqual": other_text, "met": k3},
    }
    print("AFTER WRITING:", json.dumps({"written": rec["written"], "K3": rec["K3"]}))
    if a.record:
        json.dump(rec, open(a.record, "w"), indent=1)
    return 0 if k3 else 1


def main():
    if len(sys.argv) >= 2 and sys.argv[1] == "read":
        for p in sys.argv[2:]:
            print(json.dumps(read(p)))
        return 0
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=("make",))
    ap.add_argument("inp")
    ap.add_argument("out")
    ap.add_argument("--translation", required=True)
    ap.add_argument("--jaw", required=True)
    ap.add_argument("--most", type=int, default=None)
    ap.add_argument("--record", default=None)
    return make(ap.parse_args())


if __name__ == "__main__":
    sys.exit(main())
