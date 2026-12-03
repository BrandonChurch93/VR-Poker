#!/usr/bin/env python3
"""Draws the plain cards of the samplers and the test talking (kit/12-SOUND.md, section 9;
kit/11-TALK.md, section 8): text on a flat ground, written as PNG files (so no JPEG is ever a
video's source; kit/PROGRESS.md, Workspace record, on colour range).

Run by tools/lib/cardvideo.mjs as: python3 tools/lib/cards.py SPEC.json
SPEC.json: { "width", "height", "cards": [ { "out", "header", "counter", "badge", "title",
"blocks": [ { "text", "style" } ], "footer" } ] }. Every field but "out" may be left out.
"dry": true beside "cards" lays every card out and writes no picture (to learn what fits).
Styles: "body" (wrapped), "small" (wrapped, may shrink to fit), "caption" (the rows are given,
one a line of the text, and are never wrapped again), "speaker", "dim".
A wrapped block with "tell": true is told back as drawn: "told": [ { "block", "text" } ] holds its rows
as they stand on the card, put together again, so the caller can hold them against the words it gave.
A wrapped block with "runOn": true is never shortened: when it does not fit at its smallest size
the card holds whole rows of it up to a last row that says it goes on, and what is left is given
back to the caller, who puts it on a next card (tools/lib/cardvideo.mjs, drawCardsWhole).
A card is "shortened" when any of its words was cut or ran past an edge: a block cut at its last
row, a foot of more than two rows, a head, badge, title, speaker or caption wider than the card,
a block under the foot. "cut" names each such place in plain words.
It prints one JSON line: the fonts used and, for each card, whether any text was shortened and,
where a block ran on, "runOn": [ { "block", "shown", "rest" } ] (the words on this card and the
words still to be shown; together they are the block's text, word for word).
Nothing here reads a clock or a random number: the same spec gives the same pictures.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

GROUND = (20, 18, 16)
TEXT = (237, 230, 214)
DIM = (165, 156, 140)
AMBER = (224, 170, 70)
RULE = (70, 62, 52)

FONTS = {
    "regular": [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/lato/Lato-Medium.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
    ],
    "bold": [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/lato/Lato-Bold.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
    ],
}


def font_file(kind):
    for f in FONTS[kind]:
        if os.path.exists(f):
            return f
    raise SystemExit("cards.py: no font found for " + kind + "; looked for " + ", ".join(FONTS[kind]))


_cache = {}


def font(kind, size):
    key = (kind, size)
    if key not in _cache:
        _cache[key] = ImageFont.truetype(font_file(kind), size)
    return _cache[key]


def wrap(draw, text, fnt, width):
    """Breaks text into rows no wider than `width` pixels, at spaces. A word wider than a row stands alone."""
    rows = []
    for para in str(text).split("\n"):
        words = para.split(" ")
        row = ""
        for w in words:
            trial = w if not row else row + " " + w
            if draw.textlength(trial, font=fnt) <= width or not row:
                row = trial
            else:
                rows.append(row)
                row = w
        rows.append(row)
    return rows


RUN_ON = "(goes on, on the next card)"


def wrap_paras(draw, text, fnt, width):
    """As wrap, with the number of each row's paragraph, so that rows can be put together again as they were."""
    rows = []
    for n, para in enumerate(str(text).split("\n")):
        for r in wrap(draw, para, fnt, width):
            rows.append((r, n))
    return rows


def joined(rows):
    """The text of rows of wrap_paras: a space between two rows of a paragraph, a line break between paragraphs."""
    out, last = "", None
    for r, n in rows:
        out += r if last is None else ("\n" if n != last else " ") + r
        last = n
    return out


