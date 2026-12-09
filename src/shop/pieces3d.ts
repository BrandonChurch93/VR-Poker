// Flat pieces that face the lens, MANY IN ONE DRAW (the lead's B4000 (2b), Dec 8, 2026). The struck flare drew
// every spark, puff and sheet of haze as a sprite of its own: one draw each, 52 at its worst, and with them the
// rough frame stood at 134 draws against its cap of 100 and the shop's share of 10 (MEASURED Dec 8, 2026, the
// take gag.use.flare.strike, tick 670). A set of pieces made here is ONE shape and ONE draw however many it holds.
//
// A piece is what a sprite was: a square that faces the lens, its middle at a place in the room, as wide as it is
// told in metres, wearing one of the set's two soft pictures, tinted and thinned. The corner of a piece is set off
// from its middle in the lens's own frame, and the colour is tone-mapped and turned to the output's colour space
// by three.js's own pieces of shader, as a sprite's is.
//
// THE ORDER OF SEE-THROUGH PIECES IS KEPT. three.js draws see-through shapes from the farthest to the nearest, and
// each sprite took its own place in that order. Here the pieces of a set are put in that same order before each
// drawing, for the lens that draws (the farthest first; two as far as each other in the order they were put). A
// piece that adds its light (a spark, a glow) and one that covers (smoke) are drawn in the same pass: the colour
// leaves the shader multiplied by its alpha, and an adding piece leaves with no alpha of its own, so the one blend
// (the colour, plus what is behind times one less the alpha) is the sprite's blend for both kinds.
// WHAT IS NOT KEPT: against a see-through shape that is not of the set (a glass, the room's smoke) the whole set
// takes ONE place in the order, that of `at` (the set's shape is put there), where each sprite took its own.
//
// A PIECE MAY LIE FLAT (the lead's B4064, Dec 8, 2026): its square is then level, in the room's own x and z about
// its middle, and does not turn to the lens. For light that falls on a level top (the flare's glow on the cloth):
// a sheet that faces the lens was cut by the top it stood on, along one level line across the picture.
//
// A PIECE'S STRENGTH MAY FALL WITH ITS HEIGHT IN THE ROOM (the lead's B4642, Dec 9, 2026, a TRIAL): it is told two
// heights, and at each px its strength is whole at and above the upper, nothing at and below the lower, and in
// between by how far up the px is. For a wide sheet that faces the lens and reaches down through a level top (the
// hanging smoke through the table): the top hid its lower part along one level line of px across the cloth; a sheet
// that is nothing by the time it comes down to the top has no edge there. The height is counted here, in the
// drawer, for each px, from the lens's own frame; the pieces stay one shape and one draw.
import * as THREE from "three";

export interface FlatPieces {
  readonly mesh: THREE.Mesh;
  /** Forgets the last frame's pieces and puts the set's shape at `at`, the place it takes among other see-through shapes. */
  begin(at: readonly [number, number, number]): void;
  /**
   * One piece. Drawn when its alpha is over 0.002 and it has a size, as a sprite of the flare's was; its alpha is
   * no more than 1. `picture` is 0 for the set's first picture and 1 for its second; `adds` is true for a piece
   * that adds its light and false for one that covers; `lies` is true for a piece that lies level (seen from
   * above) and left out for one that faces the lens. `falls` is left out for a piece as strong all over as it is
   * told, and for one whose strength falls with its height in the room it is [the height at and under which it is
   * nothing, the height at and over which it is whole], in metres, the second over the first. Says whether it is drawn.
   */
  put(name: string, x: number, y: number, z: number, size: number, alpha: number, r: number, g: number, b: number, picture: 0 | 1, adds: boolean, lies?: boolean, falls?: readonly [number, number]): boolean;
  /** Hands the frame's pieces to the shape. How many are drawn. */
  end(): number;
  /** The pieces of the frame last ended, in the order they were put: for the tools and the tests. */
  list(): readonly { name: string; at: [number, number, number]; size: number; alpha: number; adds: boolean; lies: boolean }[];
  dispose(): void;
}

