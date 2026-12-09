// The lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3; the lead's first mail, points 2 to 4).
// Pure functions: what is bought, as what, in which order, and the job's guard. No call is made here.
//
// The brief: "What is bought with what is left is bought in the order that puts a voice on the most of what a player
// hears in a night." "The most plays in a night for each credit first. Lines of one exchange are bought together as
// the kit's method has it, at the place of the exchange's most played line." "No shop line is bought before its id is
// on that list." "Ceiling for Job 3: 7,500 credits. One take of every line before any second take; a second take only
// for a line that misses a check, once, after the whole first pass."
import { num } from "./ledger.mjs";
import { textSent } from "./scene.mjs";

export const REST9 = {
  reason: "the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3)",
  // The lead's mail B827 (2), Dec 5, 2026, 9:08 AM MT: "Job 3's ceiling is now 11,800: that keeps the ledger at or under
  // 23,000 and 2,000 back for Brandon's asks once he has heard the rows ... Order: the owed remakes first (B7.17; C5.02
  // only if (4) does not pass it), then your list as it stands, plays a night for each credit, each unit with its kit
  // remake inside the line, no third take of anything ... Stop when the next unit does not fit." It was 7,500.
  // The lead's ruling B2180 (3), Dec 6, 2026, 11:22 PM MT: "The buyer's cap: move REST9.ledgerMax from 23,000 to
  // 24,850 ... The floor of 150 stands." The job's ceiling is that same line seen from the job: 24,850 less the
  // 11,180 credits the ledger holds of other jobs (22,974 less the job's 11,794, MEASURED before the first call
  // made on B2143 (3)) is 13,670. They were 11,800 and 23,000.
  ceiling: 13670,
  ledgerMax: 24850,
  // The lead's ruling B2143 (3) and (4), Dec 6, 2026, 10:39 PM MT: "BOUGHT, inside the 2,026 free credits: a first
  // take of each of the 52 spoken lines never bought, by the plan's own calls (scenes as scenes), with the same voice
  // model and settings as the rows that passed, in this order ... A first take that misses on its words ships
  // listen-first (addendum 009 section 5) and gets no second take now. Second takes are bought only after (3) is
  // through, the most played rows first, and never under a floor of 150 free credits. At the floor, stop and tell
  // me." A call made on it (`scene --rest <unit> --b2143`) is held by the floor: the ledger's total with the call
  // never over `budget - floorFree` (the same number as `ledgerMax` since B2180 (3)); and by B2180 (3): "First takes
  // only: no second take of any row without a word of mine. A first take that fails your checks goes to
  // listen-first with its reason and is not bought again." `order`: his groups, each a list of the plan's units, bought in this order and no other.
  // Group (a), "the rows that begin with no press": A11.04, B4.01, B7.02, A11.01, B13.01 with B13.02, B4.04, E8.07
  // with E8.08. The later groups are added here as each is begun, from his mail, never from memory.
  b2143: {
    rule: "the lead's ruling B2143 (3) and (4), Dec 6, 2026, 10:39 PM MT",
    budget: 25000,
    floorFree: 150,
    order: [["A11.04", "B4.01", "B7.02", "A11.01", "rest.B13.m01", "B4.04", "rest.E8.m04"]],
  },
  // The lead's ruling B2267, Dec 7, 2026, 12:57 AM MT: "the cut of the 39 units: ranks 1 to 25 of your table, 1,002
  // planned credits ... The order by rank stands over B2143 (3)'s order of groups here: a unit that no paper night
  // plays is not bought before one that plays ... Not bought now: ranks 26 to 39 (D3.24, G3.04, C6.09, the eleven
  // that play in none of the 1,200 paper nights, and the siren's three), 439 planned by the difference of your two
  // sums. They stay on the list by name as unbought, with that sum, in your record ... buy in rank order by the
  // kit's own gates, the model and the settings as each man's standing rows have them, nothing changed to save
  // credits ... The stop: by charged credits, not planned ones. Stop before any call that would take the ledger's
  // free credits under 750 (the floor of 150 and the 600 kept), whatever rank that is. A take that fails its row's
  // checks is made again once at most inside the same cut; a unit that does not meet its checks after that is named
  // as not met and not joined, and I tell Brandon rather than lower a bar." `order`: the 25 units by rank (the table
  // sent to him Dec 7, 12:51 and 12:52 AM MT: plays a night in the doing nights of the joiner's table). `notBought`:
  // ranks 26 to 39 by name, with his sum. A call of this cut is asked for as the calls of B2143 are (`--b2143`).
  b2267: {
    rule: "the lead's ruling B2267, Dec 7, 2026, 12:57 AM MT",
    floorFree: 750,
    planned: 1002,
    order: ["rest.G5.m01", "rest.G4.m11", "H1.04", "C5.06", "H1.10", "G3.08", "G3.14", "G2.03", "G3.13", "G2.01", "G1.01", "H1.06", "G1.03", "G4.03", "G5.11", "G4.21", "G5.10", "H1.17", "B9.09", "C9.03", "G5.09", "G2.02", "G5.16", "C11.13", "D3.23"],
    notBought: { planned: 439, keys: ["D3.24", "G3.04", "C6.09", "H2.04", "C1.03", "H2.05", "H2.07", "H2.08", "H2.01", "H2.06", "G5.15", "H2.02", "H2.03", "rest.D1.m15"] },
  },
  // The lead's ruling B2638, Dec 7, 2026, 10:25 AM MT: "BRANDON'S WORD, 10:21 AM MST, Dec 7, verbatim: \"I also think
  // you're OK to finish generating the rest of the audio.\" The lead reads it as the second choice of the question of
  // 7:17 AM: the ElevenLabs budget is 26,400 from now (25,000 and the raise of 1,400) ... (2) Buy one take of each of
  // the 23 rows that have no voice file (your table of 7:13 AM: 20 units, 681 credits), in this order: the two units
  // not met (G5.01 with G5.02; C5.06), the four never reached (G2.02, G5.16, C11.13, D3.23), then ranks 26 to 39.
  // H1.10 stays held out (B2359 (2)). (3) The voice model and every setting as for the rows already bought: V4,
  // Brandon's word. No setting is lowered to save credits ... (4) Each take goes through your machine checks as
  // before. A unit that misses may be bought again, at most two more takes of that unit; after that it comes to me
  // with its numbers. (5) The hard stop: no call that would carry the meter past 26,400. If the plan cannot end
  // under it, stop before that call and mail me; I ask Brandon." `groups`: his three groups, each a list of the
  // plan's units in his order. `more`: the takes a unit may have after its one take of this ruling. A call of it is
  // asked for with `scene --rest <unit> --b2638`, a take again with `--more "<the check missed>"` beside it. No
  // setting is sent. The tool's own cap (`elevenlabs.cap` of config/showcase.json, not the sound's file) stands
  // beside this stop and is not read here.
  b2638: {
    rule: "the lead's ruling B2638, Dec 7, 2026, 10:25 AM MT, on Brandon's word of 10:21 AM MST",
    tag: "B2638",
    budget: 26400,
    more: 2,
    groups: [
      ["rest.G5.m01", "C5.06"],
      ["G2.02", "G5.16", "C11.13", "D3.23"],
      ["D3.24", "G3.04", "C6.09", "H2.04", "C1.03", "H2.05", "H2.07", "H2.08", "H2.01", "H2.06", "G5.15", "H2.02", "H2.03", "rest.D1.m15"],
    ],
    // The lead's mail B2655 (1), Dec 7, 2026, 11:02 AM MT, on D3.23: "held out at ship together with a hearing that
    // wrote a word other than the row's counts as a miss for the guard. Open the guard for exactly that case, its
    // test first and seen failing; then ONE take again of D3.23 (28 planned), measured and shipped as any take. If
    // the new take enters the list, done. If it is held out again: no third take; both takes kept; send me both
    // takes' numbers and I rule". `more`: the takes such a unit may have after the one that was held out. Which
    // units are so is read by the caller from the game's list and the hearings' record (heldWithOtherWord).
    heldOut: { rule: "the lead's mail B2655 (1), Dec 7, 2026, 11:02 AM MT", more: 1 },
  },
  // The lead's mail B2728 (2), Dec 7, 2026, 12:08 PM MT (it replaces B2717 (3)): "The rows without a voice. Brandon's
  // words of Dec 7, 10:21 AM: 'I also think you're OK to finish generating the rest of the audio.' So buy them: H1.10,
  // D2.r02 and the 29 F1 units, first takes, 481 planned. Before the first call say in HANDOVER, one line each, why the
  // row had no voice; a row the night can never play is not bought. Stops: this job's ceiling 700 credits (the meter
  // at 25,769 at the most); one more take at the most for a row whose words check fails; no call that would put the
  // meter over 26,100; the hard stop of 26,400 stands. Each answer must name eleven_v4; a call that names another
  // model is stopped and mailed." It is the guard of B2638 with these numbers, asked for with `scene --rest <unit>
  // --b2728`, a take again with `--more "<the check missed>"` beside it. `groups`: the six units a night can play,
  // the two a moment of the talk speaks first, then the four of the men's own list. `neverPlayed`: the 25 F1 units
  // that no code of the night names (MEASURED by reading src on Dec 7, 2026, 12:10 PM MT: no F1 row is in a moment
  // of the talk, the joiner's table gives each 0 plays in all three nights, and the one list that names F1 rows,
  // REACTIVE_LAUGH_ROWS of src/scenes/sal/puppet/system.ts, names none of these); they are not bought. For H1.10,
  // D2.r02 and F1.05, which have two takes each on older rulings and none in the game's list, the take of this ruling
  // is the row's third. The answer's model is held by the buyer itself (sound.mjs: an answer that names another model
  // is thrown away and nothing more is asked of the voices).
  b2728: {
    rule: "the lead's mail B2728 (2), Dec 7, 2026, 12:08 PM MT, on Brandon's word of 10:21 AM MST",
    tag: "B2728",
    at: { first: "(2)", again: "(2)" },
    ceiling: 700,
    meter: 26100,
    budget: 26400,
    more: 1,
    groups: [["H1.10", "D2.r02", "F1.01", "F1.02", "F1.05", "F1.17"]],
    third: "the row's two takes on older rulings left it without a file in the game's list, one take more",
    neverPlayed: {
      why: "no code of the night names the row: it is in no moment of the talk and not on the men's own list (src/scenes/sal/puppet/system.ts, REACTIVE_LAUGH_ROWS)",
      keys: ["F1.06", "F1.07", "F1.08", "F1.09", "F1.10", "F1.11", "F1.12", "F1.13", "F1.14", "F1.15", "F1.16", "F1.21", "F1.28", "F1.30", "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.41", "F1.42", "F1.43", "F1.44", "F1.45", "F1.46"],
    },
  },
  // The lead's mail B3885 (3), Dec 8, 2026, 11:01 AM MT: "D2.r02, the one trigger row with no take that ships.
  // Brandon's word of Dec 7, 10:21 AM MT covers finishing the audio inside the hard stop of 26,400. My word for this
  // row: up to 4 more paid calls (36 credits at 9 a call), the same voice and model as Sal's rows that ship; each call
  // has one named change from the last, written in the ledger before the call; stop at the first take that passes the
  // wordless check and your other gates. If none of the 4 passes, the row ships as it does today and you mail me the
  // four reads and what the player hears on that trigger today. No other paid call." Asked for with `scene --rest
  // D2.r02 --b3885 --change "<the one thing changed>"`; what is sent is the row's `sentAs` in
  // pipeline/sound/rest/first.json, changed in one thing before the call. The guard is `b3885Guard`.
  b3885: {
    rule: "the lead's mail B3885 (3), Dec 8, 2026, 11:01 AM MT, on Brandon's word of Dec 7, 10:21 AM MT",
    tag: "B3885",
    unit: "D2.r02",
    calls: 4,
    credits: 36,
    budget: 26400,
  },
  // The lead's mail B4173, Dec 8, 2026: "(1) Your rule for a wordless row bought alone is taken, (i) to (v) ... (2)
  // Your seven first strings stand as the strings to send, the second strings as the takes again. ... (3) ... With
  // it read, buy in your order, one take each, the hums last. (4) A miss: a take that gives the sound twice with a
  // silence of 0.3 s or more between may be cut to one by pipeline/sound/onesound.mjs at no call ... Any other miss
  // is one take again with the second string. A third call for a row only with my word. ... (5) The hums ... a kind
  // of their own. Before one is bought, the check's rule for the kind". B4155 (3): "every row is bought once; a take
  // again is bought only for a row whose first take misses the wordless check, in the list's order, until the cap."
  // B4117: "The cap on the whole of the 29 is 700 credits (to 25,999), so at least 400 stay for mends after
  // Brandon's answers." Asked for with `scene --rest <row> --b4173`, the take again with `--miss "<the check
  // missed>"` beside it; the rows, their order and their two strings are `aloneRule` and the rows of
  // pipeline/sound/rest/first.json. `humCheck`: the name of the check that holds the rule of the hums' kind; while
  // it is null no hum is bought. Since Dec 8, 2026, 4:20 PM MT it is lib/noword.mjs's `humFaults` (B4173 (5): no
  // word heard, three notes or more, no silence over 0.6 s, the whole inside the row's length; its row in
  // tests/sound.noword.test.ts reads three kept takes that are no hum as named). A hum whose row has no length
  // written (`seconds` in first.json) is not bought either: the check could only miss it. The guard is `b4173Guard`.
  b4173: {
    rule: "the lead's mails B4173 (3) and (4), B4155 (3) and B4117, Dec 8, 2026",
    tag: "B4173",
    calls: 2,
    budget: 25999,
    humCheck: "humFaults",
  },
  // The kit's remake, bought right after the miss (B827 (2); kit/11-TALK.md, section 7: "at once, once, logged with
  // the reason ... A line voiced alone is remade alone"; a scene is its whole call again). `owed`: the remake the lead
  // names as owed. `afterRows`: the ledger held 607 rows when B827 came; a unit whose first take is a later row has
  // its remake so. `none`: a cue bought alone has no remake (B827 (6)); since B937 (3) that is
  // C10.r01 alone, and `cuesOnWord` names the two that have one. `notRemade`: units set aside by
  // hand, each with its cause (B869 (2): "a row in which a tag's word is spoken aloud comes to me with its old tag
  // before a second call").
  kitRemake: {
    rule: "the lead's mail B827 (2), Dec 5, 2026",
    owed: ["B7.17"],
    afterRows: 607,
    none: ["C10.r01"],
    // The lead's mail B937 (3): "B2.r01 and D2.r02 (bought once, missed): a second take each inside Job 3's
    // ceiling". The two cues bought alone that missed have their one second take after all; C10.r01 passed and has none.
    cuesOnWord: { ids: ["B2.r01", "D2.r02"], rule: "the lead's mail B937 (3), Dec 5, 2026, 11:26 AM MT" },
    notRemade: {},
    tagRule: "the lead's mail B869 (2), Dec 5, 2026",
  },
  firstReportAt: 1500,
  // What a line made alone says it is of, in its cut's record and its ledger row (a review piece's key stands there otherwise).
  of: "rest9",
  // The lead's mail B514 (5), Dec 5, 2026, 12:43 AM MT: "One thing stops the buying: a charge more than 10 in 100
  // over the plan's number for that call."
  chargeOverPlanStops: 0.1,
  // The lead's mail B612 (4), Dec 5, 2026, 4:09 AM MT: "Second takes are bought for F1.31 and F1.05 only (planned 20
  // and 31), each with its bracket rewritten for one unbroken run ... One take each. If the take is named again, stop
  // and report; no third take without my word." Read by the sound owner as an order for now, said to the lead at
  // 4:16 AM MT: these two alone may have their one second take before the first pass is over.
  // The lead's mail B637 (1), 4:29 AM MT: "then the two second takes (F1.31, F1.05) and A6.18's (8 credits planned)
  // in one run; then the loop goes on with the rows left".
  secondOnTheLeadsWord: { rule: "the lead's mails B612 (4) and B637 (1), Dec 5, 2026", keys: ["F1.31", "F1.05", "A6.18"] },
  // The lead's mails B953 (2), 11:50 AM MT, and B979 (3), 12:17 PM MT, Dec 5, 2026: "One third take is allowed, at the
  // end of the loop's run to 9,500 and inside Job 3's ceiling, on eleven_v4, the bracket worded by you so that one
  // sound is asked; if that too comes as two bursts the row stays silent and no fourth is bought." "[dry] Hah!" in
  // place of "[scoffs] Hah!": YES, "kept only if the tool does not name it stop-start". This row and no other. The
  // take's file is <row>.take1.third.wav; `sentAs` is what this one call sends in the place of first.json's words.
  thirdOnTheLeadsWord: { rule: "the lead's mails B953 (2) and B979 (3), Dec 5, 2026", keys: ["F1.26"], sentAs: { "F1.26": "[dry] Hah!" }, stem: (key) => `${key}.take1.third` },
  // The lead's mail B766 (1), Dec 5, 2026, 7:43 AM MT: "THE SECOND TAKES NOW, INSIDE THE 7,500, THEN FIRST TAKES WITH
  // WHAT IS LEFT ... Each with its why-line in the plan's row before its call (B676 (4)): what is changed in what is
  // sent, so that this take can pass where the first did not. A unit with no such line is not bought. One second
  // take each; no third take of anything". A row's words are the script's and its bracket the kit's, so the one
  // thing in what is sent that is the sound owner's is the call's setting. The lead's mail B777 (2), 7:51 AM MT:
  // "The setting: yes, stability 1.0 on the ten you list and on no line whose bracket asks for feeling; read it back
  // off the call's history item; refused by the service means nothing bought and one line to me; each such row on
  // the listen-first list with that reason." Every other voice call sends no settings.
  // `kit009`: the lead's mail B777 (1): for a line voiced alone that both hearings hear with the same other word
  // "its one remake, alone; heard as the row's words, it ships; if not, the first take ships and is named among
  // those to listen to first; it is not marked failed and is not silent" (kit/addenda/009, section 5). The lead
  // names nine rows; seven of them are among the ten bought with the setting.
  secondNow: {
    rule: "the lead's mails B766 (1) and B777 (2), Dec 5, 2026",
    settings: { stability: 1 },
    // Nine, not the ten first listed to the lead: A9.07's bracket is "[plain, hoping it holds]", and hoping is a
    // feeling, so by B777 (2)'s own words it is sent no setting. It is one of the lead's nine of the kit's rule and
    // goes with E2.05 and A10.30 (B778 (3)): the kit's one remake, alone, as sent the first time.
    keys: ["A3.01", "A8.03", "B1.04", "A2.03", "A5.24", "A6.53", "A6.60", "A9.29", "E2.03"],
    kit009: { rule: "kit/addenda/009, section 5; the lead's mail B777 (1), Dec 5, 2026", keys: ["A3.01", "A8.03", "A9.07", "B1.04", "A2.03", "A5.24", "E2.03", "E2.05", "A10.30"] },
    // The lead's mail B778, Dec 5, 2026, 7:57 AM MT: "THE KIT BUYS ITS OWN REMAKES; MY "WHY-LINE" OF B766 (1) HOLDS ONLY
    // WHERE THE KIT BUYS NONE." Bought after the ten, in this order (B778 (6)), with no setting: (1) rest.D2.m05, a
    // fault of the scene (words of the bracketed direction heard), its one remake the whole scene, after the two
    // tags lost their clause in script/lines.json by that ruling; (2) rest.C10.m04, a fault of the scene (a word
    // missing), its one remake the whole scene as the kit has it; (3) E2.05 and A10.30, lines alone heard with the
    // same other word, the kit's one remake alone "as sent the first time, no setting".
    kit: {
      rule: "the lead's mail B778, Dec 5, 2026",
      keys: ["rest.D2.m05", "rest.C10.m04", "A9.07", "E2.05", "A10.30"],
      why: {
        "rest.D2.m05": "the kit's one remake of a scene with a fault, the whole scene (kit/11-TALK.md, section 7, B778 (1)) -- what is changed in what is sent: D2.99's tag was '[flat, that's the whole answer]' and is '[flat, curt]', D2.101's was '[flat, that was the name]' and is '[flat, matter-of-fact]', the lead's decision in the manager's place, the spoken words unchanged by a letter -- why it answers the miss: both hearings heard the clause of each tag spoken aloud, and the clause is no longer sent",
        "rest.C10.m04": "the kit's one remake of a scene with a fault, the whole scene sent as the kit has it, the cue C10.r01 at its place in its form of today (kit/11-TALK.md, section 7, B778 (2)) -- nothing is changed in what is sent: the kit buys this remake as one more draw",
        "A9.07": "the kit's one remake of a line voiced alone that both hearings hear with the same other word, alone, as sent the first time, no setting, its bracket asking for a feeling (kit/addenda/009, section 5, B777 (2), B778 (3)) -- nothing is changed in what is sent: the kit buys this remake as one more draw, and a miss ships the first take, named to listen to first",
        "E2.05": "the kit's one remake of a line voiced alone that both hearings hear with the same other word, alone, as sent the first time, no setting (kit/addenda/009, section 5, B778 (3)) -- nothing is changed in what is sent: the kit buys this remake as one more draw, and a miss ships the first take, named to listen to first",
        "A10.30": "the kit's one remake of a line voiced alone that both hearings hear with the same other word, alone, as sent the first time, no setting (kit/addenda/009, section 5, B778 (3)) -- nothing is changed in what is sent: the kit buys this remake as one more draw, and a miss ships the first take, named to listen to first",
      },
    },
  },
  // The lead's mail B778 (4), Dec 5, 2026, 7:57 AM MT: "A10.34: "Damn it" heard as "dammit" on both is the same words
  // said in another spelling. Add that pair to the config's short list, logged as the kit asks, run the no-cost
  // recheck, and the first take ships. No call." `scene --rest A10.34 --measure --recheck` measures the kept first
  // take once more, with no call; `says` is written into its ledger row and holds no verdict phrase.
  // The lead's mail B801 (3), Dec 5, 2026, 8:22 AM MT: "The 33 rows whose tag holds a clause: no change now. Before
  // any of the 29 that a night speaks is bought, send me the list with a shorter tag proposed for each; spoken words
  // never change." The 33 rows not yet bought at that mail whose tag has more than four words (28, MEASURED) or a
  // verb by the ninth owner's word list (a rough rule). A unit that keeps one of them is held until the lead's word.
  // The lead's mails B827 (3), 9:08 AM MT, and B846 (3), 9:17 AM MT: "The 33 shorter tags: yes ... by the road of B778's two;
  // the spoken words stay; old and new tag in one commit of its own, one line each." "The 33 shorter tags written again
  // from the old ones (four words or fewer, no verb): yes; the commit's list of old and new stands and I read it before
  // any of the 29 held units is bought." The tags are changed in script/lines.json (old and new of each row:
  // pipeline/sound/rest/shorter-tags.json); the units stay held here until the lead has read that list.
  // The lead's mail B869, 9:47 AM MT: "I HAVE READ ALL 33. (1) TWO CHANGES, one commit: H2.06 to [stern, wavering] ...;
  // D1.05 to [grumbling, plaintive] ... The other 31 stand as you wrote them ... (2) THE 29 HELD UNITS ARE FREE TO BUY
  // after (1) ... a row in which a tag's word is spoken aloud comes to me with its old tag before a second call."
  // `freed` says so: `restUnits` holds no unit for its tag any more. The ids stay: the buyer reads them for that last rule.
  tagHeld: { rule: "the lead's mails B801 (3), B827 (3) and B846 (3), Dec 5, 2026", freed: "the lead's mail B869 (2), Dec 5, 2026, 9:47 AM MT", ids: ["C15.04", "D1.157", "B9.01", "D1.08", "D1.10", "D1.05", "D1.06", "C4.03", "D1.15", "B5.09", "B12.15", "G3.02", "G5.13", "C5.05", "G3.17", "G4.05", "G4.06", "C6.03", "C6.04", "G3.01", "G5.04", "C5.04", "G3.08", "C9.03", "G5.01", "G1.03", "A3.19", "A11.01", "D3.23", "H2.06", "G5.15", "H2.02", "D1.165"] },
  // The lead's mail B801 (1), Dec 5, 2026, 8:22 AM MT: "E2.03: yes, the pair 'in to' / 'into' goes on the config's list with its
  // log line (the same sounds in another spelling). The remake is then measured again with no call and ships if every
  // other check passes; it stays on the listen-first list with what was heard on both takes."
  // The lead's mail B827 (4), Dec 5, 2026, 9:08 AM MT: "'Ohh' and 'Oh' are one sound in two spellings: on the config's list
  // with its log line; C5.02 measured again at no call, and if every check holds it ships, listen-first, with what was
  // heard. 'Aw' and 'Oh' (A10.30) are two sounds: no pair." C5.02 has one take only: it is the first that is measured.
  recheck: { rule: "the lead's mails B778 (4), B801 (1) and B827 (4), Dec 5, 2026", keys: ["A10.34", "E2.03", "C5.02"], says: "measured again with no call after the pair 'damn it' and 'dammit' was added to the config's short list of the same words said (the lead's mail B778 (4), Dec 5, 2026)", saysOf: { "E2.03": "measured again with no call after the pair 'in to' and 'into' was added to the config's short list of the same words said (the lead's mail B801 (1), Dec 5, 2026)", "C5.02": "measured again with no call after the pair 'ohh' and 'oh' was added to the config's short list of the same words said (the lead's mail B827 (4), Dec 5, 2026)" } },
  // The three kinds of night of the joiner's table, each counted alike in the order (this owner's choice, told to the lead).
  runs: ["first", "later", "doing"],
};

