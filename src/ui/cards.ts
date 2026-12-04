// The cards of words in the room, each made from the one lettering and the one backing
// (kit/03-METHOD.md, Words in the world): a caption, the help card that folds out of the watch,
// the name of the player's hand under his fan, and the worn ranking card. Each is plain pixels with
// its size in capital-letter heights, so whoever hangs it in the room can give it the size the
// config asks for (captions.textHeightDegrees). Nothing here needs a browser.
import { config, type ShowcaseConfig, type Tier } from "../core/config";
import { copy } from "../copy";
import {
  drawBacking,
  drawBar,
  drawRound,
  drawRoundedBox,
  drawText,
  drawTextShadowed,
  linePitchPx,
  makePixels,
  measureText,
  type Colour,
  type Pixels,
} from "./lettering/lettering";
import { speakerPortrait } from "./portraits";
import { ui, type BackingKind } from "./tuning";

export interface WordCard {
  pixels: Pixels;
  /** Pixels in the height of a capital letter. */
  capPx: number;
  /** The card's size in capital-letter heights. */
  widthCaps: number;
  heightCaps: number;
  /** Where things on the card are, in shares of its width and height from the top left: for presses. */
  spots: Record<string, { x0: number; y0: number; x1: number; y1: number }>;
}

/** Pixels in a capital letter for a tier: the reading-test size times the tier's oversampling. */
export const capPxFor = (tier: Tier, c: ShowcaseConfig = config): number =>
  Math.round(c.captions.textHeightDegrees * c.captions.readingPixelsPerDegree * ui.lettering.oversample[tier]);

/** The edge kept free around a card's words: the padding and the part of the backing that fades out. */
const edgePx = (kind: BackingKind, capPx: number) => Math.round((ui.backing.pad + ui.backing[kind].feather) * capPx);
/** The baseline of row r, with the capital letters centred in their row. */
const baselineOf = (top: number, row: number, capPx: number) => top + row * linePitchPx(capPx) + Math.round((linePitchPx(capPx) + capPx) / 2);

const finish = (pixels: Pixels, capPx: number, spots: WordCard["spots"] = {}): WordCard => ({
  pixels,
  capPx,
  widthCaps: pixels.width / capPx,
  heightCaps: pixels.height / capPx,
  spots,
});

/** The size of a caption card in capital-letter heights, without drawing it. */
export const captionSize = (rows: string[], c: ShowcaseConfig = config): { widthCaps: number; heightCaps: number } => {
  const capPx = 100;
  const shown = rows.slice(0, c.captions.maxLines);
  const edge = edgePx("soft", capPx);
  const faceW = c.captions.facePicture ? Math.round(ui.caption.face * capPx) : 0;
  const gap = c.captions.facePicture ? Math.round(ui.caption.faceGap * capPx) : 0;
  const textW = Math.ceil(Math.max(0, ...shown.map((r) => measureText(r, capPx))));
  return { widthCaps: (edge * 2 + faceW + gap + textW) / capPx, heightCaps: (edge * 2 + Math.max(faceW, shown.length * linePitchPx(capPx))) / capPx };
};

export interface CaptionSpec {
  /** The rows showing now, at most captions.maxLines. */
  rows: string[];
  /** The speaker's round face picture; null while the heads are not built (drawn as a flagged stand-in). */
  face: Pixels | null;
  /** The speaker's name: its first letter is lettered on a stand-in face. */
  speaker: string;
  capPx: number;
  /** Flags the card as a stand-in part along its edge. */
  standIn?: boolean;
}

const BRASS_RIM: Colour = [208, 170, 108];
const GOLD_ACCENT: Colour = [242, 206, 138];
const CRIMSON_SUIT: Colour = [160, 36, 30];
const CHARCOAL_SUIT: Colour = [34, 26, 22];

/** Subtle per-speaker medallion rim tint grounded in each man's wardrobe palette. */
const speakerRim = (speaker: string): Colour =>
  speaker === "Sal" ? [214, 174, 118]
  : speaker === "Vince" ? [196, 174, 134]
  : speaker === "Donnie" ? [220, 184, 116]
  : BRASS_RIM;

