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

## Added 14:56 MT: where across the cuff the film tier is brighter (`wide.py`, `t_wide.txt`; `wide2.py`, `t_wide2.txt`)

Both pages as they stand at frame 833, drawn again for this (nulls 0 px, exit 0, tree 0 changed). The median profile
across the hem, the four lines averaged, in bands of 0.02 W; luma of 255; minus is in from the edge, plus is out past it.

| band, W | px from the edge | rough | film | film less rough | what lies there |
|---|---|---|---|---|---|
| -0.20 to -0.18 | -45 to -41 | 47.1 | 50.2 | +3.0 | cloth |
| -0.18 to -0.16 | -40 to -37 | 50.3 | 53.4 | +3.1 | the second stitch row |
| -0.16 to -0.14 | -36 to -32 | 49.2 | 54.6 | +5.3 | the second stitch row |
| -0.14 to -0.12 | -31 to -28 | 46.3 | 48.0 | +1.7 | cloth between the rows |
| -0.12 to -0.10 | -27 to -23 | 47.6 | 49.1 | +1.5 | cloth between the rows |
| -0.10 to -0.08 | -22 to -19 | 52.1 | 58.3 | +6.2 | the first stitch row |
| -0.08 to -0.06 | -18 to -14 | 49.1 | 49.6 | +0.6 | cloth |
| -0.06 to -0.04 | -13 to -10 | 57.2 | 56.2 | -1.0 | the lip |
| -0.04 to -0.02 | -9 to -5 | 54.9 | 55.8 | +0.9 | the lip |
| -0.02 to 0 | -4 to -1 | 40.4 | 42.2 | +1.9 | the lip's fall |
| 0 to +0.02 | 0 to +4 | 24.7 | 24.2 | -0.5 | the shade |
| +0.02 to +0.04 | +5 to +8 | 40.3 | 39.2 | -1.1 | the shade's rise |
| +0.04 to +0.20 | +9 to +44 | 48.1 to 51.0 | 48.1 to 50.7 | -1.5 to +0.5 | the sleeve |

The bar's tool takes the cuff as the median from 0.06 to 0.18 W in; both stitch rows lie inside that band on ours.
Line by line (MEASURED):

| | rough | film | film less rough |
|---|---|---|---|
| the cuff as the tool takes it | 48.9, 48.0, 48.7, 48.4 | 51.6, 49.5, 50.6, 50.9 | +2.7, +1.5, +1.9, +2.5 |
| the cloth between the rows alone | 48.1, 47.0, 47.2, 46.6 | 49.0, 48.1, 49.0, 48.3 | +0.9, +1.1, +1.8, +1.6 |
| the first row at its most | 56.1, 55.5, 55.9, 55.9 | 64.7, 63.9, 62.2, 63.6 | +8.6, +8.4, +6.3, +7.7 |
| the second row at its most | 52.1, 53.3, 53.8, 54.1 | 57.9, 57.8, 57.1, 58.0 | +5.8, +4.5, +3.3, +3.9 |
| rim over cuff (the bar's own number) | 1.215, 1.233, 1.224, 1.215 | 1.135, 1.177, 1.162, 1.152 | gap 0.080, 0.056, 0.062, 0.063 |
| rim over the cloth between the rows (beside; not a bar) | 1.235, 1.261, 1.263, 1.261 | 1.196, 1.211, 1.199, 1.214 | gap 0.039, 0.049, 0.064, 0.047 |

- One holder is found, in part: the stitch rows. The film tier's rows read 6.3 to 8.6 (first) and 3.3 to 5.8 (second)
  brighter at their most than the rough tier's, and they lie in the band the cuff is taken from. With the rows left
  out the gap is 0.041, 0.007, -0.002 and 0.016 smaller on the four lines: the rows hold up to half of it on one line
  and none on another. This agrees with the thread read of 12:46 (thread over cloth 1.44 to 1.55 on film, 1.39 to 1.43
  on rough; THREAD_COLOUR #916a63 film, #836260 rough).
- What is left, 0.039 to 0.064, is the cloth between the rows 0.9 to 1.8 brighter on film with the lip 1.0 dimmer to
  0.9 brighter. Its holder: NOT FOUND, as in red line 1.
- The rim over the cloth between the rows is printed beside the bar's number only to part the gap. It is not a bar,
  it is not read on the copies, and no row moves by it.


## Added 15:08 MT: the stitch rows' weight in the bar's band for the cuff, the copies' eleven beside ours

A read. No bar is called MET on it, no row is moved by it, no bar's own number is measured again: the tables are made
from the prints of thr_place.py on the /tmp copies (12:46, t_thr_place.txt) and of the same tool (hem_rows.py --rows)
on both pages as they stand at frame 833, drawn again for this (hw.sh; ow_rough.log, ow_film.log: exit 0, 0 changed,
nulls 0 px). Tools: rows_weight.py, rows_peaks.py, rw_sum.py, copies_wide.py; tables t_rows_833.txt,
t_rows_weight.txt (copies and frame 400), t_rows_weight_833.txt, t_rows_peaks.txt, t_rw_sum.txt, t_copies_wide.txt.

How it is read: across the hem in steps of 0.005 W, a step is thread where red less blue lies past halfway from the
cloth's to the row's peak. The bar's tool takes the cuff as the median 0.06 to 0.18 W in: 25 steps. "The cloth alone"
is the median of those steps with the thread's left out. The prints hold luma to 0.01 of the cuff, so "cuff over
cloth" is good to about 0.005 to 0.010.

### Red first (all MEASURED)

- Where the rows lie against the tool's band. On H3's five and H4's four cuffs the first row lies 0.050 to 0.054 W in,
  OUT of the band; only the second row (0.116 to 0.122) lies in it. On H5's two cuffs both lie in it (0.060, 0.069;
  0.138, 0.145). On ours at 833 both rows lie in it on every line and both tiers (0.091 to 0.098; 0.153 to 0.169).
- How the rows read in luma. The copies' rows at their peak of hue read 0.77 to 1.06 (first) and 1.04 to 1.20
  (second) of the tool's cuff, and their thread steps in the band 0.74 to 1.19: darker as often as brighter. Ours
  read 1.14 to 1.19 and 1.01 to 1.11 on rough, 1.25 to 1.29 and 1.13 to 1.17 on film, and no thread step in the band
  reads under 0.99.
- What that does to the tool's cuff. On the copies the thread takes 3 to 7 of the 25 steps and the tool's cuff is
  0.971 to 1.005 of the cloth alone: the rows leave it or lower it. On ours the thread takes 5 to 9 steps on rough
  and 8 to 10 on film, and the tool's cuff is 1.010 to 1.041 of the cloth alone on rough and 1.031 to 1.052 on film:
  the rows raise it, so they lower the rim's number, which is the rim over that cuff.
- The rim over the cloth alone (NOT a bar; printed only to part the cause): the copies' eleven 1.230 to 1.403, the
  four the bar was written from 1.354, 1.403, 1.300, 1.267; ours rough 1.227, 1.246, 1.274, 1.252; ours film 1.194,
  1.213, 1.198, 1.206. So with the rows' weight taken out the same way on all, rough lies 0.003 under the copies'
  least on one line and inside their span on three; film lies 0.017 to 0.036 under it on all four.
- The tiers' gap by this read: by the bar 0.080, 0.056, 0.062, 0.063; over the cloth alone 0.033, 0.033, 0.076,
  0.046. The rows hold 0.047, 0.023, -0.014, 0.017 of it. (The section above read 0.041, 0.007, -0.002, 0.016 with
  the rows found by luma alone; the two reads part by up to 0.016 on a line.) The rest has no holder found.
- The pale rim's own place, by luma in bands of 0.01 W (copies_wide.py): the copies' rim is at its most 0.01 to
  0.03 W in (1.22 to 1.37 of the cuff by band) and their last band at the edge reads 0.83 to 1.21; ours is at its
  most 0.04 to 0.05 W in (1.21 to 1.23 rough, 1.12 to 1.17 film) and its last band reads 0.69 to 0.72 on both tiers.
  This is the row (H3n) already named; it is said here beside the rows only because both lie in W from one edge.

### What is not said

- That the rows should move or the thread dim: no bar is written for the rows' place in W or for the thread's luma
  in the cuff's band; the thread's colour reads inside the bars written for it (12:46). The lead rules.
- What a tracked hand does: UNKNOWN.


## Added 15:52 MT: the cuff's material, the rest of its parts one at a time; then one plain material on both tiers

A read (B5780 (2): changes on the page alone). No bar is called MET on it, no row is moved by it, nothing is built.
Frame 833, right cuff, four lines, both pages; every run: exit 0, tree 0 changed, as it stands against all put back
0 px. The material's state is printed before and after each draw (ob_rough.log, ob_film.log, oc_rough.log,
oc_film.log) and held through every draw.

