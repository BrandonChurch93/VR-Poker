#!/usr/bin/env python3
"""Builds script/moments.json and script/shop_events.json from script/lines.json.

A moment is one thing that can happen at the table and set talk off: every
distinct pair of (block, when) in lines.json. The game fires a moment by its
ID; the talk engine decides what is said (kit/11-TALK.md).

lines.json is the script as Brandon read it. This file adds only what a
program needs to play it: how each moment is played, which entries answer
which, which conditions must be true, and which lines may repeat. Every such
reading is written out by hand in the tables below, so nothing is guessed
from free text at run time.

    python3 script/make_moments.py          # writes script/moments.json and script/shop_events.json
    python3 script/make_moments.py --check  # fails if either file on disk is stale

The program stops with a message when lines.json holds something the tables
do not cover (a new Detail text, a new moment with more than one speaker, a
new line in Part A or block B1 that is not marked). An addendum that adds
lines adds its rows to the tables in the same commit.

shop_events.json (addendum 001) is the list of the events of the buy menu and
of hands on the men: the name the game raises, what sets it off, the man it is
done to, the moment that answers it, and how far it moves his temper. It is
table 7 below, checked against the moments and against config/showcase.json.
"""
import json, sys, os, re, collections

HERE = os.path.dirname(os.path.abspath(__file__))
LINES = os.path.join(HERE, "lines.json")
OUT = os.path.join(HERE, "moments.json")
OUT_EVENTS = os.path.join(HERE, "shop_events.json")
CONFIG = os.path.join(HERE, "..", "config", "showcase.json")

# --------------------------------------------------------------------------
# 1. Level of importance by block (kit/11-TALK.md, rule 1). 1 is the game.
# --------------------------------------------------------------------------
def level_for(block):
    part = block[0]
    if part == "A":
        return 1
    if block in ("B1",):
        return 1
    if part in ("B", "C"):
        return 2
    if block in ("D1", "D2", "D3", "D4"):
        return 3
    if block == "D5":
        return 4
    if block in ("E1", "E2", "E9"):
        return 1
    if block == "E3":
        return 2
    if part == "E":
        return 3
    if part in ("G", "H"):   # the buy menu and hands on the men (addendum 001)
        return 2
    raise SystemExit("no level rule for block " + block)

# --------------------------------------------------------------------------
# 2. The conditions a program can test. Every name used below must be here.
#    The game supplies one true-or-false test per name (kit/11-TALK.md).
# --------------------------------------------------------------------------
CONDITIONS = {
    "swap=0": "the one whose cards these are keeps all five",
    "swap=1": "he swaps one card",
    "swap=2": "he swaps two cards",
    "swap=3": "he swaps three cards",
    "draw=opens": "the draw is starting; nobody has been asked yet",
    "draw=your_turn": "the draw has come round to the player",
    "round=before_draw": "the betting round before the draw",
    "round=after_draw": "the betting round after the draw",
    "last_bet_by=Donnie": "the bet being raised was made by Donnie",
    "vince_has_won_tonight": "Vince has already won a pot tonight",
    "tie=high_card": "two hands of the same rank, settled by the high card and not by a bigger pair",
    "tie=exact": "the two best hands are exactly equal and the pot is split",
    "you_hold=less_than_pair": "the player's five cards make less than a pair",
    "you_hold=one_pair": "the player's five cards make exactly one pair",
    "vince_saw=strong": "Vince saw the player's cards this hand, they are strong, and he is folding because of it",
    "vince_saw=weak": "Vince saw the player's cards this hand, they are weak, and he is raising because of it",
    "caller=Sal": "Sal is the man who called the player's bet",
    "donnie=bluffing": "Donnie is betting with a weak hand right now",
    "donnie=strong": "Donnie holds a strong hand right now",
    "phase=early": "hands 1 to 4 (config game.phases.earlyHands)",
    "phase=middle": "hands 5 to 12 (config game.phases.middleHands)",
    "phase=late": "hand 13 on (config game.phases.lateFromHand)",
    "not_first_answer_tonight": "'Who dealt this?' has already been answered once tonight",
    "teller=Donnie": "the story being told is Donnie's",
    "before_story=D2.m04": "the story 'Sal's Pride' (moment D2.m04) has not been told tonight",
    "siren_passing": "the siren outside (sound street.siren_pass) is passing or has just passed",
    "donnie_not_bluffing": "Donnie is not bluffing right now (rule 12: he only tells stories when he is relaxed)",
    # addendum 001: what the clippers and the tonic change
    "sal=bald": "Sal is bald on top: the tonic has not grown his new hair tonight",
    "donnie_mustache=whole": "Donnie's mustache is whole: the clippers have not cut it tonight, or the tonic has grown it back",
}

