// One row per *unshipped* script direction. The fourth field is a veto or a check,
// not a replacement prompt. IDs are resolved against the script, not filenames.
export const rules = {
  "07":["witness","bet raised; preserve the turn-to-player exception","Test a complete bah before speech; short fragments are not coverage."],
  "09":["witness","bystander, another shown loss at pot_ended","Prove room before push; no second trigger on push."],
  "10":["face","dealer waits to name showdown pot","Check a throat clear distinct from .11; never shift the announcement."],
  "11":["face","last 1.2 s, puff variants 0/2, seeded about one in three","Check both pulse peaks, one measured burst. Distinguish cough from .10."],
  "12":["face","last 1.2 s, slow puff variant 1","Breath only; keep tobacco on cigar.draw. Check the 1.31 s file against the act and speech handoff."],
  "13":["body","bluff tell, puppet steps 4/11/18 in 24, not four source peaks","Keep only existing cigar.draw tobacco at each mark. No tripled .12, retokenization or added draw.",
    "token-hold","B4243 classified breath, but B4289 did not admit pfftpfftpfft. No valid standalone string. Lead would need an explicit compliant token ruling and three-mark proof; frozen direction cannot change."],
  "14":["body","Sal sip 1/2/3, holdEnd steps 30/38/28","Check full ahh after contact, not a sip noise or glass clink."],
  "15":["body","shuffle 1/2/3, 60/74/53 steps at 15 Hz; 3.53 s ceiling","B4285 two trial cuts only. Keep 2 and 0 notes versus 3; no third, no changed counter, no .16 substitution.",
    "exhausted","B4285: only Brandon explicitly identifying an existing take as the requested hum could admit an exception. Keep both failures and .40 closed."],
  "17":["face","pleased lean back, first 1.2 s; silent fallback","Existing reactive route only. D2.r04 remains a scene cue, not a new gesture alias. Do not recut, duplicate or buy.",
    "excluded","B4697(3): require Brandon's explicit resolution of the existing Status 344 comparison and a recorded lead disposition before changing the reactive pool. No standalone fallback owner."],
  "21":["face","another showed two pair or better and lost, Vince did not win","Keep silent. Neither .17 nor D2.r04 exhales supply a slow inhale.",
    "token-hold","B846(2): no admitted inhalation syllable. A lead ruling on an admissible breath-in token and teeth timing is absent."],
  "28":["body","settled home idle ticks +33 to +103; moving pick, no current or recent stopped tell","Require all three distinct whole accents of two or three dry ticks, never one tap per piece. Verify mouth location and no tongue, voice or pen.",
    "catalog-hold","B854/B869/B4173: lead must reconcile B4155 one vs proposal two takes, retain keep=3 and prove composite fit. Manager catalog addendum and effect route required; no voice alias or nearest effect."],
  "30":["body","carried tumbler; all drawn sips at top 23, face threshold 28, back 39","Check entire sip then quiet swallow by return, not just the loudest stretch. No timer-only start, set-down, sigh or extra lip event.",
    "catalog-hold","B854/B869/B4173: lead needs playable two-part clock, two takes, minimum one intact keep and keep both if passing (kit 12 §4); manager catalog addendum and effect route. No voice alias or nearest effect."],
  "36":["witness","bystander at pot_pushed, big single-winner pot after other priorities","Check long ohhh with no second onset and no conflict with payout."],
  "37":["witness","bad-beat observer at pot_ended, before .38","Find natural onset, distinguish wince from .36. A constructed witness is insufficient."],
  "38":["witness","observer of winning trips or better; no strong loser; pot_ended","B16848: both readers returned Whew, harmonic sweep to 442 Hz. Require actual low whistle identity, pucker and audible onset, not jaw alone. No second on this evidence."],
  "39":["witness","non-late lull with radio off, cut on radio start","Hold off-key tune; never loop .38 or use radio music.",
    "token-hold","B4243 held: no sanctioned off-key tune string. Need lead rule for that exact performance and timing; no invented spelling or melody."],
  "40":["witness","non-late lull, same radio piece continues, stop on change","B4214 four-second ceiling. Keep visual reaction only. Do not reorder, retune or copy Sal.",
    "dependency-hold","B4243(b)/B4285: .15 remake below three notes forbids further hum calls. User preference on .15 alone would not satisfy this machine prerequisite."],
  "41":["face","Donnie shows and loses, head on table","Only the .93 s remake for private checks. First split gap .50 s but only .290 clean versus .300 required. Keep +12 speech collision red. No third."],
  "42":["face","actual thrown/dropped hit at startledAt; bounce vs catch","First ticket: compare B16942 gain-only 39-frame identity, impact, repeated-hit and incoming speech cancellation. Shop event alone, hit.body, catch.palm and G3.m07 are not the gasp."],
  "43":["witness","his bet raised OR You fold when check was free","Prove both triggers separately, reject fragments and duplicate releases."],
  "44":["body","drum the rail, six knock marks, right hand free, no line interruption","Keep the one existing table.fingertap piece on six knocks; rail position with seat fallback. No extra voice, click or duplicate asset.",
    "physical-only","B4285(3)/B4321/B4338/B4360 already cover the physical sound. Lead must reconcile the outstanding stand-in classification against six marks; not an automatic signoff."],
  "46":["witness","late lull takes priority over both radio branches","Prove natural yawn timing before filler. Keep complete 1.42 s file distinct from a 1.2 s face witness."]
};