### Red first

- My 2:47 PM split ("the body holds 67 to 93 in 100 of the gap") was counted on raw luma. With one plain material
  on both tiers the film's cuff reads 1.030 times the rough's on every line, body and rim alike: that much is shape,
  lights and shadows, not cloth. With that factor taken out the split turns over: the rim holds 64 to 98 in 100 of
  the gap and the body 2 to 36 (gap_split.py; a sum on measured luma, not a draw).
- A slip: I wrote this run's script under the name hb.sh, over my own script of read (b). The old one stands on
  scratch unchanged and is put back in /tmp; the new one is pushed as hb6.sh, and its tables as t6_ and t6l_ (the
  names tb_rough.txt and tb_film.txt on scratch are read (b)'s and are not written over).
- A second slip, mended before the push: fixprof.py and fixprof2.py read the hem with no slide along the line; the
  hem is not straight to the px, so they blur the rim (1.13 where the bar's tool reads 1.22). Their tables are pushed
  and named as not to be used near the edge. The table below is by hem_bars_fit.py: the bar's own tool with the edge
  found on the frame as it stands and kept for the other stills of that tier (check: as it stands by that road gives
  the bar's own numbers to the last digit).

### One part off at a time (parts6.mjs, hb6.sh; t_tb_sum.txt): MEASURED

| part off, on both pages | px that differ, rough; film | rim rough | rim film | the gap | against the standing gap |
|---|---|---|---|---|---|
| as it stands | | 1.215, 1.233, 1.224, 1.215 | 1.135, 1.177, 1.162, 1.152 | 0.080, 0.056, 0.062, 0.063 | |
| the shade picture (aoMapIntensity 0) | 13,144; 2,136 | 1.215, 1.233, 1.219, 1.215 | the same | 0.080, 0.056, 0.057, 0.063 | 0 to -0.005 |
| the bend (normalScale 0) | 222,529; 217,668 | 1.209, 1.235, 1.227, 1.207 | 1.119, 1.171, 1.159, 1.125 | 0.090, 0.064, 0.068, 0.082 | +0.006 to +0.019 |
| the roughness picture off, roughness 1 flat | 49,350; 38,256 | 1.215, 1.233, 1.225, 1.218 | 1.118, 1.178, 1.162, 1.151 | 0.097, 0.055, 0.063, 0.067 | -0.001 to +0.017 |
| metalness 0, its picture off | 983; 0 | the same | the same | the same | 0 |
| envMapIntensity 0 | 0; 0 | the same | the same | the same | 0 |

- None of them holds the gap; the bend and the roughness picture widen it when taken off.
- Metalness on film: 0 px, for it stands at 0 already. On rough its 983 px lie off the four lines.
- envMapIntensity: 0 px on both, and that is not a switch that failed to take: the page prints no scene environment
  and no environment picture on the material, so there is nothing for it to act on.

### The colour picture off; then one plain material on both tiers (parts7.mjs, hc.sh, fit_tab.py; t_fit_tab.txt): MEASURED

"Plain": the cuff's meshes given one material, the same on both tiers: the material's own kind, colour #808080,
roughness 1, metalness 0, no picture of any kind, no sheen (rough: the whole hand's mesh, 9,429 corners on the right,
for the cuff is part of it; film: the cuff's own mesh, 3,932 corners).

| | rim over cuff, rough | rim over cuff, film | the gap | cuff's own luma, rough; film | rim's own luma, rough; film | last 3 px over cuff, rough; film |
|---|---|---|---|---|---|---|
| as it stands | 1.215, 1.233, 1.224, 1.215 | 1.135, 1.177, 1.162, 1.152 | 0.080, 0.056, 0.062, 0.063 | 48.0 to 48.9; 49.5 to 51.6 | 58.8 to 59.6; 58.3 to 58.8 | 0.753 to 0.790; 0.767 to 0.781 |
| the colour picture off, all else as it stands | 1.013, 1.007, 1.013, 1.010 | 1.018, 1.015, 1.017, 1.017 | -0.005, -0.008, -0.004, -0.007 | 191.8 to 192.4; 191.1 to 191.4 | 193.7 to 194.7; 194.3 to 194.6 | 0.937 to 0.939; 0.938 to 0.940 |
| one plain material | 0.972 on all four | 0.975, 0.973, 0.973, 0.974 | -0.003, -0.001, -0.001, -0.002 | 71.0 to 71.1; 73.1 to 73.2 | 69.0 to 69.1; 71.1 to 71.4 | 0.832 to 0.834; 0.811 to 0.813 |

- With one plain material the gap in the rim's ratio is gone (0.001 to 0.003 the other way). Shape, lights and
  shadows do not hold it.
- With the colour picture alone taken off and every other part of each tier's material left on (sheen, shine, bend,
  roughness, shade picture), the gap is gone as well (0.004 to 0.008 the other way). STATED caution: that still
  stands at 191 to 197 of 255, where the pale lip is gone with the picture and the page's curve is flat; it agrees
  with the plain read, it does not stand alone.
- So by these two and by every single part read before (sheen, shine, the top lights, the lamp's shadow picture,
  the pictures' size, anisotropy, the smaller copies, and the five above): the gap is held by the colour picture as
  each page draws it. By file the two pictures' lip over body agree to 0.03 by medians and 0.004 by means (above), so
  it is in the drawing of the picture, not in what is painted. Which step of the drawing is NOT FOUND: the film
  page draws a 1024 x 1024 picture of the cuff alone, the rough page the cuff's part of the whole hand's sheet (the
  page holds that sheet at 1280 x 768; the part read by file above was 512 x 512); the lip is 9 rows of the film's
  picture and 4 of the rough's at half its rise.
- With one plain material the film's cuff is 2.1 brighter than the rough's on every line (73.1 to 73.2 over 71.0 to
  71.1: 1.030) and the rim 2.1 to 2.3 (1.030 to 1.033); the sleeve's side reads 68.1 on both. What makes that 3 in
  100 (the cuff's own shape on film, or its lights and shadows) is UNKNOWN; it moves body and rim alike and so
  holds none of the ratio's gap.
- With that factor taken out of the frame as it stands (gap_split.py; a sum): the film's body reads 0.1 to 1.3 over
  the rough's times the factor (0.2 to 2.5 in 100) and the film's rim 2.1 to 2.8 under it (3.4 to 4.5 in 100). Of
  the gap 0.079, 0.056, 0.062, 0.064 the rim holds 0.054, 0.055, 0.052, 0.041 and the body 0.025, 0.001, 0.010,
  0.023.
- New, and not a bar: with one plain material the last 3 px over the cuff read 0.021 darker on film than on rough
  (0.811 to 0.813 against 0.832 to 0.834): the foot's shade by shape and shadow alone differs by tier. As it stands
  the two tiers lie within 0.017 of each other either way.

### What it says for the hem trial (STATED by me; the lead rules)

- The film page draws the same painted lip 3.4 to 4.5 in 100 dimmer against its cloth than the rough page does. A
  lip painted alike on both tiers will stand apart by 0.04 to 0.06 in the rim's number at this frame, whatever the
  lean; that is what the lean read found (0.012 to 0.057 at three frames).
- I name no road by it and build nothing. A tracked hand: UNKNOWN.


## Added 16:23 MT: the gap down three steps (the picture with no lamp; the lamps on the picture; the other answers)

A read (B5780 (2)). No bar is called MET on it, no row is moved by it, nothing is built. Frame 833, right cuff, four
lines, both pages; every run exit 0, tree 0 changed, as it stands against all put back 0 px; the material's state
printed before and after each draw and held (ou_rough_first.log, ou_film.log, ov_rough.log, ov_film.log). Read by
hem_bars_fit.py with the edge kept from each tier's frame as it stands (fit_tab2.py). Tools: parts8.mjs, hu1.sh,
hu.sh, parts9.mjs, hv.sh, gap_steps.py; tables t_unlit_first.txt, t_unlit.txt, t_matte_rough.txt, t_matte.txt,
t_gap_steps.txt.

### Red first

- The section above said the gap "is held by the colour picture as each page draws it". That was too strong. Read
  at the standing level of luma, the picture drawn with no lamp holds about a fourth of the gap by the mean of the
  four lines, the lamps on the picture about two fifths, and sheen, shine, bend and the shade picture together about
  a third. No one part holds it. The lines stand far apart (one line of four reads the other way at one step), so
  the thirds are means and not bars.
- The "colour picture off" still of the section above stood at 191 to 197 of 255; the page's curve presses ratios
  together there (below), which is why the other answers' third did not show in it. The caution written beside it
  holds; the conclusion drawn from it does not.

### The steps (MEASURED)

"Unlit": the cuff's material made to give out its own colour picture and take no light (colour black, the colour
picture laid as the emissive picture at strength 0.5, sheen 0, shine 0, bend 0, shade picture 0). "Matte": the colour
picture under the lamps with sheen 0, shine 0, bend 0, shade picture 0. "Plain": one plain material (above).

| step | rim over cuff, rough | rim over cuff, film | the gap by line | mean |
|---|---|---|---|---|
| as it stands | 1.215, 1.233, 1.224, 1.215 | 1.135, 1.177, 1.162, 1.152 | 0.080, 0.056, 0.062, 0.063 | 0.065 |
| shine (specularIntensity) 0 on both | 1.219, 1.239, 1.225, 1.220 | 1.137, 1.177, 1.164, 1.148 | 0.082, 0.062, 0.061, 0.072 | 0.069 |
| matte | 1.199, 1.227, 1.222, 1.210 | 1.149, 1.193, 1.189, 1.154 | 0.050, 0.034, 0.033, 0.056 | 0.043 |
| unlit, strength 0.5 | 1.175, 1.151, 1.154, 1.159 | 1.125, 1.168, 1.142, 1.138 | 0.050, -0.017, 0.012, 0.021 | 0.017 |
| plain | 0.972 on all four | 0.975, 0.973, 0.973, 0.974 | -0.003, -0.001, -0.001, -0.002 | -0.002 |

What each step holds, as the fall of the gap from the step before (gap_steps.py):

| | by line | mean |
|---|---|---|
| sheen, shine, bend and the shade picture together | 0.030, 0.022, 0.029, 0.007 | 0.022 |
| the lamps on the colour picture | 0.000, 0.051, 0.021, 0.035 | 0.027 |
| the colour picture as drawn with no lamp | 0.053, -0.016, 0.013, 0.023 | 0.018 |

- Shine does not hold it on either page (the gap moves by -0.001 to +0.009 with it off). Of the other answers, sheen
  off alone gave +0.006 to +0.028 on film (read before) and bend off alone widened the gap; so the third is mostly
  the film's sheen: STATED from those single reads, not shown by a draw of its own on both pages together.
- Metalness: with matte and metalness 0 the four lines read the same as matte on both pages.
- Own luma, film over rough. Matte: the cuff 1.033, 1.025, 1.024, 1.042; the rim 0.990, 0.997, 0.995, 0.993.
  Unlit: the cuff 1.031, 1.004, 1.019, 1.029; the rim 0.988, 1.019, 1.008, 1.012. Plain: 1.030 and 1.030 to 1.033.
  So with no lamp at all the film page draws its picture's body 0.4 to 3.1 in 100 brighter than the rough page draws
  its own; under the lamps the film's lip reads at or under the rough's while its body reads 2.4 to 4.2 over.
- The steps are not sums that must close: unlit and plain are two reads, not one part taken from the other, and the
  ratio moves with the level of luma. On the rough page the same unlit picture reads 1.134 to 1.158 at strength 1
  (cuff 86.6 to 88.1), 1.151 to 1.175 at 0.5 (51.5 to 51.8), 1.171 to 1.193 at 0.25 (27.3 to 27.6) and 1.234 to
  1.269 at 0.12 (11.8 to 11.9). The standing cuff reads 48.0 to 48.9, nearest the 0.5 still.
- New, not a bar: with no lamp the last 3 px over the cuff read 0.865 to 0.913 on rough and 0.917 to 0.933 on film;
  as it stands 0.753 to 0.790 and 0.767 to 0.781. So about a tenth of the cuff's luma at the edge is painted dark in
  the picture itself and the rest of the dark comes with the lamps (read (b) parted that by parts).
- NOT FOUND: why the lamps raise the painted lip over its cloth on the rough page (unlit 1.151 to 1.175, matte 1.199
  to 1.227) and less on the film page (unlit 1.125 to 1.168, matte 1.149 to 1.193), when one plain material reads the
  same on both. UNKNOWN: what a tracked hand does.

### What it says for the hem trial (STATED by me; the lead rules)

- No one switch on the film page closes the tiers' gap at this frame; the three parts are each near 0.02 in the
  rim's number. I name no road and build nothing.

## Added 16:43 MT: the hem's profile px by px on both tiers, with no lamp, matte, plain and as it stands (`parts10.mjs`, `hy.sh`, `prof_tab.py`, `t_prof_tab.txt`; `prof_gap.py`, `t_prof_gap.txt`)

Frame 833, the right cuff, the four lines averaged, each still over its own cuff. One run on each tier: as it
stands, unlit (the picture at strength 0.5, no lamp), matte, plain, and all back. Controls MEASURED: exit 0 and
changed 0 on both tiers; the last draw against the first 0 px on both; the state printed before and after each
draw (`oy_rough.log`, `oy_film.log`). 0 px is the edge as it stands on each tier; minus is in the cuff.

| px from the edge | -12 | -11 | -10 | -9 | -8 | -7 | -6 | -5 | -4 | -3 | -2 | -1 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| as it stands, rough | 1.177 | 1.211 | 1.221 | 1.217 | 1.194 | 1.153 | 1.088 | 1.006 | 0.941 | 0.875 | 0.796 | 0.717 |
| as it stands, film | 1.101 | 1.128 | 1.151 | 1.154 | 1.135 | 1.119 | 1.076 | 1.028 | 0.955 | 0.872 | 0.787 | 0.720 |
| matte, rough | 1.166 | 1.190 | 1.209 | 1.207 | 1.193 | 1.164 | 1.114 | 1.031 | 0.958 | 0.870 | 0.786 | 0.695 |
| matte, film | 1.112 | 1.152 | 1.166 | 1.166 | 1.155 | 1.146 | 1.105 | 1.061 | 0.983 | 0.902 | 0.812 | 0.736 |
| unlit, rough | 1.104 | 1.128 | 1.130 | 1.149 | 1.158 | 1.142 | 1.134 | 1.100 | 1.067 | 0.998 | 0.921 | 0.816 |
| unlit, film | 1.055 | 1.084 | 1.111 | 1.121 | 1.129 | 1.139 | 1.128 | 1.114 | 1.086 | 1.025 | 0.952 | 0.864 |
| plain, rough | 0.983 | 0.975 | 0.972 | 0.965 | 0.951 | 0.932 | 0.906 | 0.875 | 0.844 | 0.841 | 0.832 | 0.828 |
| plain, film | 0.984 | 0.979 | 0.974 | 0.967 | 0.945 | 0.917 | 0.889 | 0.854 | 0.822 | 0.821 | 0.809 | 0.808 |

Film less rough, each over its own cuff (MEASURED, `t_prof_gap.txt`):

| still | mean over -12 to -8 px (where the lit rim lies) | from, to | mean over -7 to -1 px (the hem's foot) | from, to |
|---|---|---|---|---|
| as it stands | -0.070 | -0.083, -0.059 | -0.003 | -0.034, +0.022 |
| matte | -0.043 | -0.054, -0.038 | +0.018 | -0.018, +0.041 |
| unlit | -0.034 | -0.049, -0.019 | +0.019 | -0.006, +0.048 |
| plain | +0.001 | -0.006, +0.004 | -0.020 | -0.023, -0.015 |

The lip's place with no lamp (MEASURED):

| | first reads 1.10 of the cuff at | the most, at | under the cuff again at | over 1.10 for |
|---|---|---|---|---|
| unlit, rough | -12.1 px | 1.158 at -8 px | -3.0 px | 7.1 px |
| unlit, film | -10.4 px | 1.139 at -7 px | -2.7 px | 5.9 px |
| matte, rough | -13.1 px | 1.209 at -10 px | -4.6 px | 7.3 px |
| matte, film | -12.4 px | 1.166 at -10 px | -4.2 px | 6.5 px |
| as it stands, rough | -13.4 px | 1.221 at -10 px | -4.9 px | 7.2 px |
| as it stands, film | -12.0 px | 1.154 at -9 px | -4.6 px | 5.5 px |

What is MEASURED here:

- With no lamp the film's lip starts 1.7 px nearer the edge than rough's (-10.4 against -12.1 px), has its most
  1 px nearer (-7 against -8 px) and is 1.2 px narrower over 1.10 (5.9 against 7.1 px). In the band -12 to -8 px
  the film reads 0.034 under rough with no lamp; in the band -7 to -1 px it reads 0.019 over rough.
- The lamps on one plain grey material fall toward the edge alike on both tiers down to -9 px (0.965 and 0.967)
  and from -8 px the film is the darker by 0.015 to 0.023 (0.006 at -8 px). The fall starts near -11 px and
  reaches 0.84 (rough) and 0.82 (film) at -4 px.
- So the lit rim stands at -9 to -10 px on both tiers, 1 to 3 px inside the place of the picture's own most
  (-8 and -7 px): the lamps' fall cuts the lip's outer side. At -9 and -10 px the film's picture with no lamp
  reads 0.028 and 0.019 under rough's.
- In the band -12 to -8 px: of the 0.070 as it stands, 0.034 is there with no lamp, 0.009 more comes with the
  lamps on the matte cuff (0.043), and 0.027 more with sheen, shine, bend and the shade picture (0.070). The plain
  material parts the tiers by 0.001 in that band.
- This is a band's mean, not the rim's number of the bar's tool. By the most of each profile the gap reads 0.067
  as it stands, 0.043 matte, 0.019 unlit; the 4:23 section's steps by line (0.022, 0.027, 0.018) were read at each
  still's own most, which lies at a different px on each tier with no lamp. Both are printed; neither replaces
  the other.
- "Unlit times plain" does not give the matte number (1.112 against 1.209 on rough, 1.086 against 1.166 on
  film), so the lamps do more to the lip than a flat fall: the product is 0.10 and 0.08 short. What makes that
  up (the bend picture's answer to the lamps on the lip) is not parted here.

UNKNOWN: why the film's lip lies 1 to 1.7 px nearer the edge and narrower with no lamp (the picture's map onto
each tier's mesh, the pictures' sizes 512 and 1024, or the mesh's own edge); what a tracked hand does; any frame
but 833. STATED by me: the next read is by file, the lip's place and width in mm on each tier's mesh.
A read; no bar is written, no row moves, nothing is built.

## Added 16:50 MT: by file, the lip's place and width in mm on each tier's mesh (`glb_pics.py`, `explore_mesh.py`, `t_explore_mesh.txt`; `lip_mm.py`, `t_lip_mm.txt`; `lip_sum.py`, `t_lip_sum.txt`)

No draw. The colour pictures are the ones held in `public/models/hands/right-hand.rough.glb` (1280 x 768, the
cuff in columns 736 to 1248) and `right-hand.film.glb` (1024 x 1024), copied out to /tmp and not pushed. Each
picture row is placed on the mesh through the mesh's own map (the page's corners, `dump_TIER.json`); mm are
measured ring to ring in 3D along the cuff's surface from the edge ring (the foot of the cuff's step out from the
sleeve, by the seam); minus is in the cuff, as in the px tables.

MEASURED, the mesh:

- The rings by the seen edge lie at the same mm on both tiers: 0.00, -1.75, -3.86 (rough) and -3.85 (film), -5.55
  and -5.57, then -13.06 and -13.07 mm; the film has one ring more between (-9.32 mm). The step out across is
  3.2 mm on both (86.3 to 89.5 mm rough, 86.8 to 90.0 mm film); the film's cuff is 0.4 to 0.5 mm wider across at
  each of these rings.
- The picture has 0.93 rows a mm on the lip on rough and 1.84 on film.

MEASURED, the lip by file, each row read by its linear mean turned back to luma (what a page's filter does), over
the body (the rows 6 to 18 mm in, thread rows left in):

| mm from the edge ring | -8.0 | -7.0 | -6.0 | -5.5 | -5.0 | -4.5 | -4.0 | -3.5 | -3.0 | -2.5 | -2.0 | -1.5 | -1.0 | -0.5 | 0.0 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| rough | 0.993 | 0.996 | 1.027 | 1.064 | 1.099 | 1.103 | 1.106 | 1.103 | 1.084 | 1.064 | 1.043 | 1.017 | 0.952 | 0.791 | 0.509 |
| film | 0.972 | 0.978 | 1.011 | 1.053 | 1.071 | 1.086 | 1.093 | 1.092 | 1.085 | 1.059 | 1.027 | 1.010 | 0.995 | 0.888 | 0.539 |
| film less rough | -0.020 | -0.018 | -0.016 | -0.011 | -0.028 | -0.017 | -0.013 | -0.012 | +0.001 | -0.005 | -0.017 | -0.007 | +0.043 | +0.097 | +0.029 |

- The lip's most: 1.108 at -3.63 mm on rough, 1.095 at -3.86 mm on film (the same ring, the crown of the step).
- Film less rough, means by band: -0.021 over -8.0 to -6.0 mm (the cloth beside the lip, no lip there); -0.017
  over -5.5 to -4.0 mm; -0.008 over -3.5 to -1.5 mm; +0.070 over -1.0 to -0.5 mm.
- So by file, against the cloth just beside it, the film's lip stands within 0.004 of the rough's at its crown
  (-0.017 less -0.021). The film reads 0.02 under the rough against its own body band because its body band is
  lifted 0.02 more (the cloth beside the lip reads 0.986 of the body on film, 1.007 on rough).
- The film's lip keeps its height nearer the edge on its outer side: its outer end (1.04 of the body) lies
  0.25 mm nearer by linear means and 0.62 mm nearer by medians (1.10); 0.995 at -1.0 mm against 0.952, 0.888 at
  -0.5 mm against 0.791.
- By medians the two pictures read the other way (film over rough by 0.02 to 0.14 at every station from -8.5 to
  0.0 mm; the most 1.407
  on film and 1.346 on rough; body 63.8 and 66.7). The medians are printed; the page does not filter by medians.

Beside the screen (the 16:43 section, no lamp):

- On the screen the lip's most stands at -8 px (rough) and -7 px (film); by file at -3.63 and -3.86 mm. STATED by
  me from those two: about 0.47 mm a px across the hem at these lines. It is an estimate, not a measured scale.
- On the screen with no lamp the film reads 0.034 under the rough over -12 to -8 px, and over it by 0.014 to
  0.048 over -5 to -1 px. By file the film reads 0.017 under over -5.5 to -4.0 mm and 0.043 to 0.097 over at
  -1.0 to -0.5 mm. The signs agree at both ends. Of the screen's 0.034, 0.017 to 0.021 stands in the files (in the
  body band's lift, not in the lip); the rest, near 0.015, is not placed by this read.
- STATED caution: the file's body is a linear mean over rows 6 to 18 mm in; the bar tool's cuff is a median of px
  0.06 to 0.18 W in. A median takes less of a thread row than a mean does, so the 0.02 may be the upper end.
- This agrees with the 15:08 section: the film's cuff number stood 1.031 to 1.052 of the cloth alone, the rough's
  1.010 to 1.041.

UNKNOWN: the scale in mm a px (no camera in the dump); what the screen's median takes of the body's lift; the
0.015 left; any frame but 833; what a tracked hand does. A read; no bar is written, no row moves, nothing built.

## Added 17:06 MT: the rim over the cloth alone at frames 400, 833 and 1500 on both tiers (`parts11.mjs`, `hz.sh`, `t_rows_400.txt`, `t_rows_1500.txt`, `t_rows_weight_400.txt`, `t_rows_weight_1500.txt`; `rw3.py`, `t_rw3.txt`)

Both pages as they stand, the right cuff, three lines at 400 and 1500 (fN.py's line for the frame and 4 px above
and below it), four at 833 (hw.sh, the 15:08 section). Controls MEASURED: exit 0 and changed 0 on each of the four
runs; the same draw twice 0 px on each (`oz_TIER_FRAME.log`). "Cloth alone" is the bar tool's band for the cuff
(0.06 to 0.18 W in) with the thread's steps left out (rows_weight.py; its steps are printed to 0.01, so the cuff
over the cloth alone moves in steps near 0.01).

| frame | tier | rim over the cuff, by line | rim over the cloth alone, by line | cuff over the cloth alone | thread steps of 25 | thread luma at most over the cuff |
|---|---|---|---|---|---|---|
| 400 | rough | 1.232, 1.232, 1.244 | 1.283, 1.283, 1.282 | 1.042, 1.042, 1.031 | 12, 12, 12 | 1.11, 1.09, 1.11 |
| 400 | film | 1.158, 1.154, 1.155 | 1.225, 1.227, 1.215 | 1.058, 1.063, 1.052 | 11, 12, 12 | 1.14, 1.15, 1.18 |
| 833 | rough | 1.215, 1.233, 1.224, 1.215 | 1.227, 1.246, 1.274, 1.252 | 1.010, 1.010, 1.041, 1.031 | 5, 8, 9, 8 | 1.16, 1.13, 1.14, 1.18 |
| 833 | film | 1.135, 1.177, 1.162, 1.152 | 1.194, 1.213, 1.198, 1.206 | 1.052, 1.031, 1.031, 1.047 | 10, 8, 8, 9 | 1.25, 1.25, 1.24, 1.25 |
| 1500 | rough | 1.224, 1.250, 1.246 | 1.275, 1.302, 1.285 | 1.042, 1.041, 1.031 | 12, 12, 12 | 1.09, 1.11, 1.12 |
| 1500 | film | 1.146, 1.147, 1.142 | 1.194, 1.195, 1.190 | 1.042, 1.042, 1.042 | 11, 11, 12 | 1.15, 1.16, 1.17 |

| frame | gap over the cuff, rough less film, by line | mean | gap over the cloth alone, by line | mean | the mean gap the thread holds |
|---|---|---|---|---|---|
| 400 | 0.074, 0.078, 0.089 | 0.080 | 0.058, 0.056, 0.067 | 0.060 | 0.020 |
| 833 | 0.080, 0.056, 0.062, 0.063 | 0.065 | 0.033, 0.033, 0.076, 0.046 | 0.047 | 0.018 |
| 1500 | 0.078, 0.103, 0.104 | 0.095 | 0.081, 0.107, 0.095 | 0.094 | 0.001 |

What is MEASURED here:

- The thread holds 0.020, 0.018 and 0.001 of the tiers' mean gap at frames 400, 833 and 1500. With the thread out
  of the number the gap is still 0.060, 0.047 and 0.094. The thread is not the holder.
- The 0.017 to 0.021 read by file (the 16:50 section) agrees with frames 400 and 833 and not with 1500, where the
  film's cuff stands 1.042 of the cloth alone on every line, as the rough's does.
- Over the cloth alone the rough's rim reads 1.283, 1.250 and 1.287 (means) and the film's 1.222, 1.203 and
  1.193. The copies' eleven read 1.230 to 1.403 that way (the 15:08 section). The film stands under the copies'
  least at all three frames; the rough's means stand inside the copies' range at all three (by line its least is 1.227, at 833).
- The bar (H1n) is written over the tool's cuff, not over the cloth alone. No bar is called MET on this read;
  over the tool's cuff both tiers stand outside (H1n) at all three frames (1.135 to 1.250 against 1.279).
- The film's thread reads brighter than the rough's at its most on every line: 1.14 to 1.25 of the cuff against
  1.09 to 1.18.

UNKNOWN: what holds the 0.047 to 0.094 left; what a tracked hand does. A read; no bar is written, no row moves,
nothing is built.

## Added 17:08 MT: the fall of the cuff's luma toward the hem's edge, the copies' eleven beside ours (`edge_fall.py`, `t_edge_fall.txt`)

No draw: tables already printed (thr_place.py's for the copies; hem_rows.py --rows for ours as it stands at frames
400, 833 and 1500, the stills of hw.sh and hz.sh). Luma over the tool's cuff at steps of 0.005 W from the edge
inward (1.6 px a step on the copies at W near 316, 1.1 px on ours at W 225).

| cuff | W px | luma over the cuff at 0.000, 0.005 ... 0.050 W in | first at 1.00 of the cuff | first at 1.10 | the most within 0.06 W |
|---|---|---|---|---|---|
| H3 third cuff (cards) | 319 | 0.73 1.12 1.26 1.31 1.33 1.27 1.25 1.08 0.94 0.77 0.92 | 0.0035 (1.1 px) | 0.0047 (1.5 px) | 1.33 at 0.020 W (6.4 px)|
| H3 second cuff (ring) | 316 | 0.79 1.22 1.36 1.38 1.35 1.28 1.24 1.09 0.92 0.75 1.03 | 0.0024 (0.8 px) | 0.0036 (1.1 px) | 1.38 at 0.015 W (4.7 px)|
| H4 third cuff (lighter) | 313 | 0.95 1.22 1.29 1.30 1.29 1.23 1.12 1.05 0.88 0.84 0.97 | 0.0009 (0.3 px) | 0.0028 (0.9 px) | 1.30 at 0.015 W (4.7 px)|
| H5 right cuff | 290 | 0.66 0.94 1.03 1.18 1.18 1.24 1.26 1.21 1.16 1.18 1.10 | 0.0083 (2.4 px) | 0.0123 (3.6 px) | 1.26 at 0.030 W (8.7 px)|
| H3 first cuff | 316 | 0.84 1.18 1.29 1.34 1.32 1.27 1.16 1.03 0.84 0.76 0.96 | 0.0024 (0.7 px) | 0.0038 (1.2 px) | 1.34 at 0.015 W (4.7 px)|
| H3 fourth cuff | 316 | 0.84 1.16 1.26 1.30 1.36 1.24 1.17 1.05 0.89 0.78 0.92 | 0.0025 (0.8 px) | 0.0041 (1.3 px) | 1.36 at 0.020 W (6.3 px)|
| H3 fifth cuff | 316 | 0.82 1.16 1.30 1.31 1.31 1.28 1.17 1.08 0.90 0.73 0.92 | 0.0026 (0.8 px) | 0.0041 (1.3 px) | 1.31 at 0.015 W (4.7 px)|
| H4 second cuff | 316 | 0.91 1.28 1.37 1.36 1.35 1.33 1.26 1.13 0.99 0.80 0.95 | 0.0012 (0.4 px) | 0.0026 (0.8 px) | 1.37 at 0.010 W (3.2 px)|
| H4 fourth cuff | 316 | 0.92 1.23 1.35 1.38 1.34 1.33 1.23 1.10 0.88 0.81 1.01 | 0.0013 (0.4 px) | 0.0029 (0.9 px) | 1.38 at 0.015 W (4.7 px)|
| H4 fifth cuff | 316 | 0.98 1.29 1.36 1.34 1.32 1.31 1.19 1.13 0.90 0.88 1.06 | 0.0003 (0.1 px) | 0.0019 (0.6 px) | 1.36 at 0.010 W (3.2 px)|
| H5 left cuff | 290 | 0.72 0.98 1.15 1.24 1.24 1.23 1.25 1.19 1.06 0.91 0.79 | 0.0056 (1.6 px) | 0.0085 (2.5 px) | 1.25 at 0.030 W (8.7 px)|
| ours rough 400 right, mean of 3 lines | 225 | 0.58 0.74 0.82 0.89 0.95 1.05 1.14 1.20 1.23 1.20 1.16 | 0.0226 (5.1 px) | 0.0277 (6.2 px) | 1.23 at 0.040 W (9.0 px)|
| ours film 400 right, mean of 3 lines | 225 | 0.55 0.67 0.77 0.85 0.92 1.03 1.10 1.13 1.15 1.15 1.11 | 0.0237 (5.3 px) | 0.0305 (6.9 px) | 1.15 at 0.040 W (9.0 px)|
| ours rough 833 right, mean of 4 lines | 225 | 0.61 0.73 0.82 0.91 0.97 1.05 1.14 1.19 1.22 1.22 1.20 | 0.0218 (4.9 px) | 0.0276 (6.2 px) | 1.22 at 0.045 W (10.1 px)|
| ours film 833 right, mean of 4 lines | 225 | 0.61 0.73 0.81 0.90 0.99 1.06 1.11 1.14 1.15 1.15 1.12 | 0.0210 (4.7 px) | 0.0292 (6.6 px) | 1.15 at 0.040 W (9.0 px)|
| ours rough 1500 right, mean of 3 lines | 225 | 0.61 0.75 0.84 0.90 0.97 1.06 1.15 1.21 1.23 1.20 1.18 | 0.0215 (4.8 px) | 0.0272 (6.1 px) | 1.23 at 0.040 W (9.0 px)|
| ours film 1500 right, mean of 3 lines | 225 | 0.54 0.67 0.77 0.85 0.93 1.02 1.09 1.13 1.14 1.14 1.10 | 0.0237 (5.3 px) | 0.0314 (7.1 px) | 1.14 at 0.040 W (9.0 px)|

What is MEASURED here:

- The copies' eleven stand at the cuff's own level (1.00) by 0.0003 to 0.0083 W in from the edge (0.1 to 2.4 px
  of theirs) and at 1.10 by 0.0019 to 0.0123 W. Ours stands at 1.00 by 0.0210 to 0.0237 W (4.7 to 5.3 px) and at
  1.10 by 0.0272 to 0.0314 W (6.1 to 7.1 px), on both tiers at all three frames.
- Ours reads under the copies' least at every step from the edge to 0.025 W in on rough (by 0.05 to 0.29) and to
  0.030 W in on film (by 0.01 to 0.33), at all three frames. The widest is at 0.015 W: 0.27 to 0.33 under.
- The copies' most lies 0.010 to 0.020 W in on H3 and H4 (nine cuffs) and 0.030 W in on H5 (two); ours 0.040 to
  0.045 W in.
- This is the same difference the bars (H3n) and (H1n) name; it is printed here step by step. No bar is called
  MET or NOT MET on this table; by the bar's tool (H3n) stands NOT MET as before.

Beside the reads of today (each MEASURED where it was made):

- By file (the 16:50 section) the painted lip has its most 3.63 mm (rough) and 3.86 mm (film) in from the edge
  ring and falls toward the edge before any lamp: by linear means 1.10 and 1.09 at -3.5 mm, 1.02 and 1.01 at -1.5 mm, 0.95
  and 1.00 at -1.0 mm, 0.79 and 0.89 at -0.5 mm, with a dark row at the foot (0.51 and 0.54 at 0.0 mm).
- On the screen with no lamp (the 16:43 section) the picture reads 1.00 and 1.03 of the cuff at -3 px and 0.82 and
  0.86 at -1 px; one plain material under the lamps reads 0.84 and 0.82 at -3 px and 0.83 and 0.81 at -1 px; as it
  stands 0.88 and 0.87 at -3 px and 0.72 at -1 px.
- So the fall has two parts that are both there on both tiers: the picture's own outer side of the lip, and the
  lamps' fall on any material at the hem's foot. Read (b) of the morning parted the second (shade off, turn off;
  all four off 1.062 and 1.054 for the last 3 px).

UNKNOWN: what the copies' painter did at the edge (the copies are pictures; no mesh, no lamp to read); what a
tracked hand does. A read; no bar is written, no row moves, nothing is built.