/** A caption: the speaker's warm-lit clay portrait medallion and his words, on the soft backing. */
export const captionCard = (spec: CaptionSpec, c: ShowcaseConfig = config): WordCard => {
  const { capPx } = spec;
  const rows = spec.rows.slice(0, c.captions.maxLines);
  const edge = edgePx("soft", capPx);
  const pitch = linePitchPx(capPx);
  const faceW = c.captions.facePicture ? Math.round(ui.caption.face * capPx) : 0;
  const gap = c.captions.facePicture ? Math.round(ui.caption.faceGap * capPx) : 0;
  const textW = Math.ceil(Math.max(0, ...rows.map((r) => measureText(r, capPx))));
  const innerH = Math.max(faceW, rows.length * pitch);
  const pixels = makePixels(edge * 2 + faceW + gap + textW, edge * 2 + innerH);
  drawBacking(pixels, "soft", capPx, spec.standIn ?? false);
  const soft = ui.backing.soft;
  if (faceW) {
    const cx = edge + faceW / 2;
    const cy = edge + innerH / 2;
    const portrait = spec.face ?? speakerPortrait(spec.speaker, faceW);
    drawRound(pixels, cx, cy, faceW / 2, portrait, speakerRim(spec.speaker));
    // Subtle vertical antique-brass separator rule between the portrait medallion and the words.
    const ruleX = edge + faceW + Math.round(gap * 0.44);
    const ruleH = Math.round(innerH * 0.72);
    const ruleY = edge + Math.round((innerH - ruleH) / 2);
    drawBar(pixels, ruleX, ruleY, Math.max(1, Math.round(capPx * 0.045)), ruleH, BRASS_RIM, 0.32);
  }
  const top = edge + Math.round((innerH - rows.length * pitch) / 2);
  rows.forEach((row, r) => drawTextShadowed(pixels, row, edge + faceW + gap, baselineOf(top, r, capPx), capPx, soft.ink));
  return finish(pixels, capPx);
};

/** The name of the player's hand, as it shows under his fan while the help is open. */
export const handNameCard = (name: string, capPx: number, standIn = false): WordCard => {
  const edge = edgePx("soft", capPx);
  const pixels = makePixels(edge * 2 + Math.ceil(measureText(name, capPx)), edge * 2 + linePitchPx(capPx));
  drawBacking(pixels, "soft", capPx, standIn);
  drawTextShadowed(pixels, name, edge, baselineOf(edge, 0, capPx), capPx, ui.backing.soft.ink);
  return finish(pixels, capPx);
};

export interface HelpSpec {
  capPx: number;
  /** The press-and-hold item being held and how far its hold has filled, 0 to 1; or null. */
  hold?: { item: "setSeat" | "leave"; share: number } | null;
  standIn?: boolean;
}

