# B7842 3: the lines between the laid paint and the drawn px, by
# file. The page's tone is my sums' tone term for term, so the
# jaw's gap DOES NOT CLOSE by it

Written 1:13 PM MT, Dec 14, by Donnie's head's second builder. Reads
named, rule and F249 to F251 first at 7c4825c0d. By file only: no
start, no test run, no line typed, nothing painted, no setting
chosen, no sum run, no mail to the light's builder. Home tree
/tmp/w/j3 on 0743e0b4e, 0 changed; three 0.185.0.

## MISSES, first

1. Reads made that 7c4825c0d did not name: config/look.json (the
   grade's numbers live there, outside src; read by key);
   config/showcase.json (the tiers' samples, by key); one rg over
   public's json and kit (noise, nothing used); the placed heads'
   material keys by my loader; one line of three's GLTFLoader.
2. I ran rm -rf on pipeline/mouth/__pycache__ in the HOME tree
   without looking first whether one stood there. The tree's
   status is 0 changed on 0743e0b4e. Whether I removed a folder:
   NOT KNOWN. I do not type rm in that tree again.
3. His paper ffaf67346c: NOT READ (not in my store; to read it by
   git needs a fetch, which B7792 bars and B7842 does not name).
4. My 1:00 PM mail's unlike numbers: told 1:09 PM (0de1731ac).

## (i) The lines, in the order a px passes them

Sort: K known to my sums; P plain (times the paint, cancels in
drawn over twin); B bends, NOT in my sums. For BOTH boxes unless
said. "three" is node_modules/three/src/renderers/shaders/
ShaderLib/meshphysical.glsl.js.

 1. The head file's colour picture: 8 bit sRGB texel, sampler
    linear, with mipmaps (9729, 9987). three 171, map_fragment.
    K for the texel (my sums take the nearest one); B for the
    filter where the paint has an edge (the jaw's patch).
 2. three 172, color_fragment: times the head's vertex colour
    (COLOR_0 is in the file; the loader turns it on, GLTFLoader
    3504). P.
 3. src/world/lights.ts 1448 hook, 1452 to 1465: the skin grade,
    1.92, 2.48, 2.28 (158). P on these boxes: its mask is 1.0000
    on every px before and after the paint (sum 1ff42731).
 4. three 176 and lights.ts 1484 to 1486: roughness, 0.91 or
    over. Not on the paint.
 5. three 185 to 187: three's lights. Direct diffuse and indirect
    diffuse: P. lights.ts 1507 to 1543, the wrap (0.05, 890): P.
    Direct specular: light BESIDE the paint: B.
 6. lights.ts 1502 hook, 1504: the felt lamp, times the paint,
    gated by smoothstep(0.24, 0.015, lightness of direct diffuse):
    B. Then 1410 brow, 1415 lower lid, 1420 forehead knee: none
    reaches a box. Crown cap 1393: off for Donnie (167).
 7. lights.ts 1424, the lip knee: ONE factor from the peak channel
    on direct diffuse, indirect diffuse, direct specular. JAW box:
    K since 2df84455c (half the drawn rise at rest). CHEEK box:
    mask 0.
 8. three 191, aomap: the head file has no such picture. Nothing.
 9. three 193 to 198: diffuse plus specular. Indirect specular
    (the room on the skin's sheen) joins HERE, after the knee,
    beside the paint: B, not sized.
10. three 216 to 218: on the page the frame is drawn into the
    Sampler with NO tone (src/core/sampler.ts 251 to 252) into a
    linear half-float target (190 to 194). Nothing.
11. sampler.ts 1 to 3, 294 to 342: the tier's samples averaged in
    linear light, jittered across the px, the lens (radius 0.0015
    m, focus 1.25 m, config/look.json) and the open shutter. Film
    16 samples; rough 1 sample with 4x MSAA (src/capture/api.ts
    366 to 367, config/showcase.json). P where the paint is even;
    B at a patch's edge and on a face that moves in the shutter.
12. sampler.ts 76 to 107, the grade pass: max(c, 0); times
    exposure over 0.6; three's ACES fit (83 to 96); times gain
    plus lift (103); saturation about the luma (104 to 105); cut
    to 0..1; sRGB (98 to 100, 106). Numbers, config/look.json:
    exposure 1.0, aces, gain 1.13, 0.93, 0.93, lift 0, 0, 0,
    saturation 1. K.
13. The still written as 8 bit: api.ts, not read further.

## (ii) ONE jaw sum through the page's tone: no sum to run

My tone (b7610.driver.py 33 to 40, used by every sum since):
backl = px over the gain, three's output matrix turned back, the
ACES fit turned back, the input matrix turned back, times 0.6; fwd
the same forward. Set beside sampler.ts 83 to 107 term for term:
the same two matrices, the same five numbers of the fit, the same
0.6, the same gain, lift 0 and saturation 1 (no-ops), the same
sRGB. THE PAGE'S TONE IS MY SUMS' TONE. By the rule no sum is run.

So the jaw's 2.9 to 3.1 in 100 DOES NOT CLOSE by the tone curve:
it was read THROUGH that curve turned back. What the curve does
to it is the unit only: 2.9 to 3.1 before tone is 1.2 in levels
(mailed 1:09 PM). What closes half of it at rest is the lip knee
(0de1731ac), not the tone.

## (iii) Not reached

It does not close; no paper's plain sums change by the tone. (My
"plain factors" are plain BEFORE tone; they lack lines 5, 6, 7, 9
and 11 above, not line 12.)

## FOUND beside it, BY HAND from 1ff42731's rows (drawn over paint
## laid, r, g, b)

    picture      cheek                   jaw
    film rest    0.9756 0.9716 0.9729    1.0321 1.0299 1.0299
    film laugh   0.9642 0.9585 0.9602    1.0971 1.0240 1.0185
    rough laugh  0.9606 0.9576 0.9574    1.0904 1.0227 1.0218
    rough rest   0.9754 0.9730 0.9724    1.0305 1.0284 1.0281

- The CHEEK's gap is ONE factor on all three channels, to 0.004 at
  rest and 0.006 on the laughs: 0.973 at rest, 0.960 on the
  laughs. A light beside the paint (lines 5, 9) would have to be
  redder than the skin's own px to do that; a gate under the paint
  (line 6) does it by kind. NOT SHOWN.
- The JAW at rest is ONE factor, 1.030 (the knee's kind). On the
  laughs green and blue are 1.02 and RED ALONE stands 0.07 over:
  as if about 0.4 of the box's px drew red unpainted. The jaw's
  paint lies on the jaw box alone, with hard edges. So the laughs'
  red may be MY READER's: the box carried onto a laughing face
  off the painted patch, or line 11's shutter. NOT SHOWN; a
  forecast for the next sum, not a finding.

## Forecasts

- F249 STOOD by file, term for term.
- F250 NOT TESTED (F249 stood).
- F251 STOOD by file in part: indirect specular is such a line
  (9). NOT SIZED; and by hand the cheek's gap is not of its kind.

## OWED

- The laughs' red: where the painted patch truly lies on the
  drawn laugh stills against where my reader carries the box.
- The felt lamp's gate summed (the lamp's strength at the frame).
- Brackets: B7827_1_1, B7827_5_5_2_1 (units).

No bar MET. Nothing named, offered or laid.
