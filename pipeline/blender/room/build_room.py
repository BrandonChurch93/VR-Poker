# The room's real shapes (unit `room`), made by headless Blender from the places of src/scenes/room/layout.ts.
#
#   .tools/blender/blender --background --factory-startup --python pipeline/blender/room/build_room.py -- \
#       pipeline/blender/room/room.layout.json public/models/room/room.rough.glb --set rough
#   ... the same with  public/models/room/room.film.glb --set film
#
# This script is the recipe (kit/06-ASSETS.md, Recipes): nothing here is modelled by hand in a window, and the same
# script, layout file and set give the same file. Shapes only: no material, no colour, no light. The app draws every
# part in one plain flagged stand-in material until the Look lock gives the real ones (kit/03-METHOD.md).
#
# Room space, as src/core/CONTRACT.md: metres, the origin on the floor under the table's centre, y up, the player at +z
# looking to -z. Everything is built in room space and turned into Blender's z-up space at the end, so that the glTF
# exporter (+Y up) writes room space again.
#
# One object for each part of parts/PARTS.json, named by its id. What moves is an object of its own with its origin
# where it turns: room.fan.rotor (the hub), room.lamp (the pivot at the ceiling), room.lamp.bulb, room.lamp-chain (the
# pull handle's middle), room.beads.strand (one strand, its top), room.neon-sign.tube.
#
# Hand-made (kit/04-LOOK.md): no edge is ruler-straight. Every board, wall and rim is cut into short lengths and moved
# by a smooth noise of the place it is at, each piece is a little off its neighbours, and where the pictures show wear
# (dents in the kegs, fallen plaster) it is cut in. The noise is mathutils.noise at fixed offsets: no clock, no seed of
# the day.
import json
import math
import random
import sys

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector, noise

argv = sys.argv[sys.argv.index("--") + 1 :]
LAYOUT, OUT = argv[0], argv[1]
SET = argv[argv.index("--set") + 1] if "--set" in argv else "rough"
FULL = SET == "film"
# --light <file.png>: bake the light into that picture and give the still objects its UVs (bake_light.py).
# --light-groups lamp: bake the lamp's group only and keep the others of the picture that is there (bake_light.py).
# --lamp-lights wide: with --light-groups lamp, bake the wide light's two parts only and keep the cone's (bake_light.py).
LIGHT = argv[argv.index("--light") + 1] if "--light" in argv else None
L = json.load(open(LAYOUT))
PLACES = {p["id"]: p for p in L["places"]}
SHELL, DOOR, LAMP, FAN, BEADS, NEON, SHELF, RELIEF, BOARDS = (L[k] for k in ("shell", "door", "lamp", "fan", "beads", "neon", "shelf", "wallRelief", "floorBoards"))


def rng(name):
    """A stream of its own for each named piece: the same piece is the same every run."""
    return random.Random("room:" + name)


def noise3(p):
    """Three smooth noises of a place, as a vector. (mathutils' own noise_vector was MEASURED to give different numbers
    on different runs of Blender 5.3.0; noise.noise gives the same ones every run.)"""
    return Vector((noise.noise(p), noise.noise(p + Vector((31.7, -12.3, 7.9))), noise.noise(p + Vector((-17.1, 43.9, -28.6)))))


def offset_of(name):
    r = rng("noise:" + name)
    return Vector((r.uniform(-50, 50), r.uniform(-50, 50), r.uniform(-50, 50)))


# ---- pieces: each is a small bmesh of its own, in its own space, y up ----
def piece():
    return bmesh.new()


def cut(t, axis, low, high, n):
    """Cuts a piece into n + 1 lengths along an axis, so that it can bend."""
    for i in range(1, n + 1):
        co = [0.0, 0.0, 0.0]
        no = [0.0, 0.0, 0.0]
        co[axis] = low + (high - low) * i / (n + 1)
        no[axis] = 1.0
        bmesh.ops.bisect_plane(t, geom=t.verts[:] + t.edges[:] + t.faces[:], plane_co=co, plane_no=no, dist=1e-7)


def box(size, cuts=(0, 0, 0), bevel=0.0):
    t = piece()
    bmesh.ops.create_cube(t, size=1.0)
    bmesh.ops.scale(t, vec=Vector(size), verts=t.verts)
    if bevel > 0 and FULL:
        bmesh.ops.bevel(t, geom=t.edges[:], offset=min(bevel, min(size) * 0.3), segments=2, affect="EDGES", profile=0.5)
    for axis in range(3):
        if cuts[axis]:
            cut(t, axis, -size[axis] / 2, size[axis] / 2, cuts[axis])
    return t


def lathe(profile, segs, turn=0.0):
    """Turns a profile of (radius, y) points, bottom first, about the y axis. A radius of 0 at an end closes it."""
    t = piece()
    rings = []
    for r, y in profile:
        if r <= 1e-7:
            rings.append([t.verts.new((0, y, 0))])
        else:
            rings.append([t.verts.new((r * math.cos(turn + a * 2 * math.pi / segs), y, r * math.sin(turn + a * 2 * math.pi / segs))) for a in range(segs)])
    for i in range(len(rings) - 1):
        a, b = rings[i], rings[i + 1]
        for j in range(segs):
            k = (j + 1) % segs
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                t.faces.new((a[0], b[j], b[k]))
            elif len(b) == 1:
                t.faces.new((a[j], b[0], a[k]))
            else:
                t.faces.new((a[j], b[j], b[k], a[k]))
    for end, ring in ((0, rings[0]), (1, rings[-1])):
        if len(ring) > 1:
            t.faces.new(ring if end == 0 else ring[::-1])
    bmesh.ops.recalc_face_normals(t, faces=t.faces)
    return t


def ball(r, segs, rings, squash=1.0):
    return lathe([(r * math.sin(math.pi * i / rings), -r * squash * math.cos(math.pi * i / rings)) for i in range(rings + 1)], segs)


def tube(points, radius, sides, closed=False, caps=True):
    """A round tube along a line of points; radius may be one number or one for each point."""
    t = piece()
    pts = [Vector(p) for p in points]
    n = len(pts)
    radii = radius if isinstance(radius, (list, tuple)) else [radius] * n
    normal = None
    rings = []
    for i in range(n):
        a = pts[i - 1] if (i > 0 or closed) else pts[i]
        b = pts[(i + 1) % n] if (i < n - 1 or closed) else pts[i]
        tangent = (b - a).normalized()
        if normal is None:
            normal = tangent.orthogonal().normalized()
        normal = (normal - tangent * normal.dot(tangent)).normalized()
        side = tangent.cross(normal)
        rings.append([t.verts.new(pts[i] + (normal * math.cos(k * 2 * math.pi / sides) + side * math.sin(k * 2 * math.pi / sides)) * radii[i]) for k in range(sides)])
    for i in range(n if closed else n - 1):
        a, b = rings[i], rings[(i + 1) % n]
        for k in range(sides):
            m = (k + 1) % sides
            t.faces.new((a[k], a[m], b[m], b[k]))
    if caps and not closed:
        t.faces.new(rings[0][::-1])
        t.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(t, faces=t.faces)
    return t