/** The help card that folds out of the watch: the how-to in a few lines and the two press-and-hold items. */
export const helpCard = (spec: HelpSpec): WordCard => {
  const { capPx } = spec;
  const h = copy.world.help;
  const soft = ui.backing.soft;
  const edge = edgePx("soft", capPx);
  const pitch = linePitchPx(capPx);
  const items: ["setSeat" | "leave", string][] = [
    ["setSeat", h.setSeat],
    ["leave", h.leave],
  ];
  const textW = Math.ceil(Math.max(measureText(h.title, capPx), measureText(h.holdHint, capPx), ...h.lines.map((l) => measureText(l, capPx))));
  // The two items lie side by side, far enough apart for a fingertip to tell them apart; each one's
  // words break over as many rows as its half of the card needs.
  const gap = Math.round(capPx * 0.8);
  const boxW = Math.floor((textW - gap) / 2);
  const rowsOf = (text: string): string[] => {
    const rows: string[] = [];
    let row = "";
    for (const word of text.split(" ").filter(Boolean)) {
      const longer = row ? `${row} ${word}` : word;
      if (row && measureText(longer, capPx) > boxW - capPx) {
        rows.push(row);
        row = word;
      } else row = longer;
    }
    if (row) rows.push(row);
    return rows;
  };
  const itemRows = items.map(([, text]) => rowsOf(text));
  const mostRows = Math.max(...itemRows.map((rows) => rows.length));
  // Rows: the title, a rule, the lines, a rule with the hint, then the two items in one taller row.
  const itemH = mostRows * pitch + Math.round(capPx * 0.9);
  const ruleH = Math.round(capPx * 0.5);
  const height = edge * 2 + pitch + ruleH + h.lines.length * pitch + ruleH + pitch + itemH;
  const pixels = makePixels(edge * 2 + textW, height);
  drawBacking(pixels, "soft", capPx, spec.standIn ?? false);
  let y = edge;
  drawTextShadowed(pixels, h.title, edge, baselineOf(y, 0, capPx), capPx, GOLD_ACCENT);
  y += pitch;
  const ruleThick = Math.max(2, Math.round(capPx * 0.06));
  drawBar(pixels, edge, y + ruleH / 2 - 1, textW, ruleThick, BRASS_RIM, 0.55);
  y += ruleH;
  h.lines.forEach((line, r) => {
    const baseY = baselineOf(y, r, capPx);
    const colon = line.indexOf(":");
    if (colon > 0) {
      const head = line.slice(0, colon + 1);
      const rest = line.slice(colon + 1);
      drawTextShadowed(pixels, head, edge, baseY, capPx, GOLD_ACCENT);
      drawTextShadowed(pixels, rest, edge + measureText(head + " ", capPx) - measureText(" ", capPx), baseY, capPx, soft.ink);
    } else {
      drawTextShadowed(pixels, line, edge, baseY, capPx, soft.ink);
    }
  });
  y += h.lines.length * pitch;
  drawBar(pixels, edge, y + ruleH / 2 - 1, textW, ruleThick, BRASS_RIM, 0.55);
  y += ruleH;
  drawTextShadowed(pixels, h.holdHint, edge, baselineOf(y, 0, capPx), capPx, soft.dim);
  y += pitch;
  const spots: WordCard["spots"] = {};
  const boxTop = y + Math.round(capPx * 0.12);
  const boxH = itemH - Math.round(capPx * 0.24);
  const boxR = Math.max(4, Math.round(capPx * 0.22));
  const boxBorder = Math.max(1.5, capPx * 0.055);
  items.forEach(([id], i) => {
    const left = edge + i * (boxW + gap);
    // Tactile recessed leather well with antique-brass bevel border.
    drawRoundedBox(pixels, left, boxTop, boxW, boxH, boxR, [18, 12, 9], 0.62, BRASS_RIM, 0.62, boxBorder);
    const share = spec.hold && spec.hold.item === id ? Math.min(1, Math.max(0, spec.hold.share)) : 0;
    if (share > 0) {
      const fillW = Math.max(2, Math.round(boxW * share));
      drawRoundedBox(pixels, left, boxTop, fillW, boxH, boxR, [218, 162, 74], 0.48);
      // Warm glowing leading edge of the hold progress bar.
      drawBar(pixels, left + Math.max(0, fillW - Math.max(2, Math.round(capPx * 0.08))), boxTop + 2, Math.max(2, Math.round(capPx * 0.08)), boxH - 4, GOLD_ACCENT, 0.82);
    }
    const rows = itemRows[i];
    const top = boxTop + Math.round((boxH - rows.length * pitch) / 2);
    rows.forEach((row, r) => drawTextShadowed(pixels, row, left + capPx / 2, baselineOf(top, r, capPx), capPx, soft.ink));
    spots[id] = { x0: left / pixels.width, y0: boxTop / pixels.height, x1: (left + boxW) / pixels.width, y1: (boxTop + boxH) / pixels.height };
  });
  // Small centered watch-hinge brass tab along the lower inner edge where the card meets the watch.
  const tabW = Math.round(capPx * 2.8);
  const tabH = Math.max(3, Math.round(capPx * 0.14));
  drawRoundedBox(pixels, Math.round((pixels.width - tabW) / 2), pixels.height - edge + Math.round(capPx * 0.22), tabW, tabH, tabH / 2, BRASS_RIM, 0.55);
  return finish(pixels, capPx, spots);
};

/** Draws a poker hand example with classic two-colour suits: crimson hearts/diamonds, charcoal spades/clubs. */
const drawPokerExample = (target: Pixels, example: string, rightX: number, baselineY: number, capPx: number): void => {
  const totalW = measureText(example, capPx);
  let x = rightX - totalW;
  const tokens = example.split(" ");
  const spaceW = measureText("A A", capPx) - measureText("AA", capPx);
  tokens.forEach((token, idx) => {
    const isRed = token.includes("\u2665") || token.includes("\u2666");
    const colour = isRed ? CRIMSON_SUIT : CHARCOAL_SUIT;
    drawText(target, token, x, baselineY, capPx, colour);
    x += measureText(token, capPx) + (idx + 1 < tokens.length ? spaceW : 0);
  });
};