/**
 * The lead's ruling B626 (a), Dec 5, 2026, 4:22 AM MT: "say whether your gate lets a shipped row be taken out before
 * its replacement is in. From now on it does not: the old file stays until the new one passes; a test holds it."
 * (Until then it did: A6.18 left the list at 3:14 AM MT by B559 (3) and waits, silent with its caption, for its
 * second take.) What `ship` does with a row: `inList` its entry and files stand in the list of what ships; `passes`
 * its unit's take passed its checks; `held` it is held for its words (B544 (5)). Pure.
 */
export const B626 = { rule: "the lead's ruling B626 (a), Dec 5, 2026", stays: "stays", ships: "ships", out: "out" };
export const shipOrStay = ({ inList, passes, held }) => (passes && !held ? B626.ships : inList ? B626.stays : B626.out);

/**
 * The lead's mail B1082 (3), Dec 5, 2026, 2:58 PM MT: "from here it runs every test file of yours that reads what a
 * unit writes (tests/sound.retime.test.ts among them) before each push, beside the two pinned tests. Say the seconds
 * this adds a unit; if it is over 60 s, say so and run it every third unit instead, with no push between."
 * The files: every tests/sound.*.test.ts (48 files, 616 tests). MEASURED Dec 5, 2026, 3:03 to 3:07 PM MT: 247 s,
 * over 60 s; so every third unit, and once more when the run stops with a commit not pushed. Why: the loop ran only
 * the two pinned tests, and pushed 15 tips on which tests/sound.retime.test.ts read failed (C6.04, this owner's fault).
 */
