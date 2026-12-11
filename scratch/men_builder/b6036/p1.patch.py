# B6106 (4): lays the P1 trial's lines in the two man.ts (a one-time tool of the trial; in out/work, not committed).
def patch(p, heldful):
    s=open(p).read()
    def rep(old,new,n=1):
        nonlocal s
        assert s.count(old)==n, (p, s.count(old), old[:90]); s=s.replace(old,new)
    ind = "      " if heldful else "    "
    rep(ind+'type Pace = { before: number; band: number; sip: boolean };\n'+ind+'''const eased = (f: Face, offNow: number | LookOff, pace: Pace | null): Face =>
'''+ind+'''  !pace ? lookEased(f, offNow) : pace.sip ? lookEased(lookPaced(f, pace.before, pace.band), offNow) : lookPaced(lookEased(f, offNow), pace.before, pace.band);
''', ind+'''// `was`, `step`: the paced turn of the step before and what the band widens on this step (a trial, B6106 (4): `lookPaced`).
'''+ind+'''type Pace = { before: number; band: number; sip: boolean; was?: number; step?: number };
'''+ind+'''// The paced turn the last paced read laid, before a sip's taking-off (a trial, B6106 (4)): what the walk (`pacedTo`) hands on.
'''+ind+'''let pacedTurn = 0;
'''+ind+'''const eased = (f: Face, offNow: number | LookOff, pace: Pace | null): Face => {
'''+ind+'''  if (!pace) return lookEased(f, offNow);
'''+ind+'''  const paced = lookPaced(pace.sip ? f : lookEased(f, offNow), pace.before, pace.band, pace.was, pace.step);
'''+ind+'''  pacedTurn = paced.shoulders.yaw;
'''+ind+'''  return pace.sip ? lookEased(paced, offNow) : paced;
'''+ind+'''};
''')
    i2 = ind + "          "
    rep(i2+'const out = walkOutPaceOf(stPrev, enteredPrev, was);\n', '')
    a = s.index(i2+"paceWas = out !== undefined ? out : (joinedPaceOf(stPrev"); b = s.index("\n", a)
    s = s[:a] + i2 + "paceWas = pacedTo(stPrev, enteredPrev, stepsPrev, deep - 1, { d: was, sip: wasSip" + (", held: heldWas" if heldful else "") + " });" + s[b:]
    hw = ", heldWalk" if heldful else ""
    rep(ind+"  const walkPace: Pace | null = out !== undefined ? out : bandWalk < SHOULDERS_BAND_MOST_RAD ? { before: paceBeforeOf(st, entered, sipWas"+hw+", deep), band: bandWalk, sip: sipWas } : null;\n",
        ind+"  const walkPace: Pace | null = out !== undefined ? out : bandWalk < SHOULDERS_BAND_MOST_RAD ? pacedTo(st, entered, entered.step, deep, { d, sip: sipWas"+(", held: heldWalk" if heldful else "")+" }) : null;\n")
    i3 = ind + "      "
    hh = ", held" if heldful else ""
    rep(i3+'''const out = walkOutPaceOf(s, entered, now);
'''+i3+"pace = out !== undefined ? out : (joinedPaceOf(s, entered, steps, sip) ?? { before: paceBeforeOf(s, entered, sip"+hh+"), band, sip });\n",
        i3+"pace = pacedTo(s, entered, steps, 1, { d: now, sip"+hh+" });\n")
    anchor = ind+"let pace: Pace | null = null;\n"+ind+"if (!o.face && !o.play && o.paced !== false) {\n"
    assert s.count(anchor)==1
    BT = "{ lo: number; hi: number; weight: number } | null"
    fn = '''// THE PACE MADE A PACE ON THE STEP (a trial; the lead's B6106 (2), (4), Dec 11, 2026). The pace of step `upTo` of
// `st`'s action, as the three above give it, and with it the paced turn of the step before and what the band
// widens on the step (`lookPaced`). A drawing keeps no memory, so the turn of the step before is walked: from the
// first step of the pace (the action's first; the join's first after a way) each step is posed and read on its
// own pose, tick@BOUND@ and taking-off with its own pace, and the paced turn handed to the next. Nothing is kept
// when this returns. The turn before of the pace is read once for each kind of step in the walk (`befores`, a
// local). A sip's steps home below the grab keep the walk-out's pace as it was (the band narrows there). `last`:
// step `upTo` as the caller has it. Leaves the bones on `drawn` (inside the pace's read they are posed only).
function pacedTo(st: Readonly<ManState>, entered: { step: number; before: Now; from: Now }, upTo: number, deep: number, last: { d: Readonly<Now>; sip: boolean@HELDT@ }): Pace | null {
  const outLast = walkOutPaceOf(st, entered, last.d);
  if (outLast !== undefined) return outLast;
  const first = entered.step > 0 && upTo > entered.step ? entered.step + 1 : 1;
  const befores = new Map<string, number>();
  let was: number | undefined;
  for (let m = first; ; m++) {
    const end = m >= upTo;
    const t = st.actionSince + (m - 1) * k;
    const d = end ? last.d : performanceAt(st, t, k, names);
    const sip = end ? last.sip : d.as === "PLAYS" && sips.has(d.name);
@HELDL@    const out = end ? undefined : walkOutPaceOf(st, entered, d);
    let p: Pace | null;
    if (out !== undefined) p = out;
    else {
      const joined = entered.step > 0 && m > entered.step;
      const n = joined ? m - entered.step : m;
      const key = @KEY@;
      let before = befores.get(key);
      if (before === undefined) {
        before = joined ? joinedPaceOf(st, entered, m, sip, deep)!.before : paceBeforeOf(st, entered, sip@HELDA@, deep);
        befores.set(key, before);
      }
      const band = shouldersBandAt(n);
      p = was !== undefined && n > 1 && band < SHOULDERS_BAND_MOST_RAD ? { before, band, sip, was, step: band - shouldersBandAt(n - 1) } : { before, band, sip };
    }
    if (end) {
      backToDrawn();
      return p;
    }
    if (!p) {
      was = undefined;
      continue;
    }
    poseDrawn(man.reach ? man.reach.drawnOf(@WORLD@, st, d, (of) => enteredOf(of ?? st, k, names)) : d);
    settle();
    faceOf(t, @OFFS@@HELDA@, p);
    was = pacedTurn;
  }
}
'''
    fn = (fn.replace("@BOUND@", ", bound" if heldful else "")
            .replace("@HELDT@", ("; held: " + BT) if heldful else "")
            .replace("@HELDL@", "    const held = end ? last.held : sips.has(d.name) && d.step > 0 ? boundOn(d.name) : null;\n" if heldful else "")
            .replace("@KEY@", '`${joined ? "j" : "p"}${sip ? 1 : 0}${held ? d.name : ""}`' if heldful else '`${joined ? "j" : "p"}${sip ? 1 : 0}`')
            .replace("@HELDA@", ", held" if heldful else "")
            .replace("@WORLD@", "world" if heldful else "world as ThingsOf")
            .replace("@OFFS@", "lookOffsAt(sips, d, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince)" if heldful else "lookOffsAt(sips, d, undefined, undefined, SIP_RELEASE.Donnie)"))
    fn = "".join(ind + l + "\n" for l in fn.rstrip("\n").split("\n"))
    s = s.replace(anchor, fn + anchor)
    open(p,"w").write(s)
patch("src/scenes/vince/built/man.ts", True)
patch("src/scenes/donnie/built/man.ts", False)
print("patched")