def draw_card(card, width, height, dry=False):
    """Draws one card. Returns (shortened, ran_on, cut, told): whether any text was cut or ran past an edge, the
    blocks that go on, where words did not fit, in plain words (a foot of more than two rows, a title, a head or
    a caption wider than the card, a block under the foot: each of them makes the card `shortened`), and the
    words as drawn of every block that asks for them ("tell": true).
    `dry`: the card is laid out and measured as ever, and no file is written."""
    ran_on = []
    told = []  # the words as drawn of each block marked "tell"
    cut = []  # in plain words, every place where words did not fit and were cut or run past an edge
    img = Image.new("RGB", (width, height), GROUND)
    d = ImageDraw.Draw(img)
    s = height / 720.0  # every size below is for a card 720 high
    px = lambda v: int(round(v * s))
    margin = px(64)
    inner = width - 2 * margin
    shortened = False

    # The top line: what this video is, and which card of how many.
    top = px(40)
    if card.get("header"):
        d.text((margin, top), card["header"], font=font("regular", px(26)), fill=DIM)
    if card.get("counter"):
        f = font("bold", px(26))
        d.text((width - margin - d.textlength(card["counter"], font=f), top), card["counter"], font=f, fill=DIM)
    # The two halves of the top line must not meet: a head that runs into the count, or past the card, is not whole.
    head_w = d.textlength(card.get("header") or "", font=font("regular", px(26)))
    count_w = d.textlength(card.get("counter") or "", font=font("bold", px(26)))
    if head_w + count_w + (px(24) if head_w and count_w else 0) > inner:
        cut.append("the top line is wider than the card")
    d.line([(margin, top + px(44)), (width - margin, top + px(44))], fill=RULE, width=max(1, px(2)))

    # The bottom line.
    foot_h = 0
    if card.get("footer"):
        f = font("regular", px(24))
        rows = wrap(d, card["footer"], f, inner)
        if len(rows) > 2 or any(d.textlength(r, font=f) > inner for r in rows):
            cut.append("the foot needs more than its two rows")
        rows = rows[:2]
        foot_h = len(rows) * px(32)
        y = height - px(36) - foot_h
        d.line([(margin, y - px(14)), (width - margin, y - px(14))], fill=RULE, width=max(1, px(2)))
        for r in rows:
            d.text((margin, y), r, font=f, fill=DIM)
            y += px(32)

    y = top + px(72)
    bottom = height - px(36) - foot_h - (px(28) if foot_h else 0)

    if card.get("badge"):
        f = font("bold", px(28))
        text = card["badge"]
        w = int(d.textlength(text, font=f)) + px(28)
        if w > inner:
            cut.append("the badge is wider than the card")
        d.rectangle([margin, y, margin + w, y + px(44)], fill=AMBER)
        d.text((margin + px(14), y + px(6)), text, font=f, fill=GROUND)
        y += px(62)

    if card.get("title"):
        size = 64
        while size > 34 and d.textlength(card["title"], font=font("bold", px(size))) > inner:
            size -= 2
        f = font("bold", px(size))
        if d.textlength(card["title"], font=f) > inner:
            cut.append("the title is wider than the card at its smallest size")
        d.text((margin, y), card["title"], font=f, fill=TEXT)
        y += px(size) + px(26)

    blocks = card.get("blocks") or []
    for i, b in enumerate(blocks):
        style = b.get("style", "body")
        text = b.get("text", "")
        if not text:
            continue
        if style == "caption":
            # The rows come from the game's own caption breaking; they are drawn as given.
            size = 50
            rows = text.split("\n")
            while size > 28 and max(d.textlength(r, font=font("regular", px(size))) for r in rows) > inner:
                size -= 2
            f = font("regular", px(size))
            if max(d.textlength(r, font=f) for r in rows) > inner:
                cut.append("a caption's row is wider than the card at its smallest size")
            for r in rows:
                d.text((margin, y), r, font=f, fill=TEXT)
                y += px(size) + px(16)
            if y - px(16) > bottom:
                cut.append("the caption runs under the foot")
            y += px(14)
            continue
        if style == "speaker":
            f = font("bold", px(40))
            if d.textlength(text, font=f) > inner:
                cut.append("the speaker's name is wider than the card")
            d.text((margin, y), text, font=f, fill=AMBER)
            y += px(40) + px(22)
            continue
        if style == "body":
            size, lead, colour, kind, least = 40, 12, TEXT, "regular", 30
        elif style == "dim":
            size, lead, colour, kind, least = 30, 10, DIM, "regular", 24
        else:  # small
            size, lead, colour, kind, least = 26, 8, AMBER if b.get("accent") else DIM, "regular", 17
        # What is left of the card for this block: an even share of the room left among the blocks still to come.
        room = max(px(40), (bottom - y) // max(1, len([x for x in blocks[i:] if x.get("text")])))
        if i == len(blocks) - 1 or all(not x.get("text") for x in blocks[i + 1 :]):
            room = bottom - y
        while True:
            f = font(kind, px(size))
            rows = wrap(d, text, f, inner)
            need = len(rows) * (px(size) + px(lead))
            if need <= room or size <= least:
                break
            size -= 1
        f = font(kind, px(size))
        step = px(size) + px(lead)
        fit = max(1, room // step)
        goes_on = False
        if len(rows) > fit and b.get("runOn"):
            # No word is dropped: whole rows, then a row that says it goes on; the rest goes back to the caller.
            marked = wrap_paras(d, text, f, inner)
            keep = fit - 1
            ran_on.append({"block": i, "shown": joined(marked[:keep]), "rest": joined(marked[keep:])})
            rows = rows[:keep]
            goes_on = True
        elif len(rows) > fit:
            rows = rows[:fit]
            last = rows[-1]
            tail = " ... (the rest is in the record)"
            while last and d.textlength(last + tail, font=f) > inner:
                last = last[:-1]
            rows[-1] = last + tail
            shortened = True
            cut.append("block %d was shortened" % i)
        if any(d.textlength(r, font=f) > inner for r in rows):
            cut.append("a word of block %d is wider than the card" % i)
        if b.get("tell"):
            # The rows as they stand on the card, put together again: whole rows keep their paragraphs, a
            # shortened block is told with its shortened last row.
            whole = wrap_paras(d, text, f, inner)
            told.append({"block": i, "text": joined(whole[: len(rows)]) if [r for r, _ in whole[: len(rows)]] == rows else " ".join(rows), "size": size})
        for r in rows:
            d.text((margin, y), r, font=f, fill=colour)
            y += step
        if goes_on:
            d.text((margin, y), RUN_ON, font=f, fill=DIM)
            y += step
        if y - px(lead) > bottom:
            cut.append("block %d runs under the foot" % i)
        y += px(16)

    if not dry:
        os.makedirs(os.path.dirname(os.path.abspath(card["out"])), exist_ok=True)
        img.save(card["out"], format="PNG", optimize=False)
    return shortened or bool(cut), ran_on, cut, told


def main():
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 tools/lib/cards.py SPEC.json")
    with open(sys.argv[1], "r", encoding="utf-8") as fh:
        spec = json.load(fh)
    width, height = int(spec["width"]), int(spec["height"])
    out = []
    for card in spec["cards"]:
        shortened, ran_on, cut, told = draw_card(card, width, height, dry=bool(spec.get("dry")))
        out.append({"out": card["out"], "shortened": shortened, **({"cut": cut} if cut else {}), **({"runOn": ran_on} if ran_on else {}), **({"told": told} if told else {})})
    print(json.dumps({"fonts": {k: font_file(k) for k in FONTS}, "cards": out}))


if __name__ == "__main__":
    main()
