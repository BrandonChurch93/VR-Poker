"""Analytical spine + 2-bone arm IK + finger grip solver for Donnie's seated actions.

Follows Sal's proven actions.py contract:
- Solved on the puppet step grid (config.clock.puppetStepHz = 15 Hz).
- Writes STEP-keyed rotation channels directly into the exported GLB.
- NEVER keys `neck` or `head` (left free for the live look layer per src/faces/CONTRACT.md).
"""
import json
import math
import os
import struct
import numpy as np
from mathutils import Matrix, Quaternion, Vector


def _unit(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v)
    return v / n if n > 1e-9 else np.array([0.0, 1.0, 0.0])


def _rot_between(a, b):
    """Quaternion rotating unit vector a to unit vector b."""
    a = Vector(_unit(a))
    b = Vector(_unit(b))
    d = max(-1.0, min(1.0, a.dot(b)))
    if d > 0.999999:
        return Quaternion((1, 0, 0, 0))
    if d < -0.999999:
        axis = a.orthogonal().normalized()
        return Quaternion(axis, math.pi)
    return a.rotation_difference(b)


def _solve_2bone(S, T, L1, L2, pole_dir):
    """Analytical 2-bone IK returning elbow position E in world space."""
    S = np.asarray(S, float)
    T = np.asarray(T, float)
    d = T - S
    dist = float(np.linalg.norm(d))
    max_reach = (L1 + L2) * 0.985
    min_reach = abs(L1 - L2) + 0.02
    if dist < 1e-6:
        d = np.array([0.0, -1.0, 0.0])
        dist = min_reach
    u = d / dist
    clamped = max(min_reach, min(max_reach, dist))
    T_eff = S + u * clamped
    cos_a = max(-1.0, min(1.0, (L1 * L1 + clamped * clamped - L2 * L2) / (2.0 * L1 * clamped)))
    a_len = L1 * cos_a
    h_len = L1 * math.sqrt(max(0.0, 1.0 - cos_a * cos_a))
    # Project pole_dir orthogonal to u
    p = np.asarray(pole_dir, float)
    p = p - u * np.dot(p, u)
    if np.linalg.norm(p) < 1e-6:
        p = np.array([0.0, 0.0, -1.0])
        p = p - u * np.dot(p, u)
    p = _unit(p)
    E = S + u * a_len + p * h_len
    return E, T_eff


def _smoothstep(t):
    t = max(0.0, min(1.0, float(t)))
    return t * t * (3.0 - 2.0 * t)


def _aim_of(direction, palm):
    """The hand bone's turn in the armature's space from where its +Y (wrist to knuckles) and its +Z (out of the palm) point."""
    y = Vector(_unit(direction))
    z = Vector(_unit(palm))
    z = (z - y * z.dot(y)).normalized()
    x = y.cross(z)
    return Matrix(((x.x, y.x, z.x), (x.y, y.y, z.y), (x.z, y.z, z.z))).to_quaternion()


def _lerp_pose(p0, p1, t, s=None):
    if s is None:
        s = _smoothstep(t)
    out = {
        "lean": p0["lean"] + (p1["lean"] - p0["lean"]) * s,
        "side": p0["side"] + (p1["side"] - p0["side"]) * s,
        "twist": p0["twist"] + (p1["twist"] - p0["twist"]) * s,
    }
    for sd in ("L", "R"):
        a0, a1 = p0[sd], p1[sd]
        at = [a0["at"][i] + (a1["at"][i] - a0["at"][i]) * s for i in range(3)]
        roll = a0["roll"] + (a1["roll"] - a0["roll"]) * s
        g0, g1 = a0["grip_vals"], a1["grip_vals"]
        gv = {f: g0[f] + (g1[f] - g0[f]) * s for f in g0}
        out[sd] = {"at": at, "roll": roll, "grip_vals": gv}
        # The hand's own turn (`dir`, `palm`), where a pose gives one: between two poses that give it the turn is
        # slerped; between one that does and one that does not, its share goes from all to none.
        q0, q1 = a0.get("aim"), a1.get("aim")
        if q0 is not None and q1 is not None:
            out[sd]["aim"] = q0.slerp(q1, s)
            out[sd]["aim_w"] = 1.0
        elif q0 is not None:
            out[sd]["aim"] = q0
            out[sd]["aim_w"] = 1.0 - s
        elif q1 is not None:
            out[sd]["aim"] = q1
            out[sd]["aim_w"] = s
    return out