export const OWN_GATE = { rule: "the lead's mail B1082 (3), Dec 5, 2026", files: /^sound\..+\.test\.ts$/, measuredSeconds: 247, overSeconds: 60, every: 3 };
/** Are the files run and the branch pushed now? `unpushed`: the units committed since the last push. Pure. */
export const ownGateDue = ({ unpushed, stopping = false, every = OWN_GATE.every }) => unpushed > 0 && (stopping || unpushed >= every);

/** The parts of the script whose rows are the shop's: none of them is bought unless its id is on the lead's list. */
export const SHOP_PARTS = ["G", "H"];

/**
 * The takes a unit of this job may come to have, in the order they are bought: the file each is kept under and
 * the words its ledger row begins with (or, for the first, holds). The fourth and the fifth exist only for a unit
 * that stood as not met after two takes and then has its takes of B2638.
 */
export const REST_TAKES = [
  { stem: (key) => `${key}.take1`, says: "take 1 of 1" },
  { stem: (key) => `${key}.take1.remake`, says: "remake of take 1 of 1" },
  { stem: (key) => `${key}.take1.third`, says: "third take of the row" },
  { stem: (key) => `${key}.take1.fourth`, says: "fourth take of the row" },
  { stem: (key) => `${key}.take1.fifth`, says: "fifth take of the row" },
];
// The takes after those, for the one row of B3885 (3) alone (REST9.b3885.unit): its four older takes and four calls.
export const B3885_TAKES = [
  { stem: (key) => `${key}.take1.sixth`, says: "sixth take of the row" },
  { stem: (key) => `${key}.take1.seventh`, says: "seventh take of the row" },
  { stem: (key) => `${key}.take1.eighth`, says: "eighth take of the row" },
];

export const isRest9Row = (r) => String(r.note ?? "").includes(REST9.reason);
/** Credits charged so far for this job: every closed row's charge; a row still open counts at its planned credits. */
export const rest9Charged = (rows) => rows.filter(isRest9Row).reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);
/**
 * Of that, what the takes of the lead's ruling B2638 charged (each such row names B2638 in its note). Those takes are
 * held by that ruling's hard stop on the whole ledger (REST9.b2638.budget) and not by the job's old ceiling, so what
 * the ceiling held is the job's charge less this.
 */
export const rest9ChargedB2638 = (rows) => rest9Charged(rows.filter((r) => String(r.note ?? "").includes("B2638")));

/** A conversation by the kit's method (kit/11-TALK.md, section 7; lib/lines.mjs): a `sequence` moment, or a moment that answers a row. */
const conversation = (m) => Boolean(m) && (m.play === "sequence" || Boolean(m.reply_to));

/** The plays of a row in a night: the mean over the kinds of night of the joiner's table. */
export const playsOf = (playRow, runs = REST9.runs) => (playRow ? runs.reduce((t, k) => t + (playRow.playsANight?.[k] ?? 0), 0) / runs.length : 0);

/**
 * Every unit that may be bought: one scene for each conversation that still has a row without a voice, one line
 * alone for every other row without a voice.
 *
 *   lines, moments: script/lines.json and the `moments` of script/moments.json.
 *   plays: the `rows` of the joiner's table (kit/notes/voice-plays-by-line.json on agent/whole-game).
 *   voiced: the ids that have their shipped file today (a Set).
 *   shop: the ids of the lead's list (a Set). A row of parts G and H, or any row named `heldShop`, that is not on it holds its unit.
 *   price: credits a character (the ledger's measured price); maxCharacters: elevenlabs.dialogueMaxCharacters.
 *
 * A scene holds every row of its moment in the script's order, the rows that have a voice too, so that the men
 * answer each other in one performance (kit/11-TALK.md, section 7); only the rows without a voice are cut and kept
 * from it. A moment that answers a row (`reply_to`) is one scene: the row answered, then the moment's replies.
 * Returns units sorted in the order of buying, each { key, how, ids, keep, characters, credits, plays, place, held }.
 *
 *   namedInScene: ids of rows with no word that the stop-start check named inside their scene's take
 *   (pipeline/sound/rest/not-kept-in-scene.json). A unit whose rows without a voice are all such rows is held.
 *
 *   first: ids the lead ordered bought first, in his order (B582 (1), B591: the rows with no word that a man's body
 *   laughs to). Each is a unit alone at the head of the order, whatever the table's plays say of it (`first`: its
 *   place in that list; null on every other unit).
 */
