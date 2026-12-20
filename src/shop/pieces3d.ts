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
// A PIECE MAY THIN WHERE IT COMES DOWN TO A LEVEL ROUND TOP (the lead's B4642, B4863 and B4893, Dec 9, 2026). For
// a wide sheet that faces the lens and reaches down through such a top (the hanging smoke through the table): the
// top hid the part of the sheet behind it along one level line of px across the cloth, and along an arch and a
// slant on the rim. The set may be told ONE top: its middle, its radius, and a band in metres. At each px of a
// piece that thins, the lens's own ray through that px is followed on from the piece to the top's level:
//   - it comes down INSIDE the top's round: the piece's strength there is the ray's length from the piece to the
//     top over the band, straight, from nothing at the top to whole at the band and beyond; a px of the piece that
//     is already under the top there is nothing (the top hid it before);
//   - it comes down OUTSIDE the round, or does not come down: the piece is as strong as it is told. Nothing beside
//     the top changes.
// It is counted here, in the drawer, for each px, in the set's own frame (the lens's frame turned back); no
// picture of depth is read; the pieces stay one shape and one draw.
// WHERE THE ROUND IS ASKED (the lead's B4991, Dec 9, 2026, a TRIAL): a top whose rim is a roll is widest BELOW its
// highest points, and its outline from a seat is the roll's shoulder, not the round at the highest points. The set
// may be told a second level, the one its round is asked at: INSIDE or OUTSIDE is then read where the ray comes
// down to THAT level; how much the piece thins is still the ray's length to the top's own level.
// THE ROUND'S OWN OUTLINE (the lead's B5014 (2), Dec 9, 2026, a TRIAL): a built rim is not a true round; it is a
// ring of points joined by straight chords, and between two points the chord lies inside the round through them
// (0.7 mm on a ring of 64 points 0.6 m out: a px from the seat). The set may be handed the ring itself, its
// points in the order they lie around the top's middle: INSIDE is then inside that many-sided shape. A px nearer
// the middle than every chord, or farther than every point, is not asked of the chords at all.
// WHAT IT DOES AT THE TOP'S OWN OUTLINE: where a piece hangs within the band of the top, the top's side of the
// outline wears less of the piece than what is seen past the outline.
// (A first make, a fall by the px's height in the room alone, took the piece off everything low in the room, beside
// the top as well as over it: the lead's B4863 (2).)
import * as THREE from "three";

export interface FlatPieces {
  readonly mesh: THREE.Mesh;
  /** Forgets the last frame's pieces and puts the set's shape at `at`, the place it takes among other see-through shapes. */
  begin(at: readonly [number, number, number]): void;
  /**
   * One piece. Drawn when its alpha is over 0.002 and it has a size, as a sprite of the flare's was; its alpha is
   * no more than 1. `picture` is 0 for the set's first picture and 1 for its second; `adds` is true for a piece
   * that adds its light and false for one that covers; `lies` is true for a piece that lies level (seen from
   * above) and left out for one that faces the lens. `thins` is true for a piece that thins where it comes down to
   * the set's level round top (see the head of this file) and left out for one as strong all over as it is told;
   * in a set that is told no top it does nothing. `notForLens` is true for a piece a thing's own lens does not
   * draw (LENS_DRAW): the camera's flash is seen by the eye and is not in the camera's own picture. Says whether
   * it is drawn.
   */
  put(name: string, x: number, y: number, z: number, size: number, alpha: number, r: number, g: number, b: number, picture: 0 | 1, adds: boolean, lies?: boolean, thins?: boolean, notForLens?: boolean): boolean;
  /** Hands the frame's pieces to the shape. How many are drawn. */
  end(): number;
  /** The pieces of the frame last ended, in the order they were put: for the tools and the tests. */
  list(): readonly { name: string; at: [number, number, number]; size: number; alpha: number; adds: boolean; lies: boolean }[];
  dispose(): void;
}

/**
 * 1 while a thing's own lens draws the room (the camera's picture, src/shop/printpicture3d.ts), 0 at every other
 * draw: every set of flat pieces reads this one number, and a piece put `notForLens` is then not drawn. The
 * camera's flash stood a quarter of a metre before its own lens and the print came up white (MEASURED Dec 15, 2026).
 */