export const checks = {
  "15":["B4285: 2 notes; failed","B4285: 0 notes; failed"],
  "17":[".60 s gap; failed. B2795 half and B4117 first-burst pilot .060–.930 not accepted.",
    ".65 s gap; failed. Repeated historical filler. B4117 .070–.970 pilot not accepted; no transfer between pitch measures.",
    ".29 s gap; short bursts 100% vs 15%, failed; not .30 clean.",
    "Stop-start passed, then excluded: 54/149 pitched above 5% (B4697)."],
  "41":["Failed stop-start; B16882 isolates not eligible.","Retained alternate, not exposed by Status 1171."]
};

export const privateAuthority = "Only same-row cut for offline evidence. Need full event and mouth proof, both codec and interruption checks, human identity and mix verdict tied to this exact cut, and explicit owner/role/digest acceptance before release. No spend or ask.";
export const packet42 = {
  raw:"31efaec715e9c6b0e0cd822d6a582b50486fd0928ac1097b3390ad338a01f095",
  pcm:"8711da5f7c31ee4166d3c6ac8cd50ed6da4bc3000777023b8c1f8118ec77050a",
  timing:"865cd9fab306c74acd23d4d44ebe9b71326268d1daf27d086da3ed4b2ad79a49",
  gainDb:-0.4, frames:39, evidence:"8e9c338827acdd516d1521b6add11df9f8ead89a:tests/B16942/RESULT.md"
};

// These constraints describe retained evidence, not new permission.
export const distinctions={
  "11":{puffVariants:[0,2],startsAfter:"last 72 ticks only, not tell"},
  "12":{puffVariants:[1],existing:"cigar.draw",reuse:"tobacco only"},
  "13":{steps:[4,11,18],existing:"cigar.draw",reuse:"tobacco only",missing:"breath-only triple token"},
  "14":{holdEndSteps:[30,38,28]},
  "15":{shuffleSteps:[60,74,53],notes:[2,0],minimumNotes:3,trialOnly:"audio/trials/b4285/README.md",ships:false},
  "17":{excluded:true,reactiveOnly:true,sceneCue:"D2.r04",comparison:"audio/trials/b4697/README.md",
    olderTrial:"audio/trials/b4493/README.md",status:344,delivery:"Status 345 records 344 reached chat. No proof of playback.",
    pilots:[
      {ruling:"B2795(2)",halfSeconds:[1.12,1.14],machineOnly:["Sigh; second reader not run","Whew"],approval:false},
      {ruling:"B4117",firstBurstSeconds:[0.87,0.9],pitchBandHz:[70,400],voiced:[[14,73],[9,76]],approval:false}
    ],fourth:{pitched:54,sounding:149,bandHz:[55,400],maxShare:0.05},
    note:"Methods differ. Even an old machine pass cannot resolve identity. B4697 exclusion controls."},
  "21":{inbound:true,forbid:["F1.17","D2.r04"]},
  "28":{settleSteps:8,allowedTickOffsetsInclusive:[33,103],ticksPerAccent:[2,3],wholeVariants:3,
    draftTakes:[2,1],plannerSecondsPerEvent:0.5,rule:"B19/M15 perf. No sequential repeat. No single-tick extraction; hold if a whole accent will not fit."},
  "30":{sipVariants:[1,2,3],topStep:23,swallowTargetStep:28,backStep:39,offsetTicks:[0,20,64],
    takes:2,keepMinimum:1,keepBothPassing:true,rule:"Kit 12 §4 and addendum 008 §3.2. Never trim away either half. Composite exception not presumed or requested."},
  "38":{toneHz:442,readerReports:["Whew","Whew"],required:"low impressed whistle, not speech or .39 tune",alternateAllowed:false},
  "39":{radio:"off",late:false,forbid:["F1.38"]},
  "40":{radio:"same continuing piece",late:false,requires:"F1.15",met:false,secondsCeiling:4},
  "41":{gapSeconds:0.50,cleanSeconds:0.290,requiredCleanSeconds:0.300,eligibleOriginal:false,comparisonOnly:true,thirdAllowed:false},
  "42":{hitKinds:["thrown","dropped"],controls:["prior hit","bounce","catch plus line","script event without physical hit","speech","muted comparison"]},
  "43":{triggers:["own raised bet","player folds free check"]},
  "44":{existing:"table.fingertap",knockCount:6,pieces:1,sourceSeconds:0.480,headCutSeconds:0.215,
    trialOnly:"audio/trials/b4360/README.md",timing:"Use action marks, not historical fixed offsets. No added taps after interruption."}
};
