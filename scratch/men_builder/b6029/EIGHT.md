# B6029 (3): the eight against B706 (1), on paper. Nothing changed.

Written 9:24 PM MT, Dec 10, 2026, by the men's builder. Words first, then the numbers already held.

## 1. The lines of src/scenes/men/sip.ts as they stand on 1e3f3b1f (STATED by the file)

- Lines 11 to 13, the common share: "nothing until 6 drawn steps before the hand is at the glass, all of it from
  that step (`grab`) to the step the glass is back (`back`), and nothing again 6 steps after it, eased between (the
  lead's B706 (1))".
- Lines 173 to 175, Vince's release: "His value: the same six steps (the lead's B706 (1): \"nothing again 6 steps
  after it\"), each giving back the same sixth, so that no step carries more than 0.167 of the turn."
- Line 189, in Donnie's part of the same note: "Nothing comes 6 steps after `back` (B706 (1))."
- Line 220, the code: `Vince: { fall: [0.1959, 0.165, 0.1924, 0.1666, 0.0658, 0.064, 0.0755, 0.0748] }`, under a
  comment naming B5762 (3); and line 375: "8 entries in place of six sixths".
So on scratch the file says two things: the note of lines 173 to 175 still says six sixths, the list under it is
eight. b6d9ada6 changed the list and the note above VINCE_MINUS_RISE, not lines 173 to 175. Not mended.

## 2. What the six guards, in my reading

- It is the END of the sip's hold on his look. From the grab to `back` the head and shoulders are the clip's and the
  look's turn is taken off; B706 (1), as the file quotes it, says the look is all his own again 6 drawn steps (24
  ticks) after the glass is back. The six guards how long after the glass stands he is still not looking where the
  look says.
- It is not the size of a step: that is the 0.24 rad rows' (B2145 (3)), which pass.
- On the other side of the sip the six is already let go by rulings the files name: before the grab Vince takes the
  turn off over 8 steps ending 2 before the grab on the plus side (B1786 (2)) and over 9 ending on the grab on the
  minus side (B2120 (3)). I hold no ruling that lets the six after `back` go. B5762 (3) built the eight; whether
  it ruled on B706 (1): UNKNOWN, its words as I hold them (e21adde7) name the cost "8 steps back where today 6" and
  do not name B706.
- Donnie's row holds his lists to it today: `fall.length` at most 6, with B706 (1) in the line's comment; it passes.

## 3. Which row the eight turns, and by how much

tests/men.siprelease, "Vince's own release is the six drawn steps after `back`, each giving back the same sixth;
nothing up to `back` is changed". One row, and no other row of the 78 by the whole read of 7:57 PM (MEASURED: the 12
pins and no other).
- MEASURED, the line the row stops on: 8 entries against 6.
- NOT READ by the row (it stops there); by my arithmetic on the list, not a row's read:

| step after `back` | given back | a sixth gives | still off, the eight | still off, six sixths |
|---|---|---|---|---|
| 1 | 0.1959 | 0.1667 | 0.8041 | 0.8333 |
| 2 | 0.1650 | 0.1667 | 0.6391 | 0.6667 |
| 3 | 0.1924 | 0.1667 | 0.4467 | 0.5000 |
| 4 | 0.1666 | 0.1667 | 0.2801 | 0.3333 |
| 5 | 0.0658 | 0.1667 | 0.2143 | 0.1667 |
| 6 | 0.0640 | 0.1667 | 0.1503 | 0 |
| 7 | 0.0755 | 0 | 0.0748 | 0 |
| 8 | 0.0748 | 0 | 0 | 0 |

  The row's line "a share of 0 from `back` + 6 on" would read 0.1503 at `back` + 6 and 0.0748 at `back` + 7: the
  look is all back 2 drawn steps (8 ticks) later. With the shoulders at their bound of 20 degrees that is 3.0
  degrees of the turn still off at `back` + 6 and 1.5 at `back` + 7. The largest single step 0.1959 against 0.1667.

## 4. What an eight breaks, if anything

- Rows: none but that one (MEASURED, the whole read). The 0.24 rad rows pass with less room: Vince's largest
  0.2137, 0.2091, 0.2105 rad where the joined tip reads 0.1772, 0.1041, 0.1795 (MEASURED both); room 0.0263 rad
  where it was 0.0605.
- The look's largest step at 20 degrees: 3.92 degrees where a sixth is 3.33 (STATED by e21adde7's words; 0.1959
  times 20). men.lookbound's rows of whole nights (no step over 3 degrees) pass on my tree: 7 passed, the 1 red
  being the pin of the rise list (MEASURED).
- No room in the clip: `sipShareAt` gives his list only to a clip with at least as many steps after `back` as the
  list has; both his sips have 8 (43 steps, back 34: STATED by bb21df51's words and seconds.json). A clip one step
  shorter after `back` would fall to the common share (largest steps 0.241). With six there were 11 and 14 (51 and 54 steps, back 39).
- The file's own note (lines 173 to 175) is untrue of the list while the eight stands.
- What going back to six would break on this clip (MEASURED on bb21df51, which is this clip with six sixths, by its
  commit's words): sipyaw's rows 5 to 118 drawn steps with the right wrist over 60 mm at seven looks, to 70.1 mm
  (the eight: 0 at all 13 looks, the longest 59.9 mm); six second-start rows 43 to 59 over (the eight: 0 of 1,416
  each); men.moneyfar at yaw -20 312 of 468 (the eight: 0).
- UNKNOWN: whether a list of six can be found for this clip that holds those bars; none was tried, by B5749 (2) and
  B5762 (3): one build each, no second without your word.
