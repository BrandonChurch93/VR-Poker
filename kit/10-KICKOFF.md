# 10 · Kickoff

For Brandon and the manager. The Builder does not act on this file.

Brandon approved the look on Nov 30, 2026 (Round 4, 2:22 PM MT: "Round four just finished and it looks great!") and gave the go on Dec 1, 2026 (about 4:44 PM and about 7:09 PM MT). The build makes the full-quality game of VR Poker, finished and ready to be filmed. It shows him the work at three review stops. None of them pauses the build.

## Before you start

1. GitHub is connected in the build chat, and the saved credential named "ElevenLabs" is on the account.
2. Attach: nothing. Everything the build needs is in the repo.
3. The repo's `main` on GitHub carries this kit: its newest commit holds `AGENTS.md` and `kit/`.

## Start the build

The manager pastes this into the chat "VR Poker (Building)" (the `BUILD MODE` opener from `kit/shared/openers.md`).

```
BUILD MODE
Project: VR Poker
Mode: Multi-agent
Repo: https://github.com/BrandonChurch93/VR-Poker (branch main)
Kit path: AGENTS.md and kit/
Final resolution: Ask before final render
Render host: Cloud
Music file: audio/music/source/ (five finished recordings for the radio and the tape; no film music, nothing to cut to)
ElevenLabs budget: 25,000
Quality clock: 36 hours
Review stops: 1 Sal and the room (Phase 3); 2 the sounds and the test talking (Phase 5); 3 one whole hand (Phase 7). None pauses other work
Notes: Sent by the build's manager from https://www.perplexity.ai/computer/tasks/d2f81d33-51c8-433e-9666-db05d813e308 on Brandon's word (Dec 1, 2026, about 7:09 PM MT): "you have my approval to finish writing the plan and go ahead and get VR poker building." This chat made the approved pictures; it now builds the game. The repo is the plan; what this chat remembers from the picture rounds is not. Read AGENTS.md, then kit/00-README.md, then the kit in its order, and work from start to finish. A message that starts with MANAGER: is from the manager (AGENTS.md, The manager).
```

Where each line comes from:

| Line | From |
| --- | --- |
| Project | The chat's title, "VR Poker (Building)" |
| Final resolution | Brandon, Nov 30, 2026, 2:27 PM MT: "For the final resolution asked me before final render". No final render is made in this plan |
| ElevenLabs budget | Brandon, Dec 1, 2026, about 4:58 PM MT: "I may need to up the tokens to 25K to start off with." |
| Quality clock | Recommendation 16, liked by Brandon Nov 30, 2026, 2:32 PM MT ("I like all your recommendations"), kept at his go |
| Review stops | Recommendation 17, liked the same way; stop 2 set by his words of Dec 1 on what the first credits are for |

## What you will see, in order

1. A first status with your fourteen approved pictures on one sheet, and what the build measured about its own workspace.
2. Phase 1: one night at the table written out on paper: every hand, every bet, every line said and why.
3. Phase 2: the live address, with the whole game playable on plain stand-in shapes, and a short preview of one hand.
4. Review stop 1 (Phase 3): Sal finished, beside his sheet; the room from the seat; a clip of Sal talking in his real voice, laughing and looking at you, in two versions (stepped like a puppet, and smooth) with the build's pick named; his four faces beside the sheet; and the address of a page where any of his lines can be played on his face, stepped or smooth.
5. Phase 4, as each lands: the room, the table, your hands, then Vince and Donnie, each beside its approved picture.
6. Review stop 2 (Phase 5): every sound of the game's own, as short videos by group; the radio; and the test talking: eight pieces, one of them a second time as it sounds in the room. With the credits spent of the cap.
7. Phase 6: one sheet of the buy menu and its eighteen things before they are modelled, then clips of the menu in use.
8. Review stop 3 (Phase 7): a preview video of one whole hand with banter and several gags, the live address, and a still of every unit beside its picture with its number. Approving it accepts every unit shown.
9. `BUILD COMPLETE`, with every delivered file listed.

Between these: a status at least every half hour while the build is working, each with screenshots and the live address.

## Steering while it runs

- Write in the build chat or in the manager's chat, in plain words. The build applies it and carries on.
- For anything that changes the game itself, the manager writes an addendum to the kit and tells the build.
- When you say the work looks good, the picture is final (`kit/shared/HOUSE-RULES.md`, rule 3c).
- A prompt that approves a stop, or changes the cap, the script or the look, must carry your own words. When the manager pastes it, they are in quotes with their date.

## The three review stops

None of them pauses the build. Each holds back one thing until you answer; everything else carries on.

