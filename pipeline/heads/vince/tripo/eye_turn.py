"""Each eye's two angles from a face's eyeLook weights, as the faces' player makes the weights from the angles
(src/faces/live.ts eyeShapes, by its eyeTurnDegrees): yaw to his left about the head's up, pitch down about his
left-right axis, in degrees. The game turns each eyeball by them (src/faces/head.ts applyFace, Euler YXZ).
  python3 eye_turn.py <faces json> <pick>      prints {"left": {...}, "right": {...}}"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
LIVE = os.path.join(HERE, "..", "..", "..", "..", "src", "faces", "live.ts")


def limits():
    return {k: float(v) for k, v in re.findall(r"(in|out|up|down): ([0-9.]+)", re.search(r"eyeTurnDegrees: \{([^}]*)\}", open(LIVE).read()).group(1))}


def turns(shapes):
    lim, out = limits(), {}
    for side, left in (("Left", True), ("Right", False)):
        outward = shapes.get("eyeLookOut" + side, 0) * lim["out"] - shapes.get("eyeLookIn" + side, 0) * lim["in"]
        out[side.lower()] = {"yawToHisLeftDeg": round(outward if left else -outward, 4),
                             "pitchDownDeg": round(shapes.get("eyeLookDown" + side, 0) * lim["down"] - shapes.get("eyeLookUp" + side, 0) * lim["up"], 4)}
    return out


if __name__ == "__main__":
    print(json.dumps(turns(json.load(open(sys.argv[1]))["picks"][sys.argv[2]]["shapes"])))
