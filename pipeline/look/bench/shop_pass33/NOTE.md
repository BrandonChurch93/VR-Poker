# The flare pictures in this folder were drawn with a point light the code no longer has

Written Dec 4, 2026 by shop_builder_thirtyone, on the lead's ruling B359, point 3.

Every picture in this folder (`flare.01.before.*` to `flare.07.clear.*`, three lenses each, 21 pictures, and the
sheet `flare.rough.json`) was drawn from commit `5f6ebbd0`. At that commit `src/shop/flare3d.ts` put a point light
of the shop's own at the flare's burning end. That light was taken out in commit
`1e148e176fb17118e51bc15e860c65ce925a111c`: the shop's scene holds no light, and the room's light is the world
light's to give (ruling B359, point 4).

So the red on the felt, the men, the hands and the things near the flare in these pictures is not what the code
draws now. The files are left as they were; none was changed or removed.

The same 21 frames drawn from a commit after the light was taken out are in `../shop_pass35/`. In those the
flare's red lights nothing in the room: the red is a glare, a glow, sparks and tinted smoke that face the lens.
Each `.record.json` there says so in its field `roomLight`.