# --------------------------------------------------------------------------
# 3. Every Detail text in the script, read once by hand.
#    nth    = which time tonight this happens (1, 2, 3)
#    needs  = conditions from the table above; all must be true
#    after  = "above" (the entry before it in the moment) or a list of IDs:
#             the entry is a reply and only plays after the line it answers
#    chance = how often it plays when it could
#    act    = True: the text is what the man does, where he looks or how he
#             says it. It is carried to the game as "act" and tests nothing.
# --------------------------------------------------------------------------
A = {"act": True}
DETAIL = {
    "1st time": {"nth": 1},
    "1st time; he looks at the peanut, then at you": {"nth": 1, "act": True},
    "1st time; he throws one back at you": {"nth": 1, "act": True},
    "2nd time": {"nth": 2},
    "2nd time; he stares back": {"nth": 2, "act": True},
    "2nd time; he stares back and never blinks": {"nth": 2, "act": True},
    "3rd time": {"nth": 3},
    "3rd time; he catches it without looking and eats it": {"nth": 3, "act": True},
    "a big laugh first": A,
    "a small nod": A,
    "after 5 seconds": {"nth": 1, "act": True},          # the wait is config game.stareSeconds
    "after 5 seconds. Before that he only raises an eyebrow.": {"nth": 1, "act": True},
    "after the draw": {"needs": ["round=after_draw"]},
    "after the line above": {"after": "above"},
    "after watching you struggle a while": A,
    "also works as the answer to C6.01": A,              # C6.m01 plays C6.01 then C6.02
    "answers A10.22": {"after": ["A10.22"]},
    "answers A12.09, after Donnie has backed off; about half the time": {"after": ["A12.09"], "chance": 0.5, "act": True},
    "answers the line above": {"after": "above"},
    "before the draw": {"needs": ["round=before_draw"]},
    "before the draw; he slides the extra back": {"needs": ["round=before_draw"], "act": True},
    "comes after D3.27; you have no way to answer, so he answers for you": {"after": ["D3.27"], "act": True},
    "Donnie is frozen with a hand over the pot": A,
    "exact tie": {"needs": ["tie=exact"]},
    "first half to you, second half to the table": A,
    "follows": {"after": "above"},
    "follows either one": {"after": ["C11.13", "C11.14"]},
    "from inside the jacket": A,
    "he almost never folds": A,
    "he blinks first": {"after": ["C11.04"], "act": True},
    "he catches the stack and pockets it": A,
    "he covers the pot with both arms": A,
    "he folds after seeing a strong hand": {"needs": ["vince_saw=strong"], "act": True},
    "he leans in": A,
    "he looks at the glass, then at you": A,
    "he nods at your chair": A,
    "he points at the line": A,
    "he puffs": A,
    "he raises after seeing a weak hand": {"needs": ["vince_saw=weak"], "act": True},
    "he reads Vince's face halfway through": A,
    "he slides the peanut bowl over to you": A,
    "he studies it first": A,
    "his hand lands on it": A,
    "in the dark": A,
    "keeps all five": {"needs": ["swap=0"]},
    "late": {"needs": ["phase=late"]},
    "laughing": A,
    "laying them down": A,
    "leaning in": A,
    "mouth full of peanuts": A,
    "never the first answer of the night": {"needs": ["not_first_answer_tonight"]},
    "once a night; after that he says A6.54": {"act": True, "then": "A6.54"},
    "only as the answer to D4.05": {"after": ["D4.05"]},
    "only when he is bluffing": {"needs": ["donnie=bluffing"]},
    "only when his hand is strong": {"needs": ["donnie=strong"]},
    "only when the high card decides it, not when the bigger pair does": {"needs": ["tie=high_card"]},
    "only when Vince has already won a pot tonight": {"needs": ["vince_has_won_tonight"]},
    "Sal and Vince trade a look first": A,
    "studying the glass": A,
    "the first time only. Vince never laughs. This is the one time.": A,   # C6.21 is a once-a-night line
    "to the man who called": A,
    "turns them face down": A,
    "Vince can answer with D4.03": A,
    "when Donnie bet": {"needs": ["last_bet_by=Donnie"]},
    "when Sal is the one who called": {"needs": ["caller=Sal"]},
    "while you pour": A,
    "without looking up": A,
    "you hold exactly one pair": {"needs": ["you_hold=one_pair"]},
    "you hold less than a pair": {"needs": ["you_hold=less_than_pair"]},
    "you keep all five": {"needs": ["swap=0"]},
    # addendum 001, parts G and H. Each is what the man does; the game builds it as the act of that line.
    "1st time; he does it back to you first": {"nth": 1, "act": True},
    "1st time; he takes the money himself": {"nth": 1, "act": True},
    "2nd time; he does it back to you first": {"nth": 2, "act": True},
    "2nd time; he takes the money himself": {"nth": 2, "act": True},
    "a hand flat over it": A,
    "a hand goes to the side of his head": A,
    "both hands fixing it": A,
    "both hands go to the back of his head": A,
    "both hands go up to it": A,
    "both hands in it": A,
    "both hands shielding it": A,
    "dripping, he has not moved": A,
    "ducking": A,
    "frosted white, he has not moved": A,
    "frosted white, his cigar is out": A,
    "frosted white, shivering": A,
    "he catches it": A,
    "he catches it and throws it into the bullseye without looking, then says it": A,
    "he comes back up from below the table edge": A,
    "he covers what is left of it": A,
    "he gathers them up": A,
    "he has not moved": A,
    "he holds out his hand for the print": A,
    "he holds up both hands": A,
    "he leans back out of reach": A,
    "he looks at your hand, then at you": A,
    "he pulls his head back, the cigar in his teeth": A,
    "he rolls it back across the felt": A,
    "he smooths it back with one hand": A,
    "he smooths it back without looking at you": A,
    "he stops it with his open palm": A,
    "he strikes a pose": A,
    "he takes it out of your hand and sets it down out of your reach": A,
    "he throws it back when he has said it": A,
    "he tosses his hair back first": A,
    "he turns his head for it": A,
    "he turns his head the other way": A,
    "he turns the other side of his head to you": A,
    "it bounces off his jacket": A,
    "patting his head": A,
    "sooty, he has not moved": A,
    "sooty, his cigar burning brighter": A,
    "wiping his eyes": A,
}

