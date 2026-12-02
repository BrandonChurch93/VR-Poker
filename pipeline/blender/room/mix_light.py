# The lamp's group mixed again from its four baked parts, with no new bake (bake_light.py; README.md, The lamp's
# group in parts). Reads the weights from config/look.json, bake.lamp (cone, wide, back), the parts from
# out/work/room-bake/<set>.parts.npz (written by the last bake of that set on this machine; not in the repo), and
# keeps the neon's and the fill's channels of the picture that is there, byte for byte.
#
#   .tools/blender/blender --background --factory-startup --python pipeline/blender/room/mix_light.py -- \
#       public/models/room/room.film.light.png --set film
#
# About 6 seconds a set (MEASURED Dec 2, 2026). It runs in Blender only for Blender's own reader and writer of the
# picture, so that the file is written the same way as the bake writes it.
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_light

argv = sys.argv[sys.argv.index("--") + 1 :]
out_png = os.path.abspath(argv[0])
set_name = argv[argv.index("--set") + 1]
mix = bake_light.look_file()["bake"]["lamp"]
parts = dict(np.load(bake_light.parts_file(set_name)))
kept, old = bake_light.keep(out_png, ["neon", "fill"])
if old["size"] != parts["coneDirect"].shape[0]:
    raise SystemExit("mix_light: the parts are %d across and the picture %d" % (parts["coneDirect"].shape[0], old["size"]))
record = {k: v for k, v in old.items() if k not in ("groups", "bytes", "heldShare")}
record["groups"] = {"lamp": dict(old["groups"]["lamp"])}
record["groups"]["lamp"]["mix"] = {k: mix[k] for k in ("cone", "wide", "back", "fullToDegrees", "goneByDegrees", "evenAtM", "doorCover", "sides") if k in mix}
was = old["groups"]["lamp"].get("mix")
if was and any(was.get(k) != mix.get(k) for k in ("fullToDegrees", "goneByDegrees", "evenAtM", "doorCover", "sides")):
    raise SystemExit("mix_light: the wide light's angles, its evenAtM, its sides or the doorCover changed in config/look.json: that needs a new bake")
done = bake_light.finish({"lamp": bake_light.mix_lamp(parts, mix)}, kept, record, out_png)
print("MIX", set_name, json.dumps(done["groups"]["lamp"]))