export const restUnits = ({ lines, moments, plays, voiced, shop, price, maxCharacters, first = [], namedInScene = [] }) => {
  const byId = new Map(lines.map((l) => [l.id, l]));
  const playById = new Map(plays.map((p) => [p.id, p]));
  const chars = (id) => textSent(byId.get(id)).length;
  const creditsOf = (ids) => Math.ceil(ids.reduce((t, id) => t + chars(id), 0) * price);
  const speaks = (l) => l.kind === "line" || l.kind === "cue" || l.kind === "sound";
  const inMoment = new Map();
  for (const m of moments) for (const e of m.entries ?? []) inMoment.set(e.id, m);
  const units = [];
  const taken = new Set();
  const add = (key, how, ids, moment) => {
    const keep = ids.filter((id) => !voiced.has(id) && !taken.has(id));
    if (!keep.length) return;
    keep.forEach((id) => taken.add(id));
    const characters = ids.reduce((t, id) => t + chars(id), 0);
    const credits = Math.ceil(characters * price);
    const playsKept = keep.reduce((t, id) => t + playsOf(playById.get(id)), 0);
    // The place: the exchange's most played line without a voice, by its plays in a night for each credit of that line alone.
    const most = keep.reduce((a, id) => (playsOf(playById.get(id)) > playsOf(playById.get(a)) ? id : a), keep[0]);
    const place = playsOf(playById.get(most)) / creditsOf([most]);
    const notOnList = keep.filter((id) => SHOP_PARTS.includes(byId.get(id).part) && !shop.has(id));
    const held = [];
    if (notOnList.length) held.push(`shop rows not on the lead's list: ${notOnList.join(" ")}`);
    if (characters > maxCharacters) held.push(`${characters} characters, over elevenlabs.dialogueMaxCharacters (${maxCharacters}): it is cut into scenes first`);
    // A scene left with only rows that have no word and that the stop-start check named in the scene's own take:
    // such a row is not kept and not bought twice in this pass (the lead's mails B597 and B612 (2)).
    const clause = keep.filter((id) => REST9.tagHeld.ids.includes(id));
    if (clause.length && !REST9.tagHeld.freed) held.push(`${clause.join(" ")}: the tag held a clause (a verb, or more than four words), which a take may speak aloud as rest.D2.m05's first take did; its shorter tag is written (pipeline/sound/rest/shorter-tags.json); not bought before the lead has read the list of old and new (${REST9.tagHeld.rule})`);
    // Not so a cue the lead names to be bought alone (B827 (6): "these three, by name, are bought alone, once each ...
    // an exception to B687 (2)"): it stands in the list of rows that go first.
    if (keep.every((id) => namedInScene.includes(id)) && !(how === "line" && first.includes(key))) held.push(`its only rows without a voice (${keep.join(" ")}) have no word and were named stop-start in their scene's take: not kept, not bought twice in this pass (the lead's mails B597 and B612 (2), Dec 5, 2026)`);
    units.push({ key, how, moment: moment?.id ?? null, ids, keep, characters, credits, plays: playsKept, mostPlayed: most, place, perCredit: playsKept / credits, held, first: how === "line" && first.includes(key) ? first.indexOf(key) : null });
  };
  // The rows ordered first are made alone, before any scene could take them in.
  for (const id of first) if (byId.has(id) && speaks(byId.get(id)) && !voiced.has(id)) add(id, "line", [id], inMoment.get(id) ?? null);
  for (const m of moments) {
    if (!conversation(m)) continue;
    const ids = (m.entries ?? []).map((e) => e.id).filter((id) => byId.has(id) && speaks(byId.get(id)));
    // A moment that answers a row: the row answered first, then every reply of the moment in the script's order, in one scene, so that no row is sent twice.
    add(`rest.${m.id}`, "scene", m.play !== "sequence" && byId.has(m.reply_to) && !ids.includes(m.reply_to) ? [m.reply_to, ...ids] : ids, m);
  }
  for (const l of lines) {
    if (!speaks(l) || voiced.has(l.id) || taken.has(l.id)) continue;
    add(l.id, "line", [l.id], inMoment.get(l.id) ?? null);
  }
  // The most plays in a night for each credit first; among equals the cheaper, then the script's order.
  // The lead's mail B766 (2), Dec 5, 2026, 7:43 AM MT: "ordered by plays a night for each credit, highest first, not
  // by the plan's old order". The old order stood a unit at the place of its most played row, by that row alone
  // (`place`, still recorded on every unit). The order now is the unit's own: the plays of the rows it gives a voice
  // over the credits of its whole call (`perCredit`).
  const order = new Map(lines.map((l, i) => [l.id, i]));
  const head = (u) => (u.first === null ? Infinity : u.first);
  return units.sort((a, b) => (head(a) !== head(b) ? head(a) - head(b) : b.perCredit - a.perCredit || a.credits - b.credits || order.get(a.keep[0]) - order.get(b.keep[0])));
};

/**
 * The order walked down to a ceiling: every unit that is not held, in order, while its planned credits still fit
 * (`spent` is what the job has been charged already). A unit that does not fit is passed over and a cheaper one
 * further down may still be bought. A unit that no night of the table speaks is never bought inside a ceiling.
 * Returns { buy, over, held, unplayed, credits }.
 */
export const restWalk = (units, ceiling, spent = 0) => {
  const buy = [];
  const over = [];
  const held = [];
  const unplayed = [];
  let credits = spent;
  for (const u of units) {
    if (u.held.length) held.push(u);
    else if (!(u.plays > 0) && (u.first ?? null) === null) unplayed.push(u); // no night of the table speaks it: it puts a voice on nothing a player hears (a row the lead ordered first is bought whatever the table says: the bodies laugh to it)
    else if (credits + u.credits <= ceiling) {
      buy.push(u);
      credits += u.credits;
    } else over.push(u);
  }
  return { buy, over, held, unplayed, credits };
};

/** The share of a night's spoken rows that has a voice, for one kind of night: plays with a voice over all plays. */
export const shareVoiced = (plays, voicedIds, run) => {
  let all = 0;
  let withVoice = 0;
  for (const p of plays) {
    if (p.kind === "cue") continue; // the joiner's sums count the voice rows (kinds line and sound); a cue is no spoken row
    const n = p.playsANight?.[run] ?? 0;
    all += n;
    if (voicedIds.has(p.id)) withVoice += n;
  }
  return { plays: all, withVoice, share: all > 0 ? withVoice / all : 0 };
};

/**
 * The lead's mail B676 (4), Dec 5, 2026: before a second take is bought, its words stand in the plan's row with one
 * line of why they answer the first take's failure (which check named it, and what in the words is meant to end
 * that). A spoken row's words are the script's and its tags the kit's; a cue goes in its scene as the kit has it
 * (the lead's mail B687 (2)). None of them is the sound owner's to change, so a second take of such a unit is the
 * same words drawn once more, and the line says that and no more. `missed`: the check take 1 missed, as its ledger
 * row names it. Pure. The text holds neither of the two phrases by which the tools read a verdict off a note.
 */
