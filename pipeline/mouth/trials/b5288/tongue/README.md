# B5362 (4)(b): the tongue at the widest speech, its rows seen first (reads; no build, no draw)

Written 2:37 PM Mountain Time, 9 December 2026, by the first mouth's builder. Everything here is a read of files and stills that already exist:
the carried film file (sha256 e681627e…, VT90Rp's film), the rough file ad91a0d7…, and B5266's lit stills of them from seat1's camera
(1280 x 720). No file was built, no still was drawn, nothing is laid, named or offered. Luma is Rec. 709. "The number" of a px is
(greatest channel - least channel) / greatest channel.

## MEASURED

1. `tongue2.out`. The tongue's px (one-sided masks):

| tier | pose | tongue px | lit middle colour | middle luma | middle of the number | px under 0.25 | over the upper teeth's middle luma |
|---|---|---|---|---|---|---|---|
| film | widest speech | 259 | (164, 124, 112) | 134.6 | 0.33 | 127 (0.4903) | 0.751 |
| rough | widest speech | 228 | (155, 91, 70) | 102.9 | 0.55 | 7 (0.0307) | 0.581 |
| film | laugh's peak | 73 | (137, 76, 64) | 88.3 | 0.54 | 0 | 0.465 |
| rough | laugh's peak | 61 | (135, 78, 58) | 88.8 | 0.55 | 0 | 0.481 |

2. `palewho.out`, `pic_tongue.py`. On film the 127 px are ONE block, x 632..651, y 389..397, standing on the lower teeth's top line. Lines y 390
   to 396 read (163..173, 139..151, 137..149), the number 0.14 to 0.15. The line above the block (y 388) reads (185, 120, 105), the number 0.43:
   from that line to the next the red FALLS 21 levels while the green rises 14 and the blue 23. Both masks (one-sided and two-sided) name the
   tongue in all 64 sub-px of every px of the block. On rough the same place reads (172..176, 126..135, 104..123), the number 0.29 to 0.46.
3. `tonguerun.out`. Every px of the block stands on stored red 90 or more (127 of the 133 px at 90 or more read under 0.25; 0 of the 126 px
   under 90 do). The block's rows rest at depth z 0.1 to 32.0 mm (middle 18.4; 0.605 of its sub-px at 16 mm or more, tongueDown's flat front).
   At the laugh's peak NO sub-px of the tongue stands at 16 mm or more (greatest 9.4 mm; 27 rows).
4. `tonguerun.out`, a sum on stored colour alone (exact: the recipe's run, no light in it). Were film's tongueDown `front` 1.0 in place of 1.4,
   the stored colour under the tongue's px would be times 0.714 to 0.995 (middle 0.718) at the widest speech and times 0.716 to 0.992
   (middle 0.754) at the laugh's peak. The number reaches both poses nearly alike: it does not part them.
5. `nv.out`. The stored normals are one direction over the whole tongue at both poses, (-0.67, +0.30..0.33, -0.66) in the room, and look AWAY
   from the eye: stored normal . line to the eye is -0.99 to -0.91 on all 259 px (widest) and all 73 px (laugh). That is the recipe's oneLight
   (part 3, share 0.75, toward [0, 0, -1]) at work. The block and the rest of the tongue do NOT differ by it. They differ by the triangles'
   own faces: the block's triangles face up and forward (face . eye +0.85, up part +0.47), the rest face the eye (+0.99, up part +0.01).
   The 68 shapes carry no NORMAL moves.
6. `spec.out`. All rows of the piece (parts 1 to 5) stand on ONE uv on each tier: base texel (255, 255, 255); roughness 0.780 on film, 0.373
   on rough; metal 0 on both.
7. `spec.out`. Written as lit = d x stored + s x (1, 1, 1) in linear light, by least squares a px: the block's px give d 0.482, s 0.1527 (109
   levels alone), misfit 0.0125 in the middle; the tongue's other px give d 3.164 and s -0.1296. A part of light under nought is no light: the
   form is NOT a model of the game's light (the page's tone curve is not undone). It is kept as a description of the block only.

## NOT MET / UNKNOWN

- UNKNOWN: why the block reads grey. By 2 the lit colour is not one rising function of the stored colour across the block's edge, and by 5
  the stored normals are the same on both sides of that edge; so neither the stored colour alone nor the normals alone make the edge.
  STATED, untested: the light on the block differs from the light on the rest (the page draws shadows: `renderer.shadowMap.enabled` in the
  joiner's top d3a519d4, read not run).
- NO FORECAST of the lit still is made for any tongue number. My sum of a lit still failed its own check at dd910372 (off by 5.05 and 6.24
  levels against a limit of 0.5), and 7 fails the same way.
- WITHDRAWN before anything was made: the step I named in Report 255 (ONE recipe number on the tongue's front, fitted as a trial). By 4 the
  number moves the laugh as much as the widest speech; by 2 and 7 it is not shown that a darker stored colour makes the block less grey (under 7's
  description it makes it greyer: 0.14 would become 0.11); and a film trial of it is four film fits (two controls, the refit and the piece's
  file) of about 3.5 minutes each.

## NEXT, as words first: `PROBE_t.md`