# --------------------------------------------------------------------------
# 4. Conditions the script carries in the words of the line or in "When",
#    not in Detail. Added by hand, entry by entry and moment by moment.
# --------------------------------------------------------------------------
ENTRY_NEEDS = {
    "A5.01": ["draw=opens"], "A5.05": ["draw=your_turn"],
    "A5.07": ["swap=1"], "A5.08": ["swap=2"], "A5.09": ["swap=3"],
    "A5.13": ["swap=1"], "A5.14": ["swap=2"], "A5.15": ["swap=3"], "A5.16": ["swap=3"],
    "A5.20": ["swap=1"], "A5.21": ["swap=2"], "A5.22": ["swap=3"], "A5.24": ["swap=0"],
    "A5.26": ["swap=1"], "A5.27": ["swap=2"], "A5.28": ["swap=3"],
    "D3.14": ["teller=Donnie"],
}
ENTRY_NTH = {
    "B8.10": 1,      # Sal sees you peek: the unmarked line is the first time, B8.11 the second
    "C11.04": 2,
}
MOMENT_NEEDS = {
    "D1.m01": ["phase=early"], "D1.m02": ["phase=early"], "D1.m03": ["phase=early"],
    "D1.m04": ["phase=early", "donnie_mustache=whole"],   # "The mustache": not after the clippers have had it (addendum 001)
    "D1.m05": ["phase=early"], "D1.m06": ["phase=early"],
    "D1.m11": ["before_story=D2.m04"],
    "D1.m14": ["phase=middle"],
    "D1.m15": ["phase=middle", "siren_passing"],
    "D2.m01": ["donnie_not_bluffing"], "D2.m02": ["donnie_not_bluffing"],
    "E4.m01": ["phase=middle"], "E4.m02": ["phase=late"],
    "E8.m01": ["phase=late"], "E8.m02": ["phase=late"],
    "E8.m03": ["phase=late"], "E8.m04": ["phase=late"],
    # addendum 001: two lines that are only true while Sal is bald
    "G4.m03": ["sal=bald"],   # "I'm bald! What's it gonna hold?"
    "G5.m01": ["sal=bald"],   # "...I got nothing left to cut."
}
# A moment that only ever fires as the answer to a line in another moment.
REPLY_MOMENTS = {
    "A4.m03": "A4.07",        # Sal answers Vince's nudge
    "A10.m03": "A10.22",      # Vince answers "Next week."
    "A12.m02": "A12.09",      # Vince answers Donnie asking to borrow
    "A13.m02": "A13.01",      # somebody answers "Who dealt this?"
}

# --------------------------------------------------------------------------
# 5. How each moment is played.
#    pick     = one entry is said. Entries that answer another entry follow it.
#    who      = each man has his own entries for the same event; the man the
#               event is about says one of his own.
#    sequence = said in order, top to bottom; an entry whose conditions are
#               false is left out, and so is anything that answers it.
#    D1 and D2 are always sequence. A moment with one speaker is pick.
#    Every other moment with more than one speaker must be listed here.
# --------------------------------------------------------------------------
PLAY = {
    "A6.m01": "who", "A6.m02": "who", "A6.m03": "who", "A6.m04": "who", "A6.m05": "who", "A6.m06": "who",
    "A9.m01": "who", "A9.m02": "who", "A9.m03": "who", "A9.m04": "who",
    "A9.m05": "who", "A9.m06": "who", "A9.m07": "who", "A9.m08": "who",
    "A10.m01": "who", "A10.m02": "who", "A10.m04": "who", "A10.m05": "who",
    "A11.m01": "who", "A11.m03": "who", "A12.m01": "who",
    "A13.m02": "pick", "A13.m03": "sequence",
    "B2.m01": "sequence", "B2.m03": "sequence", "B3.m02": "sequence",
    "B6.m02": "pick", "B6.m03": "sequence",
    "B9.m01": "pick",
    "B12.m01": "sequence", "B12.m02": "sequence", "B12.m03": "sequence", "B12.m04": "sequence",
    "B13.m01": "sequence", "B13.m02": "sequence",
    "C2.m02": "sequence", "C3.m02": "sequence",
    "C6.m01": "sequence", "C6.m02": "sequence", "C6.m05": "sequence",
    "C8.m01": "sequence", "C8.m02": "sequence",
    "C10.m02": "sequence", "C10.m04": "sequence",
    "C11.m04": "pick", "C12.m02": "sequence", "C14.m01": "sequence", "C15.m01": "sequence",
    "D3.m01": "who", "D3.m02": "sequence", "D3.m04": "sequence", "D3.m05": "who",
    "D4.m01": "pick", "D5.m01": "pick",
    "E1.m01": "sequence", "E1.m02": "sequence", "E3.m01": "sequence",
    "E4.m01": "sequence", "E4.m02": "pick",
    "E5.m01": "sequence", "E5.m03": "sequence",
    "E8.m03": "sequence", "E8.m04": "sequence", "E9.m02": "sequence",
    # addendum 001: every moment of parts G and H with more than one speaker is said in order
    "G2.m04": "sequence", "G2.m06": "sequence",
    "G3.m02": "sequence", "G3.m16": "sequence", "G3.m17": "sequence", "G3.m18": "sequence",
    "G4.m01": "sequence", "G4.m04": "sequence", "G4.m07": "sequence", "G4.m08": "sequence",
    "G4.m10": "sequence", "G4.m11": "sequence",
    "G5.m01": "sequence", "G5.m02": "sequence", "G5.m11": "sequence",
}
# One speaker, but the lines are an exchange with himself or a cue, not a choice.
PLAY_ONE_SPEAKER = {"D3.m06": "sequence"}
# Extra reply links the Detail text does not spell out.
ENTRY_AFTER = {
    "E4.09": ["E4.08"],       # Donnie's line is about Vince sliding the peanuts over
    "A4.09": ["A4.07"],
    "A13.04": ["A13.01"], "A13.06": ["A13.01"], "A13.08": ["A13.01"],
}