export const SECOND_WHY9 = { rule: "the lead's mail B676 (4), Dec 5, 2026" };
export const secondWhy = ({ unit, missed, lines }) => {
  const words = unit.ids
    .map((id) => lines.find((l) => l.id === id))
    .filter(Boolean)
    .map((l) => `${l.id} ${String(l.spoken ?? "").trim() ? l.spoken : `[${l.text}] ...`}`)
    .join(" / ")
    .replace(/;/g, ",")
    .replace(/"/g, "'");
  const clean = String(missed).replace(/checks? (not )?passed/g, "check").replace(/;/g, ",");
  return `failed check, ${clean}. The words of the second take (${SECOND_WHY9.rule}): ${words} -- why they answer it: they are take 1's own words, the script's rows with the kit's tags, not the sound owner's to change, so nothing in them is new and the second take answers the miss only as one more draw of the same words`;
};

/**
 * kit/addenda/009, section 5, as the lead's mail B777 (1) holds it over B766 (1): a line voiced alone that both
 * hearings hear with the same other word has its one remake, alone; "If the remake is heard as the row's words, it
 * ships. If not, the first take ships and is named among those to listen to first ... It is not marked failed and
 * is not silent." `says` is written into the first take's ledger row when it is measured again, with no call, to
 * ship so; it holds neither of the two phrases by which the tools read a verdict off a note.
 */
export const FIRST_SHIPS9 = {
  rule: REST9.secondNow.kit009.rule,
  keys: REST9.secondNow.kit009.keys,
  check: "a line voiced alone is not heard with the same other word by both hearings",
  says: "the one remake was not kept, so the first take ships, named among those to listen to first, not marked failed and not silent (kit/addenda/009, section 5, the lead's mail B777 (1)), measured again with no call",
};

/**
 * May the first take of `key` ship so? `rows`: the ledger. Only a row the lead's mail names, whose first take missed
 * the one check of the same other word and no other, and whose one remake is measured and not kept. Pure.
 */
export const firstShips = (rows, key) => {
  const mine = rows.filter((r) => isRest9Row(r) && r.row_id === key && r.kind === "voice" && /\bkept [^\s;]+\.wav/.test(r.note));
  const not = (r) => r.note.lastIndexOf("check not passed") > r.note.lastIndexOf("checks passed");
  const missed = (r) => (/check not passed: ([^;]*)/.exec(r.note.slice(Math.max(0, r.note.lastIndexOf("check not passed")))) ?? [])[1] ?? "";
  const first = mine.find((r) => !/^remake of take 1\b/.test(r.note));
  const remake = mine.find((r) => /^remake of take 1\b/.test(r.note));
  // B827 (2): a line whose remake the kit bought at once after its miss stands under the kit's rule as the named rows do.
  const kitNow = Boolean(remake && remake.note.includes(REST9.kitRemake.rule));
  if (!FIRST_SHIPS9.keys.includes(key) && !kitNow) return { ok: false, why: `${key} is not a row the lead's mail names (${FIRST_SHIPS9.rule}).` };
  if (!first || !not(first)) return { ok: false, why: `${key} has no first take that missed a check.` };
  if (first.note.includes(FIRST_SHIPS9.says)) return { ok: false, why: `${key}'s first take has been measured again to ship so.` };
  if (missed(first).trim() !== FIRST_SHIPS9.check) return { ok: false, why: `${key}'s first take missed "${missed(first).trim()}", not only the check of the same other word: the kit's rule is for that check alone.` };
  if (!remake) return { ok: false, why: `${key} has had no remake: the remake comes first.` };
  if (!/check not passed|checks passed/.test(remake.note)) return { ok: false, why: `${key}'s remake is not measured yet.` };
  if (!not(remake)) return { ok: false, why: `${key}'s remake passed: the remake ships.` };
  return { ok: true, first, remake, index: rows.indexOf(first) };
};

/** The settings a call of this job sends: none, but for the one second take of a unit of `REST9.secondNow`. Pure. */
export const restSettings = (key, second) => (second && REST9.secondNow.keys.includes(key) ? { ...REST9.secondNow.settings } : null);

/**
 * The why-line of a second take sent with a setting (the lead's mails B766 (1) and B777 (2)): what is changed in what
 * is sent, and why that answers take 1's miss. Pure. The text holds neither of the two phrases by which the tools
 * read a verdict off a note, and no semicolon (the first one of a note ends "why this call").
 */
export const secondWhySetting = ({ unit, missed, lines }) => {
  const words = unit.ids
    .map((id) => lines.find((l) => l.id === id))
    .filter(Boolean)
    .map((l) => `${l.id} ${String(l.spoken ?? "").trim() ? l.spoken : `[${l.text}] ...`}`)
    .join(" / ")
    .replace(/;/g, ",")
    .replace(/"/g, "'");
  const clean = String(missed).replace(/checks? (not )?passed/g, "check").replace(/;/g, ",");
  const s = Object.entries(REST9.secondNow.settings).map(([k, v]) => `settings.${k} ${v}`).join(", ");
  return `failed check, ${clean}. The second take (${REST9.secondNow.rule}): the row's own words, ${words}, the script's with the kit's bracket -- what is changed in what is sent: ${s}, where take 1 and every other voice call sent no settings -- why it answers the miss: take 1 was drawn at the service's own setting and did not hold the row's words, the service states that its highest stability holds a take closest to its text and is the least moved by a direction, and this row's bracket asks for a plain reading, so the setting gives up nothing the bracket asks for. STATED by the service and UNKNOWN for this model until this take is measured. The setting is read back off the call's history item`;
};

/** The why-line of a remake the kit buys (the lead's mail B778). Pure; no verdict phrase, no semicolon. */
export const secondWhyKit = ({ unit, missed }) => `failed check, ${String(missed).replace(/checks? (not )?passed/g, "check").replace(/;/g, ",")}. The second take (${REST9.secondNow.kit.rule}): ${REST9.secondNow.kit.why[unit.key]}`;

/**
 * May `unit` have the kit's remake right after its miss (B827 (2))? `rows`: the ledger. Yes where its one take is
 * kept, measured and missed a check, it has had no remake, it is the owed one or its first take is a row bought after
 * B827 came, it is none of the three cues bought alone, and it is not set aside by hand. Pure. Returns { ok, why }.
 */
export const kitRemakeOf = (rows, unit) => {
  const K = REST9.kitRemake;
  const mine = rows.filter((r) => isRest9Row(r) && r.row_id === unit.key);
  const good = mine.filter((r) => (num(r.credits_charged) ?? 0) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note));
  if (K.none.includes(unit.key)) return { ok: false, why: `${unit.key} is a cue bought alone, once: no remake (the lead's mail B827 (6)).` };
  if (K.notRemade[unit.key]) return { ok: false, why: `${unit.key} is set aside: ${K.notRemade[unit.key]}.` };
  if (good.length !== 1 || mine.some((r) => /^remake of take 1\b/.test(r.note))) return { ok: false, why: `${unit.key} has no single take to make again.` };
  if (!(good[0].note.lastIndexOf("check not passed") > good[0].note.lastIndexOf("checks passed"))) return { ok: false, why: `${unit.key} missed no check.` };
  if (!K.owed.includes(unit.key) && !(rows.indexOf(good[0]) >= K.afterRows)) return { ok: false, why: `${unit.key}'s take was bought before the lead's mail B827: its remake is not the kit's at once.` };
  return { ok: true };
};

/** The why-line of the kit's remake bought right after a miss (B827 (2)). Pure; no verdict phrase, no semicolon. */
export const secondWhyKitNow = ({ unit, missed }) => {
  const what = unit.how !== "line" ? "the kit's one remake of a scene with a fault, the whole scene as the kit has it (kit/11-TALK.md, section 7)" : (unit.first ?? null) !== null ? "the kit's one remake of a row with no word made alone, alone, as sent the first time, no setting (kit/11-TALK.md, section 7)" : "the kit's one remake of a line voiced alone, alone, as sent the first time, no setting (kit/11-TALK.md, section 7, kit/addenda/009, section 5)";
  const cue = REST9.kitRemake.cuesOnWord.ids.includes(unit.key) ? ` -- a cue bought alone, which had no remake by the lead's mail B827 (6): its one second take is on the lead's word (${REST9.kitRemake.cuesOnWord.rule})` : "";
  return `failed check, ${String(missed).replace(/checks? (not )?passed/g, "check").replace(/;/g, ",")}. The second take (${REST9.kitRemake.rule}): ${what}${cue} -- nothing is changed in what is sent: the kit buys this remake at once, as one more draw, and there is no third take of anything`;
};

/**
 * The words of a tone tag that a take is heard to say (B869 (2)). `tags`: every tag the rows have or had, brackets
 * and all; `spoken`: the spoken words of every row of the unit; `heard`: what the hearings wrote. A tag's word counts
 * when it has three letters or more, is not "then", "and" or "the", stands in no row's spoken words, and is heard as
 * a whole word. Pure. Returns the words, each once.
 */
export const tagWordsHeard = ({ tags, spoken, heard }) => {
  const words = (t) => String(t ?? "").toLowerCase().split(/[^a-z']+/).filter(Boolean);
  const said = new Set(spoken.flatMap(words));
  const got = new Set(heard.flatMap(words));
  return [...new Set(tags.flatMap(words))].filter((w) => w.length >= 3 && !["then", "and", "the"].includes(w) && !said.has(w) && got.has(w));
};

/** The units whose one second take is bought now, in the lead's order (B766 (1), B778 (6)): the ten with the setting, the most spoken first, then the kit's remakes as B778 numbers them. Pure. */
export const secondNowOrder = (units) => [
  ...REST9.secondNow.keys.map((k) => units.find((u) => u.key === k)).filter(Boolean).sort((a, b) => b.plays - a.plays),
  ...REST9.secondNow.kit.keys.map((k) => units.find((u) => u.key === k)).filter(Boolean),
];

/**
 * The rows of a unit that are held out of the game's list at ship for their words AND for which a hearing wrote a
 * word other than the row's (the lead's mail B2655 (1)). `ids`: the unit's rows; `notShipped`: the list's
 * `notShipped`; `heard`: the rows of audio/records/words-heard.json by id, each with its `first` and `second`
 * hearing ({ model, pass, other }). Returns [{ id, other }], `other` naming each such word with its model. Pure.
 */
export const heldWithOtherWord = (ids, notShipped, heard) =>
  ids.flatMap((id) => {
    if (!(notShipped ?? []).some((x) => x.row === id && x.heldForItsWords === true)) return [];
    const row = (heard ?? {})[id];
    const other = [row?.first, row?.second].filter((h) => h && h.pass === false && (h.other ?? []).length).flatMap((h) => h.other.map((w) => `${h.model}: ${w}`));
    return other.length ? [{ id, other }] : [];
  });
/**
 * The job's guard. `unit`: the unit asked for; `units`: the order as it stands now; `rows`: the ledger; `planned`:
 * this call's planned credits. Refuses: a unit that is held; a unit whose take is already in the ledger (one take
 * of every line before any second take); a unit that is not the next one of the order that fits; a call that would
 * take the job over its ceiling; any call after a charge more than 10 in 100 over its plan (B514).
 * `second`: a reason, for the one second take of a unit that missed a check, allowed only when no unit of the first
 * pass that fits is left. `retry`: a reason, for the one call again of a unit whose only call failed and kept nothing.
 * The note of a second take begins as the note of every remake does ("remake of take 1 of 1"), so that the rules
 * that read the ledger (lib/plan.mjs, `unitState`, `keptTake`) know it.
 */
export const rest9Guard = (rows, unit, units, planned, { second = null, retry = null, third = null, ceiling = REST9.ceiling, paidRetries = 1, lead = false, leadOrder = [...REST9.b2143.order.flat(), ...REST9.b2267.order], cut = REST9.b2267, b2638 = false, more = null, rule = REST9.b2638, heldOut = [] } = {}) => {
  const charged = rest9Charged(rows);
  // The lead's ruling B2638: one take of each unit of his list, in his order; a take that missed is made again with
  // its reason, at most `rule.more` times; no call past his hard stop, by what the ledger charged; and a take again
  // leaves the planned credits of every unit of his list that has no take of this ruling yet. Which take of the
  // unit a call is (and so its file and the words its ledger row begins with) is read from the ledger's good rows
  // of the unit: a unit that stood as not met after two takes has its take of this ruling as its third.
  if (b2638) {
    const R = rule;
    const order = R.groups.flat();
    const no = (why) => ({ ok: false, charged, why });
    const total = rows.reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);
    const dearR = rows.find((r) => isRest9Row(r) && (num(r.credits_charged) ?? 0) > (num(r.planned_credits) ?? 0) * (1 + REST9.chargeOverPlanStops));
    if (dearR) return no(`${dearR.row_id} was charged ${dearR.credits_charged} credits against ${dearR.planned_credits} planned, more than ${Math.round(REST9.chargeOverPlanStops * 100)} in 100 over: the buying stops and the lead is told (B514).`);
    if (second || third) return no(`${unit.key}: a call of ${R.tag} is asked for with --b2638 alone, and a take again with --more "<the check missed>" beside it (${R.rule}).`);
    if (retry) return no(`${unit.key}: a call of ${R.tag} that failed goes to the lead with what was tried before any call again (${R.rule}).`);
    if (unit.held.length) return no(`${unit.key} is held: ${unit.held.join("; ")}.`);
    if (!order.includes(unit.key)) return no(`${unit.key} is not a unit of the lead's list (${order.join(", ")}; ${R.rule}).`);
    if (total + planned > R.budget) return no(`${unit.key} is planned at ${planned} credits and the ledger stands at ${total}: the call would carry it to ${total + planned}, past ${R.budget}. Stop before this call and mail the lead; he asks Brandon (${R.rule}).`);
    const is638 = (r) => isRest9Row(r) && r.note.includes(R.tag);
    // B2728 (2): the ruling's own ceiling on what its takes charge, and its own stop on the whole meter.
    if (R.meter != null && total + planned > R.meter) return no(`${unit.key} is planned at ${planned} credits and the ledger stands at ${total}: the call would put the meter at ${total + planned}, over ${R.meter}. Stop before this call and mail the lead (${R.rule}).`);
    const spent = rows.filter(is638).reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);
    if (R.ceiling != null && spent + planned > R.ceiling) return no(`${unit.key} is planned at ${planned} credits and the takes of ${R.tag} have charged ${spent}: the call would carry the job to ${spent + planned}, past its ceiling of ${R.ceiling}. Stop before this call and mail the lead (${R.rule}).`);
    const at = R.at ?? { first: "(2)", again: "(4)" };
    const goodR = rows.filter((r) => isRest9Row(r) && r.row_id === unit.key && (num(r.credits_charged) ?? 0) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note));
    const mine638 = goodR.filter(is638);
    const says = (r) => (/check not passed|checks passed/.test(r.note) ? (r.note.lastIndexOf("check not passed") > r.note.lastIndexOf("checks passed") ? "not passed" : "passed") : "not measured");
    const n = goodR.length + 1;
    const T = REST_TAKES[n - 1];
    if (more) {
      if (!mine638.length) return no(`${unit.key} has no take of ${R.tag} to make again.`);
      // B2655 (1): a unit whose take passed the measure and is held out at ship, with a hearing that wrote a word
      // other than the row's, counts as a miss, for one take again and no third.
      const H = R.heldOut ?? REST9.b2638.heldOut;
      const held = heldOut.includes(unit.key) && says(mine638[0]) === "passed";
      if (held && mine638.length > H.more) return no(`${unit.key} has had its take of ${R.tag} and its one take again after it was held out at ship: no third take, both takes are kept and their numbers go to the lead (${H.rule}).`);
      if (!held && mine638.some((r) => says(r) === "passed")) return no(`${unit.key} has a take of ${R.tag} that passed its checks: a take is made again only after a miss.`);
      if (says(mine638[mine638.length - 1]) === "not measured") return no(`${unit.key}: its last take is not measured yet (scene --rest ${unit.key} --measure).`);
      if (mine638.length > R.more || !T) return no(`${unit.key} has had its take of ${R.tag} and ${R.more} more: it comes to the lead with its numbers (${R.rule}).`);
      const owed = units.filter((x) => order.includes(x.key) && x.key !== unit.key && !rows.some((r) => is638(r) && r.row_id === x.key)).reduce((t, x) => t + x.credits, 0);
      if (total + planned + owed > R.budget) return no(`${unit.key}'s take again is planned at ${planned} credits and the ledger stands at ${total}: with the ${owed} credits of first takes still owed to the units of the lead's list that have none, that is ${total + planned + owed}, past ${R.budget}. Stop and mail the lead (${R.rule}).`);
      return { ok: true, charged, sum: charged + planned, n, stem: T.stem(unit.key), note: `${T.says}: ${String(more).replace(/checks? (not )?passed/g, "check").replace(/;/g, ",")}; ${REST9.reason}: take ${mine638.length + 1} of at most ${held ? H.more + 1 : R.more + 1} of the unit on ${R.tag} ${at.again}${held ? `, its take held out at ship with a hearing that wrote a word other than the row's (${H.rule})` : ""}, the unit as sent the first time, no setting, under the hard stop at ${R.budget} (${R.rule})` };
    }
    if (mine638.length) return no(`${unit.key} has its take of ${R.tag} in the ledger: a take again is asked for with --more "<the check missed>".`);
    const nextKey = order.find((k) => !rows.some((r) => is638(r) && r.row_id === k));
    if (nextKey !== unit.key) return no(`the lead's list's next unit is ${nextKey}, not ${unit.key} (${R.rule}).`);
    if (n === 1) return { ok: true, charged, sum: charged + planned, n, stem: T.stem(unit.key), note: `${REST9.reason}: take 1 of 1, a first take of a ${R.third ? "row" : "spoken line"} never bought${R.third ? " alone" : ""}, one take of each unit with no voice file on ${R.tag} ${at.first}, under the hard stop at ${R.budget} (${R.rule})` };
    if (n === 3) return { ok: true, charged, sum: charged + planned, n, stem: T.stem(unit.key), note: `${T.says}: ${R.third ?? "the unit's take and its one take again each missed a check and it stood as not met (B2337 (2)), one take more"}, the unit as sent the first time, no setting; ${REST9.reason}: one take of each unit with no voice file on ${R.tag} ${at.first}, under the hard stop at ${R.budget} (${R.rule})` };
    return no(`${unit.key} has ${goodR.length} take${goodR.length === 1 ? "" : "s"} in the ledger made on older rulings: its take of ${R.tag} is the lead's to rule (${R.rule}).`);
  }
  // The lead's ruling B2143 (3), (4): a first take of a line never bought, in his order, held by his floor of free
  // credits and not by the job's old ceiling; no second and no third take now. Only when the call asks for it.
  if (lead) {
    const L = REST9.b2143;
    // The lead's ruling B2267: a unit of his cut by rank stops at his 750 free credits and may have its one take
    // again after a missed check; a unit of B2143's own groups keeps the floor of 150 and has no second take.
    const inCut = cut.order.includes(unit.key);
    const floorFree = inCut ? cut.floorFree : L.floorFree;
    const rule = inCut ? cut.rule : L.rule;
    const total = rows.reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);
    const dearL = rows.find((r) => isRest9Row(r) && (num(r.credits_charged) ?? 0) > (num(r.planned_credits) ?? 0) * (1 + REST9.chargeOverPlanStops));
    if (dearL) return { ok: false, charged, why: `${dearL.row_id} was charged ${dearL.credits_charged} credits against ${dearL.planned_credits} planned, more than ${Math.round(REST9.chargeOverPlanStops * 100)} in 100 over: the buying stops and the lead is told (B514).` };
    if (third) return { ok: false, charged, why: `${unit.key}: no third take of anything (${rule}).` };
    if (second && !inCut) return { ok: false, charged, why: `${unit.key}: a first take of the lead's order gets no second take now, and no third (${L.rule}).` };
    if (second && retry) return { ok: false, charged, why: "a call is a second take or a retry, not both." };
    if (unit.held.length) return { ok: false, charged, why: `${unit.key} is held: ${unit.held.join("; ")}.` };
    if (!leadOrder.includes(unit.key)) return { ok: false, charged, why: `${unit.key} is not a unit of the lead's order (${leadOrder.join(", ")}; ${L.rule}${cut.order.length ? `; ${cut.rule}` : ""}).` };
    if (total + planned > L.budget - floorFree) return { ok: false, charged, why: `${unit.key} is planned at ${planned} credits and the ledger stands at ${total} of ${L.budget}: with it ${L.budget - total - planned} credits would be free, under the floor of ${floorFree} free credits. Stop and tell the lead (${rule}).` };
    const mineL = rows.filter((r) => isRest9Row(r) && r.row_id === unit.key);
    const goodL = mineL.filter((r) => (num(r.credits_charged) ?? 0) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note));
    if (retry) {
      if (!mineL.length) return { ok: false, charged, why: `${unit.key} has no failed call to make again.` };
      if (goodL.length) return { ok: false, charged, why: `${unit.key} has its take.` };
      if (mineL.filter((r) => /retry of take 1\b/.test(r.note)).length >= paidRetries) return { ok: false, charged, why: `${unit.key} has had its ${paidRetries} retry.` };
      return { ok: true, charged, sum: charged + planned, note: `retry of take 1 of 1: ${retry}; ${REST9.reason}` };
    }
    if (second) {
      // B2267 (4): "A take that fails its row's checks is made again once at most inside the same cut; a unit that
      // does not meet its checks after that is named as not met and not joined".
      if (!goodL.length) return { ok: false, charged, why: `${unit.key} has no take to make again.` };
      if (goodL.length > 1 || mineL.some((r) => /^remake of take 1\b/.test(r.note))) return { ok: false, charged, why: `${unit.key} has had its one take again: a unit that does not meet its checks after that is named as not met and not joined (${cut.rule}).` };
      if (!(goodL[0].note.lastIndexOf("check not passed") > goodL[0].note.lastIndexOf("checks passed"))) return { ok: false, charged, why: `${unit.key} missed no check: a take is made again only for a unit that misses a check.` };
      return { ok: true, charged, sum: charged + planned, note: `remake of take 1 of 1: ${second}; ${REST9.reason}: the one take made again inside the lead's cut, over his stop at ${cut.floorFree} free credits (${cut.rule})` };
    }
    if (mineL.length) return { ok: false, charged, why: `${unit.key} has its take in the ledger: one take of every line before any second take.` };
    const nextKey = leadOrder.find((k) => !rows.some((r) => isRest9Row(r) && r.row_id === k));
    if (nextKey !== unit.key) return { ok: false, charged, why: `the lead's order's next unit is ${nextKey}, not ${unit.key} (${rule}).` };
    if (inCut) return { ok: true, charged, sum: charged + planned, note: `${REST9.reason}: take 1 of 1, a first take of a spoken line never bought, in the lead's cut by rank and over his stop at ${cut.floorFree} free credits (${cut.rule})` };
    return { ok: true, charged, sum: charged + planned, note: `${REST9.reason}: take 1 of 1, a first take of a spoken line never bought, in the lead's order and over his floor of ${L.floorFree} free credits (${L.rule})` };
  }
  const mine = rows.filter((r) => isRest9Row(r) && r.row_id === unit.key);
  const bad = (r) => /failed call|refused|thrown away|cut off/i.test(r.note);
  const good = mine.filter((r) => (num(r.credits_charged) ?? 0) > 0 && !bad(r));
  const bought = (key) => rows.some((r) => isRest9Row(r) && r.row_id === key);
  const dear = rows.find((r) => isRest9Row(r) && (num(r.credits_charged) ?? 0) > (num(r.planned_credits) ?? 0) * (1 + REST9.chargeOverPlanStops));
  if (dear) return { ok: false, charged, why: `${dear.row_id} was charged ${dear.credits_charged} credits against ${dear.planned_credits} planned, more than ${Math.round(REST9.chargeOverPlanStops * 100)} in 100 over: the buying stops and the lead is told (B514).` };
  if (unit.held.length) return { ok: false, charged, why: `${unit.key} is held: ${unit.held.join("; ")}.` };
  if (charged + planned > ceiling) return { ok: false, charged, why: `${unit.key} is planned at ${planned} credits; the job has ${charged} of its ${ceiling} charged, and this call would make ${charged + planned}.` };
  const walk = restWalk(units.filter((u) => !bought(u.key)), ceiling, charged);
  if (third) {
    // One third take, of the rows the lead names, after the take and its second take; never a fourth.
    if (second || retry) return { ok: false, charged, why: "a call is a third take, a second take or a retry, never two of them." };
    if (!REST9.thirdOnTheLeadsWord.keys.includes(unit.key)) return { ok: false, charged, why: `${unit.key} is not a row the lead gave a third take (${REST9.thirdOnTheLeadsWord.keys.join(", ")}; ${REST9.thirdOnTheLeadsWord.rule}).` };
    if (mine.some((r) => /^third take of the row\b/.test(r.note))) return { ok: false, charged, why: `${unit.key} has had its one third take: no fourth is bought (${REST9.thirdOnTheLeadsWord.rule}).` };
    if (!mine.some((r) => /^remake of take 1\b/.test(r.note))) return { ok: false, charged, why: `${unit.key} has not had its second take: a third take comes only after it.` };
    return { ok: true, charged, sum: charged + planned, note: `third take of the row: ${third}; ${REST9.reason}: one third take with other words, on the lead's word (${REST9.thirdOnTheLeadsWord.rule})` };
  }
  if (second && retry) return { ok: false, charged, why: "a call is a second take or a retry, not both." };
  if (retry) {
    if (!mine.length) return { ok: false, charged, why: `${unit.key} has no failed call to make again.` };
    if (good.length) return { ok: false, charged, why: `${unit.key} has its take.` };
    if (mine.filter((r) => /retry of take 1\b/.test(r.note)).length >= paidRetries) return { ok: false, charged, why: `${unit.key} has had its ${paidRetries} retry.` };
    return { ok: true, charged, sum: charged + planned, note: `retry of take 1 of 1: ${retry}; ${REST9.reason}` };
  }
  if (second) {
    if (!good.length) return { ok: false, charged, why: `${unit.key} has no take to make again.` };
    if (good.length > 1 || mine.some((r) => /^remake of take 1\b/.test(r.note))) return { ok: false, charged, why: `${unit.key} has had its one second take.` };
    if (!(good[0].note.lastIndexOf("check not passed") > good[0].note.lastIndexOf("checks passed"))) return { ok: false, charged, why: `${unit.key} missed no check: a second take is only for a line that misses a check.` };
    if (REST9.secondOnTheLeadsWord.keys.includes(unit.key)) return { ok: true, charged, sum: charged + planned, note: `remake of take 1 of 1: ${second}; ${REST9.reason}: the one second take, before the first pass is over on the lead's word (${REST9.secondOnTheLeadsWord.rule})` };
    if (REST9.secondNow.kit.keys.includes(unit.key)) return { ok: true, charged, sum: charged + planned, note: `remake of take 1 of 1: ${second}; ${REST9.reason}: the one second take, the kit's remake, before the first pass is over on the lead's word (${REST9.secondNow.kit.rule})` };
    if (REST9.secondNow.keys.includes(unit.key)) return { ok: true, charged, sum: charged + planned, note: `remake of take 1 of 1: ${second}; ${REST9.reason}: the one second take, before the first pass is over on the lead's word (${REST9.secondNow.rule})` };
    if (kitRemakeOf(rows, unit).ok) return { ok: true, charged, sum: charged + planned, note: `remake of take 1 of 1: ${second}; ${REST9.reason}: the one second take, the kit's remake at once after the miss, on the lead's word (${REST9.kitRemake.rule})` };
    if (walk.buy.length) return { ok: false, charged, why: `the first pass is not over: ${walk.buy.length} units that fit the ceiling have no take yet (next: ${walk.buy[0].key}). A second take comes only after the whole first pass.` };
    return { ok: true, charged, sum: charged + planned, note: `remake of take 1 of 1: ${second}; ${REST9.reason}: the one second take, after the whole first pass` };
  }
  if (mine.length) return { ok: false, charged, why: `${unit.key} has its take in the ledger: one take of every line before any second take.` };
  const next = walk.buy[0];
  if (!next) return { ok: false, charged, why: `no unit of the order fits what is left of the ceiling (${ceiling - charged} credits).` };
  if (next.key !== unit.key) return { ok: false, charged, why: `the order's next unit is ${next.key} (${next.credits} credits planned), not ${unit.key}.` };
  return { ok: true, charged, sum: charged + planned, note: `${REST9.reason}: take 1 of 1` };
};