| Stop | What to check | What waits for your answer |
| --- | --- | --- |
| 1 | Does Sal look and move like the man on his sheet. Is his mouth saying the words. Do you want the men's faces stepped like puppets, or smooth. Is the room the room | Only the finished heads and faces of Vince and Donnie, which are made from Sal's recipe |
| 2 | How the room and the table sound. How the three men sound talking to each other. What the next credits should go to | Every further paid ElevenLabs call |
| 3 | One whole hand, start to finish, and the game at its live address. With them comes a still of every unit beside its picture, with its number. Approving this stop accepts every unit shown | Only the words `BUILD COMPLETE` |

If you have not answered stop 1 when everything else in Phases 4 to 6 is done, the manager may release it, so that Vince and Donnie are finished from Sal's recipe (the planner's call, Dec 1, 2026; `kit/08-BUILD-ORDER.md`). Your later notes on Sal are then applied to all three men.

Answer in plain words, in either chat. Notes are worked and the stop is shown again once, with what changed. If you would rather paste a prompt into the build chat, these work.

For changes, as often as you like:

```
BUILD MODE
Project: VR Poker
Review notes, stop <1, 2 or 3>.
Pull https://github.com/BrandonChurch93/VR-Poker and continue from kit/PROGRESS.md.
What to change: <your notes>
```

When it is right:

```
BUILD MODE
Project: VR Poker
Review stop <1, 2 or 3> approved.
Pull https://github.com/BrandonChurch93/VR-Poker and continue from kit/PROGRESS.md.
Anything to change: <your notes, or Nothing>
```

## The limits you have

| What | Value | Config key |
| --- | --- | --- |
| Quality hours | 36 | `quality.hours` |
| Quality aim and minimum | 9 and 7 [HOUSE-RULES.md rule 3] | `quality.aim`, `quality.minimum` |
| ElevenLabs credits | 25,000, a ceiling and not a target | `elevenlabs.cap` |
| Voice model | Eleven v4 only (Dec 1, 2026, about 4:49 PM MT: "Make sure they're using V4 on the voice model") | `elevenlabs.voiceModel` |

The build work has no hour cap [HOUSE-RULES.md rule 3].

By the planner's count at the stated prices, the game's own sounds (19,840 credits) and the test talking (4,136) come to 23,976, under the cap. The buy menu's sounds (7,820), extra takes and the rest of the script wait below Review stop 2 for your word and, if you want them, a higher cap. If the real prices turn out higher, the build stops paying before the cap and the manager brings you the number.

## If you get a QUALITY CHECK

Reply `Keep working on quality` with hours (no number adds 12 [HOUSE-RULES.md rule 3]), or `Good, move on`. See `kit/shared/quality-bar.md`, rules 18 to 27.

One thing is different on this project. The comparison pictures that the score scale needs do not exist yet in `studio-workflow`, so until they do, no unit can be given more than 6. A unit with no stand-in left in it and no severe fault open reads "6, clear". That is a stand-in and not a pass. A unit passes on your word: when you say it looks good, at one of the three stops or at any time. Approving Review stop 3 accepts every unit it shows. If the quality hours run out before that, you get a QUALITY CHECK (`kit/07-QUALITY-BAR.md`, The critics).

## If a task ends early

The manager looks at the build chat at least every half hour and restarts it. After `BUILD COMPLETE`, nothing is sent. Otherwise this is sent:

```
BUILD MODE
Project: VR Poker
Pull https://github.com/BrandonChurch93/VR-Poker and continue from kit/PROGRESS.md. Read AGENTS.md and kit/addenda/ first. Same rules.
```

## To ask for a status at any time

The manager sends this. Typed by you, it works without the first word.

```
MANAGER: Post a status now as kit/shared/status.md says, with the newest screenshots and preview attached. Do not stop working.
```

## After BUILD COMPLETE

- The trailer is the next plan. It films this game, to the music track you supply, and it is where the final resolution is asked and where the public review page and the portfolio package are made.
- The lighter version that people play in a headset is the plan after that.
- Hosting on your own account: connect this repo to a Vercel project and it deploys as it stands. Until then the live address is the one published from the build chat.
- The repo stays public until `BUILD COMPLETE` says the build's machines no longer need it (`kit/shared/HOUSE-RULES.md`, Repos).

## If you want more polish after it completes

```
BUILD MODE
Project: VR Poker
Extension.
Pull https://github.com/BrandonChurch93/VR-Poker. Run one extension as kit/shared/closing-blocks.md says.
What to change: <your notes>
```

## Things only you decide

- At stop 1: stepped or smooth faces, and whether Sal is right.
- At stop 2: whether the sound and the talking are right, what the next credits are for, and any new cap.
- At stop 3: whether the game is right.
- Anything that changes what the player sees, hears or does. The manager brings these to you; the build does not wait on them.
- Whether files from the private Metal Cabin repo may be copied into this public one. Until you say so, they are not.
- Swapping any piece of music on the radio for one of your own.