def grid(w, h, nx, ny):
    """A sheet in the x-y plane facing +z, w by h, its middle at the origin."""
    t = piece()
    vs = [[t.verts.new((-w / 2 + w * i / nx, -h / 2 + h * j / ny, 0)) for i in range(nx + 1)] for j in range(ny + 1)]
    for j in range(ny):
        for i in range(nx):
            t.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
    return t


def outline(points, thick):
    """A flat shape in the x-z plane with this outline (counter-clockwise from above), `thick` high."""
    t = piece()
    top = [t.verts.new((x, thick / 2, z)) for x, z in points]
    low = [t.verts.new((x, -thick / 2, z)) for x, z in points]
    t.faces.new(top)
    t.faces.new(low[::-1])
    n = len(points)
    for i in range(n):
        k = (i + 1) % n
        t.faces.new((top[i], low[i], low[k], top[k]))
    bmesh.ops.recalc_face_normals(t, faces=t.faces)
    return t


def at(t, where=(0, 0, 0), turn=(0, 0, 0)):
    """Moves a piece to its place in room space; the turn is in degrees about x, y, z."""
    m = Matrix.Translation(Vector(where)) @ Euler([math.radians(a) for a in turn], "XYZ").to_matrix().to_4x4()
    bmesh.ops.transform(t, matrix=m, verts=t.verts)
    return t


def thumbed(t, amount, size, name, keep=None):
    """Moves every point by a smooth noise of where it is: `amount` metres at most, over about `size` metres."""
    off = offset_of(name)
    for v in t.verts:
        if keep and keep(v.co):
            continue
        v.co += noise3(v.co / size + off) * amount
    return t


# ---- the objects: one bmesh for each, filled piece by piece ----
OBJECTS = {}
ORIGINS = {}


def into(name, t, origin=None):
    """Adds a piece to the object of that name. `origin` (room space) is where the object turns; set once."""
    if name not in OBJECTS:
        OBJECTS[name] = bmesh.new()
        ORIGINS[name] = Vector(origin) if origin is not None else Vector((0, 0, 0))
    me = bpy.data.meshes.new("piece")
    t.to_mesh(me)
    t.free()
    OBJECTS[name].from_mesh(me)
    bpy.data.meshes.remove(me)


# How fine things are cut: the smaller set for the rough tier, the film set for preview and film (kit/06-ASSETS.md).
Q = dict(wall=0.04, ceil=0.12, board=0.12, round=40, keg=40, small=20, bead=(10, 6), tubeSides=10, plank=6, crate=3) if FULL else dict(wall=0.125, ceil=0.4, board=0.6, round=20, keg=14, small=10, bead=(4, 2), tubeSides=5, plank=2, crate=0)

T = SHELL["wallThick"]
X0, X1, Z0, Z1, CEIL = SHELL["xLeft"], SHELL["xRight"], SHELL["zBack"], SHELL["zOutside"], SHELL["ceiling"]
DOOR_L, DOOR_R = DOOR["x"] - DOOR["width"] / 2, DOOR["x"] + DOOR["width"] / 2


# ---- 1. the walls and the ceiling ----
def wall_sheet(name, origin, u_axis, normal, u0, u1, y0, y1, marks, cell, relief=True):
    """One wall's inner face: a sheet from u0 to u1 along u_axis and y0 to y1 up, facing `normal`, bellied and marked."""
    w, h = u1 - u0, y1 - y0
    nx, ny = max(1, round(w / cell)), max(1, round(h / cell))
    t = grid(w, h, nx, ny)
    u_dir, n_dir = Vector(u_axis), Vector(normal)
    belly_off, fine_off, line_off, edge_off = offset_of("belly"), offset_of("fine"), offset_of("line"), offset_of("edge:" + name)
    for v in t.verts:
        u, y = u0 + w / 2 + v.co.x, y0 + h / 2 + v.co.y
        p = Vector(origin) + u_dir * u + Vector((0, y, 0))
        d = 0.0
        if relief:
            # No wall is flat: a slow belly, and a fine unevenness of the trowel. The belly only ever lies behind the
            # wall's own plane, so that what hangs on the wall never sinks into it and the solid wall is never inside the room's air.
            d += -RELIEF["belly"] * (0.5 + 0.5 * noise.noise(p * 0.9 + belly_off)) + RELIEF["belly"] * 0.1 * noise.noise(p * 7.0 + fine_off)
            # The lower coat stands a little proud of the upper; the line between them wanders.
            line = RELIEF["twoToneY"] + RELIEF["twoToneWander"] * noise.noise(p * 2.2 + line_off)
            if y < line:
                d += RELIEF["twoToneStep"]
            # Where the plaster has fallen: a patch with a ragged edge, lying under the paint.
            for m in marks:
                du, dy = u - m["along"], (y - m["y"]) * 1.25
                reach = m["across"] / 2 * (1 + 0.45 * noise.noise(Vector((du * 9, dy * 9, 0)) + edge_off))
                dist = math.hypot(du, dy)
                if dist < reach:
                    d -= m["deep"] * min(1.0, (reach - dist) / 0.012)
        v.co = p + n_dir * d
    # The sheet was made facing +z in its own space; where that came out as the wall's far side, turn it to face the room.
    if u_dir.cross(Vector((0, 1, 0))).dot(n_dir) < 0:
        bmesh.ops.reverse_faces(t, faces=t.faces)
    t.normal_update()
    into("room.walls", t)