/**
 * What is sent for a row with no word, in its two parts: the bracket it opens with and the letters outside it.
 * Null where it does not open with one bracket and something after it.
 */
const sentParts = (text) => {
  const m = /^(\[[^\]]+\])\s+(\S.*)$/.exec(String(text ?? ""));
  return m ? { bracket: m[1], letters: m[2] } : null;
};
/**
 * B3885 (3): "each call has one named change from the last". Which ONE thing differs between what the take before
 * was sent as and what this call sends: { what } is "the bracket" or "the letters outside the bracket"; null where
 * nothing differs, where both do, or where either is not a bracket and letters. Pure.
 */
export const oneChangeOf = (before, sent) => {
  const a = sentParts(before);
  const b = sentParts(sent);
  if (!a || !b) return null;
  const bracket = a.bracket !== b.bracket;
  const letters = a.letters !== b.letters;
  if (bracket === letters) return null;
  return { what: bracket ? "the bracket" : "the letters outside the bracket" };
};
/**
 * The guard of B3885 (3) (REST9.b3885): D2.r02 alone; at most 4 calls and 36 credits on that ruling; no call past
 * the hard stop on the whole ledger; a call only when the take before it is measured and missed, and none after a
 * take of this ruling that passed; each call names its one change (`change`, the caller's words) and what it sends
 * (`sent`) differs from what the take before it was sent as (`before`, read by the caller from that take's kept
 * answer) in one thing. Returns { ok, why } or { ok, n, call, stem, note }: `note` opens the row that the ledger
 * holds before the call. Pure.
 */
