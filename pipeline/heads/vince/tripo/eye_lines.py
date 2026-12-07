#!/usr/bin/env python3
"""eye_lines.py <folder with a pair> <worktree of the game at the heads' merge> <out json> <commit> <changes> [<the face finder's face model, .obj>]
(GAME_COMMIT=<full hash> in the environment where the game's tree is a copy with no .git: its files are then read against that commit.)

The row of each eyeball's painted disc against its own line at the player and at his cards (lead's B2209 (4)); eye_lines.json says
what is read and holds the bar. It reads the two head files and runs eye_lines.ts in the game's worktree; nothing is drawn and no
file of the game is changed. Ends 1 where a reading stands over the bar.
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mouth_read as mr

here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "eye_lines.json")))
folder, game, out, commit, changes = sys.argv[1:6]; model = sys.argv[6] if len(sys.argv) > 6 else None
folder = os.path.abspath(folder); out = os.path.abspath(out)
LUM = np.array([0.2126, 0.7152, 0.0722]); unit = lambda v: v / np.linalg.norm(v); deg = lambda r: float(np.degrees(r))


def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def disc_of(g, raw, name):
    """the painted disc's middle in the ball's own axes, and how many places and how much area the rule found"""
    j = g["json"]; nd = next(n for n in j["nodes"] if n.get("name") == name); pr = j["meshes"][nd["mesh"]]["primitives"][0]; at = pr["attributes"]
    P = g["acc"](at["POSITION"]).astype(float); T = g["acc"](pr["indices"]).reshape(-1, 3).astype(int); n = 8
    W = np.array([[(a + 1 / 3) / n, (b + 1 / 3) / n, 1 - (a + b + 2 / 3) / n] for a in range(n) for b in range(n - a)])[:C["placesATriangle"]]
    pos = np.einsum("sk,tkd->tsd", W, P[T]); col = np.ones(pos.shape); area = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2
    if "COLOR_0" in at:
        c = g["acc"](at["COLOR_0"]).astype(float)[:, :3]; c = c / (255.0 if 1.5 < c.max() <= 255 else 65535.0 if c.max() > 255 else 1.0); col = col * np.einsum("sk,tkd->tsd", W, c[T])
    tex = j["materials"][pr["material"]].get("pbrMetallicRoughness", {}).get("baseColorTexture")
    if tex is not None:
        bv = j["bufferViews"][j["images"][j["textures"][tex["index"]]["source"]]["bufferView"]]; o = bv.get("byteOffset", 0)
        I = np.asarray(Image.open(io.BytesIO(raw[o:o + bv["byteLength"]])).convert("RGB"), float) / 255.0
        UV = np.einsum("sk,tkd->tsd", W, g["acc"](at["TEXCOORD_0"]).astype(float)[T])
        x = np.clip((UV[..., 0] % 1) * I.shape[1], 0, I.shape[1] - 1).astype(int); y = np.clip((UV[..., 1] % 1) * I.shape[0], 0, I.shape[0] - 1).astype(int); col = col * I[y, x]
    black = ((col @ LUM) < C["blackUnder"]) & (pos[..., 2] > 0); w = (area[:, None] * black) / len(W)
    d = unit((pos * w[..., None]).sum((0, 1))); R = quat(nd["rotation"]) if "rotation" in nd else np.eye(3)
    say = lambda v: {"toHisLeftDeg": round(deg(np.arctan2(v[0], v[2])), 2), "upDeg": round(deg(np.arcsin(v[1])), 2), "fromPlusZDeg": round(deg(np.arccos(np.clip(v[2], -1, 1))), 2)}
    return d, {"places": int(black.sum()), "areaMm2": round(float(w.sum()) * 1e6, 2), "inTheBallsOwnAxes": [round(float(v), 5) for v in d],
               "discFromTheBallsOwnPlusZDeg": round(deg(np.arccos(np.clip(d[2], -1, 1))), 2), "ballsNodeCarriesATurn": "rotation" in nd,
               "discAtRestInTheHeadFilesAxes": say(R @ d), "ballsOwnPlusZAtRestInTheHeadFilesAxes": say(R @ np.array([0, 0, 1.0]))}


def glb_bin(p):
    f = open(p, "rb").read(); n = int.from_bytes(f[12:16], "little"); return f[20 + n + 8:]


discs = {}; rest = {}; blobs = {}; turns = {}
for tier in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % tier); g = mr.load(p); raw = glb_bin(p); discs[tier] = {}; rest[tier] = {}
    blobs["pipeline/heads/vince/tripo/built/vince-head.%s.glb" % tier] = subprocess.check_output(["git", "hash-object", p]).decode().strip()
    for name, side in (("eyeball_L", "left"), ("eyeball_R", "right")):
        d, r = disc_of(g, raw, name); discs[tier][side] = [float(v) for v in d]; rest[tier][side] = r
    turns[tier] = [n.get("name") for n in g["json"]["nodes"] if "rotation" in n and not np.allclose(n["rotation"], [0, 0, 0, 1], atol=1e-6)]
work = out + ".work"; os.makedirs(work, exist_ok=True); dj = os.path.join(work, "discs.json"); tj = os.path.join(work, "ticks.json"); json.dump(discs, open(dj, "w"))
gamec = subprocess.check_output(["git", "-C", game, "rev-parse", "HEAD"]).decode().strip() if os.path.exists(os.path.join(game, ".git")) else None
game_says = "the worktree's own HEAD"
if gamec is None and os.environ.get("GAME_COMMIT"):
    # a copy of the game with no .git: the commit is told, and every file under src and the two body files are read against it
    gamec = os.environ["GAME_COMMIT"]; ls = subprocess.check_output(["git", "-C", here, "ls-tree", "-r", "--full-name", gamec, "--", ":/src", ":/public/assets/men/vince-body.film.glb", ":/public/assets/men/vince-body.rough.glb"]).decode().splitlines()
    want = {l.split("\t")[1]: l.split()[2] for l in ls}; names = sorted(want)
    got = subprocess.run(["git", "hash-object", "--stdin-paths"], cwd=game, input="\n".join(n for n in names if os.path.exists(os.path.join(game, n))) + "\n", capture_output=True, text=True).stdout.split()
    have = dict(zip([n for n in names if os.path.exists(os.path.join(game, n))], got)); differ = [n for n in names if have.get(n) != want[n]]
    game_says = "told (the copy holds no .git); of %d files under src and his two body files, %d differ from that commit%s" % (len(names), len(differ), (": " + ", ".join(differ[:6])) if differ else "")
r = subprocess.run(["npx", "tsx", os.path.join(here, "eye_lines.ts"), folder, dj, tj], cwd=game, capture_output=True, text=True)
if r.returncode != 0:
    sys.exit("eye_lines.ts did not run: " + (r.stderr or r.stdout)[-1500:])
D = json.load(open(tj)); rows = {}; not_met = []; bar = C["barDeg"]
for tier, looks in D["tiers"].items():
    rows[tier] = {}
    for look, v in looks.items():
        tk = [t for t in v["ticks"] if not t["away"]]; e = {"point": v["point"], "ticksRead": len(tk), "ticksLeftOutGlancingAway": len(v["ticks"]) - len(tk), "everyTickHeld": all(t["held"] for t in tk),
                                                             "eyeShapesAtTheFirstTick": tk[0]["shapes"]}
        for side in ("left", "right"):
            a = {k: np.array([[t[side][k]["offLineDeg"], t[side][k]["toHisLeftOfTheLineDeg"], t[side][k]["underTheLineDeg"]] for t in tk]) for k in ("disc", "ownZ", "restTurnTakenOff")}
            most = round(float(a["disc"][:, 0].max()), 2)
            e[side] = {"discOffItsLineDeg": {"least": round(float(a["disc"][:, 0].min()), 2), "median": round(float(np.median(a["disc"][:, 0])), 2), "most": most}, "barDeg": bar, "met": most <= bar,
                       "discToHisLeftOfTheLineDegMedian": round(float(np.median(a["disc"][:, 1])), 2), "discOverTheLineDegMedian": round(float(-np.median(a["disc"][:, 2])), 2),
                       "ballsOwnPlusZOffTheLineDeg": {"median": round(float(np.median(a["ownZ"][:, 0])), 2), "toHisLeft": round(float(np.median(a["ownZ"][:, 1])), 2), "over": round(float(-np.median(a["ownZ"][:, 2])), 2)},
                       "restTurnTakenOffOffTheLineDeg": {"median": round(float(np.median(a["restTurnTakenOff"][:, 0])), 2), "most": round(float(a["restTurnTakenOff"][:, 0].max()), 2), "toHisLeft": round(float(np.median(a["restTurnTakenOff"][:, 1])), 2), "over": round(float(-np.median(a["restTurnTakenOff"][:, 2])), 2)},
                       "theLineInTheParentsAxesAtTheFirstTick": tk[0][side]["lineInTheParentsAxes"], "theReadersTurnAtTheFirstTick": tk[0][side]["readersTurn"]}
            if most > bar:
                not_met.append("%s, look %s, %s eye: the disc %.2f degrees off its line (%.2f to his left, %.2f over), bar %.1f" % (tier, look, side, most, e[side]["discToHisLeftOfTheLineDegMedian"], e[side]["discOverTheLineDegMedian"], bar))
        rows[tier][look] = e
forward = None
if model:
    M = np.array([[float(x) for x in l.split()[1:4]] for l in open(model) if l.startswith("v ")])

    def fit(A, B):
        a = A - A.mean(0); b = B - B.mean(0); U, S, Vt = np.linalg.svd(a.T @ b); d = np.sign(np.linalg.det(Vt.T @ U.T)); Dg = np.diag([1, 1, d]); R = Vt.T @ Dg @ U.T
        s = (S * np.diag(Dg)).sum() / (a ** 2).sum(); return R, float(np.sqrt((np.linalg.norm(b - s * (a @ R.T), axis=1) ** 2).mean()))
    forward = {"faceModelSha256": __import__("hashlib").sha256(open(model, "rb").read()).hexdigest(), "rule": "the turn (with one scale) that lays the model's 468 places best on the found places; the model's +z turned by it"}
    for nm in ("his", "old"):
        pl = json.load(open(os.path.join(here, "landmarks.%s.json" % nm)))["placesM"][:len(M)]; ok = np.array([p is not None and len(p) == 3 for p in pl])
        R, rms = fit(M[ok], np.array([p for p, k in zip(pl, ok) if k], float)); f = R @ np.array([0, 0, 1.0]); l = R @ np.array([1.0, 0, 0])
        forward["his face" if nm == "his" else "the old head's face (yardstick)"] = {"places": int(ok.sum()), "forwardToHisLeftOfPlusZDeg": round(deg(np.arctan2(f[0], f[2])), 2), "forwardUnderPlusZDeg": round(deg(np.arcsin(-f[1])), 2),
                                                                                    "leftAxisOverPlusXDeg": round(deg(np.arcsin(l[1])), 2), "fitRestRmsMm": round(rms * 1e3, 2)}
json.dump({"what": C["what"], "readAtCommit": commit, "changesInTheTree": int(changes), "headMirrored": False, "pair": blobs, "gameCommit": gamec if gamec else "not a git tree and no commit told", "gameCommitIs": game_says, "stillTell": D["stillTell"],
           "nodesThatCarryATurn": turns, "atRest": rest, "rows": rows, "headsForward": forward, "barDeg": bar, "notMet": not_met, "met": not not_met}, open(out, "w"), indent=1)
open(out, "a").write("\n")
for tier in rows:
    for side in ("left", "right"):
        r_ = rest[tier][side]; print("%-5s %-5s at rest: the disc %.2f to his left and %.2f over the file's +z (%d places, %.1f mm2); the ball's own +z %.2f and %.2f" % (
            tier, side, r_["discAtRestInTheHeadFilesAxes"]["toHisLeftDeg"], r_["discAtRestInTheHeadFilesAxes"]["upDeg"], r_["places"], r_["areaMm2"], r_["ballsOwnPlusZAtRestInTheHeadFilesAxes"]["toHisLeftDeg"], r_["ballsOwnPlusZAtRestInTheHeadFilesAxes"]["upDeg"]))
    for look, e in rows[tier].items():
        for side in ("left", "right"):
            s = e[side]; print("%-5s look %-5s %-5s disc off its line %.2f (least %.2f; %.2f to his left, %.2f over) bar %.1f | rest turn taken off %.2f | %d ticks" % (
                tier, look, side, s["discOffItsLineDeg"]["most"], s["discOffItsLineDeg"]["least"], s["discToHisLeftOfTheLineDegMedian"], s["discOverTheLineDegMedian"], bar, s["restTurnTakenOffOffTheLineDeg"]["median"], e["ticksRead"]))
if forward:
    print("the head's forward by the face finder's model:", json.dumps({k: v for k, v in forward.items() if isinstance(v, dict)}))
print("NOT MET: " + " | ".join(not_met) if not_met else "all met"); sys.exit(1 if not_met else 0)
