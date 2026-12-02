# 01 · The brief: what is built and what Brandon receives

Project: VR Poker.
Project type: game.

This file states what is built and what Brandon receives at the end. The subject itself is in `kit/02-SUBJECT.md`.

## What it is

A poker night in virtual reality. You sit at a round table in the back room of a bar in the 1980s with three puppet men made of clay: Big Sal, Vince and Donnie. You play five-card draw for cash, hand after hand, with your own two hands. The men play, talk among themselves, tell stories, laugh at each other, and notice what you do. Everything on the table can be picked up and used, and a house card lets you buy more things to play around with. When your money is gone the night is over, and you can start again.

This plan builds the game at the highest quality, finished and ready to be filmed. It is the first of three plans (`plan` in the config): the trailer is the second, and a lighter version that people play is the third.

Brandon's words:

- Nov 30, 2026, 12:12 PM MT: "There's no achievements, or progression. It's literally just a vibe. The people are done super well." And: "Most of the work is just in the NCP's and how they react to the player."
- Nov 30, 2026, 12:24 PM MT: "I think it's loose and funny a lot of cracking up borderline inappropriate jokes I wanna keep super raunchy stuff and really bad language out of it but the occasional damn when someone has to fold or lose his money is totally fine."
- Nov 30, 2026, 12:55 PM MT: "we're building the unplayable super polished version delivering that as the trailer then we will go back and fix up the project with a secondary version that will show in web browsers when people actually wants to play it"
- Nov 30, 2026, 12:57 PM MT: "I want this game to feel like a friend slop game."
- Nov 30, 2026, 2:27 PM MT: "I also want the characters be able to talk amongst themselves so you're feeling like you're actually hanging out with a group of friends."
- Nov 30, 2026, 2:32 PM MT: "I just wanna make sure what we make is a really awesome Product that will make an extremely awesome cinematic showcase video too demonstrating how alive these people are."
- Dec 1, 2026, about 5:01 PM MT: "Remember, this is a very like mature game for older people so it should have like a field to it not like Arcadia, a retro, feel premium and realistic, not silly."
- Dec 1, 2026, about 6:10 PM MT: "I think probably the biggest part of this application is going to be animating the people correctly I mean their facial expressions have to be really good then laughing, smiling, and just in general all the different facial expressions that they're going to use while talking."

How these are read: "friend slop" is the feel of the game, a few friends fooling around; no online play is planned or prepared for (recommendation 7, liked by Brandon Nov 30, 2026, 2:32 PM MT). His "premium and realistic, not silly" is about how the game is made and how it sounds; the men are funny, the craft is not a joke.

- Every picture and video of the game is computed from the same scene the game draws; nothing is a screen recording or made by a video generation model.
- Product modes: a game, played live in a headset or with mouse hands in a desktop browser, and the same game stepped frame by frame for stills, previews and, later, the trailer.

## The idea

Three men who are alive. If a person watching ten seconds of Sal, Vince and Donnie believes they are thinking, listening and enjoying themselves, the project has landed. The poker, the room and the things to play with are there to give them something to be alive about.

## The viewer

- Primary viewer: the trailer's camera, and Brandon judging what it will see. His words (Nov 30, 2026, 12:55 PM MT): "the reality is nobody may ever play the game, but people will view the trailer so that's really the final deliverable". So every part is built to hold up in a close-up at film quality, not only from the seat. Hook window: none; this plan makes no film.
- Secondary viewer: a person in a headset or at a desktop browser who opens the live address and plays a night. They look for whether the men react to them. At the film tier the game may run slowly; the rough tier is the one that must play smoothly (`tiers`).

## The camera

- In play, the camera is the player's head, seated. The player never walks, and the game never moves the player's view.
- In `capture` mode the camera is free: the seat with a scripted head, or any placed camera, including a close-up of a face or a hand at the film tier. `kit/05-ARCHITECTURE.md` gives the interface. The trailer will use it, so it is tested here.
- Previews: the whole-hand preview is seen from the seat with a gently moving head, start to finish. It has no cut-ins: a cut-in would need a second camera and is the trailer's. Clips of a face are close-ups.

## The soundtrack

