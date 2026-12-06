"""The hands' skeleton as their files hold it, and its skinning, in numpy (the intake, ruling B1012, 6)."""
import numpy as np

FINGERS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"]
BACK = np.array([0.0, 1.0, 0.0])  # the way out of the back of the hand, in the files' skin space (fingers along -z)


def rot(axis, ang):
    a = np.asarray(axis, dtype=np.float64)
    a = a / np.linalg.norm(a)
    k = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + np.sin(ang) * k + (1 - np.cos(ang)) * (k @ k)


class Rig:
    def __init__(self, g):
        s = g.json["skins"][0]
        self.joints = s["joints"]
        self.names = [g.json["nodes"][i]["name"] for i in self.joints]
        self.ibm = g.acc(s["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1).astype(np.float64)
        self.bind = np.linalg.inv(self.ibm)
        parent = {}
        for i, n in enumerate(g.json["nodes"]):
            for c in n.get("children", []):
                parent[c] = i
        self.parent = [self.joints.index(parent[i]) if parent.get(i) in self.joints else -1 for i in self.joints]

    def below(self, j):
        out = [j]
        for k in range(len(self.joints)):
            p = self.parent[k]
            while p >= 0:
                if p == j:
                    out.append(k)
                    break
                p = self.parent[p]
        return out

    def spread(self, toward_thumb_deg, thumb_sign=1.0):
        """The joints' world matrices with each finger turned about its knuckle's joint, about the way out of the
        back of the hand, by its angle toward the thumb (degrees; index, middle, ring, pinky)."""
        w = self.bind.copy()
        for f, deg in zip(FINGERS, toward_thumb_deg):
            j = self.names.index(f + "-phalanx-proximal")
            r = rot(BACK, -thumb_sign * np.radians(deg))
            c = w[j][:3, 3].copy()
            a = np.eye(4)
            a[:3, :3] = r
            a[:3, 3] = c - r @ c
            for d in self.below(j):
                w[d] = a @ w[d]
        return w

    def skin(self, world):
        return world @ self.ibm


def blend(joints, weights, skin):
    """Each vertex's own matrix: the sum of its bones' skin matrices by its weights."""
    return np.einsum("vk,vkij->vij", weights.astype(np.float64), skin[joints.astype(np.int64)])


def apply(m, v, n=None):
    p = np.einsum("vij,vj->vi", m[:, :3, :3], v) + m[:, :3, 3]
    if n is None:
        return p
    nn = np.einsum("vij,vj->vi", np.linalg.inv(m[:, :3, :3]).transpose(0, 2, 1), n)
    return p, nn / np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-12)


def dense(joints, weights, count):
    w = np.zeros((len(joints), count), dtype=np.float64)
    np.add.at(w, (np.repeat(np.arange(len(joints)), joints.shape[1]), joints.astype(np.int64).ravel()), weights.astype(np.float64).ravel())
    return w / np.maximum(w.sum(axis=1, keepdims=True), 1e-12)


def top4(w):
    idx = np.argsort(-w, axis=1)[:, :4]
    val = np.take_along_axis(w, idx, axis=1)
    val = val / np.maximum(val.sum(axis=1, keepdims=True), 1e-12)
    idx = np.where(val > 0, idx, 0)
    return idx.astype(np.uint8), val.astype(np.float32)


def mesh_of(g, name):
    """One mesh's first primitive as arrays (skin space)."""
    m = next(m for m in g.json["meshes"] if m["name"] == name)
    p = m["primitives"][0]
    a = p["attributes"]
    out = {"P": g.acc(a["POSITION"]).astype(np.float64), "N": g.acc(a["NORMAL"]).astype(np.float64), "F": g.acc(p["indices"]).reshape(-1, 3).astype(np.int64), "material": p.get("material")}
    out["UV"] = g.acc(a["TEXCOORD_0"]).astype(np.float64) if "TEXCOORD_0" in a else None
    if "JOINTS_0" in a:
        out["J"] = g.acc(a["JOINTS_0"])
        out["W"] = np.asarray(g.acc(a["WEIGHTS_0"]), dtype=np.float64)
    if "_PART" in a:
        out["PART"] = g.acc(a["_PART"]).ravel()
    return out