# --------------------------------------------------------------------------
# 6. Lines that may repeat in a night (kit/11-TALK.md, rule 5). Everything
#    else is said at most once a night. Only the game's own words (Part A and
#    block B1) hold lines that repeat; every line there is marked one way or
#    the other, by hand. One line more, by name: G1.02, since a refusal of the
#    shop is the game's own word (the lead's B1549 (3) and (4)).
# --------------------------------------------------------------------------
PLAIN = set("""
A1.01 A1.02 A1.10 A1.11 A2.01 A2.03 A3.01 A3.02 A3.07 A3.10 A3.13 A3.16 A3.19
A4.03 A4.07 A5.01 A5.05 A5.07 A5.08 A5.09 A5.11 A5.13 A5.14 A5.15 A5.18
A5.20 A5.21 A5.22 A5.24 A5.26 A5.27 A5.28 A5.31 A5.32 A5.33
A6.01 A6.05 A6.07 A6.08 A6.12 A6.18 A6.22 A6.23 A6.29 A6.34 A6.38 A6.39
A6.45 A6.50 A6.54 A6.58 A6.60 A6.64 A6.70 A6.73 A6.76 A6.79
A7.01 A7.05 A7.06 A7.08 A7.09 A7.10 A7.11 A7.12 A7.14 A7.19 A7.21
A8.01 A8.03 A8.05 A8.07 A8.09 A8.10 A8.11
A9.03 A9.07 A9.09 A9.11 A9.13 A9.17 A9.20 A9.22 A9.24 A9.26 A9.28 A9.29 A9.30 A9.32
A10.01 A10.06 A10.08 A10.23 A10.27 A10.30 A10.34 A10.38 A10.39
A13.01 A13.04 A13.06
B1.01 B1.04 B1.07 B1.09 B1.10 B1.11 B1.13
G1.02
""".split())
# The lines outside Part A and block B1 that count as the game's own words, by name.
GAME_WORDS_BY_NAME = {"G1.02"}
ONCE_IN_GAME_WORDS = set("""
A1.06 A2.07 A4.09 A5.16 A6.04 A6.11 A6.15 A6.16 A6.27 A6.33 A6.43 A6.48 A6.53 A6.56
A6.63 A6.66 A6.82 A7.07 A7.13 A8.12 A8.13 A9.01 A9.05 A9.16 A9.25 A9.27 A9.31 A9.33
A9.34 A9.35 A9.36 A10.13 A10.18 A10.20 A10.22 A10.22a A10.35 A10.37 A10.41
A11.01 A11.04 A11.05 A11.07 A11.11 A12.02 A12.04 A12.09 A12.10 A13.08 A13.08a A13.08b
B1.03 B1.06 B1.15
""".split())

