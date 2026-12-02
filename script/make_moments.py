#!/usr/bin/env python3
"""Builds script/moments.json from script/lines.json.

A moment is one thing that can happen at the table and set talk off: every
distinct pair of (block, when) in lines.json. The game fires a moment by its
ID; the talk engine decides what is said (kit/11-TALK.md).

lines.json is the script as Brandon read it. This file adds only what a
program needs to play it: how each moment is played, which entries answer
which, which conditions must be true, and which lines may repeat. Every such
reading is written out by hand in the tables below, so nothing is guessed
from free text at run time.

    python3 script/make_moments.py          # writes script/moments.json
    python3 script/make_moments.py --check  # fails if the file on disk is stale

The program stops with a message when lines.json holds something the tables
do not cover (a new Detail text, a new moment with more than one speaker, a
new line in Part A or block B1 that is not marked). An addendum that adds
lines adds its rows to the tables in the same commit.
"""
import json, sys, os, re, collections

HERE = os.path.dirname(os.path.abspath(__file__))
LINES = os.path.join(HERE, "lines.json")
OUT = os.path.join(HERE, "moments.json")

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
    "D1.m04": ["phase=early"], "D1.m05": ["phase=early"], "D1.m06": ["phase=early"],
    "D1.m11": ["before_story=D2.m04"],
    "D1.m14": ["phase=middle"],
    "D1.m15": ["phase=middle", "siren_passing"],
    "D2.m01": ["donnie_not_bluffing"], "D2.m02": ["donnie_not_bluffing"],
    "E4.m01": ["phase=middle"], "E4.m02": ["phase=late"],
    "E8.m01": ["phase=late"], "E8.m02": ["phase=late"],
    "E8.m03": ["phase=late"], "E8.m04": ["phase=late"],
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
#    the other, by hand.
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
""".split())
ONCE_IN_GAME_WORDS = set("""
A1.06 A2.07 A4.09 A5.16 A6.04 A6.11 A6.15 A6.16 A6.27 A6.33 A6.43 A6.48 A6.53 A6.56
A6.63 A6.66 A6.82 A7.07 A7.13 A8.12 A8.13 A9.01 A9.05 A9.16 A9.25 A9.27 A9.31 A9.33
A9.34 A9.35 A9.36 A10.13 A10.18 A10.20 A10.22 A10.22a A10.35 A10.37 A10.41
A11.01 A11.04 A11.05 A11.07 A11.11 A12.02 A12.04 A12.09 A12.10 A13.08 A13.08a A13.08b
B1.03 B1.06 B1.15
""".split())


def build():
    rows = json.load(open(LINES, encoding="utf-8"))
    by_id = {r["id"]: r for r in rows}
    problems = []

    # every game-words line is marked exactly once
    for r in rows:
        if r["kind"] != "line":
            continue
        game_words = r["part"] == "A" or r["block"] == "B1"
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
    return out


def main():
    out = build()
    text = json.dumps(out, indent=1, ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        on_disk = open(OUT, encoding="utf-8").read() if os.path.exists(OUT) else ""
        if on_disk != text:
            raise SystemExit("script/moments.json is stale: run python3 script/make_moments.py")
        print("moments.json is up to date:", out["count"], "moments")
        return
    open(OUT, "w", encoding="utf-8").write(text)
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


if __name__ == "__main__":
    main()