- See `kit/shared/HOUSE-RULES.md`, Music and sound. The house rule on voiceover captions is for films; this game has its own captions, always on in the room (`kit/11-TALK.md`, section 6; recommendation 14, liked by Brandon Nov 30, 2026, 2:32 PM MT).
- Music source: no music is generated. Brandon (Dec 1, 2026, about 5:48 PM MT): "If we make our own music, it's gonna burn a ton of tokens and it's probably not gonna sound good at least in my testing how much rather find royalty free music to play on the radio instead". The radio plays the finished recordings listed in `music` in the config (`kit/12-SOUND.md`, section 7). The trailer's music is not part of this plan; Brandon (Nov 30, 2026, 2:27 PM MT): "I will supply the music track before we start riding and planning the trailer."
- Sound effects and ambience: `sound/sounds.json`, by the direction in `kit/12-SOUND.md`.
- Voices: three voices Brandon designed and approved, on the model in `elevenlabs.voiceModel` only (`kit/11-TALK.md`, section 7).
- ElevenLabs credit budget: `elevenlabs.cap` in the config. Brandon (Dec 1, 2026, about 4:58 PM MT): "I may need to up the tokens to 25K to start off with. Update the plan with that that doesn't mean it should burn through all of them. It should just do all of the gameplay sounds that aren't talking and then generate some talking for me to review." And (about 5:08 PM MT): "It's 25K isn't enough to make all the sounds that don't include talking don't sacrifice the sound quality to make it work. Just let me know."
- Mix: in the room, live, by `mix` in the config; for a video, a deterministic offline mix from the event log by the same numbers (`kit/12-SOUND.md`, section 8). The game reads with the sound off: every spoken line has its caption.

## What Brandon receives

- See `kit/shared/HOUSE-RULES.md`, File names. Every file is named from `export` in the config.
- Along the way: statuses with the live address and screenshots [HOUSE-RULES 2 to 7, 5a], with the newest finished preview as well (the planner's call, Dec 1, 2026; `AGENTS.md`, Showing the work), and the three review stops (`kit/08-BUILD-ORDER.md`).

At the end:

1. The game at its live address: a whole night at the table, playable in a desktop browser with mouse hands and in a headset, with every reaction of the script, the buy menu, captions, and the sound that the credit cap has paid for.
2. A preview video of one whole hand with banter and several gags, and one still of every unit (Sal, Vince, Donnie, the room, the table, the hands and the buy menu), each beside its approved picture where it has one, with its number.
3. The sound: every kept file, the samplers, one a group, the radio sampler, the nine files of test talking (the eight pieces, one of them a second time as it sounds in the room), and the ledger of credits.
4. `FILMING.md`, for the plan that films it: how to run `capture` at the film tier; the camera interface; every event the game can be told to play (a line, a gag, a hand of chosen cards, a thing bought and used); the measured cost of a frame at 1920x1080 and 3840x2160; and what is MEASURED and what is UNKNOWN.
5. `README.md` and the repo at its final commit.

## Not in this project

- The trailer. No final film render and no With Prompt or Without Prompt cut are made here. No public review page and no portfolio package (card loop and screenshot) are made here either. That follows from recommendation 15 (three plans in a row), liked by Brandon Nov 30, 2026, 2:32 PM MT, together with the manager's call (Dec 1, 2026) that both belong to the trailer's plan. The final resolution is asked there; Brandon (Nov 30, 2026, 2:27 PM MT): "For the final resolution asked me before final render".
- The lighter version for headsets and browsers. Nothing here is cut down to make a headset run faster. Smooth play is asked only of the rough tier, which exists for testing.
- Online play, other players, accounts, saved progress beyond what `kit/11-TALK.md` section 5 keeps, scores, achievements.
- Walking or moving the player. The player stays in the seat.
- A voice or a face for the player.
- Floating panels, pointers, health bars or any game interface that hangs in the air. The three things that are allowed to show words are the captions, the help on the wrist watch, and the house card held in the hand.
- Generated music. Real brands, logos, or real people. Anything raunchy, slurs, or hard swearing.
- Blood, wounds, or a man hurt for real (`kit/13-SHOP.md`, section 2).
- Any paid sound or voice past the cap, and any voice on a model other than `elevenlabs.voiceModel`.
- Frames from a video generation model, and generated pictures used as textures of the approved look without a row in `ASSETS.md`.

## What the Builder may tune

- Open to tuning: every number the config marks as a starting number; the timing and easing of every action; how the men's actions vary; how each man plays his cards inside his stated character (`game.men`: looseness and bluff; `game.menStartMoney` and `game.menTopUp`; and the starting rules in `kit/02-SUBJECT.md`); where things sit inside the layout of picture T; preview cameras; the choice between measured alternatives the kit asks to be measured.
- Not open to tuning: the words of the script; who the three men are; the rules and stakes of the game; the numbers the script itself names, which are tied to it (in `game` the nudges, the stare, the keys hold and `game.cardsSeenSeconds`; `talk.chances.shuffleLine`); the approved pictures and the settled points; the things the buy menu sells and what the men do about them; the credit cap, the voice model and the order of spending; the three review stops.
- Anything that would change what the player sees, hears or does beyond what this kit says goes to the manager first (`AGENTS.md`, The manager). The build does not wait for the answer; it works on something else.
- Log every tuning decision in `kit/PROGRESS.md`.