export const b3885Guard = (rows, unit, planned, { change = null, sent = null, before = null } = {}) => {
  const R = REST9.b3885;
  const charged = rest9Charged(rows);
  const no = (why) => ({ ok: false, charged, why });
  const total = rows.reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);
  const dear = rows.find((r) => isRest9Row(r) && (num(r.credits_charged) ?? 0) > (num(r.planned_credits) ?? 0) * (1 + REST9.chargeOverPlanStops));
  if (dear) return no(`${dear.row_id} was charged ${dear.credits_charged} credits against ${dear.planned_credits} planned, more than ${Math.round(REST9.chargeOverPlanStops * 100)} in 100 over: the buying stops and the lead is told (B514).`);
  if (unit.key !== R.unit) return no(`${unit.key}: the calls of ${R.tag} are for ${R.unit} alone (${R.rule}).`);
  if (typeof change !== "string" || !change.trim()) return no(`${unit.key}: a call of ${R.tag} names its one change from the take before it: --change "<the one thing changed>" (${R.rule}).`);
  const good = rows.filter((r) => isRest9Row(r) && r.row_id === unit.key && (num(r.credits_charged) ?? 0) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note));
  const mine = good.filter((r) => r.note.includes(R.tag));
  const says = (r) => (/check not passed|checks passed/.test(r.note) ? (r.note.lastIndexOf("check not passed") > r.note.lastIndexOf("checks passed") ? "not passed" : "passed") : "not measured");
  if (mine.some((r) => says(r) === "passed")) return no(`${unit.key} has a take of ${R.tag} that passed its checks: the calls stop at the first take that passes (${R.rule}).`);
  if (good.length && says(good[good.length - 1]) === "not measured") return no(`${unit.key}: its last take is not measured yet (scene --rest ${unit.key} --measure).`);
  if (mine.length >= R.calls) return no(`${unit.key} has had its ${R.calls} calls of ${R.tag}: the row ships as it does today and the four reads go to the lead (${R.rule}).`);
  const spent = rows.filter((r) => isRest9Row(r) && r.note.includes(R.tag)).reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);
  if (spent + planned > R.credits) return no(`${unit.key} is planned at ${planned} credits and the calls of ${R.tag} have charged ${spent}: the call would carry them to ${spent + planned}, past the ${R.credits} credits of the lead's word. Stop before this call and mail the lead (${R.rule}).`);
  if (total + planned > R.budget) return no(`${unit.key} is planned at ${planned} credits and the ledger stands at ${total}: the call would carry it to ${total + planned}, past ${R.budget}. Stop before this call and mail the lead (${R.rule}).`);
  const one = oneChangeOf(before, sent);
  if (!one) return no(`${unit.key}: what is sent (${sent}) must differ from what the take before it was sent as (${before}) in one thing, the bracket or the letters outside it, and in one alone (${R.rule}).`);
  const n = good.length + 1;
  const T = [...REST_TAKES, ...B3885_TAKES][n - 1];
  if (!T) return no(`${unit.key} has ${good.length} takes in the ledger and no file is named for a take after them: the lead is told (${R.rule}).`);
  const named = String(change).trim().replace(/checks? (not )?passed/g, "check").replace(/failed call|refused|thrown away|cut off/gi, "").replace(/;/g, ",").replace(/"/g, "'");
  return { ok: true, charged, sum: charged + planned, n, call: mine.length + 1, stem: T.stem(unit.key), note: `${T.says}: one thing changed from the take before it, ${one.what}: ${named} (sent as ${sent}, the take before it as ${before}), the row's voice and model as before, no setting; ${REST9.reason}: call ${mine.length + 1} of at most ${R.calls} of the row on ${R.tag} (3), which stop at the first take that passes, under the hard stop at ${R.budget} (${R.rule})` };
};

