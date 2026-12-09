import json
R='/home/user/workspace/VR-Poker/pipeline/heads/vince/'
p=R+'export_head.py'; s=open(p).read()
a='''    bpy.ops.import_scene.gltf(filepath=body)
    mount = bpy.data.objects["vince_head_mount"]
'''
assert s.count(a)==1
s=s.replace(a,'''    before_body = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=body)
    # the body too may be left out of the stills' mirror images (lead's B580 (2); vince.json proofs.bodyMirrored false):
    # it is lit and seen as before. A setting of the proof's light, nothing in the eye.
    if not PROOFS.get("bodyMirrored", True):
        for o in bpy.data.objects:
            if o not in before_body and o.type == "MESH":
                o.visible_glossy = False
    mount = bpy.data.objects["vince_head_mount"]
''')
open(p,'w').write(s)
print('ok')
