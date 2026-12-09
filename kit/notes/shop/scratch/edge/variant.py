# The ONE variant of B4863 (2), laid over the trial's patch (git apply /tmp/edge/trial.patch first).
def edit(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, "w").write(s)

edit("src/shop/flare3d.ts", [
("""      // A sheet faces the lens and is wide enough to reach down through the table: its strength falls from whole at
      // the lowest sheet's height (HAZE.lowY) to nothing at the table's top, so the top cuts no edge in it (B4642, a TRIAL).
""", """      // A sheet faces the lens and is wide enough to reach down through the table, whose top hid the part of it
      // behind the top along one level line of px (the cloth) and along an arch and a slant (the rim). Only the
      // sheet's lowest edge is softened (the lead's B4863): its strength is nothing at the rail's top and whole from
      // one new puff's width (PLUME.firstSizeM) above it, so the layer over the men and the far cloth is as it was.
"""),
("""          [feltY, HAZE.lowY],
""", """          [feltY + TABLE.railRise, feltY + TABLE.railRise + PLUME.firstSizeM],
"""),
("""import { groundYAt } from "../scenes/table/things";
""", """import { TABLE } from "../scenes/table/layout";
import { groundYAt } from "../scenes/table/things";
"""),
])
edit("src/shop/pieces3d.ts", [
("""// A PIECE'S STRENGTH MAY FALL WITH ITS HEIGHT IN THE ROOM (the lead's B4642, Dec 9, 2026, a TRIAL): it is told two
// heights, and at each px its strength is whole at and above the upper, nothing at and below the lower, and in
// between by how far up the px is. For a wide sheet that faces the lens and reaches down through a level top (the
// hanging smoke through the table): the top hid its lower part along one level line of px across the cloth; a sheet
// that is nothing by the time it comes down to the top has no edge there. The height is counted here, in the
// drawer, for each px, from the lens's own frame; the pieces stay one shape and one draw.
""", """// A PIECE'S STRENGTH MAY FALL WITH ITS HEIGHT IN THE ROOM (the lead's B4642 and B4863, Dec 9, 2026): it is told two
// heights, and at each px its strength is whole at and above the upper, nothing at and below the lower, and in
// between it rises smoothly with how far up the px is (GLSL's smoothstep: level at both ends, so the fall has no
// corner of its own). For a wide sheet that faces the lens and reaches down through a level top (the hanging smoke
// through the table): the top hid its lower part along one level line of px across the cloth; a sheet that is
// nothing by the time it comes down to the top has no edge there. The height is counted here, in the drawer, for
// each px, from the lens's own frame; the pieces stay one shape and one draw.
"""),
("""	// A piece whose strength falls with its height: whole at its upper height, nothing at its lower, at this px.
	if ( vFall.y > vFall.x ) diffuseColor.a *= clamp( ( vHigh - vFall.x ) / ( vFall.y - vFall.x ), 0.0, 1.0 );
""", """	// A piece whose strength falls with its height: whole at its upper height, nothing at its lower, at this px.
	if ( vFall.y > vFall.x ) diffuseColor.a *= smoothstep( vFall.x, vFall.y, vHigh );
"""),
])
print("variant laid")
