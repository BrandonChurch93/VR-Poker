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

## Limits

No src line, no head, page or check file changed. Nothing mended, placed, offered, laid or deleted. No cause is named past what
the prints show.