/** The worn ranking card: the poker hands from best to worst, each with a two-colour suit example. */
export const rankingCard = (capPx: number, standIn = false): WordCard => {
  const r = copy.world.ranking;
  const card = ui.backing.card;
  const edge = edgePx("card", capPx);
  const pitch = linePitchPx(capPx);
  // The examples and the small print keep the full text height (captions.textHeightDegrees).
  const small = capPx;
  const nameW = Math.max(...r.rows.map(([n]) => measureText(n, capPx)));
  const exampleW = Math.max(...r.rows.map(([, e]) => measureText(e, small)));
  const colGap = Math.round(capPx * 1.6);
  const textW = Math.ceil(Math.max(nameW + colGap + exampleW, measureText(r.title, capPx), measureText(r.foot, small)));
  const ruleH = Math.round(capPx * 0.5);
  const pixels = makePixels(edge * 2 + textW, edge * 2 + pitch * 2 + ruleH + r.rows.length * pitch + ruleH + pitch);
  drawBacking(pixels, "card", capPx, standIn);
  let y = edge;
  drawText(pixels, r.title, edge, baselineOf(y, 0, capPx), capPx, [42, 28, 20]);
  drawText(pixels, r.sub, edge, baselineOf(y, 1, capPx) - Math.round(capPx * 0.25), small, card.dim);
  y += pitch * 2;
  const ruleThick = Math.max(2, Math.round(capPx * 0.07));
  drawBar(pixels, edge, y + ruleH / 2 - ruleThick, textW, ruleThick, card.ink, 0.72);
  drawBar(pixels, edge, y + ruleH / 2 + Math.max(1, Math.round(ruleThick * 0.6)), textW, Math.max(1, Math.round(ruleThick * 0.5)), CRIMSON_SUIT, 0.55);
  y += ruleH;
  const rowPadX = Math.round(capPx * 0.18);
  r.rows.forEach(([name, example], i) => {
    // Subtle alternating warm sepia parchment band so eyes track cleanly from hand name to example.
    if (i % 2 === 0) {
      drawBar(pixels, edge - rowPadX, y + i * pitch + Math.round(pitch * 0.06), textW + rowPadX * 2, Math.round(pitch * 0.88), [148, 122, 86], 0.14);
    }
    const baseY = baselineOf(y, i, capPx);
    drawText(pixels, name, edge, baseY, capPx, card.ink);
    drawPokerExample(pixels, example, edge + textW, baseY, small);
  });
  y += r.rows.length * pitch;
  drawBar(pixels, edge, y + ruleH / 2 - ruleThick, textW, ruleThick, card.ink, 0.72);
  drawBar(pixels, edge, y + ruleH / 2 + Math.max(1, Math.round(ruleThick * 0.6)), textW, Math.max(1, Math.round(ruleThick * 0.5)), CRIMSON_SUIT, 0.55);
  y += ruleH;
  drawText(pixels, r.foot, edge, baselineOf(y, 0, capPx) - Math.round(capPx * 0.1), small, card.dim);
  return finish(pixels, capPx);
};

const clampB = (v: number): number => {
  const r = Math.round(v);
  return r < 1 ? 1 : r > 254 ? 254 : r;
};

/**
 * Deterministic 1980s analog wristwatch dial texture (table.words.watch; kit/02-SUBJECT.md).
 * Warm aged-ivory dial, antique brass chapter ring, 12/3/6/9 baton markers, and hour/minute hands
 * driven deterministically from the game clock (starting at 10:10 on tick 0).
 */
