# WORDS_b6931.md: B6931 (1), written before any tool of this folder runs

## What is done

By file and by sum, no page start. A reader, `vtext_b6931.py`, pushed before it runs, reads two pushed files of b6921:
`out/f20_c1_seat.with.draw0.vert.glsl` (the head's vertex text as the GL held it at the head's own draw, frame 20, c1) and
`out/print.json` (the uniforms read at that draw). I have not read the text; the rule below is written without it.

The rule, STATED:

1. The text's own `#define`, `#ifdef`, `#ifndef`, `#if`, `#elif`, `#else`, `#endif` lines are followed, so that only the lines the
   compiler keeps are read. An `#if` the reader cannot work out is counted and both its sides are kept.
2. In `main()`, a line is ON THE PATH if it sets `gl_Position`, or sets a name that a line on the path reads, or is the `if` or `for`
   head around such a line, or calls a function of the text with such a name in its arguments. A function of the text called from
   a line on the path is on the path whole.
3. A line on the path is IN THE LAY'S LIST if, with its spaces taken out, it is one of these eight (what the lay sums):
   `vec3 transformed = vec3( position );`, `transformed *= morphTargetBaseInfluence;`,
   `for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {`,
   `if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ) * morphTargetInfluences[ i ];`, `}`,
   `vec4 mvPosition = vec4( transformed, 1.0 );`, `mvPosition = modelViewMatrix * mvPosition;`,
   `gl_Position = projectionMatrix * mvPosition;`; and the function `getMorph`.
   Every other line on the path is printed as it stands with its line number: NOT IN THE LAY'S LIST.
4. For each uniform and each attribute a line on the path names: its name, whether the lay uses it, and the uniform's value in the print.

## Forecast, written before the start

- (T1) one start, exit 0, under 5 s; bound 90 s.
- (T2) the text's sha256 is the print's (begins 7b7c68caffd05141), 20788 characters.
- (T3) `#if` lines the reader cannot work out: 0. `main()` found once.
- (T4) lines on the path: 8 or more; all eight of the lay's lines are among them.
- (T5) lines on the path NOT IN THE LAY'S LIST: one or more.
- (T6) of those, lines that name a uniform or attribute the lay does not use: one or more.

A row that reads otherwise than its forecast stops this line of work and is mailed (B6889 (3)).

## Then (2), not begun here

By sum, the lay made again with the lines of (T5): its own words and forecast are written after this reader's print, before its tool.

## Limits

No page start. No src line, no head file, no page or check file changed. Nothing mended, placed, offered, laid or deleted.
No cause is named past what the prints show.
