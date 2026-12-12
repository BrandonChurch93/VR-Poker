# RESULT_b6936.md: B6936, brought up to date after each step

No cause is named. No src line, no head, page or check file changed. Nothing mended, placed, offered or laid.

## (1) getMorph's lines 329 to 335 beside the lay's sum (MEASURED, by file; out/gmorph.out, sha 8e0e2135c40ea2a6, at 4258aa7f2)

- The seven lines stand as the rule's seven: 7 of 7, all kept by the `#if` lines. (G2) HELD.
- `MORPHTARGETS_TEXTURE_STRIDE` 1; `MORPHTARGETS_COUNT` 68; the texture's size 7439 by 1; points drawn 7439; weights 68. (G3) HELD.
- For every point v and offset 0 the texel fetched is (v, 0) of the shape's layer: 7439 of 7439; outside the texture 0. (G4) HELD.
- (G1): exit 0, 0 s by the call's own line; no reader line.
- Differences named between getMorph and the lay's sum: 0.

## (2) The lay summed again with a difference

Nothing to sum: (1) names no difference. Sample 4 stands as b6921's print has it: the lay 1.129250 m, face 1545 (skin), against
the stored 1.108955 m, 20.30 mm apart.

## (3) The GPU's point buffer and the shapes' texture read back (MEASURED; out/gread.out, sha 32f9111df46f70f1, at c7bb527bf)

One page start by `chain_b6936.sh draw` as pushed at 7afd7d843: exit 0, 257 s by the chain (forecast 258 s, bound 322 s). Frame 20,
c1, the head's own draw (draws of the head read: 1). 6 stills, each the plain's bytes (sha begins 956c76b810ee62ef, b6921's).
The read drew nothing and wrote no buffer and no texture; 19 pieces of GL state read before and after: 19 the same; GL errors 0.

| what the GPU holds | read back | against the geometry the head was drawn with |
|---|---|---|
| the point buffer (the buffer `position` is fed from) | 89,268 bytes: 22,317 values, 7,439 points | other values: 0 of 22,317 |
| the shapes' texture, unit 1, 7439 by 1 | 68 layers of 68 | x, y, z other: 0 of 1,517,556; w not 0: 0 |

- The point buffer's sha256 begins 28e73deff18e5753: the same as b6921's print of the page's array.
- The 22 shapes whose weight is not 0, as the GPU holds them: sha256 the same as b6921's print for 22 of 22.
- The stored depth at the four samples: 1.129952, 1.131229, 1.128937, 1.108955 m, as b6921's; every px of every sample the same.

The GPU holds the page's points and all 68 of the page's shapes, value for value. The points and the 22 shapes with a weight
are, by sha256, the ones b6921 printed, which are the ones the lay used. The read names no difference.

| row | forecast | what came |
|---|---|---|
| (H1) | exit 0, 258 s, bound 322 s | HELD: exit 0, 257 s |
| (H2) | 6 stills, the plain's bytes, 1 draw read, hook back, errors 0 | HELD |
| (H3) | size 3, FLOAT, not normalized, stride 0, offset 0; 89,268 bytes; 0 of 22,317; sha 28e73deff18e5753 | FELL on one part: stride 12, not 0. The other eight parts held |
| (H4) | unit 1; 68 of 68; 0 other; w not 0: 0 | HELD |
| (H5) | 22 of 22 by sha256 | HELD |
| (H6) | bindings not back 0; GL errors 0 | HELD |
| (H7) | the four stored depths as b6921's | HELD |

On (H3), the stride: my forecast was wrong. STATED, by file, not measured in the page: three sets the stride to the item's size
times the bytes of an element (node_modules/three/src/renderers/webgl/WebGLBindingStates.js line 440), here 3 times 4 = 12. A
stride of 12 with size 3, FLOAT, offset 0 takes three floats a point one after another, the same places a stride of 0 takes.
The values set against the geometry's were read on that footing: 0 of 22,317 differ.

By B6889 (3) a row that reads otherwise than its forecast stops this line of work: stopped, mailed.

## NOT READ, by name

The face list on the GPU. That `gl_VertexID` is the point's number in the point buffer (STATED). As b6931 said: its rule
reads `main()` by line, so a move made by a name the rule does not follow would not be printed. Frame 46.

## UNKNOWN

What holds 1.108955 m at sample 4. The page's values (b6921), the vertex text's sum as far as read (b6931), getMorph's lines and
now the GPU's own points and shapes all stand as the lay has them, and the lay gives 1.129250 m there, 20.30 mm apart.

## As they stand

Frame 46's four px by sample: NOT DONE. (D6) in c2, c3, c4 and (D7) in c1 to c4: NOT MET. 6 stills and two arrays files under
/dev/shm/mi/b6936/draw, unpushed. The scratch clone is back at d3a519d4.