/**
 * The guard of B4173 (REST9.b4173): only a row of the list (`list.rows`, in its order; `list.byId[id]` holds the
 * row's `sentAs`, `again` and `sound`); a first take sends the first string and is bought only when every row before
 * it in the list has its take of this ruling, measured; a hum only when the check holds the rule of its kind; a take
 * again (`miss`, the caller's words for the check missed) sends the second string and is bought only when every row
 * of the list has its first take, for a row whose one take of this ruling is measured and missed, the rows before it
 * first; never a third call; no call past the cap on the whole ledger; none after a charge more than 10 in 100 over
 * its plan. A take cut to one sound at no call has "checks passed" as its row's last word and so is not bought
 * again. Returns { ok, why } or { ok, n, call, stem, note }. Pure.
 */
/**
 * The string a call of B4173 sends for a row of the list, by the ledger: the first string for the row's first call,
 * the second for its take again, and after the row's two the strings of the lead's word on the row, in their order
 * (`onTheLeadsWord.strings`; B4638 (3)). `miss`: whether the call is asked as a take after a miss. The guard decides
 * whether the call is made; this only says which string it would be.
 */
export const b4173String = (rows, id, row, miss, rule = REST9.b4173) => {
  const had = rows.filter((r) => isRest9Row(r) && r.row_id === id && (num(r.credits_charged) ?? 0) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note) && r.note.includes(rule.tag)).length;
  const more = Array.isArray(row?.onTheLeadsWord?.strings) ? row.onTheLeadsWord.strings : [];
  if (!miss) return row.sentAs;
  return had >= rule.calls && more[had - rule.calls] ? more[had - rule.calls] : row.again;
};
export const b4173Guard = (rows, unit, planned, { list = null, sent = null, miss = null, rule = REST9.b4173 } = {}) => {
  const R = rule;
  const charged = rest9Charged(rows);
  const no = (why) => ({ ok: false, charged, why });
  const total = rows.reduce((t, r) => t + (num(r.credits_charged) ?? num(r.planned_credits) ?? 0), 0);
  const dear = rows.find((r) => isRest9Row(r) && (num(r.credits_charged) ?? 0) > (num(r.planned_credits) ?? 0) * (1 + REST9.chargeOverPlanStops));
  if (dear) return no(`${dear.row_id} was charged ${dear.credits_charged} credits against ${dear.planned_credits} planned, more than ${Math.round(REST9.chargeOverPlanStops * 100)} in 100 over: the buying stops and the lead is told (B514).`);
  const ids = list?.rows ?? [];
  const at = ids.indexOf(unit.key);
  const row = list?.byId?.[unit.key];
  if (at < 0 || !row) return no(`${unit.key} is not a row of the list bought alone by the rule (${ids.join(", ")}; ${R.rule}).`);
  const says = (r) => (/check not passed|checks passed/.test(r.note) ? (r.note.lastIndexOf("check not passed") > r.note.lastIndexOf("checks passed") ? "not passed" : "passed") : "not measured");
  const goodOf = (id) => rows.filter((r) => isRest9Row(r) && r.row_id === id && (num(r.credits_charged) ?? 0) > 0 && !/failed call|refused|thrown away|cut off/i.test(r.note));
  const mineOf = (id) => goodOf(id).filter((r) => r.note.includes(R.tag));
  const open = ids.find((id) => { const g = goodOf(id); return g.length && says(g[g.length - 1]) === "not measured"; });
  if (open) return no(`${open}: its last take is not measured yet (scene --rest ${open} --b4173 --measure).`);
  if (row.sound === "a hum" && !R.humCheck) return no(`${unit.key} is a hum, a kind of its own: none is bought before the check holds the rule of the kind, seen red on three takes that are no hum (the lead's mail B4173 (5)).`);
  if (row.sound === "a hum" && !(Number(row.seconds) > 0)) return no(`${unit.key} is a hum and its row has no length written (\`seconds\` in the list): the rule of the kind reads the whole inside the row's length, so the take could only miss. It is not bought until the lead gives the length (the lead's mail B4173 (5)).`);
  // The lead's mail B4243 (b), Dec 8, 2026: "If it reads 3 notes or more, it ships as F1.15 in a commit of its own and
  // F1.40 is bought, one call. If under 3: no further call of a hum". A row of the list that names another in `after`
  // is not bought until that row has a take of this ruling that passed its checks.
  const passedOf = (id) => mineOf(id).some((r) => says(r) === "passed");
  const waitsOn = (id) => { const o = list.byId?.[id]?.after; return o && !passedOf(o) ? o : null; };
  if (waitsOn(unit.key)) return no(`${unit.key} is bought only after ${waitsOn(unit.key)} has a take that passed its checks, and it has none: no call (the lead's mail B4243 (b), Dec 8, 2026).`);
  const good = goodOf(unit.key);
  const mine = mineOf(unit.key);
  if (mine.some((r) => says(r) === "passed")) return no(`${unit.key} has a take of ${R.tag} that passed its checks: it is not bought again (${R.rule}).`);
  // "A third call for a row only with my word" (B4173 (4)). When the word comes it stands on the row itself in the
  // list (`onTheLeadsWord`: { by, stop, strings }): each string is one call more after the row's two, in their
  // order, each only after a measured miss of the take before it, each a string of the rule (lib/noword.mjs,
  // aloneFaults), and none that would carry the whole ledger past the word's own stop. The first such word: the
  // lead's mail B4638 (3), Dec 8, 2026, for F1.01: "a third try, inside the rule as it stands; (iv) is not lifted:
  // at most 2 calls, the stop 25,412. ... Only if the check names that take: a second call".
  const W = row.onTheLeadsWord;
  const more = Array.isArray(W?.strings) ? W.strings : [];
  const k = mine.length - R.calls;
  if (k >= 0 && k >= more.length) return no(`${unit.key} has had its take and its take again of ${R.tag}${more.length ? ` and its ${more.length} on the lead's word (${W.by})` : ""}: a third call for a row only with the lead's word (${R.rule}).`);
  const again = mine.length >= 1;
  if (k >= 0) {
    if (says(mine[mine.length - 1]) !== "not passed") return no(`${unit.key}: a call on the lead's word comes only after a measured miss of the take before it (${W.by}).`);
    if (typeof miss !== "string" || !miss.trim()) return no(`${unit.key}: a call on the lead's word names the check the take before it missed: --miss "<the check missed>" (${W.by}).`);
    if (sent !== more[k]) return no(`${unit.key}: call ${mine.length + 1} of the row sends string ${k + 1} of the lead's word (${more[k]}), not ${sent} (${W.by}).`);
    if (!(Number(W.stop) > 0)) return no(`${unit.key}: the lead's word has no stop written (\`stop\` on the row in the list): no call (${W.by}).`);
    if (total + planned > W.stop) return no(`${unit.key} is planned at ${planned} credits and the ledger stands at ${total}: the call would carry it to ${total + planned}, past the stop of the lead's word at ${W.stop}. Stop before this call and mail the lead (${W.by}).`);
  } else if (!again) {
    if (miss !== null) return no(`${unit.key} has no take of ${R.tag} to make again: its first take is asked for with --b4173 alone (${R.rule}).`);
    const before = ids.slice(0, at).find((id) => !mineOf(id).length);
    if (before) return no(`${unit.key}: ${before} goes first, the list's order (${R.rule}).`);
    if (sent !== row.sentAs) return no(`${unit.key}: a first take sends the row's first string (${row.sentAs}), not ${sent} (${R.rule}).`);
  } else {
    // The lead's mail B4192 (a): "The two hums (F1.15, F1.40) wait for (5)'s rule in the check." A hum that may not
    // be bought yet does not hold the other rows' takes again.
    // B4243 (b): nor does a row that waits on another row's take.
    const waits = (id) => (list.byId?.[id]?.sound === "a hum" && (!R.humCheck || !(Number(list.byId[id].seconds) > 0))) || Boolean(waitsOn(id));
    const unbought = ids.find((id) => !mineOf(id).length && !waits(id));
    if (unbought) return no(`${unit.key}: every row is bought once before any take again, and ${unbought} has no take of ${R.tag} yet (${R.rule}).`);
    const before = ids.slice(0, at).find((id) => { const m = mineOf(id); return m.length === 1 && says(m[0]) === "not passed"; });
    if (before) return no(`${unit.key}: ${before} goes first, the list's order: its take missed and it is neither cut to one sound nor bought again (${R.rule}).`);
    if (typeof miss !== "string" || !miss.trim()) return no(`${unit.key}: a take again names the check its first take missed: --miss "<the check missed>" (${R.rule}).`);
    if (sent !== row.again) return no(`${unit.key}: a take again sends the row's second string (${row.again}), not ${sent} (${R.rule}).`);
  }
  if (total + planned > R.budget) return no(`${unit.key} is planned at ${planned} credits and the ledger stands at ${total}: the call would carry it to ${total + planned}, past ${R.budget}. Stop before this call and mail the lead (${R.rule}).`);
  const n = good.length + 1;
  const T = [...REST_TAKES, ...B3885_TAKES][n - 1];
  if (!T) return no(`${unit.key} has ${good.length} takes in the ledger and no file is named for a take after them: the lead is told (${R.rule}).`);
  const named = again ? String(miss).trim().replace(/checks? (not )?passed/g, "check").replace(/failed call|refused|thrown away|cut off/gi, "").replace(/;/g, ",").replace(/"/g, "'") : "";
  const what = k >= 0 ? `a take on the lead's word after the row's two of a wordless row bought alone, the take before it a miss (${named}), string ${k + 1} of that word` : again ? `the take again of a wordless row bought alone, its first take a miss (${named}), the row's second string` : "a wordless row bought alone by the rule, the row's first string";
  const calls = k >= 0 ? `call ${mine.length + 1} of the row on ${R.tag}, call ${k + 1} of at most ${more.length} on the lead's word (${W.by}), under its stop at ${W.stop} and under the cap at ${R.budget} on the whole ledger (${R.rule})` : `call ${mine.length + 1} of at most ${R.calls} of the row on ${R.tag} (3) and (4), under the cap at ${R.budget} on the whole ledger (${R.rule})`;
  return { ok: true, charged, sum: charged + planned, n, call: mine.length + 1, onWord: k >= 0 ? { call: k + 1, of: more.length, stop: W.stop, by: W.by } : null, stem: T.stem(unit.key), note: `${T.says}: ${what} (sent as ${sent}), the row's voice and model as before, no setting; ${REST9.reason}: ${calls}` };
};