export const watchFaceCard = (sizePx = 192, tick = 0, tickHz = 60): Pixels => {
  const s = Math.max(64, Math.round(sizePx));
  const pixels = makePixels(s, s);
  const d = pixels.data;
  const cx = s / 2;
  const cy = s / 2;
  const rDial = s * 0.46;

  // Deterministic bar-night clock: 10:10 plus elapsed minutes from the game clock.
  const elapsedSec = Math.max(0, tick / Math.max(1, tickHz));
  const totalMinutes = 10 * 60 + 10 + elapsedSec / 60;
  const minAngle = ((totalMinutes % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  const hourAngle = (((totalMinutes / 60) % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const secAngle = ((elapsedSec % 60) / 60) * Math.PI * 2 - Math.PI / 2;

  const segDist = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
    const pax = px - ax;
    const pay = py - ay;
    const bax = bx - ax;
    const bay = by - ay;
    const h = Math.min(1, Math.max(0, (pax * bax + pay * bay) / Math.max(1e-6, bax * bax + bay * bay)));
    return Math.hypot(pax - bax * h, pay - bay * h);
  };

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.hypot(dx, dy);
      const nr = dist / rDial;
      const idx = (y * s + x) * 4;

      // Outer dark gunmetal bezel ring outside the dial.
      if (nr > 1.0) {
        const light = (-dx * 0.6 - dy * 0.8) / Math.max(1, dist);
        const m = 0.82 + light * 0.25;
        d[idx] = clampB(58 * m);
        d[idx + 1] = clampB(52 * m);
        d[idx + 2] = clampB(44 * m);
        d[idx + 3] = 255;
        continue;
      }

      // Warm aged-ivory dial with gentle radial patina and overhead lamp gradient.
      const patina = 1 - nr * nr * 0.14 - (dy / rDial) * 0.06;
      let r = 228 * patina;
      let g = 212 * patina;
      let b = 178 * patina;

      // Inner brass chapter ring at 0.94..1.0.
      if (nr > 0.92) {
        const ring = (nr - 0.92) / 0.08;
        const sh = 0.72 + Math.sin(ring * Math.PI) * 0.28 + (-dx * 0.5 - dy * 0.7) / Math.max(1, dist) * 0.18;
        r = 186 * sh;
        g = 152 * sh;
        b = 94 * sh;
      } else {
        // 12 hour batons and 60 minute ticks.
        const ang = Math.atan2(dy, dx);
        const deg = ((ang * 180) / Math.PI + 360) % 360;
        const hourDist = Math.min(deg % 30, 30 - (deg % 30));
        const minDist = Math.min(deg % 6, 6 - (deg % 6));
        const major = Math.min(deg % 90, 90 - (deg % 90)) < 4;
        if (nr > (major ? 0.68 : 0.76) && nr < 0.89 && hourDist < (major ? 2.4 : 1.3)) {
          r = major ? 44 : 74;
          g = major ? 34 : 58;
          b = major ? 28 : 44;
        } else if (nr > 0.83 && nr < 0.89 && minDist < 0.8) {
          r = 96;
          g = 78;
          b = 58;
        }

        // Hour hand (thick dark steel with subtle luminous warm center).
        const hLen = rDial * 0.5;
        const dHour = segDist(dx, dy, -Math.cos(hourAngle) * rDial * 0.08, -Math.sin(hourAngle) * rDial * 0.08, Math.cos(hourAngle) * hLen, Math.sin(hourAngle) * hLen);
        if (dHour < s * 0.028) {
          r = 38;
          g = 32;
          b = 28;
        }

        // Minute hand (slimmer, longer dark steel).
        const mLen = rDial * 0.74;
        const dMin = segDist(dx, dy, -Math.cos(minAngle) * rDial * 0.1, -Math.sin(minAngle) * rDial * 0.1, Math.cos(minAngle) * mLen, Math.sin(minAngle) * mLen);
        if (dMin < s * 0.019) {
          r = 42;
          g = 36;
          b = 30;
        }

        // Thin crimson-brass second hand.
        const sLen = rDial * 0.8;
        const dSec = segDist(dx, dy, -Math.cos(secAngle) * rDial * 0.14, -Math.sin(secAngle) * rDial * 0.14, Math.cos(secAngle) * sLen, Math.sin(secAngle) * sLen);
        if (dSec < s * 0.009) {
          r = 166;
          g = 52;
          b = 38;
        }

        // Brass center pin.
        if (nr < 0.075) {
          r = 204;
          g = 168;
          b = 102;
        }

        // Soft domed crystal glass highlight in upper-left quadrant.
        const gloss = Math.exp(-(((dx / rDial + 0.32) ** 2) * 5.2 + ((dy / rDial + 0.34) ** 2) * 7.5)) * 0.24;
        r = r + (248 - r) * gloss;
        g = g + (240 - g) * gloss;
        b = b + (222 - b) * gloss;
      }

      d[idx] = clampB(r);
      d[idx + 1] = clampB(g);
      d[idx + 2] = clampB(b);
      d[idx + 3] = 255;
    }
  }
  return pixels;
};