# --------------------------------------------------------------------------
# 7. The events of the buy menu and of hands on the men (addendum 001).
#    Written to script/shop_events.json. One row: the event's name, what sets
#    it off, the moment that answers it, and how far it moves the man's
#    temper (0: it does not count; kit/addenda/001-shop-lines.md, The temper).
#    - "<man>" in a name stands for sal, vince and donnie, and "<Man>" in a
#      text for Sal, Vince and Donnie: the row is three events. A name that
#      ends in one man's name is that man's event.
#    - The moment is written as (block, When), so a row added to lines.json
#      cannot shift it. None: no line answers, only what the man does. A dict
#      gives the moment or the temper man by man; a man left out has none.
# --------------------------------------------------------------------------
MEN = ("Sal", "Vince", "Donnie")
BUY_FIRST = "Sal has slid the thing over, the first time tonight the player buys it"
SHOP_BUYS = [          # item id (config shop.items), the moment of its first buy
    ("lighter", ("G2", "You buy a lighter")),
    ("whiskey_bottle", ("G2", "You buy a bottle of whiskey")),
    ("glass", ("G2", "You buy a glass")),
    ("beer", ("G2", "You buy a beer")),
    ("dice", ("G2", "You buy a pair of dice")),
    ("peanuts", ("G2", "You buy a bowl of peanuts")),
    ("darts", ("G3", "You buy darts")),
    ("ball", ("G3", "You buy the pink rubber ball")),
    ("quarters", ("G3", "You buy a roll of quarters")),
    ("camera", ("G3", "You buy the instant camera")),
    ("boombox", ("G3", "You buy the boombox")),
    ("hairspray", ("G4", "You buy a can of hairspray")),
    ("flare", None),
    ("firecrackers", ("G4", "You buy firecrackers or a bottle rocket")),
    ("bottle_rocket", ("G4", "You buy firecrackers or a bottle rocket")),
    ("extinguisher", ("G4", "You buy the fire extinguisher")),
    ("clippers", ("G5", "You buy the electric clippers")),
    ("tonic", ("G5", "You buy the hair tonic")),
]
SHOP_EVENTS = [
    # ---- buying
    ("buy.card", "The player picks up the house card, or taps it where it lies, for the first time tonight",
     ("G1", "You pick up the house card for the first time"), 0),
    ("buy.short", "The player taps Buy on a thing he has too little money for",
     ("G1", "You tap Buy without the money"), 0),
    ("buy.again", "Sal has slid the thing over, and the player had already bought that thing tonight",
     ("G1", "You buy the same thing again"), 0),
] + [("buy." + i, BUY_FIRST, m, 0) for i, m in SHOP_BUYS] + [
    # ---- using a bought thing
    ("use.lighter.flame.sal", "The player holds the lighter's flame out to Sal's cigar",
     ("C9", "You hold the flame out to Sal's cigar"), 0),
    ("use.lighter.flame.vince", "The player holds the lighter's flame toward Vince",
     ("C9", "You hold it toward Vince"), 0),
    ("use.lighter.flame.donnie", "The player holds the lighter's flame to Donnie", None, 1),
    ("use.darts.bull", "A dart the player threw sticks in the bullseye of the dartboard",
     ("G3", "A dart in the bullseye"), 0),
    ("use.darts.hit.<man>", "A dart the player threw reaches <Man>", ("G3", "A dart thrown at <Man>"), 1),
    ("use.ball.catch.donnie", "Donnie catches the ball", ("G3", "Donnie catches the ball"), 0),
    ("use.ball.catch.vince", "Vince catches the ball", ("G3", "Vince catches the ball"), 0),
    ("use.ball.head.sal", "The ball bounces off Sal's head", ("G3", "The ball bounces off Sal's head"), 1),
    ("use.ball.hit.<man>", "The ball bounces off <Man> and he does not catch it (off Sal's head it is use.ball.head.sal)",
     None, 1),
    ("use.quarters.hit.<man>", "Quarters the player threw reach <Man>",
     {"Donnie": ("G3", "Quarters thrown at Donnie")}, {"Sal": 1, "Vince": 1, "Donnie": 0}),
    ("use.camera.shot.<man>", "The camera flashes with <Man> nearest the middle of the picture",
     ("G3", "You take <Man>'s picture"), {"Sal": 0, "Vince": 1, "Donnie": 0}),
    ("use.boombox.play", "The player presses play and the tape starts", ("G3", "You press play"), 0),
    ("use.boombox.stop", "The player presses stop or eject while the tape is playing", ("G3", "You stop the tape"), 0),
    ("use.hairspray.spray.<man>", "Hairspray lands on <Man>",
     {"Sal": ("G4", "You spray Sal"), "Donnie": ("G4", "You spray Donnie")}, {"Sal": 1, "Vince": 1, "Donnie": 0}),
    ("use.hairspray.fire", "The spray passes through the lighter's flame and makes the ball of fire",
     ("G4", "You spray it through the lighter's flame"), 0),
    ("use.hairspray.fire.<man>", "The ball of fire reaches <Man>. Raised after use.hairspray.fire",
     ("G4", "The fire reaches <Man>"), 1),
    ("use.flare.strike", "The player strikes the flare and it lights", ("G4", "You strike the flare"), 0),
    ("use.firecrackers.string", "The lit string of firecrackers goes off", ("G4", "The string goes off"), 0),
    ("use.firecrackers.single.<man>", "A single firecracker the player threw goes off at <Man>", None, 1),
    ("use.bottle_rocket.launch", "The lit bottle rocket takes off", ("G4", "The bottle rocket goes off"), 0),
    ("use.bottle_rocket.spent", "The bottle rocket has popped and come to rest", ("G4", "The bottle rocket is spent"), 0),
    ("use.extinguisher.blast.<man>", "The extinguisher's blast reaches <Man>",
     ("G4", "The fire extinguisher hits <Man>"), 1),
    ("use.clippers.mullet.donnie", "The clippers cut a strip of the hair on Donnie's head, wherever on it",
     ("G5", "You cut Donnie's mullet"), 1),
    ("use.clippers.mustache.donnie", "The clippers cut Donnie's mustache", ("G5", "You cut Donnie's mustache"), 1),
    ("use.clippers.hair.vince", "The clippers cut a strip of Vince's hair", ("G5", "You cut Vince's hair"), 1),
    ("use.clippers.sides.sal", "The clippers cut the grey at the sides of Sal's head, before the tonic has grown his new hair",
     ("G5", "You cut the grey at the sides of Sal's head"), 1),
    ("use.clippers.bald.sal", "The running clippers pass over the bald top of Sal's head, before the tonic has grown his new hair",
     ("G5", "You run the clippers over Sal's bald head"), 1),
    ("use.clippers.newhair.sal", "The clippers cut a strip of the hair the tonic grew on Sal",
     ("G5", "You cut Sal's new hair"), 1),
    ("use.clippers.skin.<man>", "The running clippers touch <Man> where he has no hair to cut, and slide off "
     "(the bald top of Sal's head is use.clippers.bald.sal)", None, 1),
    ("use.tonic.grow.sal", "The tonic lands on Sal's head and hair grows: his full head of hair the first time tonight, "
     "and after that whatever the clippers have cut from it", ("G5", "The tonic grows hair on Sal's head"), 0),
    ("use.tonic.grow.donnie", "The tonic lands on Donnie's head while some of his hair or his mustache is cut, and it grows back",
     ("G5", "The tonic grows Donnie's hair back"), 0),
    ("use.tonic.grow.vince", "The tonic lands on Vince's head while some of his hair is cut, and it grows back",
     ("G5", "The tonic grows Vince's hair back"), 0),
    ("use.tonic.nothing.sal", "The tonic lands on Sal's head while his new hair is whole", None, 1),
    ("use.tonic.nothing.donnie", "The tonic lands on Donnie's head while none of his hair or his mustache is cut",
     ("G5", "Tonic on Donnie's hair when none of it is cut"), 1),
    ("use.tonic.nothing.vince", "The tonic lands on Vince's head while none of his hair is cut",
     ("G5", "Tonic on Vince's hair when none of it is cut"), 1),
    ("use.tonic.shuffle", "Sal starts to shuffle, for the first time since the tonic grew his hair",
     ("G5", "Sal's first shuffle with his new hair"), 0),
    # ---- hands on the men
    ("hands.slap.<man>", "The player's open hand slaps <Man>'s cheek", ("H1", "You slap <Man>"), 1),
    ("hands.fist.<man>", "The player swings a fast closed fist at <Man>. It does not land",
     ("H1", "You swing a fist at <Man>"), 2),
    ("hands.pat.<man>", "The player pokes or pats <Man>'s shoulder, chest or arm", ("H1", "You pat <Man>"), 1),
    ("hands.drink.<man>", "A drink the player poured or threw lands in <Man>'s face", ("H1", "A drink in <Man>'s face"), 1),
    ("hands.hair.donnie", "The player's hand messes up Donnie's hair", ("H1", "You mess up Donnie's hair"), 1),
    ("hands.hair.vince", "The player's hand messes up Vince's hair", ("H1", "You mess up Vince's hair"), 1),
    ("hands.hair.sal", "The player's hand touches the hair the tonic grew on Sal", ("H1", "You touch Sal's new hair"), 1),
    ("hands.head.sal", "The player's hand pats or rubs Sal's bald head, before the tonic has grown his new hair",
     ("C14", "You touch Sal's head"), 1),
    ("hands.jacket.vince", "The player's hand closes on Vince's jacket or rests on it "
     "(a pat that lands and leaves is hands.pat.vince)", ("C14", "You touch Vince's jacket"), 1),
    ("hands.peanut.<man>", "A peanut the player threw hits <Man>", ("C6", "You hit <Man>"), 1),
    ("hands.cards.<man>", "Cards the player threw hit <Man>, and the throw is not a fold",
     ("C10", "Cards at a man, when it is not a fold"), 1),
    ("hands.cash.<man>", "Money the player threw reaches <Man>",
     {"Sal": ("C10", "Cash at Sal"), "Vince": ("C10", "Cash at Vince")}, 0),
    ("hands.throw.<man>", "Any other thing the player threw reaches <Man>", None, 1),
    ("hands.cutter.<man>", "The player holds the cigar cutter to <Man>'s finger, cigar or toothpick", None, 1),
    ("hands.grab.cigar.sal", "The player takes hold of Sal's cigar", ("H1", "You grab Sal's cigar"), 1),
    ("hands.grab.toothpick.vince", "The player takes hold of Vince's toothpick", None, 1),
    ("hands.grab.chain.donnie", "The player takes hold of Donnie's chain", ("H1", "You grab Donnie's chain"), 1),
    ("hands.grab.glass.<man>", "The player takes hold of <Man>'s glass", None, 1),
    ("hands.grab.cards.<man>", "The player takes hold of <Man>'s cards",
     {"Vince": ("B8", "You lean toward Vince's cards"), "Donnie": ("B8", "You lean toward Donnie's cards")}, 1),
    ("hands.grab.money.<man>", "The player takes hold of money in <Man>'s pile",
     ("B9", "You take money from <Man>'s pile"), 1),
    # ---- the temper
    ("temper.<man>.2", "<Man> ends on step 2 of his temper, and the act that took him there got no line of its own",
     ("H2", "<Man> warns you"), 0),
    ("temper.sal.3", "Sal, at the last step, has taken his fine from the money in front of the player",
     ("H2", "Sal fines you"), 0),
    ("temper.vince.3", "Vince, at the last step, has taken a thing out of the player's hand",
     ("H2", "Vince takes it off you"), 0),
    ("temper.donnie.3", "Donnie, at the last step, has done it back to the player",
     ("H2", "Donnie does it back to you"), 0),
]
EVENT_NAME = re.compile(r"^(buy|use|hands|temper)(\.[a-z0-9_]+)+$")


