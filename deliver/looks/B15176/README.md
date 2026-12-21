# B15176 · Type and shader checks

MEASURED on 78b2c2318836505ce9ea617278c4a2257b26ae4f, tree 54b317ad36c331c96553812a0a12f30cd8b50e47. Clean before and after each successful run, no product changes. Raw logs outside checkout, then copied here. No still requested or drawn.

- Initial typecheck failed in 8.21 s because this sparse checkout omitted tracked inputs. See typecheck176.log. Added exactly parts/PARTS.json, kit/notes/third_reader/backed22.ts, pipeline/faces/lips_gap.ts and pipeline/look/bench/hands_tools/{card_fit,hold_fit}.ts from this commit to the checkout. No flags or sources changed.
- Unchanged npm run typecheck (tsc --noEmit) passed in 8.51 s, typecheck176-full.log.
- Unchanged npm test -- tests/room.shaders.test.ts passed 2/2 in 210.50 s. Rough 142 compiled / 71 linked, wall 117/84/60. Film 216/108, wall 116/83/59. Both drew the developed print, zero shader, console shader and GL errors.
