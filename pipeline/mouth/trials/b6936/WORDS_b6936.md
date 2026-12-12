# WORDS_b6936.md: B6936, written step by step, each step before its tool runs

## Step 1: B6936 (1), by file, no page start

A reader, `gmorph_b6936.py`, pushed before it runs, reads b6921's pushed vertex text and print. I have not read lines 329 to 335.

The rule, STATED:

1. The lines 329 to 335 of the text are printed as they stand.
2. Each is set, spaces taken out, beside one of these seven, in order (the seven the lay's sum stands for):
   `vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {`,
   `int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;`, `int y = texelIndex / morphTargetsTextureSize.x;`,
   `int x = texelIndex - y * morphTargetsTextureSize.x;`, `ivec3 morphUV = ivec3( x, y, morphTargetIndex );`,
   `return texelFetch( morphTargetsTexture, morphUV, 0 );`, `}`.
3. By sum, with the text's own `MORPHTARGETS_TEXTURE_STRIDE` and `MORPHTARGETS_COUNT` and the print's `morphTargetsTextureSize`:
   for every point v of the head and offset 0 (the call of line 581), the texel those seven lines fetch. The lay's sum takes, for
   shape k, the k-th array's point v. The two are the same index where the texel is (v, 0) of layer k.
4. STATED, not read here: what the texture holds; that `gl_VertexID` is the point's number in the point buffer.

Forecast, written before the start:

- (G1) one start, exit 0, under 5 s; bound 60 s.
- (G2) lines 329 to 335 as the seven of the rule: 7 of 7.
- (G3) `MORPHTARGETS_TEXTURE_STRIDE` 1; `MORPHTARGETS_COUNT` 68; the texture's size 7439 by 1; the head's points 7439.
- (G4) points whose texel is (v, 0): 7439 of 7439. Differences named between getMorph and the lay's sum: 0.

If (G2) to (G4) hold, B6936 (2) has nothing to sum and that is said. If one falls, the difference is summed as B6936 (2) rules.

## Step 2: B6936 (3), read (b), ONE page start, nothing of the scene changed

Written after step 1 read (out/gmorph.out at 4258aa7f2: no difference named) and before any tool of step 2 is written.

A maker, `mk_gdraw_b6936.py`, pushed before it runs, writes `gdraw_b6936.mjs` and `chain_b6936.sh` from b6921's pushed drawer and
chain by content. Both are pushed before any stage. The stages go one call at a time: check, ps, tip, draw, back.

The rule, STATED:

1. The drawer is b6921's with ONE still more at the cell (the gpu still), after the with still and before the still after. The
   head alone carries a hook after its draw. At that hook, with the head's program and point lists still current:
   - the point buffer: the buffer the attribute `position` is fed from, its size, type, stride and offset as the GL holds them,
     its bytes by `getBufferSubData`;
   - the shapes' texture: the texture bound at the unit the uniform `morphTargetsTexture` names, each of its 68 layers put on
     a framebuffer of the read's own and read by `readPixels` as RGBA floats.
2. Each is set, in the page, value by value against the arrays of the geometry the head is drawn with (all 68 shapes). The
   point buffer's bytes and the x, y, z of the 22 shapes whose weight is not 0 are handed out, and their sha256 is set by file
   against b6921's pushed print (`withRead.arrays`).
3. What the read sets on the GL and puts back: the read framebuffer, the array buffer binding, the active texture unit, the
   pixel pack buffer binding. It asks for `EXT_color_buffer_float` by name (three's own start asks for it too: STATED). It
   draws nothing, writes no buffer and no texture, sets nothing of the scene. Each binding is read before and after.
4. NOT READ, by name: the face list on the GPU (B6936 (3) names the point buffer and the shapes' texture; my Report 452 said
   "its face list" too, which was more than the ruling).

Forecast, written before the start (last three starts: 250, 250, 254 s; b6921's with still 3.11 s):

- (H1) one start, exit 0, 258 s; bound 322 s by the wall (1.25 times); the drawer begins no cell past 300 s.
- (H2) 6 stills; the gpu still's bytes are the plain's; draws of the head read: 1; the hook back; errors 0.
- (H3) the point buffer: size 3, FLOAT, not normalized, stride 0, offset 0; 89,268 bytes; values other than the geometry's:
  0 of 22,317; sha256 begins 28e73deff18e5753 (b6921's).
- (H4) the shapes' texture: unit 1; layers read 68 of 68; x, y, z other than the shapes' arrays: 0 of all
  (68 layers of 22,317 values each); w not 0: 0.
- (H5) the 22 shapes whose weight is not 0: sha256 as b6921's print for 22 of 22.
- (H6) bindings not back: 0; GL errors: 0.
- (H7) the stored depth at the four samples as b6921's: 1.129952, 1.131229, 1.128937, 1.108955 m.

By B6889 (3) a start that reads otherwise than its forecast stops this line of work and I mail. By B6936 (5) a start ended by
its bound alone, with no reading, may go once more at 483 s (1.5 times the bound), said in the next mail. No start under
1,640 MB free on root.

Carried by B6948 (1), written 4:45 AM MT: the words of step 2 above stood on the tree, not pushed, when the turn ended at
4:31 AM; they are pushed as they stood. No tool of step 2 was written and no start ran. By B6948 (4): stop at 1,600 MB free.

## Limits

No src line, no head, page or check file changed. Nothing mended, placed, offered, laid or deleted. No cause is named past what
the prints show.