def build_walls():
    over = 0.03  # walls run on a little past each corner, so that no gap opens where two bellied walls meet
    marks = lambda wall: [m for m in RELIEF["marks"] if m["wall"] == wall]
    cell = Q["wall"]
    wall_sheet("wall.left", (X0, 0, 0), (0, 0, 1), (1, 0, 0), Z0 - over, Z1 + over, 0, CEIL, marks("wall.left"), cell)
    wall_sheet("wall.right", (X1, 0, 0), (0, 0, 1), (-1, 0, 0), Z0 - over, Z1 + over, 0, CEIL, marks("wall.right"), cell)
    wall_sheet("wall.outside", (0, 0, Z1), (1, 0, 0), (0, 0, -1), X0 - over, X1 + over, 0, CEIL, [], cell)
    wall_sheet("wall.back.left", (0, 0, Z0), (1, 0, 0), (0, 0, 1), X0 - over, DOOR_L, 0, CEIL, marks("wall.back.left"), cell)
    wall_sheet("wall.back.right", (0, 0, Z0), (1, 0, 0), (0, 0, 1), DOOR_R, X1 + over, 0, CEIL, marks("wall.back.right"), cell)
    wall_sheet("wall.back.lintel", (0, 0, Z0), (1, 0, 0), (0, 0, 1), DOOR_L, DOOR_R, DOOR["height"], CEIL, [], cell)
    # The ceiling, facing down.
    w, d = X1 - X0 + 2 * over, Z1 - Z0 + 2 * over
    t = grid(w, d, max(1, round(w / Q["ceil"])), max(1, round(d / Q["ceil"])))
    at(t, ((X0 + X1) / 2, CEIL, (Z0 + Z1) / 2), (90, 0, 0))
    thumbed(t, RELIEF["belly"], 1.1, "ceiling", keep=None)
    into("room.walls", t)
    # The alcove behind the beads: two sides, a back and a top, in the wall's thickness and beyond.
    za, zb = Z0, Z0 - T - DOOR["alcoveDepth"]
    c2 = max(cell, 0.08)
    ah, ar, zw = DOOR["alcoveHigh"], DOOR_R + DOOR["alcoveWiderRight"], Z0 - T
    # The doorway through the wall's thickness: its two sides and its top.
    wall_sheet("doorway.left", (DOOR_L, 0, 0), (0, 0, 1), (1, 0, 0), zw, za, 0, DOOR["height"], [], c2)
    wall_sheet("doorway.right", (DOOR_R, 0, 0), (0, 0, 1), (-1, 0, 0), zw, za, 0, DOOR["height"], [], c2)
    t = grid(DOOR["width"] + 0.04, T, 3, 1)
    at(t, (DOOR["x"], DOOR["height"], (za + zw) / 2), (90, 0, 0))
    into("room.walls", t)
    # Behind the wall: the alcove, wider than the door to the right, a little higher than the door's head.
    wall_sheet("alcove.left", (DOOR_L, 0, 0), (0, 0, 1), (1, 0, 0), zb, zw, 0, ah, [], c2)
    wall_sheet("alcove.right", (ar, 0, 0), (0, 0, 1), (-1, 0, 0), zb, zw, 0, ah, [], c2)
    wall_sheet("alcove.back", (0, 0, zb), (1, 0, 0), (0, 0, 1), DOOR_L - 0.03, ar + 0.03, 0, ah, [], c2)
    wall_sheet("alcove.front", (0, 0, zw), (1, 0, 0), (0, 0, -1), DOOR_R, ar + 0.03, 0, ah, [], c2)
    wall_sheet("alcove.over", (0, 0, zw), (1, 0, 0), (0, 0, -1), DOOR_L - 0.03, DOOR_R, DOOR["height"], ah, [], c2)
    t = grid(ar - DOOR_L + 0.06, zw - zb, 4, 3)
    at(t, ((DOOR_L + ar) / 2, ah, (zw + zb) / 2), (90, 0, 0))
    into("room.walls", t)
    # The baseboard: lengths of board along the foot of each wall, none quite in line with the next.
    high = RELIEF["baseboardHigh"]
    r = rng("baseboard")

    def run(x_a, z_a, x_b, z_b, turn_y):
        long = math.hypot(x_b - x_a, z_b - z_a)
        done = 0.0
        while done < long - 0.05:
            piece_long = min(long - done, r.uniform(0.9, 1.7))
            f = (done + piece_long / 2) / long
            t = box((piece_long - 0.004, high + r.uniform(-0.004, 0.004), 0.016), (max(1, round(piece_long / (0.12 if FULL else 0.5))), 0, 0), 0.004)
            at(t, (x_a + (x_b - x_a) * f, high / 2, z_a + (z_b - z_a) * f), (r.uniform(-0.4, 0.4), turn_y + r.uniform(-0.3, 0.3), r.uniform(-0.25, 0.25)))
            thumbed(t, 0.003, 0.35, "baseboard")
            into("room.walls", t)
            done += piece_long

    b = 0.012
    run(X0 + b, Z0, X0 + b, Z1, 90)
    run(X1 - b, Z0, X1 - b, Z1, 90)
    run(X0, Z1 - b, X1, Z1 - b, 0)
    run(X0, Z0 + b, DOOR_L - DOOR["frame"], Z0 + b, 0)
    run(DOOR_R + DOOR["frame"], Z0 + b, X1, Z0 + b, 0)


# ---- 2. the floor ----
def build_floor():
    r = rng("floor")
    gap, thick = BOARDS["gap"], BOARDS["thick"]
    x = X0 - 0.02
    while x < X1 + 0.02:
        wide = min(r.uniform(*BOARDS["wide"]), X1 + 0.03 - x)
        mid = x + wide / 2
        # A row runs from the outside wall to the back wall, and on into the alcove where the door is.
        z_end = Z0 - T - DOOR["alcoveDepth"] if DOOR_L - 0.05 < mid < DOOR_R + DOOR["alcoveWiderRight"] + 0.05 else Z0 - 0.02
        z = Z1 + 0.02
        while z > z_end + 0.02:
            long = min(r.uniform(*BOARDS["long"]), z - z_end)
            t = box((wide - gap, thick, long - gap), (0, 0, max(1, round(long / Q["board"]))), 0.002)
            # The boards lie a little under the plane loose things rest on (y 0), so that the highest corner of the most
            # tilted board is no more than two millimetres above it.
            at(t, (mid, -thick / 2 - 0.003 + r.uniform(-1, 1) * BOARDS["step"], z - long / 2), (r.uniform(-0.08, 0.08), r.uniform(-0.12, 0.12), r.uniform(-0.25, 0.25)))
            # Worn and cupped: the top moves a little, the board's line bends a little.
            thumbed(t, 0.0025, 0.3, "floor")
            into("room.floor", t)
            z -= long
        x += wide
    # Under the boards: what is seen down the open joints.
    w, d = X1 - X0 + 0.1, Z1 - (Z0 - T - DOOR["alcoveDepth"]) + 0.1
    t = grid(w, d, 1, 1)
    at(t, ((X0 + X1) / 2, -thick * 0.8, (Z1 + Z0 - T - DOOR["alcoveDepth"]) / 2), (-90, 0, 0))
    into("room.floor", t)


