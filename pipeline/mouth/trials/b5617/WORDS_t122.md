# B5617 (3): the tongue's film rows, one by one: which whole step of green a row takes at a share, and what the row then reads. Words first

Written 9:19 PM MT, Dec 9 (the clock's print, laid in by the command), BEFORE rows122.py is run. By files alone: no fit, no draw, no file changed,
no share chosen, no bar moved. The tongue's film row stays NOT MET by name against the floor 1.637 (B5617 (3)); this read forecasts no lit number.

The lead's words: "No next share and no second fit until a read by files alone says, for each of the 122 rows, which whole step of green it would
take at a share and what the row then reads".

## How the tool stores a row's green (MEASURED: read from the tool's text, fit_mouth.py blob 0ed946db and glbio.py blob 9b64de6e)

The tongue's colour is a float, times tongueTint a channel (fit_mouth.py: `pc[own3t] *= np.array(tt, float)`), and the file's 8-bit byte is
`np.clip(np.round(arr * 255), 0, 255)` (glbio.py line 141; numpy rounds a half to the even). So with v = 255 x the float green at the tint 2.389,
the byte at the tint 2.389 is round(v) and at a share s it is round(s x v). Red and blue are not touched by a share on green.

## What the files give and what they do not

The float v is in no file. VT96f's byte g says only that v lies within half a step of g. So for a share s the new byte is round(s x v) for a v in
that span: ONE byte for most rows, ONE OF TWO for a row whose span crosses a half. The one fit made (VT97f, x 0.96; its own file 2f4eb2cc is still
in shared memory, the made file 316cc977 was removed by B5617 (2)) narrows each row's span further, since round(0.96 x v) is known too. Every row
is printed with its span and, for each share, its byte or its two bytes; nothing is guessed between two.

## The check, said before the run

From VT96f's bytes ALONE the rule gives, for x 0.96, one byte or two for each of the 122 rows. Against VT97f's fit file: the real byte must be the
one byte, or one of the two, on 122 rows of 122. If one row falls outside, the rule is wrong: STOPPED, the table is not made, and the answer to
B5617 (3) is UNKNOWN. Printed beside: on how many rows the rule gave one byte, and whether the 61 rows that changed and the 61 that did not come
out as the fit made them.
Before that: the rows of the two fit files must be laid alike (the same count; POSITION and _PART the same on every row; red and blue the same on
every tongue row), and the made file fa3640d3 must hold the fit file 195951c9's bytes on the tongue's rows; else STOPPED.

## The table, said before the run

Shares (tintsum2.py's own list under 1, said then): 0.995, 0.99, 0.985, 0.98, 0.975, 0.97, 0.965, 0.96, 0.955, 0.95, 0.94, 0.93, 0.92, 0.91, 0.90,
0.88, 0.85, 0.80.
- For each of the 122 rows: its number in the file, its stored red, green, blue (VT96f), its span of v, and at each share the new green byte (or
  the two), the step in whole bytes, and what the row then reads BY ITS STORED BYTES: red over green (a row whose green is 0 has none and says so).
- For each share, over the rows: how many step by 0, by 1, by 2 and more; how many are one of two; the rows' summed green over VT96f's (least and
  greatest by the spans); how many rows read red over green under 1.55, 1.55 to 2.60, over 2.60 by their stored bytes, before and after.
- Beside, no bar, STATED as a lay and not a still: each row's share of the tongue's cells at the widest speech close (bar4s.py's lay of VT96f at
  13.3 degrees, a triangle's cells given to its three rows in thirds), so the table says which rows a close px is made of.

What this read cannot say, UNKNOWN by name before it: what a row's stored red over green becomes in the LIT still (the light on a row, the tone
curve's toe and the mix of rows in a px are not in a file's bytes); so no share is forecast to meet 1.637 by this read, and none is proposed.
