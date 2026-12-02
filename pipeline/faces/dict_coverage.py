#!/usr/bin/env python3
"""How well the CMU Pronouncing Dictionary covers the words the men speak.

HOW TO RUN (from the repo root; standard library only, any Python 3.9+)

  1. Fetch exactly the dictionary file this was measured on (not committed; 3.6 MB):
       REV=74790861f652b15e4ac49015a90074ad62a27690
       mkdir -p .tools/cmudict
       curl -sL -o .tools/cmudict/cmudict.dict \
         https://raw.githubusercontent.com/cmusphinx/cmudict/$REV/cmudict.dict
     sha256 must be 81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22
     (the script checks it and says so in the record).

  2. python3 pipeline/faces/dict_coverage.py
     writes pipeline/faces/records/dict_coverage.json

     Options: --dict PATH --lines PATH --out PATH

WHAT IT DOES
  Reads the `spoken` field of every row of script/lines.json (read only; never edited).
  Splits into words: lower case; curly apostrophes made straight; punctuation stripped; an apostrophe
  is kept inside a word (ain't), at its end (talkin') and at its start ('em, '74), which is how the
  dictionary spells those. Dashes and "..." separate words. A hyphenated word is looked up whole and,
  when the whole is not in the dictionary, as its parts; it counts as found when the whole or every
  part is found. A word is "found" only by an exact entry: no rule is applied here, so the count of
  missing words is the true size of the gap the letters route has to fill.

  One exception, because it is not a word at all: a STUTTER. "W-w-what" (row G4.24) is one or more
  single letters joined by hyphens to a word that starts with the same letter. The mouth makes the
  word's first sound once for each single letter and then says the word; it never says the name of
  the letter ("double-u"). So a stutter is counted as ONE use of its word ("what"), the single
  letters are not counted as words and are never looked up, and the record lists every row that has
  one with the sounds the mouth makes. The first sound is read from the word's main dictionary
  entry, not from the letter: "what" gives W, and a word such as "know" would give N, not K.

  When the script has more rows than the record already on disk, the old record's counts are kept
  in the new one under `previous_record`, so the two can be read side by side.
"""
import argparse
import hashlib
import json
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[2]
DICT_URL = "https://raw.githubusercontent.com/cmusphinx/cmudict/74790861f652b15e4ac49015a90074ad62a27690/cmudict.dict"
DICT_SHA256 = "81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22"

# How each missing word is grouped. Hand-kept: these are judgments about this script's words,
# checked against the list the first run printed. A missing word not named here falls to the rules
# below (digits -> numbers and money; ends in in' -> dropped g; else "other").
NAMES = {"sal", "sal's", "vince", "vince's", "donnie", "donnie's"}
SLANG = {"psst"}
# Rows spoken in another language (own reading of the row). Their words are listed as missing even
# when an English entry with the same spelling exists, because that entry is the wrong sound.
FOREIGN_ROWS = {"D1.157": "Swedish ('Jag \u00e4lskar dig.')"}

# letters (any alphabet, so \u00e4 stays in its word), digits and apostrophes; hyphens join parts
TOKEN = re.compile(r"[^\W_']*(?:'[^\W_']*)*(?:-[^\W_']*(?:'[^\W_']*)*)*")


def load_dict(path):
    words = {}
    entries = 0
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        line = line.split(" #", 1)[0].strip()          # trailing comments
        if not line:
            continue
        head, *phones = line.split()
        entries += 1
        base = re.sub(r"\(\d+\)$", "", head)            # word(2) = second pronunciation
        words.setdefault(base, []).append(phones)
    return words, entries


def words_of(text):
    t = text.lower().replace("\u2019", "'").replace("\u2018", "'")
    t = re.sub(r"[\u2014\u2013]|\.\.\.|\u2026", " ", t)   # dashes and ellipses separate words
    out = []
    for tok in TOKEN.findall(t):
        tok = tok.strip("-")
        if tok.strip("'"):
            out.append(tok)
    return out


STUTTER = re.compile(r"^((?:[^\W\d_]-)+)([^\W\d_][^\W_']*(?:'[^\W_']*)*(?:-.+)?)$")


def stutter_of(tok):
    """'w-w-what' -> (2, 'what'). None when the token is not a stutter.

    A stutter is one or more single letters, each followed by a hyphen, then a word that starts with
    that same letter. 't-shirt', 'a-ha' and 'x-ray' are not: the word starts with another letter.
    """
    m = STUTTER.match(tok)
    if not m:
        return None
    letters = m.group(1).split("-")[:-1]
    word = m.group(2)
    if any(ch != word[0] for ch in letters):
        return None
    return len(letters), word


def lookup(word, d):
    """Returns (found, how, parts_missing)."""
    if word in d:
        return True, "whole", []
    if "-" in word:
        parts = word.split("-")
        miss = [p for p in parts if p not in d]
        return (not miss), ("parts" if not miss else "missing"), miss
    return False, "missing", [word]