# ---- 3. the door's frame ----
def build_door():
    r = rng("door")
    for pid in ("door.jamb.left", "door.jamb.right", "door.head"):
        p = PLACES[pid]
        size = p["size"]
        long_axis = 1 if size[1] > size[0] else 0
        cuts = [0, 0, 0]
        cuts[long_axis] = max(2, round(size[long_axis] / (0.08 if FULL else 0.35)))
        t = box(size, cuts, 0.007)
        at(t, p["at"], (r.uniform(-0.3, 0.3), 0, r.uniform(-0.35, 0.35)))
        thumbed(t, 0.004, 0.3, pid)
        into("room.door", t)
        # The stop inside the frame: a thinner strip set back, as a real frame has.
        stop = list(size)
        stop[1 - long_axis] *= 0.45
        stop[2] = 0.03
        t = box(stop, cuts, 0.004)
        shift = [0, 0, -0.045]
        if pid == "door.jamb.left":
            shift[0] = size[0] * 0.275
        elif pid == "door.jamb.right":
            shift[0] = -size[0] * 0.275
        else:
            shift[1] = -size[1] * 0.275
        at(t, [p["at"][i] + shift[i] for i in range(3)])
        thumbed(t, 0.003, 0.3, pid + ".stop")
        into("room.door", t)
    # The sill under the beads.
    t = box((DOOR["width"], 0.018, T + 0.04), (4 if FULL else 2, 0, 0), 0.004)
    at(t, (DOOR["x"], 0.006, Z0 - T / 2))
    thumbed(t, 0.003, 0.3, "door.sill")
    into("room.door", t)


# ---- 4. the kegs ----
def build_kegs():
    for pid, p in PLACES.items():
        if not pid.startswith("kegs."):
            continue
        r = rng(pid)
        rad, h = p["size"][0] / 2, p["size"][1]
        b, top = -h / 2, h / 2
        rib = 0.012
        prof = [(0, b + 0.022), (rad * 0.84, b + 0.022), (rad * 0.9, b + 0.002), (rad * 0.975, b), (rad * 0.985, b + 0.012), (rad * 0.985, b + 0.05), (rad * 0.94, b + 0.062)]
        for mid in (-h / 6, h / 6):
            prof += [(rad * 0.955, mid - rib * 2.2), (rad * 1.0, mid - rib), (rad * 1.0, mid + rib), (rad * 0.955, mid + rib * 2.2)]
        prof += [(rad * 0.94, top - 0.062), (rad * 0.985, top - 0.05), (rad * 0.985, top - 0.012), (rad * 0.975, top), (rad * 0.9, top - 0.002), (rad * 0.84, top - 0.03), (rad * 0.2, top - 0.034), (rad * 0.2, top - 0.012), (rad * 0.11, top - 0.006), (0, top - 0.006)]
        t = lathe(prof, Q["keg"], r.uniform(0, 6.28))
        # Dents: a keg that has been dropped and rolled.
        for _ in range(r.randint(2, 4)):
            a, y, reach, deep = r.uniform(0, 6.28), r.uniform(b + 0.1, top - 0.1), r.uniform(0.05, 0.1), r.uniform(0.006, 0.02)
            c = Vector((rad * math.cos(a), y, rad * math.sin(a)))
            for v in t.verts:
                d = (v.co - c).length
                if d < reach and v.co.xz.length > rad * 0.5:
                    f = (1 - d / reach) ** 2
                    pull = Vector((v.co.x, 0, v.co.z)).normalized() * deep * f
                    v.co -= pull
        at(t, p["at"], (r.uniform(-0.5, 0.5), 0, r.uniform(-0.5, 0.5)))
        thumbed(t, 0.003, 0.25, pid)
        # M196 3(b): match main's keg rib (+8.5 mm), chime (+6 mm), and waist (-3 mm) relief in the built model itself.
        cx, cy, cz = p["at"]
        y_bot = cy - h / 2

        def _smooth(e0, e1, val):
            tt = max(0.0, min(1.0, (val - e0) / (e1 - e0)))
            return tt * tt * (3.0 - 2.0 * tt)

        for v in t.verts:
            dx, dz = v.co.x - cx, v.co.z - cz
            r_xz = math.hypot(dx, dz)
            if r_xz > 0.04:
                hv = max(0.0, min(1.0, (v.co.y - y_bot) / h))
                rib1 = math.exp(-((hv - 0.333) / 0.028) ** 2)
                rib2 = math.exp(-((hv - 0.667) / 0.028) ** 2)
                chime_top = _smooth(0.89, 0.96, hv)
                chime_bot = _smooth(0.11, 0.04, hv)
                waist = math.exp(-((hv - 0.12) / 0.026) ** 2) + math.exp(-((hv - 0.88) / 0.026) ** 2)
                dr = 0.0085 * (rib1 + rib2) + 0.006 * (chime_top + chime_bot) - 0.003 * waist
                mul = (r_xz + dr) / r_xz
                v.co.x = cx + dx * mul
                v.co.z = cz + dz * mul
        into("room.kegs", t)


# ---- 5. the crates ----
def build_crates():
    for pid, p in PLACES.items():
        if not pid.startswith("crates."):
            continue
        r = rng(pid)
        s, h = p["size"][0], p["size"][1]
        cx, cy, cz = p["at"]
        yaw = r.uniform(-2.5, 2.5)
        spin = Matrix.Translation(Vector((cx, cy, cz))) @ Euler((0, math.radians(yaw), 0)).to_matrix().to_4x4()
        slats = 5 if FULL else 3
        batten, slat_thick, batten_thick = 0.07, 0.014, 0.018

        def add(t, where, turn, name):
            at(t, where, turn)
            thumbed(t, 0.003, 0.22, pid + name)
            bmesh.ops.transform(t, matrix=spin, verts=t.verts)
            into("room.crates", t)

        jit = lambda a: r.uniform(-a, a)
        for side in range(4):
            face_turn = side * 90
            m = Euler((0, math.radians(face_turn), 0)).to_matrix()
            out = s / 2
            # The slats, set back behind the battens, with open joints.
            slat_high = (h - 0.01) / slats
            for i in range(slats):
                long = s - 2 * batten_thick + jit(0.006)
                t = box((long, slat_high - 0.008 + jit(0.003), slat_thick + jit(0.0015)), (Q["crate"], 0, 0), 0.003)
                local = Vector((jit(0.004), -h / 2 + 0.005 + slat_high * (i + 0.5), out - batten_thick - slat_thick / 2))
                add(t, m @ local, (jit(0.3), face_turn, jit(0.7)), ".slat")
            # The battens that hold them, one at each edge of the face.
            for edge in (-1, 1):
                t = box((batten + jit(0.005), h + jit(0.006), batten_thick + jit(0.002)), (0, Q["crate"], 0), 0.004)
                local = Vector((edge * (s / 2 - batten / 2), jit(0.003), out - batten_thick / 2))
                add(t, m @ local, (jit(0.3), face_turn, jit(0.6)), ".batten")
        # The lid: boards across, two battens over their ends.
        boards = 5 if FULL else 3
        for i in range(boards):
            wide = (s - 0.01) / boards
            t = box((wide - 0.006 + jit(0.003), slat_thick, s + jit(0.008)), (0, 0, Q["crate"]), 0.003)
            add(t, (-s / 2 + 0.005 + wide * (i + 0.5), h / 2 - batten_thick - slat_thick / 2 + jit(0.0015), jit(0.004)), (jit(0.4), jit(0.6), jit(0.3)), ".lid")
        for edge in (-1, 1):
            t = box((s + jit(0.006), batten_thick, batten + jit(0.005)), (Q["crate"], 0, 0), 0.004)
            add(t, (jit(0.003), h / 2 - batten_thick / 2, edge * (s / 2 - batten / 2)), (jit(0.3), jit(0.5), jit(0.3)), ".lidbatten")
        # What is seen between the slats: the dark inside.
        t = box((s - 0.075, h - 0.06, s - 0.075))
        add(t, (0, -0.005, 0), (0, 0, 0), ".inside")


