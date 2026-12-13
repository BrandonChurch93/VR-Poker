# B7659 4: before the ONE start (6:17 AM MT Dec 13)

MISSES FIRST.
- Guard, B7659 2: "on film the patch is not dark, 0.94 of the cheek" is
  not my paper. My paper 403f54565 says the head's COLOUR PICTURE is not
  dark at the patch (0.94 of the cheek IN THE PICTURE). ON FILM the patch
  IS dark: as it stands 0.1353 against the cheek's 0.5597, 0.24 of it;
  P3's patch is 0.89 of its cheek. My mail's line (i) was too short.
- Guard, B7659 3: my paper names three WAYS, not three causes.
- Guard, B7659 5 asks the sheet with P3's copy PUSHED. B7649 4 holds
  B5986 2 and B6164 3: no px of an approved picture go into a commit,
  and no word of the lead's lifts them. So TWO files, as before: the
  pushed sheet keeps a named empty place; the WHOLE sheet, with the
  copy's cut, is git-ignored (deliver/b7659) and rides the mail.
- I ran a trial of the sheet tool BEFORE this paper was pushed: on kept
  scratch stills (A, T5, T5B2), no copy of P3 read, files under
  /dev/shm/s1/b7659try only. A run before its paper: my miss.

THE PATCH LINES OF THE SERVED COPY (kept served text 5140b92f, lines
774, 940, 957; nothing on disk under src, config or tests changes):
  774 as served:  const HEAD_WRAP_BY_MAT = { donnie_clay_face: .05 };
      Q1, Q2:     const HEAD_WRAP_BY_MAT = { donnie_clay_face: 0.5 };
  940 as served:  placeMenSpot(men[seat].top, menCfg.top, restX, restY,
                  restZ, ux, uz, seatScale);
      Q1, Q2:     ... uz, (seat === "donnie" ? seatScale * 0.5
                  : seatScale));
  957 as served:  bounce.intensity = live.bounce;
      Q2 alone:   bounce.intensity = live.bounce * 2;
Texts: b7654_env.sh (403f54565), each found once in the file and in the
kept served text (b7654_patterns.print.json). The tool tests the text
before any still; on a miss it keeps the served text and exits 1.

THE START: timeout 318 bash b7659_start.sh "B7659" (b7649_start.sh with
the two names). ONE process at a time, Q1 then Q2, each its own server
and browser; Q2 only if Q1 ended at 0 and drew its still. No retry.
View: the one view of my last sheet: the seat, film night.later, seed
3, tick 190, 1920 by 1080; sets PATCH 2,011 px, CHEEK 1,527 px.
Gates before each launch: pgrep 0; memory 4,900 MB or more; root 1,640
MB or more; else NOT LAUNCHED. The tool stops itself under 1,600 MB.
BOUND: 225 to 245 s forecast; the two not past 285 s; timeout 318.
Past it: I stop and mail. Least memory forecast 2,140 to 2,360 MB;
root least 2,090 MB.

FORECAST (RECKONED; it takes the reach's gain as his top's, NOT KNOWN):
  Q1: PATCH 0.204, band 0.19 to 0.28; CHEEK clipped floor 11.
  Q2: PATCH 0.307, band 0.29 to 0.38; CHEEK clipped floor 230.
WHAT I CALL IT, each launch:
  A: CHEEK clipped at or under 466 AND PATCH at or over its band's low
     end (Q1 0.19, Q2 0.29; B7654's paper wrote 0.30 for Q2: 0.30 is
     the line for A, 0.29 the band's end).
  B: CHEEK clipped over 466.
  C: CHEEK at or under 466 and PATCH under 0.19 (Q1), under 0.30 (Q2).
  A number outside its band: that forecast FELL. A cheek count UNDER its
  floor: that floor FELL. A launch not at exit 0, or no still: said so,
  nothing read from it.
WHAT EACH STILL CAN SPEAK TO: Q1 to way 1 (reach up, top down). Q2 to
way 1 with the bounce's AMOUNT; NOT to its ground colour (way 2: no
text of mine touches look.json 27). Neither to the head's shape (way
3). A reading, not a change; nothing chosen, nothing placed.

AFTER THE START, the one tool b7659.sheet.py (starts no page): numbers
beside P3's own, and the sheet at drawn size and at four times
(nearest px): A as it stands, T5 top at half, Q1, Q2, P3's place.
ONE read of my git-ignored COPY of P3, opened for reading only:
/home/user/workspace/VR-Poker/deliver/b7412/P3.copy.png. Nothing inside
references/approved is opened.
No bar MET.