def kind_of_other(word, d, foreign_words):
    if word in foreign_words:
        return "foreign word: " + FOREIGN_ROWS[foreign_words[word][0]] + (
            "; an English entry with this spelling exists but is the wrong sound" if word in d else "")
    if word.endswith("'s") and word[:-2] in d:
        return "possessive or contraction of a word that is in the dictionary (" + word[:-2] + ")"
    for i in range(3, len(word) - 2):                     # two words written as one
        if word[:i] in d and word[i:] in d:
            return ("no entry; written as one word, and both halves are in the dictionary ("
                    + word[:i] + " + " + word[i:] + ")")
    return "no entry"


def group_of(word, d):
    if word in NAMES:
        return "names"
    if re.search(r"\d", word):
        return "numbers and money"
    if word.endswith("in'") and (word[:-1] + "g") in d:
        return "dropped g"
    if word in SLANG:
        return "slang"
    return "other"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dict", default=str(ROOT / ".tools/cmudict/cmudict.dict"))
    ap.add_argument("--lines", default=str(ROOT / "script/lines.json"))
    ap.add_argument("--out", default=str(ROOT / "pipeline/faces/records/dict_coverage.json"))
    args = ap.parse_args()

    raw = Path(args.dict).read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    d, entries = load_dict(args.dict)
    phones = sorted({re.sub(r"\d", "", p) for prons in d.values() for pr in prons for p in pr})

    rows = json.loads(Path(args.lines).read_text(encoding="utf-8"))
    spoken_rows = [r for r in rows if (r.get("spoken") or "").strip()]

    total = 0
    count = Counter()
    where = defaultdict(list)
    hyphenated = {}
    foreign_words = defaultdict(list)
    capitalised = defaultdict(set)      # words written with a capital away from a sentence start
    stutters = []
    for r in spoken_rows:
        for w in words_of(r["spoken"]):
            st = stutter_of(w)
            if st:
                repeats, word = st
                main = d.get(word, [None])[0]          # the dictionary's main entry for the word
                first = re.sub(r"\d", "", main[0]) if main else None
                stutters.append({
                    "row": r["id"], "speaker": r.get("speaker"), "written": w, "word": word,
                    "repeats_before_the_word": repeats,
                    "word_in_dictionary": word in d,
                    "word_pronunciation": " ".join(main) if main else None,
                    "first_sound": first,
                    "sounds_the_mouth_makes": (" | ".join([first] * repeats + [" ".join(main)])
                                               if main else None),
                    "spoken": r["spoken"],
                })
                w = word                               # counted as one use of the word itself
            total += 1
            count[w] += 1
            if r["id"] not in where[w]:
                where[w].append(r["id"])
            if r["id"] in FOREIGN_ROWS and r["id"] not in foreign_words[w]:
                foreign_words[w].append(r["id"])
        for m in re.finditer(r"(?<![.!?\u2014\u2026\"] )(?<!^)\b([A-Z][a-z]+(?:'s)?)\b", r["spoken"]):
            if m.group(1) != "I":
                capitalised[m.group(1).lower()].add(r["id"])

    found, missing = [], []
    for w in sorted(count):
        ok, how, miss = lookup(w, d)
        if w in foreign_words and set(where[w]) <= set(foreign_words[w]):
            ok = False                   # only ever spoken in the other language
        if "-" in w:
            hyphenated[w] = {"whole_in_dictionary": w in d,
                             "parts": {p: (p in d) for p in w.split("-")}, "rows": where[w]}
        (found if ok else missing).append(w)

    groups = defaultdict(list)
    for w in missing:
        entry = {"word": w, "times": count[w], "rows": where[w]}
        if w.endswith("in'") and (w[:-1] + "g") in d:
            entry["full_form_in_dictionary"] = w[:-1] + "g"
        if "-" in w:
            entry["parts_missing"] = [p for p in w.split("-") if p not in d]
        g = group_of(w, d)
        if g == "other":
            entry["kind"] = kind_of_other(w, d, foreign_words)
        groups[g].append(entry)

    several = {w: [" ".join(p) for p in d[w]] for w in found if w in d and len(d[w]) > 1}
    # same spelling, different sound AND the vowels or consonants differ (not only the stress marks)
    several_real = {w: v for w, v in several.items()
                    if len({re.sub(r"\d", "", x) for x in v}) > 1}

    # dropped-g words that ARE in the dictionary, for the record (the dictionary lists many)
    dropped_g_found = sorted(w for w in found if w.endswith("in'"))
    missing_tokens = sum(count[w] for w in missing)
    rows_touched = sorted({i for w in missing for i in where[w]})

    # keep the counts of an older record made from fewer rows, so both can be read side by side
    previous = None
    try:
        old = json.loads(Path(args.out).read_text(encoding="utf-8"))
        if old["script"]["rows"] != len(rows):
            previous = {
                "measured_at_mountain_time": old.get("measured_at_mountain_time"),
                "script": old["script"],
                "counts": {k: v for k, v in old["counts"].items() if k != "note"},
                "missing_words": sorted(e["word"] for g in old["missing_by_group"].values() for e in g),
                "note": "the record this one replaced, made by this script before the stutter rule existed; "
                        "none of those rows has a stutter, so the rule changes none of its numbers",
            }
        else:
            previous = old.get("previous_record")
    except (OSError, KeyError, ValueError):
        pass
    newly_missing = None
    if previous:
        before = set(previous["missing_words"])
        newly_missing = [{"word": w, "rows": where[w]} for w in missing if w not in before]

    record = {
        "what": "Phase 0: coverage of the game's spoken words by the CMU Pronouncing Dictionary. "
                "MEASURED by pipeline/faces/dict_coverage.py; exact entries only, no rules applied.",
        "measured_at_mountain_time": datetime.now(ZoneInfo("America/Boise")).strftime("%Y-%m-%d %I:%M %p %Z"),
        "dictionary": {
            "address": DICT_URL,
            "sha256": sha,
            "sha256_is_the_pinned_one": sha == DICT_SHA256,
            "bytes": len(raw),
            "entries_lines": entries,
            "distinct_words": len(d),
            "words_with_more_than_one_pronunciation": sum(1 for v in d.values() if len(v) > 1),
            "phonemes_stress_stripped": phones,
            "phoneme_count": len(phones),
        },
        "script": {"file": "script/lines.json", "rows": len(rows), "rows_with_speech": len(spoken_rows),
                   "rows_without_speech": len(rows) - len(spoken_rows)},
        "counts": {
            "total_words": total,
            "distinct_words": len(count),
            "distinct_words_found": len(found),
            "distinct_words_missing": len(missing),
            "distinct_words_missing_by_exact_entry_alone": len([w for w in missing if w not in d]),
            "distinct_words_found_only_through_hyphen_parts": len([w for w in found if w not in d]),
            "note": "distinct_words_missing counts a word spoken only in another language as missing even when an "
                    "English entry has the same spelling (see FOREIGN_ROWS); the 'exact entry alone' count does not",
            "distinct_share_found": round(len(found) / len(count), 4),
            "word_uses_missing": missing_tokens,
            "word_uses_share_found": round(1 - missing_tokens / total, 4),
            "rows_with_a_missing_word": len(rows_touched),
        },
        "splitting": "lower case; curly apostrophes straightened; dashes and ellipses separate words; apostrophes kept "
                     "inside, at the end and at the start of a word; a hyphenated word is found when the whole or "
                     "every part has an entry; a stutter (single letters joined by hyphens to a word that starts "
                     "with the same letter) counts as one use of that word",
        "stutters": {
            "rule": "One or more single letters joined by hyphens to a word that starts with the same letter. The "
                    "mouth makes the word's first sound once for each single letter, then the word; never the "
                    "name of the letter. The first sound is the first phoneme of the word's main dictionary entry.",
            "rows_with_a_stutter": len({x["row"] for x in stutters}),
            "row_ids": sorted({x["row"] for x in stutters}),
            "found": stutters,
        },
        "previous_record": previous,
        "missing_words_new_since_previous_record": newly_missing,
        "missing_by_group": {g: groups.get(g, []) for g in
                             ("names", "dropped g", "slang", "numbers and money", "other")},
        "missing_group_counts": {g: len(groups.get(g, [])) for g in
                                 ("names", "dropped g", "slang", "numbers and money", "other")},
        "rows_with_a_missing_word": rows_touched,
        "hyphenated_words": hyphenated,
        "dropped_g_words_found_as_spelled": dropped_g_found,
        "names_check": {n: {"in_dictionary": n in d, "in_script": n in count} for n in sorted(NAMES)},
        "capitalised_words_away_from_a_sentence_start": {
            w: {"in_dictionary": w in d, "rows": sorted(ids)} for w, ids in sorted(capitalised.items())},
        "found_words_with_more_than_one_pronunciation": {
            "count": len(several),
            "count_where_the_sounds_differ_not_only_the_stress": len(several_real),
            "note": "the letters route has to pick one; the first entry is the dictionary's main one",
            "words": several_real,
        },
    }
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(record, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(record["counts"], indent=1))
    for g, items in record["missing_by_group"].items():
        print(g, len(items), [(e["word"], e["rows"]) for e in items])
    print("hyphenated", hyphenated)
    print("dropped g found as spelled", dropped_g_found)
    print("capitalised", {w: v["in_dictionary"] for w, v in record["capitalised_words_away_from_a_sentence_start"].items()})
    print("several pronunciations", len(several), len(several_real))
    print("stutters", [(x["row"], x["written"], x["sounds_the_mouth_makes"]) for x in stutters])
    print("previous", previous and previous["counts"])
    print("newly missing", newly_missing)


if __name__ == "__main__":
    main()