const VERTEX = /* glsl */ `
attribute vec2 corner;
attribute float aSize;
attribute vec4 aColor;
attribute vec3 aKind;
attribute vec2 aFall;
varying vec2 vUv;
varying vec4 vColor;
varying vec2 vKind;
varying vec2 vFall;
varying float vHigh;
#include <common>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vUv = uv;
	vColor = aColor;
	vKind = aKind.xy;
	// A piece that lies: its corners are set off level, in the shape's own x and z (z turned, so that it faces up).
	vec3 middle = position;
	if ( aKind.z > 0.5 ) middle.xz += vec2( corner.x, - corner.y ) * aSize;
	vec4 mvPosition = modelViewMatrix * vec4( middle, 1.0 );
	// A piece that faces the lens, as a sprite's: its width is its own times the scale of the frame it hangs in.
	if ( aKind.z < 0.5 ) mvPosition.xy += corner * aSize * vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	// How high the corner is in the room: the lens's frame turned back (its turn is a pure one, so its own second
	// column is the room's up as the lens sees it).
	vFall = aFall;
	vHigh = dot( viewMatrix[ 1 ].xyz, mvPosition.xyz - viewMatrix[ 3 ].xyz );
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
}
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D first;
uniform sampler2D second;
varying vec2 vUv;
varying vec4 vColor;
varying vec2 vKind;
varying vec2 vFall;
varying float vHigh;
#include <common>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vColor;
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	vec4 one = texture2D( first, vUv );
	vec4 two = texture2D( second, vUv );
	diffuseColor *= vKind.x < 0.5 ? one : two;
	// A piece whose strength falls with its height: whole at its upper height, nothing at its lower, at this px.
	if ( vFall.y > vFall.x ) diffuseColor.a *= clamp( ( vHigh - vFall.x ) / ( vFall.y - vFall.x ), 0.0, 1.0 );
	gl_FragColor = diffuseColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	gl_FragColor.rgb *= gl_FragColor.a;
	gl_FragColor.a *= 1.0 - vKind.y;
}
`;

/** The square of a sprite as three.js makes it: its corners, and where each is on the picture. */
const CORNERS = [-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5] as const;
const UVS = [0, 0, 1, 0, 1, 1, 0, 1] as const;

