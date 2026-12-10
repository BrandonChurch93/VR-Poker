# The hem: what holds the film tier's rim under the rough tier's. A read, Dec 10, written 14:46 MT

Standing commit ad2d9f1ee8b7127a2991735405909344eecc3fc0, 0 changed. Frame 833, right cuff, four lines, as it stands.
Changes are made on the page alone or read from files (B5780 (2)): a read. No bar is called MET on it, no row is moved
by it, nothing is built. What a tracked hand does is UNKNOWN; scripted hands alone.

## The gap, MEASURED

Rim over cuff, line by line: rough 1.215, 1.233, 1.224, 1.215; film 1.135, 1.177, 1.162, 1.152; rough less film
0.056 to 0.080.

The same lines in the still's own luma, of 255 (`lum.py`; the cuff is the median 0.06 to 0.18 W in from the edge):

| | cuff's body | rim | sleeve | last 3 px |
|---|---|---|---|---|
| rough | 48.9, 48.0, 48.7, 48.4 | 59.4, 59.2, 59.6, 58.8 | 50.0, 49.8, 49.7, 49.7 | 38.6, 36.1, 38.0, 37.6 |
| film | 51.6, 49.5, 50.6, 50.9 | 58.6, 58.3, 58.8, 58.6 | 49.1, 48.9, 49.0, 48.9 | 39.9, 38.0, 38.9, 39.8 |
| film less rough | +2.7, +1.5, +1.9, +2.5 | -0.8, -0.9, -0.8, -0.2 | -0.9, -0.9, -0.7, -0.8 | +1.3, +1.9, +0.9, +2.2 |

So the gap lies mostly under the line, not over it: the film tier's cuff body is 1.5 to 2.7 of 255 brighter (3 to 6 in
100) while its rim is 0.2 to 0.9 dimmer. With film's rim over rough's body the four lines would read 1.198, 1.215,
1.207, 1.211: 0.004 to 0.018 under rough. By that count the body holds 67 to 93 in 100 of the gap on the four lines,
the rim the rest.

## Red first

1. What makes the film tier's cuff body brighter than the rough tier's is NOT FOUND by this read. Every part read below
   holds none of it, or pulls the other way. Left unread, so UNKNOWN: the film cuff's own material against the rough
   tier's one hand material (its roughness picture; its specularIntensity, 0.44 as the page prints it, against the rough tier's small shine picture);
   16 samples spread over the shutter against 1 with 4 on the edges; the hand in the lamp's shadow pass; the lamp's
   shadow map (2048 against 1024).
2. Two switches of the first run did not take on the page and read nothing: the top lights' castShadow off (0 px) and
   the lamp's shadow map at half its side (0 px). The page writes those again in each draw. They are not read.
   The top lights' intensity, set once, did not take either (0 px on the rough page; the page wrote 6.200 back); it was
   then held at 0
   and that run is the one in the table.
3. I cleared the first run's stills (`og_833`) before reading their own luma; the sheen still was drawn again in the
   last run and came out the same to the px count (239,465 px differ, 48,749 by a step over 8, both times). The shine
   still was not drawn again: its body luma is not read.

## Part by part (nulls: as it stands against all put back 0 px on every run; exit 0; tree 0 changed)

| part changed on the film page | px that differ | rim over cuff, four lines | against as it stands | cuff's body | holds the gap? |
|---|---|---|---|---|---|
| as it stands | | 1.135, 1.177, 1.162, 1.152 | | 51.6, 49.5, 50.6, 50.9 | |
| the cuff's sheen 0 | 239,465 | 1.141, 1.190, 1.190, 1.170 | +0.006 to +0.028 | 52.6, 50.7, 50.8, 51.4 | no: the body grows brighter still (+0.2 to +1.2); the rim grows by 1.4 to 2.0 |
| the cuff's shine (specularIntensity) 0 | 91,713, none over 8 | 1.119, 1.181, 1.166, 1.137 | -0.016 to +0.004 | not read | no |
| the three men's top lights held at 0 | 935,922 | the same on all four lines | 0 | the same | no: they do not reach these lines |
| sheen 0 and the top lights at 0 | 1,173,501 | as sheen 0 | | as sheen 0 | no |
| the colour and bend pictures at half their side (512) | 92,393, none of them on the right cuff's hem | the same on all four lines | 0 | the same | no (see the next section) |
| the colour picture read with anisotropy 16 | 224,326 | 1.124, 1.169, 1.149, 1.123 | -0.029 to -0.008 | 51.5, 49.6, 50.6, 51.1 | no |
| colour and bend with anisotropy 16 | 225,301 | 1.111, 1.161, 1.154, 1.134 | -0.024 to -0.008 | 51.6, 49.9, 49.9, 50.7 | no |
| colour and bend read without their smaller copies | 240,471 | 1.152, 1.209, 1.184, 1.150 | -0.002 to +0.032 | 49.1, 46.8, 48.0, 48.7 | in part: the body falls by 2.2 to 2.7, and the rim falls by 1.7 to 2.6 with it |
| all of the first run (sheen 0, shine 0, half pictures) | not kept | 1.139, 1.189, 1.191, 1.168 | +0.004 to +0.029 | not read | no |

On the rough page: the top lights held at 0 change 902,174 px and nothing on the four lines; anisotropy 16 on the
sheet moves the rim by -0.004 to +0.021; without the smaller copies by -0.010 to +0.002 (the body 48.3 to 49.7).
Both tiers read their pictures with anisotropy 1 and trilinear smaller copies as they stand (printed by the page).

## The two pictures, by file read (`rows_pic.py`, `t_rows_pic.txt`; the standing pictures built unchanged)

| | rough (512 x 512 of the sheet) | film (1024 x 1024) |
|---|---|---|
| the lip's greatest row, median luma | 89.7 | 89.7 |
| the body's median luma | 64.4 | 63.1 |
| lip over body by medians | 1.393 | 1.421 |
| lip over body, each taken as a mean in linear light and brought back | 1.129 (105.5 over 93.5) | 1.133 (105.5 over 93.1) |
| rows of the lip at half its rise or more | 4 | 9 |

- The pictures do not hold the gap: lip over body is the same on both to 0.03 by medians and to 0.004 by means.
- MEASURED: the lip stands 1.39 to 1.42 over the body in the picture by medians, and 1.13 by linear means. The weave is
  dark with pale threads (body median 63 to 64, linear mean 93, of 255). MEASURED: halving the film pictures changes
  0 px on the right cuff's hem at frame 833 (and 92,393 px elsewhere on the cuffs and sleeves). STATED by me from
  that: the page draws that hem from the half size copy or a smaller one already; a smaller copy holds the mean of
  what it covers.
- STATED by me from those, not shown by a draw: this is why the drawn rim (1.14 to 1.23) lies near the pictures'
  mean ratio (1.13) and far under their median ratio (1.39 to 1.42), on both tiers alike. It would mean a lip is to
  be judged by what it does to the mean of the cloth, not to its dark ground.

## What this read says for the hem trial

- The tiers' gap is real at frame 833, 400 and 1500 (HEM_LEAN_READ.md), and its holder is not found. By this read it
  is not in the pictures, the texels, the picture's filtering, the sheen, the shine or the men's lights.
- A trial that must hold both tiers with one picture form therefore has no known lever for the gap. What is left to
  offer is what (HT)'s road A already says: a lip per tier; or the unread parts above read first.