def shop_events(moments, problems):
    """Table 7, one row per event, each moment turned into its id, with every check."""
    by_key = {(m["block"], m["when"]): m["id"] for m in moments}
    out, seen = [], set()

    def add(name, when, man, moment, temper):
        if name in seen:
            problems.append("event named twice: " + name)
        seen.add(name)
        if not EVENT_NAME.match(name):
            problems.append("event name is not buy., use., hands. or temper. in lower case: " + name)
        mid = None
        if moment is not None:
            mid = by_key.get(tuple(moment))
            if mid is None:
                problems.append("event %s names a moment that does not exist: %s: %s" % (name, moment[0], moment[1]))
        named = [m for m in MEN if m.lower() in name.split(".")]
        if named != ([man] if man else []):
            problems.append("event %s: the man in its name and the man of its row differ" % name)
        if temper not in (0, 1, 2):
            problems.append("event %s: temper must be 0, 1 or 2" % name)
        if temper and not man:
            problems.append("event %s moves a temper but is done to no man" % name)
        out.append({"event": name, "when": when, "man": man, "moment": mid, "temper": temper})

    for name, when, moment, temper in SHOP_EVENTS:
        if "<man>" in name:
            for man in MEN:
                mo = moment.get(man) if isinstance(moment, dict) else moment
                if mo is not None:
                    mo = (mo[0], mo[1].replace("<Man>", man))
                te = temper.get(man, 0) if isinstance(temper, dict) else temper
                add(name.replace("<man>", man.lower()), when.replace("<Man>", man), man, mo, te)
        else:
            if isinstance(moment, dict) or isinstance(temper, dict) or "<Man>" in when:
                problems.append("event %s gives a value man by man but has no <man> in its name" % name)
                continue
            named = [m for m in MEN if m.lower() in name.split(".")]
            add(name, when, named[0] if len(named) == 1 else None, moment, temper)

    # every moment of parts G and H is set off by an event
    answered = {e["moment"] for e in out}
    for m in moments:
        if m["block"][0] in ("G", "H") and m["id"] not in answered:
            problems.append("moment %s (%s) is set off by no event of table 7" % (m["id"], m["when"]))
    # against the config: the things on the menu, and the steps of a temper
    cfg = json.load(open(CONFIG, encoding="utf-8"))
    items = [i["id"] for i in cfg["shop"]["items"]]
    if [i for i, _ in SHOP_BUYS] != items:
        problems.append("SHOP_BUYS is not the list of config shop.items, in its order")
    for e in out:
        part = e["event"].split(".")
        if part[0] == "use" and part[1] not in items:
            problems.append("event %s uses a thing that is not in config shop.items" % e["event"])
    steps = cfg["shop"]["tempers"]["steps"]
    if steps != 3:
        problems.append("config shop.tempers.steps is %r; the lines of block H2 are written for 3 "
                        "(a warning at step 2, the answer back at step 3)" % steps)
    for man in MEN:
        have = sorted(e["event"] for e in out if e["event"].startswith("temper.%s." % man.lower()))
        want = ["temper.%s.%d" % (man.lower(), n) for n in range(2, steps + 1)]
        if have != want:
            problems.append("temper events for %s are %s, not %s" % (man, have, want))
    return out