export const LENS_DRAW = { value: 0 };

const VERTEX = /* glsl */ `
uniform float lensDraw;
attribute vec2 corner;
attribute float aSize;
attribute vec4 aColor;
attribute vec3 aKind;
attribute float aThin;
varying vec2 vUv;
varying vec4 vColor;
varying vec2 vKind;
varying float vThin;
varying vec3 vAt;
varying vec3 vRay;
#include <common>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vUv = uv;
	vColor = aColor;
	// The picture is 0 or 1; 2 more on a piece that a thing's own lens does not draw.
	vKind = vec2( aKind.x < 1.5 ? aKind.x : aKind.x - 2.0, aKind.y );
	// A piece that lies: its corners are set off level, in the shape's own x and z (z turned, so that it faces up).
	vec3 middle = position;
	if ( aKind.z > 0.5 ) middle.xz += vec2( corner.x, - corner.y ) * aSize;
	vec4 mvPosition = modelViewMatrix * vec4( middle, 1.0 );
	// A piece that faces the lens, as a sprite's: its width is its own times the scale of the frame it hangs in.
	if ( aKind.z < 0.5 ) mvPosition.xy += corner * aSize * vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	// Where the corner is in the set's own frame, and the lens's ray to it there: the lens's frame turned back.
	mat4 back = inverse( modelViewMatrix );
	vThin = aThin;
	vAt = ( back * mvPosition ).xyz;
	vRay = vAt - back[ 3 ].xyz;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	// Not for a thing's own lens: the piece is set outside the picture.
	if ( lensDraw > 0.5 && aKind.x > 1.5 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
}
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D first;
uniform sampler2D second;
uniform vec4 top;
uniform float band;
uniform float ask;
uniform sampler2D ring;
uniform int ringN;
uniform vec2 ringSpan;
varying vec2 vUv;
varying vec4 vColor;
varying vec2 vKind;
varying float vThin;
varying vec3 vAt;
varying vec3 vRay;
#include <common>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
// Inside the top's round? With no ring handed over: the true round of the top's radius. With one (ring: x and z
// from the top's middle and the angle about it, in the order of the angle; ringSpan: the nearest any chord comes
// to the middle and the farthest any point lies): inside the chord that spans this px's angle.
bool insideRound( vec2 p ) {
	float out2 = dot( p, p );
	if ( ringN < 3 ) return out2 <= top.w * top.w;
	if ( out2 <= ringSpan.x * ringSpan.x ) return true;
	if ( out2 > ringSpan.y * ringSpan.y ) return false;
	float turn = atan( p.y, p.x );
	int lo = 0;
	int hi = ringN;
	while ( lo < hi ) {
		int mid = ( lo + hi ) / 2;
		if ( texelFetch( ring, ivec2( mid, 0 ), 0 ).z <= turn ) lo = mid + 1; else hi = mid;
	}
	vec2 from = texelFetch( ring, ivec2( lo == 0 ? ringN - 1 : lo - 1, 0 ), 0 ).xy;
	vec2 to = texelFetch( ring, ivec2( lo == ringN ? 0 : lo, 0 ), 0 ).xy;
	vec2 chord = to - from;
	vec2 q = p - from;
	return chord.x * q.y - chord.y * q.x >= 0.0;
}
void main() {
	vec4 diffuseColor = vColor;
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	vec4 one = texture2D( first, vUv );
	vec4 two = texture2D( second, vUv );
	diffuseColor *= vKind.x < 0.5 ? one : two;
	// A piece that thins where it comes down to the set's level round top (top: its middle in the set's frame and
	// its radius): the lens's ray through this px, followed on from the piece to the top's level. Inside the round:
	// the ray's length from the piece to the top over the band, from nothing to whole. Outside it: as told.
	if ( vThin > 0.5 && band > 0.0 && vRay.y < 0.0 ) {
		float on = ( top.y - vAt.y ) / vRay.y;
		// Inside or outside is asked where the ray comes down to the level of the round (ask), the top's own or lower.
		vec2 lands = vAt.xz + vRay.xz * ( ( ask - vAt.y ) / vRay.y ) - top.xz;
		if ( insideRound( lands ) ) diffuseColor.a *= clamp( on * length( vRay ) / band, 0.0, 1.0 );
	}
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

/**
 * The level round top a set's thinning pieces thin at: its middle in the frame the set hangs in, its radius, and
 * the band, all in metres. `roundY`, when given, says at each `begin` the level (in the same frame) the round is
 * asked at; left out, that is the top's own level. `ring`, when given, says at each `begin` the round's own outline:
 * x and z of its points from the top's middle, pair after pair in the order they lie around it (the angle of z over
 * x rising); null, or left out, is the true round of `radius`.
 */
export interface FlatTop { at: readonly [number, number, number]; radius: number; bandM: number; roundY?: () => number; ring?: () => Float32Array | null }

export const buildFlatPieces = (name: string, most: number, first: THREE.Texture, second: THREE.Texture, top?: FlatTop): FlatPieces => {
  const geometry = new THREE.BufferGeometry();
  geometry.name = name;
  const position = new THREE.BufferAttribute(new Float32Array(most * 4 * 3), 3);
  const corner = new THREE.BufferAttribute(new Float32Array(most * 4 * 2), 2);
  const uv = new THREE.BufferAttribute(new Float32Array(most * 4 * 2), 2);
  const size = new THREE.BufferAttribute(new Float32Array(most * 4), 1);
  const colour = new THREE.BufferAttribute(new Float32Array(most * 4 * 4), 4);
  const kind = new THREE.BufferAttribute(new Float32Array(most * 4 * 3), 3);
  const thin = new THREE.BufferAttribute(new Float32Array(most * 4), 1);
  for (let i = 0; i < most * 4; i++) {
    corner.setXY(i, CORNERS[(i % 4) * 2], CORNERS[(i % 4) * 2 + 1]);
    uv.setXY(i, UVS[(i % 4) * 2], UVS[(i % 4) * 2 + 1]);
  }
  const index = new THREE.BufferAttribute(new Uint16Array(most * 6), 1);
  for (const a of [position, size, colour, kind, thin, index]) a.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", position);
  geometry.setAttribute("corner", corner);
  geometry.setAttribute("uv", uv);
  geometry.setAttribute("aSize", size);
  geometry.setAttribute("aColor", colour);
  geometry.setAttribute("aKind", kind);
  geometry.setAttribute("aThin", thin);
  geometry.setIndex(index);
  geometry.setDrawRange(0, 0);
  // Where three.js reads the shape's place among other see-through shapes from: the shape's own place (`at`).
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1000);
  // Its box, set here with its sphere: the pieces move every drawing, and neither is made again from them (the
  // shape is never left out of a drawing for where it is: `frustumCulled` false).
  geometry.boundingBox = new THREE.Box3(new THREE.Vector3(-1000, -1000, -1000), new THREE.Vector3(1000, 1000, 1000));
  const material = new THREE.ShaderMaterial({
    name,
    // `top` is set at every `begin`, in the set's own frame; a band of 0 is a set told no top.
    uniforms: { lensDraw: LENS_DRAW, first: { value: first }, second: { value: second }, top: { value: new THREE.Vector4(0, 0, 0, 0) }, band: { value: top ? top.bandM : 0 }, ask: { value: 0 }, ring: { value: null as THREE.DataTexture | null }, ringN: { value: 0 }, ringSpan: { value: new THREE.Vector2(0, 0) } },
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
  let ringOf: Float32Array | null = null;
  let ringTexture: THREE.DataTexture | null = null;
  const kept: { name: string; at: [number, number, number]; size: number; alpha: number; adds: boolean; lies: boolean }[] = [];
  const origin: [number, number, number] = [0, 0, 0];
  const depth = new Float64Array(most);
  const order = new Uint16Array(most);
  const toLens = new THREE.Matrix4();
  const writeOrder = (many: number): void => {
    for (let k = 0; k < many; k++) {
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
  // Before each drawing: the farthest piece from the lens that draws goes first. How many pieces there are is read
  // from the run the shape draws (`end` sets it to 6 for each piece), not from the count of the last `put`s: a
  // drawing of the pieces as they stood on an earlier tick (the print's picture drawn in parts,
  // src/shop/printpicture3d.ts) writes that tick's rows and that tick's run in, and its pieces are that many.
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    const many = Math.min(most, Math.floor(geometry.drawRange.count / 6));
    if (many < 2) return;
    const e = toLens.multiplyMatrices(camera.matrixWorldInverse, mesh.matrixWorld).elements;
    for (let k = 0; k < many; k++) {
      const v = k * 4;
      depth[k] = -(e[2] * position.getX(v) + e[6] * position.getY(v) + e[10] * position.getZ(v) + e[14]);
    }
    for (let k = 0; k < many; k++) order[k] = k;
    // An insertion sort: few pieces, nearly in order from one drawing to the next, and equal ones keep their order.
    for (let k = 1; k < many; k++) {
      const o = order[k];
      let j = k - 1;
      while (j >= 0 && depth[order[j]] < depth[o]) {
        order[j + 1] = order[j];
        j--;
      }
      order[j + 1] = o;
    }
    writeOrder(many);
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
      if (top) {
        (material.uniforms.top.value as THREE.Vector4).set(top.at[0] - at[0], top.at[1] - at[1], top.at[2] - at[2], top.radius);
        material.uniforms.ask.value = (top.roundY ? top.roundY() : top.at[1]) - at[1];
        const ring = top.ring ? top.ring() : null;
        if (ring !== ringOf) {
          ringOf = ring;
          ringTexture?.dispose();
          ringTexture = null;
          const count = ring ? ring.length / 2 : 0;
          if (ring && count >= 3) {
            // One row of the ring's own length: x, z and the angle of each point; and the two radii between
            // which a px is asked of the chords (the nearest a chord comes to the middle, the farthest point).
            const data = new Float32Array(count * 4);
            let nearest = Infinity;
            let farthest = 0;
            for (let i = 0; i < count; i++) {
              const x = ring[i * 2];
              const z = ring[i * 2 + 1];
              data[i * 4] = x;
              data[i * 4 + 1] = z;
              data[i * 4 + 2] = Math.atan2(z, x);
              farthest = Math.max(farthest, Math.hypot(x, z));
              const j = (i + 1) % count;
              const cx = ring[j * 2] - x;
              const cz = ring[j * 2 + 1] - z;
              const long = cx * cx + cz * cz;
              const along = long > 0 ? Math.min(1, Math.max(0, -(x * cx + z * cz) / long)) : 0;
              nearest = Math.min(nearest, Math.hypot(x + cx * along, z + cz * along));
            }
            ringTexture = new THREE.DataTexture(data, count, 1, THREE.RGBAFormat, THREE.FloatType);
            ringTexture.needsUpdate = true;
            (material.uniforms.ringSpan.value as THREE.Vector2).set(nearest, farthest);
          }
          material.uniforms.ring.value = ringTexture;
          material.uniforms.ringN.value = ringTexture ? count : 0;
        }
      }
    },
    put(pieceName, x, y, z, width, alpha, r, g, b, picture, adds, lies = false, thins = false, notForLens = false): boolean {
      if (!(alpha > 0.002 && width > 0) || n >= most) return false;
      const a = Math.min(1, alpha);
      for (let c = 0; c < 4; c++) {
        const v = n * 4 + c;
        position.setXYZ(v, x - origin[0], y - origin[1], z - origin[2]);
        size.setX(v, width);
        colour.setXYZW(v, r, g, b, a);
        kind.setXYZ(v, picture + (notForLens ? 2 : 0), adds ? 1 : 0, lies ? 1 : 0);
        thin.setX(v, thins ? 1 : 0);
      }
      kept.push({ name: pieceName, at: [x, y, z], size: width, alpha: a, adds, lies });
      n++;
      return true;
    },
    end(): number {
      // The uses mesh stays visible at rest. An empty draw has no rows to
      // send again for each lens sample. Its owner clears any old bounds.
      if (n > 0) {
        for (let k = 0; k < n; k++) order[k] = k;
        writeOrder(n);
        position.needsUpdate = true;
        size.needsUpdate = true;
        colour.needsUpdate = true;
        kind.needsUpdate = true;
        thin.needsUpdate = true;
      }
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
      ringTexture?.dispose();
      ringTexture = null;
      mesh.removeFromParent();
    },
  };
};