# ---- 6. the shelf, its brackets and its six bottles ----
BOTTLES = [
    # V3, from the back wall's end of the shelf to the player's end: each a different shape. (radius, height) as shares.
    dict(name="short clear, capped", h=0.78, sides=None, prof=[(0.9, 0.0), (1.0, 0.03), (1.0, 0.55), (0.75, 0.68), (0.34, 0.78), (0.32, 0.9), (0.4, 0.91), (0.4, 1.0)]),
    dict(name="tall clear, capped", h=1.0, sides=None, prof=[(0.8, 0.0), (0.86, 0.02), (0.86, 0.52), (0.6, 0.66), (0.3, 0.76), (0.27, 0.93), (0.36, 0.94), (0.36, 1.0)]),
    dict(name="round blue flask, corked", h=0.82, sides=None, prof=[(0.6, 0.0), (0.95, 0.08), (1.1, 0.3), (0.98, 0.52), (0.5, 0.68), (0.3, 0.74), (0.28, 0.9), (0.36, 0.91), (0.36, 0.94), (0.24, 0.95), (0.24, 1.0)]),
    dict(name="square green, corked", h=0.9, sides=4, prof=[(1.1, 0.0), (1.22, 0.03), (1.22, 0.6), (0.9, 0.7), (0.34, 0.78), (0.3, 0.9), (0.4, 0.91), (0.4, 0.94), (0.26, 0.95), (0.26, 1.0)]),
    dict(name="squat amber, black cap", h=0.84, sides=None, prof=[(0.95, 0.0), (1.08, 0.04), (1.08, 0.5), (0.9, 0.62), (0.4, 0.74), (0.34, 0.86), (0.44, 0.87), (0.44, 1.0)]),
    dict(name="tall clear with a long neck", h=1.08, sides=None, prof=[(0.82, 0.0), (0.9, 0.03), (0.9, 0.45), (0.7, 0.55), (0.3, 0.68), (0.24, 0.95), (0.32, 0.96), (0.32, 1.0)]),
]


def build_shelf():
    r = rng("shelf")
    p = PLACES["shelf.board"]
    t = box(p["size"], (0, 0, 10 if FULL else 3), 0.004)
    at(t, p["at"], (0, 0, r.uniform(-0.4, 0.4)))
    thumbed(t, 0.004, 0.3, "shelf.board")
    into("room.shelf", t)
    for pid in ("shelf.bracket.1", "shelf.bracket.2"):
        b = PLACES[pid]
        reach, drop, thick = b["size"][0], b["size"][1], b["size"][2]
        x_wall, y_top, z = b["at"][0] - reach / 2, b["at"][1] + drop / 2, b["at"][2]
        bar = 0.022
        for size, where, turn in (
            ((bar, drop + 0.04, thick), (x_wall + bar / 2, y_top - drop / 2 - 0.02, z), 0),
            ((reach, bar, thick), (x_wall + reach / 2, y_top - bar / 2, z), 0),
            ((math.hypot(reach, drop) * 0.86, bar * 0.8, thick * 0.8), (x_wall + reach * 0.45, y_top - drop * 0.5, z), math.degrees(math.atan2(drop, reach))),
        ):
            t = box(size, (1, 1, 0), 0.003)
            at(t, where, (0, r.uniform(-1, 1), turn + r.uniform(-1, 1)))
            thumbed(t, 0.002, 0.1, pid)
            into("room.shelf", t)
    bottles = [PLACES[k] for k in sorted(k for k in PLACES if k.startswith("shelf.bottle."))]
    for i, b in enumerate(bottles):
        kind = BOTTLES[i % len(BOTTLES)]
        rad, high = b["size"][0] / 2, b["size"][1] * kind["h"]
        foot = b["at"][1] - b["size"][1] / 2
        prof = [(0, 0.0)] + [(rad * rr, high * yy) for rr, yy in kind["prof"]] + [(0, high)]
        t = lathe(prof, kind["sides"] or Q["small"], r.uniform(0, 1.5) if not kind["sides"] else math.pi / 4)
        at(t, (b["at"][0] + r.uniform(-0.015, 0.02), foot, b["at"][2] + r.uniform(-0.012, 0.012)), (r.uniform(-0.6, 0.6), r.uniform(-25, 25), r.uniform(-0.6, 0.6)))
        thumbed(t, 0.0012, 0.08, b["id"])
        into("room.shelf", t)


# ---- 7, 8. the lamp, its bulb and its pull chain ----
def chain_links(top, low, link_long, wire, sides, name):
    """Oval links from `top` down to `low`, each turned a quarter to the last, hanging a little out of true."""
    r = rng(name)
    pieces = []
    n = max(1, round((top - low) / (link_long * 0.72)))
    step = (top - low) / n
    for i in range(n):
        y = top - step * (i + 0.5)
        half, wide = link_long / 2, link_long * 0.3
        k = 10 if FULL else 6
        pts = []
        for j in range(k):
            a = j * 2 * math.pi / k
            pts.append((wide * math.cos(a), half * math.sin(a), 0))
        t = tube(pts, wire, sides, closed=True)
        at(t, (r.uniform(-0.001, 0.001), y, r.uniform(-0.001, 0.001)), (r.uniform(-6, 6), (90 if i % 2 else 0) + r.uniform(-12, 12), r.uniform(-6, 6)))
        pieces.append(t)
    return pieces