class Solver:
    def __init__(self, G, actions_path):
        self.G = G
        self.A = json.load(open(actions_path))
        self.arm_obj = G["ARMO"]
        self.arm = self.arm_obj.data
        self.hz = int(G["C"]["clock"]["puppetStepHz"])

        # Collect rest bone matrices (world = armature space since arm_obj is at identity)
        self.rest = {}
        self.parent = {}
        for b in self.arm.bones:
            self.rest[b.name] = {
                "head": np.array(b.head_local, float),
                "tail": np.array(b.tail_local, float),
                "len": float(b.length),
                "mat": b.matrix_local.copy(),
                "rot": b.matrix_local.to_quaternion(),
            }
            self.parent[b.name] = b.parent.name if b.parent else None

        # Posed bones (explicitly EXCLUDES neck and head!)
        self.posed = [
            "spine_1", "spine_2", "chest",
            "shoulder_L", "upper_arm_L", "forearm_L", "hand_L",
            "shoulder_R", "upper_arm_R", "forearm_R", "hand_R",
        ]
        for sd in ("_L", "_R"):
            for f in ("thumb", "index", "middle", "ring", "pinky"):
                for i in (1, 2, 3):
                    self.posed.append(f"{f}_{i}{sd}")

        # A hand told by the carried glass's rim (B1266): its place and turn are solved here from the lips' point
        # the holds' reader measured on the built head, never from a written number.
        self.rim = {}
        for name, spec in self.A["poses"].items():
            for sd in ("L", "R"):
                if "rim" in spec[sd]:
                    spec[sd].update(self._hand_by_rim(name, sd, spec[sd].pop("rim")))

        # Expand grips on each pose
        grips = self.A["grips"]
        self.poses = {}
        for name, spec in self.A["poses"].items():
            p = {
                "lean": float(spec.get("lean", 0.0)),
                "side": float(spec.get("side", 0.0)),
                "twist": float(spec.get("twist", 0.0)),
            }
            for sd in ("L", "R"):
                hs = spec[sd]
                p[sd] = {
                    "at": [float(x) for x in hs["at"]],
                    "roll": float(hs.get("roll", 0.0)),
                    "grip_vals": dict(grips[hs["grip"]]),
                }
                if "dir" in hs and "palm" in hs:
                    p[sd]["aim"] = _aim_of(hs["dir"], hs["palm"])
                    p[sd]["aim_w"] = 1.0
            self.poses[name] = p

    def _hand_by_rim(self, name, sd, rim):
        """The hand's `at`, `dir`, `palm` that carry the glass's rim's lowest point to the lips.

        The glass goes stiff with the hand from the pose `grab`, where it stands upright with its middle at
        `glassRestM` (his build frame: x his left, -y forward, z up). At the lips it is turned about its own axis by
        `spinDeg` (counter-clockwise seen from above) and then tipped toward him by `tiltDeg`; the rim's lowest point
        is then set on `lipsM` of the sip `lips`, read for this build's level from the file `--lips` names
        (src/scenes/men/lips.measured.json, made by `npm run men:holds`).
        """
        path = self.G["OPT"].get("lips")
        if not path or not os.path.exists(path):
            raise RuntimeError(f"pose {name}: its hand is told by the rim and needs --lips=<src/scenes/men/lips.measured.json>; make it with `npm run men:holds`")
        level = self.G["LEVEL"]
        row = json.load(open(path))["Donnie"][level]["sips"][rim["lips"]]
        lips = np.array(row["lipsM"], float)
        grab = self.A["poses"][rim["grab"]][sd]
        rest = np.array(rim["glassRestM"], float)
        radius, half = float(rim["rimRadiusM"]), float(rim["halfHeightM"])
        t, sp = math.radians(float(rim["tiltDeg"])), math.radians(float(rim["spinDeg"]))
        turn = Matrix.Rotation(-t, 3, "X") @ Matrix.Rotation(sp, 3, "Z")
        axis = np.array([0.0, math.sin(t), math.cos(t)])
        low = radius * np.array([0.0, math.cos(t), -math.sin(t)])  # from the rim's middle to its lowest point
        middle = lips - low - axis * half
        rot = lambda v: np.array(turn @ Vector([float(x) for x in v]), float)
        y = _unit(grab["dir"])
        z = np.asarray(grab["palm"], float)
        z = _unit(z - y * float(np.dot(z, y)))
        at = middle + rot(np.asarray(grab["at"], float) - rest)
        out = {
            "at": [round(float(x), 5) for x in at],
            "dir": [round(float(x), 5) for x in rot(y)],
            "palm": [round(float(x), 5) for x in rot(z)],
        }
        self.rim[name] = {"hand": sd, "level": level, "lipsM": [float(x) for x in lips], "tiltDeg": float(rim["tiltDeg"]),
                          "spinDeg": float(rim["spinDeg"]), "glassMiddleM": [round(float(x), 5) for x in middle], **out}
        return out

    def solve_pose(self, p):
        """Return dict bone_name -> local basis Quaternion (relative to rest pose)."""
        Q = {n: Quaternion((1, 0, 0, 0)) for n in self.posed}
        # World matrices as we build down the chain
        W = {}
        for b in self.arm.bones:
            W[b.name] = self.rest[b.name]["mat"].copy()

        def set_local_delta(name, delta_q):
            Q[name] = delta_q.normalized()
            par = self.parent[name]
            if par is None:
                W[name] = self.rest[name]["mat"] @ delta_q.to_matrix().to_4x4()
            else:
                rel = self.rest[par]["mat"].inverted() @ self.rest[name]["mat"]
                W[name] = W[par] @ rel @ delta_q.to_matrix().to_4x4()

        def aim_bone_world(name, target_dir, twist_rad=0.0):
            """Compute local delta_q so bone +Y aligns with world target_dir, plus optional twist about +Y."""
            par = self.parent[name]
            rel = self.rest[par]["mat"].inverted() @ self.rest[name]["mat"]
            M_pre = W[par] @ rel
            cur_y = (M_pre.to_3x3() @ Vector((0, 1, 0))).normalized()
            want_y = Vector(_unit(target_dir))
            q_world = cur_y.rotation_difference(want_y)
            # Convert world rotation to bone-local delta
            R_pre = M_pre.to_3x3()
            R_local = R_pre.inverted() @ q_world.to_matrix() @ R_pre
            dq = R_local.to_quaternion()
            if abs(twist_rad) > 1e-6:
                dq = dq @ Quaternion(Vector((0, 1, 0)), twist_rad)
            set_local_delta(name, dq)

        # 1. Spine chain: distribute lean (pitch forward around -X), side (roll around -Y), twist (yaw around +Z)
        shares = [("spine_1", 0.30), ("spine_2", 0.35), ("chest", 0.35)]
        for bname, sh in shares:
            # In Blender armature space: Donnie faces -Y, +X is his left, +Z is up.
            # Leaning FORWARD (toward the table) is a positive turn about +X: it carries +Z (up) toward -Y.
            # Until the lead's rulings B607 (2), B611 and B614 (Dec 5, 2026) this line turned by -lean, so a
            # positive lean was drawn leaning back. A pose's `lean` is now the angle drawn, positive toward the
            # table (actions.json, leanNote). Twisting to his left yaws about +Z; side-tilt about -Y.
            M_pre = W[self.parent[bname]] @ (self.rest[self.parent[bname]]["mat"].inverted() @ self.rest[bname]["mat"])
            R_pre = M_pre.to_3x3()
            q_w = (
                Quaternion(Vector((0, 0, 1)), p["twist"] * sh)
                @ Quaternion(Vector((1, 0, 0)), p["lean"] * sh)
                @ Quaternion(Vector((0, 1, 0)), -p["side"] * sh)
            )
            R_loc = R_pre.inverted() @ q_w.to_matrix() @ R_pre
            set_local_delta(bname, R_loc.to_quaternion())

        # 2. Arms: subtle clavicle follow + analytical 2-bone IK
        for sx, sd in ((1.0, "L"), (-1.0, "R")):
            suf = "_" + sd
            target = np.array(p[sd]["at"], float)
            sh_name = "shoulder" + suf
            ua_name = "upper_arm" + suf
            fa_name = "forearm" + suf
            ha_name = "hand" + suf

            # Current shoulder base under posed chest
            M_sh_pre = W["chest"] @ (self.rest["chest"]["mat"].inverted() @ self.rest[sh_name]["mat"])
            sh_head = np.array(M_sh_pre.translation, float)
            sh_rest_dir = np.array((M_sh_pre.to_3x3() @ Vector((0, 1, 0))).normalized(), float)
            to_t = _unit(target - sh_head)
            # Subtle 15% clavicle lift/reach toward target
            sh_dir = _unit(sh_rest_dir * 0.85 + to_t * 0.15)
            aim_bone_world(sh_name, sh_dir)

            # Upper arm start in world space
            M_ua_pre = W[sh_name] @ (self.rest[sh_name]["mat"].inverted() @ self.rest[ua_name]["mat"])
            S_pos = np.array(M_ua_pre.translation, float)
            L1 = self.rest[ua_name]["len"]
            L2 = self.rest[fa_name]["len"]

            # Natural seated elbow pole: outward (sx * 0.85), slightly back (+Y 0.25), down (-Z 0.65)
            pole = np.array([sx * 0.85, 0.25, -0.65])
            E_pos, T_eff = _solve_2bone(S_pos, target, L1, L2, pole)

            aim_bone_world(ua_name, E_pos - S_pos)
            aim_bone_world(fa_name, T_eff - E_pos, twist_rad=p[sd]["roll"] * 0.45)

            # Hand aims forward-inward slightly along forearm with wrist roll
            fa_dir = _unit(T_eff - E_pos)
            hand_dir = _unit(fa_dir * 0.75 + np.array([-sx * 0.15, -0.55, -0.10]) * 0.25)
            aim_bone_world(ha_name, hand_dir, twist_rad=p[sd]["roll"] * 0.55)
            aim = p[sd].get("aim")
            if aim is not None and p[sd].get("aim_w", 0.0) > 0.0:
                # A pose that gives the hand's own turn: the bone stands as told, whatever the forearm does.
                M_pre = W[fa_name] @ (self.rest[fa_name]["mat"].inverted() @ self.rest[ha_name]["mat"])
                told = M_pre.to_3x3().to_quaternion().inverted() @ aim
                set_local_delta(ha_name, Q[ha_name].slerp(told, p[sd]["aim_w"]))

            # 3. Fingers: curl around bone-local +X axis (rotates +Y toward +Z = inward palm normal on both hands)
            gv = p[sd]["grip_vals"]
            for fname in ("thumb", "index", "middle", "ring", "pinky"):
                c = float(gv[fname])
                # Progressive curl across the 3 phalanges
                angles = (c * 0.72, c * 0.92, c * 0.68) if fname != "thumb" else (c * 0.50, c * 0.60, c * 0.45)
                for idx, ang in enumerate(angles, 1):
                    bname = f"{fname}_{idx}{suf}"
                    dq = Quaternion(Vector((1, 0, 0)), ang)
                    set_local_delta(bname, dq)

        return Q

    def apply_pose(self, Q):
        pb = self.arm_obj.pose.bones
        for b in pb:
            b.rotation_mode = "QUATERNION"
            b.rotation_quaternion = Quaternion((1, 0, 0, 0))
            b.location = Vector((0, 0, 0))
            b.scale = Vector((1, 1, 1))
        for name, q in Q.items():
            pb[name].rotation_mode = "QUATERNION"
            pb[name].rotation_quaternion = q
        import bpy
        bpy.context.view_layer.update()

    def build_all(self):
        self.perfs = []
        for spec in self.A["performances"]:
            keys = spec["keys"]
            last_step = int(keys[-1][0])
            step_qs = []
            for s in range(last_step + 1):
                # Find segment containing s
                k0, p0_name = keys[0][0], keys[0][1]
                k1, p1_name = keys[0][0], keys[0][1]
                ends = None
                for a, b in zip(keys[:-1], keys[1:]):
                    if a[0] <= s <= b[0]:
                        k0, p0_name = a[0], a[1]
                        k1, p1_name = b[0], b[1]
                        # A third entry of the key a move ends on paces it by equal steps (the sips and the top
                        # up, B1091 (2)): the share of its first and of its last step against each step between
                        # (1: every step the same; 0.5: half a step in and half a step out). With none the move
                        # is the smooth step curve, as before.
                        ends = float(b[2]) if len(b) > 2 else None
                        break
                t = 0.0 if k1 == k0 else (s - k0) / float(k1 - k0)
                paced = None
                n = int(k1 - k0)
                if ends is not None and n >= 3:
                    i = int(s - k0)
                    paced = 0.0 if i <= 0 else min(1.0, (ends + min(i - 1, n - 2) + (ends if i == n else 0.0)) / (2 * ends + n - 2))
                pose = _lerp_pose(self.poses[p0_name], self.poses[p1_name], t, paced)
                step_qs.append(self.solve_pose(pose))
            self.perfs.append({"id": spec["id"], "steps": last_step + 1, "qs": step_qs})
        return self.perfs

    def write_into_glb(self, glb_path):
        raw = open(glb_path, "rb").read()
        magic, ver, _total = struct.unpack("<III", raw[:12])
        jlen, jtype = struct.unpack("<II", raw[12:20])
        js = json.loads(raw[20:20 + jlen])
        blen, btype = struct.unpack("<II", raw[20 + jlen:28 + jlen])
        bin_ = bytearray(raw[28 + jlen:28 + jlen + blen])
        node = {n.get("name"): i for i, n in enumerate(js["nodes"])}
        js.setdefault("animations", [])

        def add_accessor(arr, typ):
            while len(bin_) % 4:
                bin_.append(0)
            off = len(bin_)
            bin_.extend(arr.astype("<f4").tobytes())
            js["bufferViews"].append({"buffer": 0, "byteOffset": off, "byteLength": arr.size * 4})
            acc = {
                "bufferView": len(js["bufferViews"]) - 1,
                "componentType": 5126,
                "count": int(arr.shape[0]),
                "type": typ,
            }
            if typ == "SCALAR":
                acc["min"], acc["max"] = [float(arr.min())], [float(arr.max())]
            js["accessors"].append(acc)
            return len(js["accessors"]) - 1

        rest_q = {}
        for n in self.posed:
            r = js["nodes"][node[n]].get("rotation", [0, 0, 0, 1])
            rest_q[n] = Quaternion((r[3], r[0], r[1], r[2]))

        keys_total = 0
        for perf in self.perfs:
            qs = perf["qs"]
            nsteps = len(qs)
            # Sample every puppet step for crisp deterministic STEP animation
            ks = list(range(nsteps))
            t_acc = add_accessor(np.array([k / float(self.hz) for k in ks], dtype=np.float32), "SCALAR")
            anim = {"name": perf["id"], "channels": [], "samplers": []}
            for n in self.posed:
                arr = []
                for k in ks:
                    q = rest_q[n] @ qs[k][n]
                    arr.append([q.x, q.y, q.z, q.w])
                out_acc = add_accessor(np.array(arr, dtype=np.float32), "VEC4")
                anim["samplers"].append({"input": t_acc, "output": out_acc, "interpolation": "STEP"})
                anim["channels"].append({
                    "sampler": len(anim["samplers"]) - 1,
                    "target": {"node": node[n], "path": "rotation"},
                })
            js["animations"].append(anim)
            keys_total += len(ks)

        while len(bin_) % 4:
            bin_.append(0)
        js["buffers"][0]["byteLength"] = len(bin_)
        jb = json.dumps(js, separators=(",", ":")).encode()
        jb += b" " * ((4 - len(jb) % 4) % 4)
        out = (
            struct.pack("<III", magic, ver, 12 + 8 + len(jb) + 8 + len(bin_))
            + struct.pack("<II", len(jb), jtype)
            + jb
            + struct.pack("<II", len(bin_), btype)
            + bytes(bin_)
        )
        open(glb_path, "wb").write(out)
        return {"count": len(self.perfs), "keysWritten": keys_total, "bytes": len(out)}


def run(G, actions_path):
    solver = Solver(G, actions_path)
    perfs = solver.build_all()
    G["SOLVER"] = solver
    G["REC"]["actions"] = {
        "count": len(perfs),
        "hz": solver.hz,
        "names": [p["id"] for p in perfs],
        "posedBones": len(solver.posed),
    }
    if solver.rim:
        G["REC"]["actions"]["byRim"] = solver.rim
    return solver


def pose_named(G, pose_name="home"):
    solver = G["SOLVER"]
    q = solver.solve_pose(solver.poses[pose_name])
    solver.apply_pose(q)


def after_export(G, glb_path):
    solver = G["SOLVER"]
    res = solver.write_into_glb(glb_path)
    G["REC"]["export"]["bytes"] = res["bytes"]
    G["REC"]["actions"]["inTheFile"] = res
    return res
