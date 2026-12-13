# PAPER.B7738.7 — item (iii): P3W and P2, the lines ON PAPER, NOT TYPED under src
The men's builder, 10:55 AM MT, Dec 13. Reading only. Nothing below is in any file of the repo but this paper. Line numbers are today's src/scenes/donnie/built/wear.ts on de06a74e (94 lines; the same file as the joined base: git diff --name-only 0743e0b4 de06a74e names only reach.ts and tests/men.topuprise.test.ts, as PAPER.B7725.8 has it). S and C are the two sheen numbers; they are yours to give; 1 and 1 draw as today.

## The thresholds, by number (both ways)
The light's own three steps of lights.ts l.1634, on the corner's STORED colour (not on diffuseColor after the grade):
- red: 0.54 to 0.60 · red less green: 0.20 to 0.25 · red less blue: 0.30 to 0.36.
- By sum on the file: 1.0000 on his skin [0.640, 0.307, 0.211]; 0.0000 on each of the nine cloth colours the main pass draws. Nearest: the stitching [0.560, 0.385, 0.145], 0.025 of red less green under the second step.
- P2 has no pixel to smooth over, so it takes the steps' middles: red at or over 0.57, red less green at or over 0.225, red less blue at or over 0.33. MEASURED by these: 1,338 of 5,187 corners are skin (962 drawn, 376 shadow only); 0 of the 6,964 main triangles has corners of both kinds (run X2).

## P3W — a mask line in the shader, from wear.ts (18 lines and 1; my RECKONED 10 to 14 FELL short)
After l.54:
```ts
/** Donnie's painted rough material: its sheen times `cloth` on cloth and `skin` on skin, told by the corner's stored colour. */
export const PAINTED_SHEEN = { skin: S, cloth: C } as const;
const sheenBySkin = (m: THREE.Material): void => {
  if (plainName(m.name) !== "donnie_painted" || m.userData.sheenBySkin) return;
  m.userData.sheenBySkin = true;
  const before = m.onBeforeCompile;
  const keyBefore = m.customProgramCacheKey.bind(m);
  m.customProgramCacheKey = () => `${keyBefore()}|donnie.sheenBySkin.1:${PAINTED_SHEEN.skin}:${PAINTED_SHEEN.cloth}`;
  m.onBeforeCompile = (shader, renderer) => {
    before.call(m, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_physical_fragment>",
      `#include <lights_physical_fragment>
#if defined( USE_SHEEN ) && ( defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) )
  material.sheenColor *= mix(${PAINTED_SHEEN.cloth.toFixed(4)}, ${PAINTED_SHEEN.skin.toFixed(4)}, smoothstep(0.54, 0.60, vColor.r) * smoothstep(0.20, 0.25, vColor.r - vColor.g) * smoothstep(0.30, 0.36, vColor.r - vColor.b));
