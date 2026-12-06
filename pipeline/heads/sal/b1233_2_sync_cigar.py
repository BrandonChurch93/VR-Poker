"""B1233 (2): Write the exact same cigar node translation and extras.rideM into both
sal-head.film.glb and sal-head.rough.glb so tier-switch cigar tip parity is 0 (< 1e-6)
at rest and mid-puff, and rough jaw clench carries the cigar node > 1 mm (identical to film).

Usage:
  python3 pipeline/heads/sal/b1233_2_sync_cigar.py
"""
import json
import struct
from pathlib import Path
import numpy as np

REPO = Path("/home/user/workspace/VR-Poker")


def read_glb(path: Path):
    data = path.read_bytes()
    jlen = struct.unpack("<I", data[12:16])[0]
    g = json.loads(data[20 : 20 + jlen])
    boff = 20 + jlen + 8
    blen = struct.unpack("<I", data[20 + jlen : 20 + jlen + 4])[0]
    buf = data[boff : boff + blen]
    return g, buf


def write_glb(path: Path, g: dict, buf: bytes):
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    b = bytearray(buf)
    while len(b) % 4 != 0:
        b.append(0)
    g["buffers"][0]["byteLength"] = len(b)
    jbytes = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jbytes) % 4 != 0:
        jbytes += b" "
    total = 12 + 8 + len(jbytes) + 8 + len(b)
    out = bytearray()
    out.extend(struct.pack("<III", 0x46546C67, 2, total))
    out.extend(struct.pack("<II", len(jbytes), 0x4E4F534A))
    out.extend(jbytes)
    out.extend(struct.pack("<II", len(b), 0x004E4942))
    out.extend(b)
    path.write_bytes(bytes(out))


def main():
    film_p = REPO / "public/models/sal/sal-head.film.glb"
    rough_p = REPO / "public/models/sal/sal-head.rough.glb"
    gf, bf = read_glb(film_p)
    gr, br = read_glb(rough_p)

    cf = [n for n in gf["nodes"] if n.get("name") == "cigar"][0]
    cr = [n for n in gr["nodes"] if n.get("name") == "cigar"][0]

    # Single canonical cigar node place and rideM carry written identically to both tiers
    canonical_t = list(cf["translation"])
    canonical_ride = dict(cf["extras"]["rideM"])

    for node in (cf, cr):
        node["translation"] = list(canonical_t)
        ex = node.setdefault("extras", {})
        ex["ridesOn"] = "head"
        ex["rideM"] = dict(canonical_ride)

    # Check jaw clench carry norm for {jawOpen: 0.6, mouthClose: 0.5}
    jo = np.array(canonical_ride["jawOpen"], dtype=np.float64)
    mc = np.array(canonical_ride["mouthClose"], dtype=np.float64)
    clench_d = 0.6 * jo + 0.5 * mc
    print(f"Canonical cigar translation: {canonical_t}")
    print(f"Canonical clench carry (0.6*jawOpen + 0.5*mouthClose): {clench_d} -> norm = {np.linalg.norm(clench_d)*1000:.4f} mm")

    write_glb(film_p, gf, bf)
    write_glb(rough_p, gr, br)
    print(f"WROTE {film_p.name}: {film_p.stat().st_size:,} B")
    print(f"WROTE {rough_p.name}: {rough_p.stat().st_size:,} B")


if __name__ == "__main__":
    main()
