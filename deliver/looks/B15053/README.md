# B15053 · Room integration checks

MEASURED on 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0 (tree f2bd0276bbd6673a73c63f9642dec609f4c72685). Clean status before each check and after capture; all outputs made outside checkout. Stock record names 47fb7b4 without changes.

- Unmodified room.shaders passed 2/2 in 208.70 s. Rough and film back wall RGB 117/84/60 and 116/83/59. Both drew a developed print; zero shader, console shader and GL errors.
- Opened the whole film PNG. Walls, ceiling, fan, alcove, phone, beaded doorway, three men and table visible. No missing or black wall. Draw 201.69 s; 16 samples.
- The full PNG from F matches E (B15049, cffc38bfc16d8275e5797dab0b920258e7bda684) byte-for-byte by cmp. Both SHA256 d2faef2f8b0859d30fae2fed8d3466251f0f38454084e3296cd184cbf7205fa7. This applies only to room.v1 frame 33 on hand.before-draw seed 1987. The take hashes differ (F bfb1daee525f, E 8bb66381c4aa); this is not evidence of identical motion.
- Logs preserve command arguments. The 1280×720 JPEG is the uncropped resize only. All five files checked against the external originals.
