import re
f="/home/user/workspace/VR-Poker/src/shop/pieces3d.ts"; s=open(f).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:60]
    s=s.replace(a,b)
rep('''// a sheet that faces the lens was cut by the top it stood on, along one level line across the picture.
''','''// a sheet that faces the lens was cut by the top it stood on, along one level line across the picture.
//
// A PIECE'S STRENGTH MAY FALL WITH ITS HEIGHT IN THE ROOM (the lead's B4642, Dec 9, 2026, a TRIAL): it is told two
// heights, and at each px its strength is whole at and above the upper, nothing at and below the lower, and in
// between by how far up the px is. For a wide sheet that faces the lens and reaches down through a level top (the
// hanging smoke through the table): the top hid its lower part along one level line of px across the cloth; a sheet
// that is nothing by the time it comes down to the top has no edge there. The height is counted here, in the
// drawer, for each px, from the lens's own frame; the pieces stay one shape and one draw.
''')
rep('''   * above) and left out for one that faces the lens. Says whether it is drawn.
   */
  put(name: string, x: number, y: number, z: number, size: number, alpha: number, r: number, g: number, b: number, picture: 0 | 1, adds: boolean, lies?: boolean): boolean;''','''   * above) and left out for one that faces the lens. `falls` is left out for a piece as strong all over as it is
   * told, and for one whose strength falls with its height in the room it is [the height at and under which it is
   * nothing, the height at and over which it is whole], in metres, the second over the first. Says whether it is drawn.
   */
  put(name: string, x: number, y: number, z: number, size: number, alpha: number, r: number, g: number, b: number, picture: 0 | 1, adds: boolean, lies?: boolean, falls?: readonly [number, number]): boolean;''')
rep('''attribute vec3 aKind;
varying vec2 vUv;
varying vec4 vColor;
varying vec2 vKind;
#include <common>
#include <logdepthbuf_pars_vertex>''','''attribute vec3 aKind;
attribute vec2 aFall;
varying vec2 vUv;
varying vec4 vColor;
varying vec2 vKind;
varying vec2 vFall;
varying float vHigh;
#include <common>
#include <logdepthbuf_pars_vertex>''')
rep('''	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>''','''	// How high the corner is in the room: the lens's frame turned back (its turn is a pure one, so its own second
	// column is the room's up as the lens sees it).
	vFall = aFall;
	vHigh = dot( viewMatrix[ 1 ].xyz, mvPosition.xyz - viewMatrix[ 3 ].xyz );
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>''')
rep('''varying vec2 vKind;
#include <common>
#include <logdepthbuf_pars_fragment>''','''varying vec2 vKind;
varying vec2 vFall;
varying float vHigh;
#include <common>
#include <logdepthbuf_pars_fragment>''')
rep('''	diffuseColor *= vKind.x < 0.5 ? one : two;
''','''	diffuseColor *= vKind.x < 0.5 ? one : two;
	// A piece whose strength falls with its height: whole at its upper height, nothing at its lower, at this px.
	if ( vFall.y > vFall.x ) diffuseColor.a *= clamp( ( vHigh - vFall.x ) / ( vFall.y - vFall.x ), 0.0, 1.0 );
''')
rep('''  const kind = new THREE.BufferAttribute(new Float32Array(most * 4 * 3), 3);
''','''  const kind = new THREE.BufferAttribute(new Float32Array(most * 4 * 3), 3);
  const fall = new THREE.BufferAttribute(new Float32Array(most * 4 * 2), 2);
''')
rep('''  for (const a of [position, size, colour, kind, index]) a.setUsage(THREE.DynamicDrawUsage);''','''  for (const a of [position, size, colour, kind, fall, index]) a.setUsage(THREE.DynamicDrawUsage);''')
rep('''  geometry.setAttribute("aKind", kind);
''','''  geometry.setAttribute("aKind", kind);
  geometry.setAttribute("aFall", fall);
''')
rep('''    put(pieceName, x, y, z, width, alpha, r, g, b, picture, adds, lies = false): boolean {''','''    put(pieceName, x, y, z, width, alpha, r, g, b, picture, adds, lies = false, falls): boolean {''')
rep('''        kind.setXYZ(v, picture, adds ? 1 : 0, lies ? 1 : 0);
''','''        kind.setXYZ(v, picture, adds ? 1 : 0, lies ? 1 : 0);
        // Two heights the same (0, 0): the drawer reads that as no fall.
        fall.setXY(v, falls ? falls[0] : 0, falls ? falls[1] : 0);
''')
rep('''      kind.needsUpdate = true;
''','''      kind.needsUpdate = true;
      fall.needsUpdate = true;
''')
open(f,"w").write(s)
f="/home/user/workspace/VR-Poker/src/shop/flare3d.ts"; s=open(f).read()
rep('''      // The hanging smoke: wide thin sheets under the ceiling that drift slowly, reddened a little while it burns.
''','''      // The hanging smoke: wide thin sheets under the ceiling that drift slowly, reddened a little while it burns.
      // A sheet faces the lens and is wide enough to reach down through the table: its strength falls from whole at
      // the lowest sheet's height (HAZE.lowY) to nothing at the table's top, so the top cuts no edge in it (B4642, a TRIAL).
''')
a='''          FLARE_LOOK.smokeGrey[2] * grey * (1 - tint) + FLARE_LOOK.smokeLit[2] * tint,
          SMOKE,
          false,
        );
      }
      flat.end();'''
rep(a,'''          FLARE_LOOK.smokeGrey[2] * grey * (1 - tint) + FLARE_LOOK.smokeLit[2] * tint,
          SMOKE,
          false,
          false,
          [feltY, HAZE.lowY],
        );
      }
      flat.end();''')
open(f,"w").write(s)
print("applied")