def build_lamp():
    pivot = Vector(LAMP["pivot"])
    rim = LAMP["rimY"] - pivot.y
    top = rim + LAMP["shadeHigh"]
    R = LAMP["shadeAcross"] / 2
    r = rng("lamp")
    # The chain it hangs by, from the ceiling to the shade's neck. (In its own space: the pivot is the origin.)
    for t in chain_links(0.0, top + 0.035, 0.034, 0.0032, 6 if FULL else 3, "lamp.chain"):
        into("room.lamp", t, pivot)
    # The enamel shade: a deep bowl with steep sides, a fat rolled rim and a neck (V1), a thin shell with an inside.
    wall = 0.003
    H = LAMP["shadeHigh"]
    prof = [
        (R - 0.007, rim + 0.007), (R + 0.003, rim - 0.003), (R + 0.011, rim + 0.004), (R + 0.006, rim + 0.014),
        (R * 0.985, rim + H * 0.22), (R * 0.94, rim + H * 0.46), (R * 0.85, rim + H * 0.7), (R * 0.7, rim + H * 0.9), (R * 0.52, top),
        (0.06, top + 0.004), (0.052, top + 0.008), (0.05, top + 0.028), (0.03, top + 0.036), (0, top + 0.036),
    ]
    inner = [(0, top - 0.004), (R * 0.5, top - wall), (R * 0.7 - wall, rim + H * 0.9 - wall), (R * 0.85 - wall, rim + H * 0.7), (R * 0.94 - wall, rim + H * 0.46), (R * 0.985 - wall, rim + H * 0.22)]
    # One closed line: down the inside from the top, round the rim, up the outside to the neck's cap.
    outer_up = prof[:-1]  # from the rim up to the neck's cap
    shell_line = inner + outer_up[0:1]  # inside, from the top down to the rim
    full_line = shell_line + outer_up[1:] + [(0, top + 0.036)]
    t = lathe(full_line, Q["round"] + 4, 0.3)
    # A rim that has been knocked: two dents, and no true circle anywhere.
    for a0, reach, deep in ((r.uniform(0, 6.28), 0.09, 0.012), (r.uniform(0, 6.28), 0.06, 0.008)):
        c = Vector((R * math.cos(a0), rim, R * math.sin(a0)))
        for v in t.verts:
            d = (v.co - c).length
            if d < reach:
                f = (1 - d / reach) ** 2
                v.co -= Vector((v.co.x, 0, v.co.z)).normalized() * deep * f
                v.co.y += deep * 0.4 * f
    thumbed(t, 0.003, 0.2, "lamp.shade")
    into("room.lamp", t, pivot)
    # The bulb: glass and its brass foot, an object of its own (it is the one thing in the room that gives light).
    by = rim + LAMP["bulbAboveRim"]
    t = lathe([(0, by - 0.034), (0.02, by - 0.028), (0.031, by - 0.012), (0.033, by + 0.004), (0.026, by + 0.024), (0.015, by + 0.04), (0.014, by + 0.07), (0, by + 0.07)], Q["small"] + 2)
    into("room.lamp.bulb", t, pivot)
    # The pull chain: a ball chain with a small turned handle. Its origin is the handle's middle; it rises from there
    # to the socket, longer than it hangs so that the extra is up inside the shade when it is pulled.
    pull = LAMP["pull"]
    origin = Vector((pull["x"], LAMP["rimY"] - pull["below"], pull["z"]))
    rr = rng("lamp.pull")
    hh = pull["handleHigh"]
    y, i = hh / 2 + 0.004, 0
    while y < pull["below"] + 0.14:
        t = ball(0.0032, Q["bead"][0], Q["bead"][1])
        at(t, (rr.uniform(-0.0006, 0.0006), y, rr.uniform(-0.0006, 0.0006)))
        into("room.lamp-chain", t, origin)
        y += 0.0085
        i += 1
    t = lathe([(0, -hh / 2), (0.006, -hh / 2 + 0.002), (0.0105, -hh * 0.2), (0.0095, hh * 0.1), (0.005, hh * 0.32), (0.006, hh * 0.4), (0.004, hh / 2), (0, hh / 2)], Q["small"])
    thumbed(t, 0.0008, 0.03, "lamp.handle")
    into("room.lamp-chain", t, origin)


# ---- 9. the fan ----
def build_fan():
    hub = Vector(FAN["hub"])
    r = rng("fan")
    # What stands still: the cup at the ceiling and the rod.
    drop = CEIL - hub.y
    t = lathe([(0, 0), (0.07, 0), (0.075, -0.012), (0.05, -0.05), (0.022, -0.06), (0, -0.06)][::-1], Q["small"] + 4)
    at(t, (hub.x, CEIL, hub.z))
    into("room.fan", t)
    t = tube([(0, -0.05, 0), (0.002, -drop * 0.5, 0.001), (0, -drop + 0.07, 0)], 0.011, 8 if FULL else 5)
    at(t, (hub.x, CEIL, hub.z))
    into("room.fan", t)
    # What turns: the motor's housing, four irons and four blades. Its origin is the hub.
    t = lathe([(0, -0.07), (0.05, -0.068), (0.085, -0.05), (0.1, -0.02), (0.102, 0.02), (0.09, 0.05), (0.04, 0.066), (0.03, 0.08), (0, 0.08)], Q["round"])
    thumbed(t, 0.002, 0.1, "fan.motor")
    into("room.fan.rotor", t, hub)
    reach = FAN["across"] / 2
    for i in range(FAN["blades"]):
        turn = i * 360 / FAN["blades"]
        m = Euler((0, math.radians(-turn), 0)).to_matrix()
        # The blade that wobbles hangs low: the one that ticks as it comes round.
        dip = math.degrees(FAN["wobble"]) if i == 0 else r.uniform(0.2, 0.9)
        iron = box((0.11, 0.006, 0.035), (1, 0, 0))
        at(iron, m @ Vector((0.14, -0.03, 0)), (0, -turn, -dip))
        into("room.fan.rotor", iron, hub)
        # A paddle: narrow at the iron, wide and round at the tip, pitched and drooping.
        root, tip = 0.19, reach
        n = 6 if FULL else 3
        pts = [(root + (tip - 0.07 - root) * k / n, -(0.052 + 0.024 * k / n)) for k in range(n + 1)]
        arc = 8 if FULL else 4
        pts += [(tip - 0.07 + 0.07 * math.sin(math.pi * k / arc), -0.076 * math.cos(math.pi * k / arc)) for k in range(1, arc)]
        pts += [(x, -z) for x, z in pts[n::-1]]
        blade = outline(pts[::-1], 0.008)
        cut(blade, 0, root, tip, 3 if FULL else 1)
        for v in blade.verts:
            # The droop grows toward the tip.
            v.co.y -= 0.02 * ((v.co.x - root) / (tip - root)) ** 2
        at(blade, (0, -0.034, 0), (9 + r.uniform(-1.5, 1.5), 0, 0))
        bmesh.ops.transform(blade, matrix=(Euler((0, math.radians(-turn), 0)).to_matrix() @ Euler((0, 0, math.radians(-dip))).to_matrix()).to_4x4(), verts=blade.verts)
        thumbed(blade, 0.002, 0.2, "fan.blade")
        into("room.fan.rotor", blade, hub)


# ---- 10. one strand of the bead curtain ----
def build_beads():
    r = rng("beads")
    long = DOOR["height"] * 0.99
    t = tube([(0, 0.05, 0), (0, -long, 0)], 0.0012, 3, caps=False)
    into("room.beads.strand", t, (0, 0, 0))
    y = -0.02
    while y > -long:
        kind = r.random()
        if kind < 0.7:
            rad, squash = r.uniform(0.0065, 0.0085), r.uniform(0.9, 1.1)
        else:
            rad, squash = r.uniform(0.005, 0.006), r.uniform(1.8, 2.6)  # a long bead between the round ones
        t = ball(rad, Q["bead"][0], Q["bead"][1], squash)
        at(t, (r.uniform(-0.0008, 0.0008), y - rad * squash, r.uniform(-0.0008, 0.0008)), (0, r.uniform(0, 90), 0))
        into("room.beads.strand", t)
        y -= rad * squash * 2 + r.uniform(0.012, 0.03)


