"""his_file_sheet.py: one file drawn at rest from the front and three-quarter, one camera and one even light (the sky alone, white, no lamp), for a sheet of
his file as it came beside the built tiers. Nothing is added to the file drawn. A file not in the head's frame is PLACED for the camera (scale, turn, move) with --place.
    blender --background --python his_file_sheet.py -- --file X.glb --out DIR --name his [--place cut.json] [--step-mm 72] [--samples 48]
"""
import bpy, sys, json, math, os, subprocess, hashlib
from mathutils import Matrix, Vector
import argparse
ap = argparse.ArgumentParser(); ap.add_argument('--file'); ap.add_argument('--out'); ap.add_argument('--name'); ap.add_argument('--place', default=''); ap.add_argument('--step-mm', type=float, default=72.0)
ap.add_argument('--samples', type=int, default=48); ap.add_argument('--threads', type=int, default=4); ap.add_argument('--frame-mm', default='560,520'); ap.add_argument('--centre-mm', default='0,-40'); ap.add_argument('--high', type=int, default=1024); ap.add_argument('--turn', type=float, default=35.0)
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=a.file)
objs = [o for o in bpy.context.scene.objects]; tris = sum(len(o.data.polygons) for o in objs if o.type == 'MESH'); pts = sum(len(o.data.vertices) for o in objs if o.type == 'MESH')
placed = None
if a.place:                                                       # the file's own units and frame -> the head's frame (as tripo_cut.py reads it off the irises), then the tiers' step
    c = json.load(open(a.place)); u = c['mmAUnit'] / 1000.0; mid = Vector(c['originInTheFilesUnits']); roll = math.radians(c['rollDeg']); yaw = math.radians(c['yawDeg'])
    Rz = Matrix.Rotation(-roll, 4, 'Z'); Ry = Matrix.Rotation(yaw, 4, 'Y')
    M = Matrix.Translation((0, 0, (c['irisFrontMm'] + a.step_mm) / 1000.0)) @ Matrix.Scale(u, 4) @ Ry @ Rz @ Matrix.Translation(-mid)
    C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))            # glTF's y-up frame -> Blender's z-up
    W = C @ M @ C.inverted(); e = bpy.data.objects.new('placed', None); bpy.context.scene.collection.objects.link(e); e.matrix_world = W
    for o in objs:
        if o.parent is None: o.parent = e
    placed = dict(mmAUnit=c['mmAUnit'], rollDeg=c['rollDeg'], yawDeg=c['yawDeg'], originInTheFilesUnits=c['originInTheFilesUnits'], irisFrontMm=c['irisFrontMm'], stepMm=a.step_mm)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = a.samples; sc.render.threads_mode = 'FIXED'; sc.render.threads = a.threads; sc.cycles.use_denoising = False
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.render.film_transparent = True
w = bpy.data.worlds.new('even'); w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1.0; sc.world = w
fw, fh = [float(v) / 1000.0 for v in a.frame_mm.split(',')]; cx, cy = [float(v) / 1000.0 for v in a.centre_mm.split(',')]
sc.render.resolution_y = a.high; sc.render.resolution_x = int(round(a.high * fw / fh)); sc.render.resolution_percentage = 100; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = max(fw, fh); cam.clip_start = 0.1; cam.clip_end = 20; co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
pivot = Vector((cx, -(a.step_mm - 80.0) / 1000.0, cy))            # Blender frame: the head's middle, 80 mm behind the eyes
os.makedirs(a.out, exist_ok=True); here = os.path.dirname(os.path.abspath(__file__))
git = lambda *c: subprocess.check_output(('git', '-C', here) + c).decode().strip(); changes = len([l for l in git('status', '--porcelain', '--untracked-files=no').splitlines() if l.strip()]); commit = git('rev-parse', 'HEAD')
for view, turn in (('front', 0.0), ('threequarter', a.turn)):
    t = math.radians(turn); co.location = pivot + Matrix.Rotation(t, 3, 'Z') @ Vector((0, -6, 0)); co.rotation_euler = (math.radians(90), 0, t)
    sc.render.filepath = os.path.join(a.out, f'{a.name}.{view}.png'); bpy.ops.render.render(write_still=True)
    json.dump(dict(file=os.path.basename(sc.render.filepath), view=view, turnDeg=turn, drawn=a.file, drawnSha256=hashlib.sha256(open(a.file, 'rb').read()).hexdigest(), points=pts, triangles=tris, placedForTheCamera=placed,
                   commit=commit, changes=changes, commitLabel=commit + ('' if changes == 0 else f'+{changes}changes'), engine='CYCLES', samples=a.samples, blender=bpy.app.version_string,
                   camera=dict(kind='orthographic', frameMm=[fw * 1000, fh * 1000], centreMm=[cx * 1000, cy * 1000], px=[sc.render.resolution_x, sc.render.resolution_y], turnsAboutMmBehindTheEyes=80.0),
                   light=dict(sky=1.0, skyColour=[1, 1, 1], lamps=0, note='the sky alone, even from every side; no lamp, no neon, no backdrop; view transform Standard'), addedToTheFile='nothing'),
              open(os.path.join(a.out, f'{a.name}.{view}.json'), 'w'), indent=1)