def build():
    rows = json.load(open(LINES, encoding="utf-8"))
    by_id = {r["id"]: r for r in rows}
    problems = []

    # every game-words line is marked exactly once
    for r in rows:
        if r["kind"] != "line":
            continue
        game_words = r["part"] == "A" or r["block"] == "B1" or r["id"] in GAME_WORDS_BY_NAME
        in_plain, in_once = r["id"] in PLAIN, r["id"] in ONCE_IN_GAME_WORDS
        if game_words and in_plain == in_once:
            problems.append("line %s in Part A or B1 must be in exactly one of PLAIN / ONCE_IN_GAME_WORDS" % r["id"])
        if not game_words and (in_plain or in_once):
            problems.append("line %s is marked but is not in Part A or B1" % r["id"])
    for i in PLAIN | ONCE_IN_GAME_WORDS | set(ENTRY_NEEDS) | set(ENTRY_NTH) | set(ENTRY_AFTER):
        if i not in by_id:
            problems.append("table names a line that is not in lines.json: " + i)
    for table in (ENTRY_NEEDS, MOMENT_NEEDS):
        for k, needs in table.items():
            for n in needs:
                if n not in CONDITIONS:
                    problems.append("%s uses a condition that is not in CONDITIONS: %s" % (k, n))
    for d in DETAIL.values():
        for n in d.get("needs", []):
            if n not in CONDITIONS:
                problems.append("DETAIL uses a condition that is not in CONDITIONS: " + n)

    moments = collections.OrderedDict()
    counters = collections.Counter()
    for r in rows:
        if r["part"] == "F":          # the list of wordless sounds, not a moment
            continue
        key = (r["block"], r["when"])
        if key not in moments:
            counters[r["block"]] += 1
            moments[key] = {
                "id": "%s.m%02d" % (r["block"], counters[r["block"]]),
                "block": r["block"],
                "block_title": r["block_title"],
                "when": r["when"],
                "level": level_for(r["block"]),
                "play": "pick",
                "optional": bool(r.get("optional")),
                "needs": [],
                "reply_to": None,
                "speakers": [],
                "entries": [],
            }
        m = moments[key]
        if r["speaker"] and r["speaker"] not in m["speakers"]:
            m["speakers"].append(r["speaker"])
        detail = r.get("detail", "")
        e = {
            "id": r["id"],
            "kind": r["kind"],
            "speaker": r["speaker"],
            "lands": r.get("lands", ""),
            "repeat": "plain" if r["id"] in PLAIN else "once",
            "nth": None,
            "needs": [],
            "after": [],
            "chance": 1.0,
            "then": None,
            "act": "",
            "detail": detail,
        }
        if detail:
            if detail not in DETAIL:
                problems.append("Detail text not in the DETAIL table (%s): %r" % (r["id"], detail))
            else:
                d = DETAIL[detail]
                e["nth"] = d.get("nth")
                e["needs"] = list(d.get("needs", []))
                e["chance"] = d.get("chance", 1.0)
                e["then"] = d.get("then")
                if d.get("act"):
                    e["act"] = detail
                a = d.get("after")
                if a == "above":
                    if not m["entries"]:
                        problems.append("%s answers the line above but is first in its moment" % r["id"])
                    else:
                        e["after"] = [m["entries"][-1]["id"]]
                elif a:
                    e["after"] = list(a)
        if r["id"] in ENTRY_NEEDS:
            e["needs"] = e["needs"] + [n for n in ENTRY_NEEDS[r["id"]] if n not in e["needs"]]
        if r["id"] in ENTRY_NTH:
            e["nth"] = ENTRY_NTH[r["id"]]
        if r["id"] in ENTRY_AFTER:
            e["after"] = list(ENTRY_AFTER[r["id"]])
        m["entries"].append(e)

    ids = set()
    for m in moments.values():
        ids.add(m["id"])
        many = len(m["speakers"]) > 1
        if m["block"] in ("D1", "D2"):
            m["play"] = "sequence"
        elif m["id"] in PLAY_ONE_SPEAKER:
            m["play"] = PLAY_ONE_SPEAKER[m["id"]]
        elif many:
            if m["id"] not in PLAY:
                problems.append("moment %s (%s: %s) has more than one speaker and is not in the PLAY table"
                                % (m["id"], m["block_title"], m["when"]))
            else:
                m["play"] = PLAY[m["id"]]
        elif m["id"] in PLAY:
            m["play"] = PLAY[m["id"]]
        m["needs"] = list(MOMENT_NEEDS.get(m["id"], []))
        m["reply_to"] = REPLY_MOMENTS.get(m["id"])
        if m["block"] == "D2":
            t = re.search(r"\((Sal|Vince|Donnie)\)\s*$", m["when"])
            m["teller"] = t.group(1) if t else None
            if not t:
                problems.append("story %s names no teller in its When" % m["id"])
        # a reply must point at a line that exists
        for e in m["entries"]:
            for a in e["after"]:
                if a not in by_id:
                    problems.append("%s answers %s, which is not in lines.json" % (e["id"], a))
            if e["then"] and e["then"] not in by_id:
                problems.append("%s falls back to %s, which is not in lines.json" % (e["id"], e["then"]))
        # a moment needs at least one entry that can open it
        if not m["reply_to"] and not any(not e["after"] for e in m["entries"]):
            problems.append("moment %s has no entry that can start it" % m["id"])
    for k in list(PLAY) + list(PLAY_ONE_SPEAKER) + list(MOMENT_NEEDS) + list(REPLY_MOMENTS):
        if k not in ids:
            problems.append("table names a moment that does not exist: " + k)
    events = shop_events(list(moments.values()), problems)
    if problems:
        raise SystemExit("make_moments.py cannot build:\n  - " + "\n  - ".join(problems))

    out = {
        "note": "Made by script/make_moments.py from script/lines.json. Do not edit by hand. "
                "kit/11-TALK.md says how each field is used.",
        "levels": {"1": "the game itself", "2": "answers to what you do",
                   "3": "the men talking to each other", "4": "filling a quiet moment"},
        "play": {
            "pick": "one entry is said; an entry with 'after' follows the entry it answers",
            "who": "the man the event is about says one of his own entries",
            "sequence": "said in order; an entry whose conditions are false is left out, with anything that answers it",
        },
        "conditions": CONDITIONS,
        "count": len(moments),
        "moments": list(moments.values()),
    }
    out_events = {
        "note": "Made by script/make_moments.py (its table 7) from script/lines.json. Do not edit by hand. "
                "kit/addenda/001-shop-lines.md says how each field is used.",
        "fields": {
            "event": "the name the game raises",
            "when": "what sets it off, in plain words",
            "man": "the man it is done to, or null",
            "moment": "the id in script/moments.json of the moment that answers it, or null: "
                      "no line answers, only what the man does",
            "temper": "how many steps it moves that man's temper: 0 (it does not count), 1 or 2",
        },
        "count": len(events),
        "events": events,
    }
    return out, out_events