export const buildFlatPieces = (name: string, most: number, first: THREE.Texture, second: THREE.Texture): FlatPieces => {
  const geometry = new THREE.BufferGeometry();
  geometry.name = name;
  const position = new THREE.BufferAttribute(new Float32Array(most * 4 * 3), 3);
  const corner = new THREE.BufferAttribute(new Float32Array(most * 4 * 2), 2);
  const uv = new THREE.BufferAttribute(new Float32Array(most * 4 * 2), 2);
  const size = new THREE.BufferAttribute(new Float32Array(most * 4), 1);
  const colour = new THREE.BufferAttribute(new Float32Array(most * 4 * 4), 4);
  const kind = new THREE.BufferAttribute(new Float32Array(most * 4 * 3), 3);
  const fall = new THREE.BufferAttribute(new Float32Array(most * 4 * 2), 2);
  for (let i = 0; i < most * 4; i++) {
    corner.setXY(i, CORNERS[(i % 4) * 2], CORNERS[(i % 4) * 2 + 1]);
    uv.setXY(i, UVS[(i % 4) * 2], UVS[(i % 4) * 2 + 1]);
  }
  const index = new THREE.BufferAttribute(new Uint16Array(most * 6), 1);
  for (const a of [position, size, colour, kind, fall, index]) a.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", position);
  geometry.setAttribute("corner", corner);
  geometry.setAttribute("uv", uv);
  geometry.setAttribute("aSize", size);
  geometry.setAttribute("aColor", colour);
  geometry.setAttribute("aKind", kind);
  geometry.setAttribute("aFall", fall);
  geometry.setIndex(index);
  geometry.setDrawRange(0, 0);
  // Where three.js reads the shape's place among other see-through shapes from: the shape's own place (`at`).
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1000);
  // Its box, set here with its sphere: the pieces move every drawing, and neither is made again from them (the
  // shape is never left out of a drawing for where it is: `frustumCulled` false).
  geometry.boundingBox = new THREE.Box3(new THREE.Vector3(-1000, -1000, -1000), new THREE.Vector3(1000, 1000, 1000));
  const material = new THREE.ShaderMaterial({
    name,
    uniforms: { first: { value: first }, second: { value: second } },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    premultipliedAlpha: true,
    blending: THREE.NormalBlending,
    fog: false,
  });
  // The two pictures by name on the material itself, where a count of the scene's pictures looks for them.
  Object.assign(material, { firstPicture: first, secondPicture: second });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  let n = 0;
  const kept: { name: string; at: [number, number, number]; size: number; alpha: number; adds: boolean; lies: boolean }[] = [];
  const origin: [number, number, number] = [0, 0, 0];
  const depth = new Float64Array(most);
  const order = new Uint16Array(most);
  const toLens = new THREE.Matrix4();
  const writeOrder = (): void => {
    for (let k = 0; k < n; k++) {
      const v = order[k] * 4;
      index.setX(k * 6, v);
      index.setX(k * 6 + 1, v + 1);
      index.setX(k * 6 + 2, v + 2);
      index.setX(k * 6 + 3, v);
      index.setX(k * 6 + 4, v + 2);
      index.setX(k * 6 + 5, v + 3);
    }
    index.needsUpdate = true;
  };
  // Before each drawing: the farthest piece from the lens that draws goes first.
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    if (n < 2) return;
    const e = toLens.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld).elements;
    for (let k = 0; k < n; k++) {
      const v = k * 4;
      depth[k] = -(e[2] * position.getX(v) + e[6] * position.getY(v) + e[10] * position.getZ(v) + e[14]);
    }
    for (let k = 0; k < n; k++) order[k] = k;
    // An insertion sort: few pieces, nearly in order from one drawing to the next, and equal ones keep their order.
    for (let k = 1; k < n; k++) {
      const o = order[k];
      let j = k - 1;
      while (j >= 0 && depth[order[j]] < depth[o]) {
        order[j + 1] = order[j];
        j--;
      }
      order[j + 1] = o;
    }
    writeOrder();
  };

  return {
    mesh,
    begin(at): void {
      n = 0;
      kept.length = 0;
      origin[0] = at[0];
      origin[1] = at[1];
      origin[2] = at[2];
      mesh.position.set(at[0], at[1], at[2]);
    },
    put(pieceName, x, y, z, width, alpha, r, g, b, picture, adds, lies = false, falls): boolean {
      if (!(alpha > 0.002 && width > 0) || n >= most) return false;
      const a = Math.min(1, alpha);
      for (let c = 0; c < 4; c++) {
        const v = n * 4 + c;
        position.setXYZ(v, x - origin[0], y - origin[1], z - origin[2]);
        size.setX(v, width);
        colour.setXYZW(v, r, g, b, a);
        kind.setXYZ(v, picture, adds ? 1 : 0, lies ? 1 : 0);
        // Two heights the same (0, 0): the drawer reads that as no fall.
        fall.setXY(v, falls ? falls[0] : 0, falls ? falls[1] : 0);
      }
      kept.push({ name: pieceName, at: [x, y, z], size: width, alpha: a, adds, lies });
      n++;
      return true;
    },
    end(): number {
      for (let k = 0; k < n; k++) order[k] = k;
      writeOrder();
      position.needsUpdate = true;
      size.needsUpdate = true;
      colour.needsUpdate = true;
      kind.needsUpdate = true;
      fall.needsUpdate = true;
      geometry.setDrawRange(0, n * 6);
      mesh.visible = n > 0;
      mesh.updateMatrixWorld(true);
      return n;
    },
    list: () => kept,
    dispose(): void {
      mesh.visible = false;
      geometry.dispose();
      material.dispose();
      mesh.removeFromParent();
    },
  };
};