#endif`,
    );
  };
};
```
and in the KEPT branch, between l.73 and l.74: `sheenBySkin(m);`
- BY FILE it stands on: three 0.185.0; color_pars_fragment declares `varying vec4 vColor`; color_fragment is `diffuseColor *= vColor`; lights_physical_fragment l.113 `material.sheenColor = sheenColor;` under USE_SHEEN. vColor is the stored corner colour, so the line does not depend on which patch of the light's wrote diffuseColor first.
- It joins the light's patches BY FILE: lights.ts l.1614 to 1619 keep the earlier onBeforeCompile and cache key and call them first. RECKONED, not read: three's Material.js (that onBeforeCompile and customProgramCacheKey are always functions).
- Cost: 0 draws, 0 triangles, 0 bytes of file, no picture, no file made again. The mask is then typed in two files (lights.ts l.1634 and wear.ts): if the light moves his steps, mine do not follow.

## P2 — a sheen colour picture made at load, in wear.ts (19 lines and 1, and 1 in man.ts; my RECKONED 25 to 35 FELL long)
After l.54:
```ts
export const PAINTED_SHEEN = { skin: S, cloth: C } as const;
/** The middles of the light's three steps for skin on a painted mesh (src/world/lights.ts). */
const SKIN = { red: 0.57, redLessGreen: 0.225, redLessBlue: 0.33 } as const;
const sheenPicture = (mesh: THREE.Mesh): void => {
  const m = mesh.material as THREE.MeshPhysicalMaterial;
  const colour = mesh.geometry.getAttribute("color");
  const uv = mesh.geometry.getAttribute("uv");
  if (Array.isArray(mesh.material) || plainName(m.name) !== "donnie_painted" || !colour || !uv || m.sheenColorMap) return;
  const c = Math.round(255 * PAINTED_SHEEN.cloth);
  const s = Math.round(255 * PAINTED_SHEEN.skin);
  const picture = new THREE.DataTexture(new Uint8Array([c, c, c, 255, s, s, s, 255]), 2, 1, THREE.RGBAFormat);
  picture.name = "donnie.built.sheen";
  picture.magFilter = picture.minFilter = THREE.NearestFilter;
  picture.needsUpdate = true;
  for (let i = 0; i < colour.count; i++) {
    const r = colour.getX(i), g = colour.getY(i), b = colour.getZ(i);
    uv.setXY(i, r >= SKIN.red && r - g >= SKIN.redLessGreen && r - b >= SKIN.redLessBlue ? 0.75 : 0.25, 0.5);
  }
  uv.needsUpdate = true;
  m.sheenColorMap = picture;
};
```
and after l.91: `sheenPicture(mesh);`; and one line where the man is disposed (src/scenes/donnie/built/man.ts, mine) to dispose the picture.
- BY FILE it stands on: GLTFLoader l.1124 to 1126 and three's l.117 (the sheen colour times the picture); the pack's l.284 to 287 ("a part going into a painted mesh has no use for its UVs").
- What it costs beyond P3W: it WRITES OVER the painted mesh's UVs (whether any shader line reads them today: NOT READ); it adds one picture of 8 bytes on the rough tier at load (the pack's "Pictures are not carried", l.434 to 435, speaks of the file; whether a picture made at load is inside B373 and B412 is yours to say); steps of 1/255; a picture to dispose.

## Forecast by line (nothing run; FORECAST, BY FILE)
| row | P3W | P2 | what the line is |
|---|---|---|---|
| tests/scene.donnie.body.test.ts l.100 to 101 (file size, meshes within the rough draw budget) | not red | not red | holds a rule (budget); reads the file, which neither way changes |
| l.147, 150, 154 (winding, watertight, triangles under 40,000) | not red | not red | holds a rule |
| l.175 to 190 (47 animations, STEP, no neck or head keys) | not red | not red | holds a rule |
| l.194 to 198 (every material of the file is WORN or KEPT) | not red | not red | holds a rule; names, no count |
| l.230 to 232 (wearWorld on the rough body in Node; neither empty; cream is satin) | not red | not red, if a DataTexture needs no page in Node (RECKONED) | holds a rule; the new lines DO run here (sets two functions, or makes the picture), nothing compiles |
| l.236 (kept contains donnie_painted) | not red | not red | holds a rule (B373, B412, as l.233 to 235 say) |
| l.283 to 284 (dispose) | not red | not red; it does not look for a picture left behind | holds a rule |
| tests/world.body.skin.test.ts l.90 to 102 (the light's patch on five made materials) | not red: the test makes its own materials and never calls wear.ts (imports l.6 to 9) | not red, the same | l.99 to 100 pin the TEXT of the light's first step: a pin that holds the rule "clothing stays untouched" (l.98) |
| l.105 to 113 (seven boxes within 10 of 255) | cannot go red | cannot go red | compares two tables typed in the file (l.13 to 21, l.24 to 43); it runs nothing and reads no page. With a new sheen on his hands, its rough rows donnie_R_hand and donnie_L_hand (l.30 to 31) would be numbers of a page no longer drawn: a pin of typed numbers, neither a found fault nor a rule that reads today |
| the holders of the rough body's sha256 7244158f…: src/scenes/men/sipyaw.rows.json l.7, sipcuts.rows.json l.7, holds.measured.json l.8, src/scenes/donnie/built/glass.json l.5 (and head.json by blob, as c88601c6 and C76 have it; not read again) | not red: the body file is not made again | not red | hold a rule (rows measured on these bytes) |
- No row found that holds wear.ts's bytes (rg wear.ts|built/wear under tests, src/scenes/men, src/scenes/donnie: imports and comments only). headsum.ts not touched, not read.
- Neither way pins a found fault. What no row would catch: the look itself (no picture is granted), and P2's picture left undisposed.
- Under B6419 both are a named builder's change on his own scratch branch with a forecast first; under B7738 neither is typed.

Nothing named, offered, laid; nothing MET; no way chosen.
