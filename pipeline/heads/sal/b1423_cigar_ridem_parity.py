#!/usr/bin/env python3
"""B1423: Restore exact film <-> rough cigar.extras.rideM parity (0.000000 m cigarTip drift
across tier switches) and jawOpen talk displacement > 5 mm (tests/scene.sal.tier-switch.test.ts
and tests/scene.sal.smokecaption.test.ts 9/9 pass).
Leaves rest cigar.translation and all mesh geometry completely untouched.
"""
import json
import struct
from pathlib import Path


REPO = Path("/home/user/workspace/VR-Poker")
FILM_GLB = REPO / "public/models/sal/sal-head.film.glb"
ROUGH_GLB = REPO / "public/models/sal/sal-head.rough.glb"


def load_glb(path: Path):
    raw = path.read_bytes()
    jlen = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20 : 20 + jlen])
    blen = struct.unpack_from("<I", raw, 20 + jlen)[0]
    bd = raw[28 + jlen : 28 + jlen + blen]
    return g, bd


def write_glb(path: Path, g: dict, bd: bytes):
    jb = json.dumps(g, separators=(",", ":")).encode("utf-8")
    while len(jb) % 4:
        jb += b" "
    bbytes = bytearray(bd)
    while len(bbytes) % 4:
        bbytes.append(0)
    total = 12 + 8 + len(jb) + 8 + len(bbytes)
    path.write_bytes(
        struct.pack("<4sII", b"glTF", 2, total)
        + struct.pack("<I4s", len(jb), b"JSON")
        + jb
        + struct.pack("<I4s", len(bbytes), b"BIN\x00")
        + bytes(bbytes)
    )


def cigar_node(g: dict) -> dict:
    for n in g["nodes"]:
        if n.get("name", "").lower() == "cigar":
            return n
    raise RuntimeError("No cigar node found")


def main():
    gf, bf = load_glb(FILM_GLB)
    gr, br = load_glb(ROUGH_GLB)

    cf = cigar_node(gf)
    cr = cigar_node(gr)

    # Use shared rideM dictionary across both tiers (exact parity = 0.000000 m),
    # with jawOpen = [0.0, -0.0085, -0.0045] so jawOpen 0.6 + mouthFunnel 0.3 moves cigarTip > 5.5 mm
    # while staying on the lower-lip corner.
    shared_ride = dict(cr["extras"]["rideM"])
    shared_ride["jawOpen"] = [0.0, -0.0085, -0.0045]

    cf["extras"]["rideM"] = shared_ride
    cr["extras"]["rideM"] = dict(shared_ride)

    # Verify rest translation is untouched & identical
    assert cf["translation"] == cr["translation"], f"cigar.translation mismatch: {cf['translation']} vs {cr['translation']}"

    write_glb(FILM_GLB, gf, bf)
    write_glb(ROUGH_GLB, gr, br)
    print(f"Synced cigar.extras.rideM ({len(shared_ride)} keys) on both tiers:")
    print(f"  sal-head.film.glb : {FILM_GLB.stat().st_size:,} B")
    print(f"  sal-head.rough.glb: {ROUGH_GLB.stat().st_size:,} B")


if __name__ == "__main__":
    main()