# ---- 11. the neon: a tube bent to a rounded box, on stand-offs ----
def build_neon():
    cx, cy, cz = NEON["at"]
    w, h = NEON["size"][0], NEON["size"][1]
    rad = NEON["size"][2] / 2 * 0.75
    corner = h * 0.42
    per = 8 if FULL else 3
    pts = []
    r = rng("neon")
    # Start at the lower left, where the two ends turn back to the wall, and go round.
    corners = [(w / 2 - corner, -h / 2 + corner, -90), (w / 2 - corner, h / 2 - corner, 0), (-w / 2 + corner, h / 2 - corner, 90), (-w / 2 + corner, -h / 2 + corner, 180)]
    pts.append((-w * 0.08, -h / 2, -0.03))
    pts.append((-w * 0.08, -h / 2, 0))
    for ccx, ccy, a0 in corners:
        for k in range(per + 1):
            a = math.radians(a0 + 90 * k / per)
            pts.append((ccx + corner * math.cos(a), ccy + corner * math.sin(a), 0))
    pts.append((-w * 0.16, -h / 2, 0))
    pts.append((-w * 0.16, -h / 2, -0.03))
    # Bent by hand over a flame: the line wanders a little.
    off = offset_of("neon")
    pts = [Vector(p) + noise3(Vector(p) * 6 + off) * 0.004 for p in pts]
    t = tube(pts, rad, Q["tubeSides"])
    at(t, (cx, cy, cz + 0.012))
    into("room.neon-sign.tube", t)
    for sx, sy in ((-w * 0.3, h / 2), (w * 0.3, h / 2), (w * 0.3, -h / 2), (w / 2, 0), (-w / 2, 0)):
        t = lathe([(0, 0), (0.007, 0), (0.005, 0.03), (0.009, 0.032), (0.009, 0.04), (0, 0.04)], 6)
        at(t, (cx + sx, cy + sy, cz - 0.03 + r.uniform(-0.002, 0.002)), (90, 0, 0))
        into("room.neon-sign", t)


# ---- 12 to 15. the dartboard, the radio, the phone, the calendar ----
def build_dartboard():
    p = PLACES["dartboard"]
    R, thick = p["size"][0] / 2, p["size"][2]
    r = rng("dartboard")
    f, b = thick / 2, -thick / 2
    t = lathe([(0, b), (R, b), (R, f * 0.3), (R * 0.985, f * 0.75), (R * 0.77, f * 0.75), (R * 0.755, f), (0, f)], Q["round"] + 4)
    pieces = [t]
    rings = (0.755, 0.71, 0.47, 0.43, 0.07, 0.03) if FULL else (0.755, 0.07)
    for share in rings:
        k = Q["round"] + 4
        pieces.append(tube([(R * share * math.cos(a * 2 * math.pi / k), f + 0.001, R * share * math.sin(a * 2 * math.pi / k)) for a in range(k)], 0.0016, 4 if FULL else 3, closed=True))
    if FULL:
        for i in range(20):
            a = (i + 0.5) * 2 * math.pi / 20
            pieces.append(tube([(R * 0.07 * math.cos(a), f + 0.001, R * 0.07 * math.sin(a)), (R * 0.755 * math.cos(a), f + 0.001, R * 0.755 * math.sin(a))], 0.0012, 3))
    lean = (90 + r.uniform(1.0, 2.0), 0, r.uniform(-2.5, 2.5))
    for i, t in enumerate(pieces):
        at(t, p["at"], lean)
        if i == 0:
            thumbed(t, 0.003, 0.3, "dartboard")
    # M196 3(c): hold dartboard width exactly to its layout row (0.504 m across) after polygon chord & thumbing.
    xs = [v.co.x for t in pieces for v in t.verts]
    cur_w = max(xs) - min(xs)
    if cur_w > 0:
        sx = p["size"][0] / cur_w
        cx, cy, _ = p["at"]
        for t in pieces:
            for v in t.verts:
                v.co.x = cx + (v.co.x - cx) * sx
                v.co.y = cy + (v.co.y - cy) * sx
    for t in pieces:
        into("room.dartboard", t)


def build_radio():
    p = PLACES["radio"]
    w, h, d = p["size"]
    spin = Matrix.Translation(Vector(p["at"]))

    def add(t, name):
        thumbed(t, 0.0012, 0.1, "radio" + name)
        bmesh.ops.transform(t, matrix=spin, verts=t.verts)
        into("room.radio", t)

    # V1 approved form (M173 / M188): upright (yaw 0), clean flat front face, no top handle.
    add(box((w, h, d), (3, 1, 0), 0.008), ".case")
    # The aerial, pulled out from top-right and leaning up-left as main draws it (M196 3(a)): 0.391 m along (-0.7243, 0.6806, -0.11).
    long = 0.391
    foot = Vector((w / 2 - 0.016, h / 2, -0.012))
    lean = Vector((-0.7243, 0.6806, -0.11)).normalized()
    pts = [foot + lean * long * s for s in (0, 0.34, 0.35, 0.68, 0.69, 1.0)]
    add(tube(pts, [0.0030, 0.0030, 0.0022, 0.0022, 0.0015, 0.0015], 5 if FULL else 3), ".aerial")