def main():
    out, out_events = build()
    text = json.dumps(out, indent=1, ensure_ascii=False) + "\n"
    text_events = json.dumps(out_events, indent=1, ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        for path, want, name in ((OUT, text, "moments.json"), (OUT_EVENTS, text_events, "shop_events.json")):
            on_disk = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
            if on_disk != want:
                raise SystemExit("script/%s is stale: run python3 script/make_moments.py" % name)
        print("moments.json is up to date:", out["count"], "moments")
        print("shop_events.json is up to date:", out_events["count"], "events")
        return
    open(OUT, "w", encoding="utf-8").write(text)
    open(OUT_EVENTS, "w", encoding="utf-8").write(text_events)
    ms = out["moments"]
    n_lines = sum(1 for m in ms for e in m["entries"] if e["kind"] == "line")
    n_other = sum(1 for m in ms for e in m["entries"] if e["kind"] != "line")
    by_level = collections.Counter(m["level"] for m in ms)
    by_play = collections.Counter(m["play"] for m in ms)
    plain = sum(1 for m in ms for e in m["entries"] if e["kind"] == "line" and e["repeat"] == "plain")
    replies = sum(1 for m in ms for e in m["entries"] if e["after"])
    conds = sum(1 for m in ms for e in m["entries"] if e["needs"]) + sum(1 for m in ms if m["needs"])
    print("moments:", out["count"], "| lines in them:", n_lines, "| placed sounds:", n_other)
    print("by level:", dict(sorted(by_level.items())), "| by play:", dict(by_play))
    print("lines that may repeat:", plain, "| once a night:", n_lines - plain,
          "| replies:", replies, "| entries or moments with conditions:", conds)
    ev = out_events["events"]
    print("shop events:", len(ev), "| answered by a moment:", sum(1 for e in ev if e["moment"]),
          "| that move a temper:", sum(1 for e in ev if e["temper"]))


if __name__ == "__main__":
    main()