def build_phone():
    p = PLACES["phone"]
    w, h, d = p["size"]
    r = rng("phone")

    def add(t, name, amount=0.0012):
        thumbed(t, amount, 0.08, "phone" + name)
        into("room.phone", t)

    c = Vector(p["at"])
    add(at(box((w, h, d), (1, 2, 0), 0.012), c, (0, 0, r.uniform(-1.5, 1.5))), ".body")
    # The keys' plate on the right, the handset hung in its cradle on the left.
    add(at(box((w * 0.46, h * 0.5, 0.008), (0, 0, 0), 0.003), c + Vector((w * 0.2, -h * 0.08, d / 2 + 0.003))), ".plate")
    if FULL:
        for row in range(4):
            for col in range(3):
                add(at(box((w * 0.1, h * 0.075, 0.006), (0, 0, 0), 0.002), c + Vector((w * 0.2 + (col - 1) * w * 0.14, -h * 0.08 + (1.5 - row) * h * 0.11, d / 2 + 0.008))), ".key", 0.0004)
    hx = c.x - w * 0.27
    hz = c.z + d / 2 + 0.022
    add(tube([(hx, c.y + h * 0.36, hz), (hx + 0.003, c.y, hz + 0.006), (hx, c.y - h * 0.36, hz)], 0.013, 8 if FULL else 5), ".handset")
    for sy in (-1, 1):
        add(at(lathe([(0, 0), (0.021, 0), (0.023, 0.014), (0.016, 0.03), (0, 0.03)], Q["small"]), (hx, c.y + sy * h * 0.36, hz - 0.03), (90, 0, 0)), ".cup")
    # The coiled cord: from the handset's foot down in a loop and back up to the body.
    cord = PLACES["phone.cord"]
    low = cord["at"][1] - cord["size"][1] / 2
    start, end = Vector((hx, c.y - h * 0.42, hz)), Vector((c.x + w * 0.1, c.y - h / 2, c.z + d * 0.5))
    turns = 26 if FULL else 12
    per = 8 if FULL else 5
    pts = []
    n = turns * per
    for i in range(n + 1):
        s = i / n
        # The line the coil follows: a hanging loop.
        mid = start.lerp(end, s)
        mid.y = start.y + (end.y - start.y) * s - (start.y - low) * math.sin(math.pi * s) ** 0.8 * 0.92
        mid.z += 0.012 * math.sin(math.pi * s)
        a = i * 2 * math.pi / per
        pts.append(mid + Vector((0.0075 * math.cos(a), 0, 0.0075 * math.sin(a))))
    add(tube(pts, 0.0022, 4 if FULL else 3), ".cord", 0.0)


def build_calendar():
    p = PLACES["calendar"]
    h, w = p["size"][1], p["size"][2]
    x, y, z = p["at"]
    r = rng("calendar")
    tilt = r.uniform(-2.5, 2.5)
    # The picture's card above, the month's sheets below it, curling off the wall toward the foot.
    nx, ny = (10, 14) if FULL else (3, 5)
    off = offset_of("calendar")
    for part, y0, y1, lift in (("card", 0.02, 0.48, 0.004), ("sheets", 0.48, 1.0, 0.007)):
        t = grid(w, h * (y1 - y0), nx, ny)
        for v in t.verts:
            down = (h * (y1 - y0) / 2 - v.co.y) / (h * (y1 - y0))  # 0 at this piece's top, 1 at its foot
            side = v.co.x / (w / 2)
            curl = 0.022 * down**2 * (1 + 0.5 * side) if part == "sheets" else 0.004 * down
            v.co.z = 0.004 + lift + curl + 0.002 * noise.noise(Vector((v.co.x * 8, v.co.y * 8, 0)) + off)
        yc = y + h / 2 - h * (y0 + y1) / 2
        # A sheet in x-y facing +z: turn it to hang on the left wall facing +x, with z as its width.
        at(t, (0, 0, 0), (0, 0, tilt))
        at(t, (x, yc, z), (0, 90, 0))
        into("room.calendar", t)
    t = lathe([(0, 0), (0.004, 0), (0.004, 0.012), (0.007, 0.013), (0, 0.015)], 6)
    at(t, (x, y + h / 2 - 0.012, z), (0, 0, -90))
    into("room.calendar", t)


# ---- make them, turn them into Blender's space, write the file ----
for step in (build_walls, build_floor, build_door, build_kegs, build_crates, build_shelf, build_lamp, build_fan, build_beads, build_neon, build_dartboard, build_radio, build_phone, build_calendar):
    step()

def in_one_order(bm):
    """The same piece with its points and faces in one fixed order. Blender's bevel leaves its faces in an order that
    differs from run to run (MEASURED: two builds of the film set had the same points and other triangle orders), and
    the split of a flat four-sided face follows the corner the face begins at; so every face is begun at its least
    corner and the faces are laid down sorted by where they are. The same layout then writes the same file."""
    key = {v: (round(v.co.x, 6), round(v.co.y, 6), round(v.co.z, 6)) for v in bm.verts}
    faces = []
    for f in bm.faces:
        vs = list(f.verts)
        n = len(vs)
        i = min(range(n), key=lambda k: (key[vs[k]], key[vs[(k + 1) % n]]))
        vs = vs[i:] + vs[:i]
        faces.append((tuple(key[v] for v in vs), vs))
    faces.sort(key=lambda f: f[0])
    out = bmesh.new()
    new = {}
    for _, vs in faces:
        for v in vs:
            if v not in new:
                new[v] = out.verts.new(v.co)
        try:
            out.faces.new([new[v] for v in vs])
        except ValueError:
            pass  # the same face twice: one is enough
    out.normal_update()
    bm.free()
    return out


bpy.ops.wm.read_factory_settings(use_empty=True)
# Room space (x, y up, z) into Blender's (x, -z, z up): a turn, so nothing is mirrored.
TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
counts = {}
for name in sorted(OBJECTS):
    bm = OBJECTS[name]
    origin = ORIGINS[name]
    bmesh.ops.transform(bm, matrix=TO_BLENDER, verts=bm.verts)
    bm = in_one_order(bm)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    counts[name] = len(bm.faces)
    bm.free()
    # Smooth where the surface turns gently, sharp at real edges: a split by the angle between faces.
    for poly in me.polygons:
        poly.use_smooth = True
    try:
        me.set_sharp_from_angle(angle=math.radians(38))
    except Exception:
        pass
    ob = bpy.data.objects.new(name, me)
    # What moves was built in its own space, about the point it turns on; the object stands at that point.
    ob.location = (TO_BLENDER @ origin.to_4d()).to_3d() if hasattr(origin, "to_4d") else origin
    ob["origin"] = [origin.x, origin.y, origin.z]
    ob["set"] = SET
    bpy.context.scene.collection.objects.link(ob)

light_record = None
if LIGHT:
    import os

    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import bake_light

    CONFIG = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "config", "showcase.json")))
    light_record = bake_light.bake(L, SET, os.path.abspath(LIGHT), {"across": CONFIG["seat"]["tableDiameterM"], "high": CONFIG["seat"]["tableHeightM"]}, size=int(argv[argv.index("--light-size") + 1]) if "--light-size" in argv else 2048, samples=int(argv[argv.index("--light-samples") + 1]) if "--light-samples" in argv else 48, groups=tuple(argv[argv.index("--light-groups") + 1].split(",")) if "--light-groups" in argv else ("lamp", "neon", "fill"), lamp_lights=tuple(argv[argv.index("--lamp-lights") + 1].split(",")) if "--lamp-lights" in argv else ("cone", "wide"))
    bpy.ops.object.select_all(action="DESELECT")

bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_apply=False, export_materials="NONE", export_extras=True, export_normals=True, export_texcoords=bool(LIGHT), export_animations=False, export_cameras=False, export_lights=False)
total = sum(counts.values())
print("ROOM", SET, json.dumps({"triangles": counts, "total": total, "objects": len(counts)}))
if light_record:
    print("LIGHT", SET, json.dumps(light_record))
