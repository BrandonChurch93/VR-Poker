// The cards of words in the room, each made from the one lettering and the one backing
// (kit/03-METHOD.md, Words in the world): a caption, the help card that folds out of the watch,
// the name of the player's hand under his fan, the worn ranking card, and the 1980s analog watch
// dial. Each is plain pixels with its size in capital-letter heights, so whoever hangs it in the
// room can give it the size the config asks for (captions.textHeightDegrees). Nothing here needs a browser.
import { config, type ShowcaseConfig, type Tier } from "../core/config";
import { valueAt } from "../core/random";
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

/** Warm aged-brass rim for caption portraits so the round face picture separates cleanly from the plate. */
const PORTRAIT_RIM: Colour = [164, 142, 110];
/** Deep vintage crimson for red card suits (hearts & diamonds) and move keywords on aged cardstock. */
const SUIT_RED: Colour = [132, 26, 20];
/** Deep charcoal-sepia for black card suits (spades & clubs). */
const SUIT_BLACK: Colour = [26, 20, 16];
/** Understated printed sepia for rules & box outlines on worn cardstock. */
const CARD_RULE: Colour = [82, 62, 44];

/** Pixels in a capital letter for a tier: the reading-test size times the tier's oversampling. */
export const capPxFor = (tier: Tier, c: ShowcaseConfig = config): number =>
  Math.round(c.captions.textHeightDegrees * c.captions.readingPixelsPerDegree * ui.lettering.oversample[tier]);

/** The edge kept free around a card's words: the padding and the part of the backing that fades out. */
const edgePx = (kind: BackingKind, capPx: number) => Math.round((ui.backing.pad + ui.backing[kind].feather) * capPx);
/** Symmetric horizontal padding for caption strips so left and right margins match cleanly. */
const capEdgeX = (capPx: number) => Math.round((ui.backing.pad + 0.6 + ui.backing.soft.feather) * capPx);
/** Ensures contraction apostrophes (e.g. 'em) render with the closing apostrophe mark. */
const fixContractionQuotes = (s: string): string => s.replace(/\u2018(?=[a-z])/gi, "\u2019");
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
  const shown = rows.slice(0, c.captions.maxLines).map(fixContractionQuotes);
  const edgeX = capEdgeX(capPx);
  const edgeY = edgePx("soft", capPx);
  const face = c.captions.facePicture ? Math.round(ui.caption.face * capPx) : 0;
  const gap = c.captions.facePicture ? Math.round(ui.caption.faceGap * capPx) : 0;
  const wordsWidth = Math.ceil(shown.reduce((best, r) => Math.max(best, measureText(r, capPx)), 0));
  const wordsHeight = Math.max(1, shown.length) * linePitchPx(capPx);
  return {
    widthCaps: (edgeX * 2 + face + gap + wordsWidth) / capPx,
    heightCaps: (edgeY * 2 + Math.max(face, wordsHeight)) / capPx,
  };
};

/**
 * A caption card: an understated warm-dark matte film-caption strip, the speaker's sculpted clay
 * puppet portrait in a distinct warm ring on the left, and up to captions.maxLines rows of crisp
 * warm-ivory lettering on the right. No continuation dots: multi-plate lines split at clause boundaries.
 */
export const captionCard = (
  args: {
    rows: string[];
    face: Pixels | null;
    speaker: string;
    capPx: number;
    continues?: boolean;
    config?: ShowcaseConfig;
    standIn?: boolean;
  },
  cfg?: ShowcaseConfig,
): WordCard => {
  const c = cfg ?? args.config ?? config;
  const { capPx } = args;
  const shown = args.rows.slice(0, c.captions.maxLines).map(fixContractionQuotes);
  const edgeX = capEdgeX(capPx);
  const edgeY = edgePx("soft", capPx);
  const faceSize = c.captions.facePicture ? Math.round(ui.caption.face * capPx) : 0;
  const gap = c.captions.facePicture ? Math.round(ui.caption.faceGap * capPx) : 0;
  const wordsWidth = Math.ceil(shown.reduce((best, r) => Math.max(best, measureText(r, capPx)), 0));
  const wordsHeight = Math.max(1, shown.length) * linePitchPx(capPx);
  const height = edgeY * 2 + Math.max(faceSize, wordsHeight);
  const width = edgeX * 2 + faceSize + gap + wordsWidth;
  const pixels = makePixels(width, height);
  drawBacking(pixels, "soft", capPx, args.standIn);
  if (c.captions.facePicture) {
    const portrait = args.face ?? speakerPortrait(args.speaker, Math.max(88, faceSize));
    drawRound(pixels, edgeX + faceSize / 2, height / 2, faceSize / 2, portrait, PORTRAIT_RIM);
  }
  const textX = edgeX + faceSize + gap;
  const textTop = Math.round((height - wordsHeight) / 2);
  for (let i = 0; i < shown.length; i++) {
    const by = baselineOf(textTop, i, capPx);
    drawTextShadowed(pixels, shown[i], textX, by, capPx, ui.backing.soft.ink);
  }
  return finish(pixels, capPx);
};

/** The hand's name under the player's fan ("Two pair"): understated matte dark strip with generous side margins. */
export const handNameCard = (name: string, capPx: number, standIn = false): WordCard => {
  const edgeY = edgePx("soft", capPx);
  const edgeX = edgeY + Math.round(capPx * 0.75);
  const width = edgeX * 2 + Math.ceil(measureText(name, capPx));
  const height = edgeY * 2 + linePitchPx(capPx);
  const pixels = makePixels(width, height);
  drawBacking(pixels, "soft", capPx, standIn);
  drawTextShadowed(pixels, name, edgeX, baselineOf(edgeY, 0, capPx), capPx, ui.backing.soft.ink);
  return finish(pixels, capPx);
};

/** Wraps words to fit cleanly within maxWidthPx using exact measured text width. */
const wrapToWidth = (text: string, maxWidthPx: number, capPx: number): string[] => {
  const words = text.split(/\s+/).filter(Boolean);
  const rows: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (!cur || measureText(next, capPx) <= maxWidthPx) cur = next;
    else {
      rows.push(cur);
      cur = w;
    }
  }
  if (cur) rows.push(cur);
  return rows;
};

/**
 * The help card that folds out of the left wristwatch (kit/02-SUBJECT.md): a small physical
 * matte cream-tan folded pocket card with dark sepia ink, a subtle horizontal paper fold crease,
 * muted rust move labels, and two centered press-and-hold printed boxes whose hold progress
 * fills cleanly along the lower bar without slicing through the label text.
 */
export const helpCard = (args: {
  capPx: number;
  hold?: { item: "setSeat" | "leave"; share: number } | null;
  standIn?: boolean;
}): WordCard => {
  const { capPx, hold = null } = args;
  const h = copy.world.help;
  const edge = edgePx("card", capPx) + Math.round(capPx * 0.35);
  const pitch = linePitchPx(capPx);
  const titleCap = Math.round(capPx * 1.1);
  const titleH = linePitchPx(titleCap);
  const gapY = Math.round(capPx * 0.5);
  const rulePx = Math.max(2, Math.round(capPx * 0.065));

  const preColonGap = Math.round(capPx * 0.14);
  const postColonGap = Math.round(capPx * 0.55);
  const colonW = measureText(":", capPx);
  const measureHelpLine = (line: string): number => {
    const colon = line.indexOf(":");
    if (colon <= 0) return measureText(line, capPx);
    const word = line.slice(0, colon);
    const rest = line.slice(colon + 1).trimStart();
    return measureText(word, capPx) + preColonGap + colonW + postColonGap + measureText(rest, capPx);
  };
  const contentWidth = Math.ceil(
    Math.max(
      measureText(h.title, titleCap),
      ...h.lines.map(measureHelpLine),
      measureText(h.holdHint, capPx),
      capPx * 15,
    ) + capPx * 0.55,
  );
  const boxGap = Math.round(capPx * 0.65);
  const boxW = Math.floor((contentWidth - boxGap) / 2);
  const boxPadX = Math.round(capPx * 0.55);
  const setLines = wrapToWidth(h.setSeat, boxW - boxPadX * 2, capPx);
  const leaveLines = wrapToWidth(h.leave, boxW - boxPadX * 2, capPx);
  const maxBoxLines = Math.max(setLines.length, leaveLines.length, 2);
  const barH = Math.max(8, Math.round(capPx * 0.38));
  const barInset = Math.max(4, Math.round(capPx * 0.18));
  const boxH = Math.round(capPx * 0.72) + maxBoxLines * pitch + barH + barInset * 2;

  const width = edge * 2 + contentWidth;
  let y = edge;
  const titleY = y;
  y += titleH + Math.round(gapY * 0.4);
  const ruleTopY = y;
  y += Math.round(gapY * 0.65);
  const movesTop = y;
  y += h.lines.length * pitch + Math.round(gapY * 0.6);
  const foldY = y;
  y += Math.round(gapY * 0.85);
  const holdHintY = y;
  y += pitch + Math.round(gapY * 0.25);
  const boxesY = y;
  y += boxH;
  const bottomLip = Math.round(capPx * 0.8);
  const height = y + bottomLip + edge;

  const pixels = makePixels(width, height);
  drawBacking(pixels, "card", capPx, args.standIn);

  const ink = ui.backing.card.ink;
  const dim = ui.backing.card.dim;

  // Title ("How to play") + matching inset sepia rule
  drawText(pixels, h.title, edge, baselineOf(titleY, 0, titleCap), titleCap, ink);
  drawBar(pixels, edge, ruleTopY, contentWidth, rulePx, CARD_RULE, 0.72);

  // Move instructions: deep crimson keyword with clean breathing space before & after ":", crisp ink action text.
  h.lines.forEach((line, i) => {
    const by = baselineOf(movesTop, i, capPx);
    const colon = line.indexOf(":");
    if (colon > 0) {
      const word = line.slice(0, colon);
      const rest = line.slice(colon + 1).trimStart();
      drawText(pixels, word, edge, by, capPx, SUIT_RED);
      const colonX = edge + measureText(word, capPx) + preColonGap;
      drawText(pixels, ":", colonX, by, capPx, SUIT_RED);
      drawText(pixels, rest, colonX + colonW + postColonGap, by, capPx, ink);
    } else {
      drawText(pixels, line, edge, by, capPx, ink);
    }
  });

  // Lower rule matches the upper rule's exact inset width (edge .. edge + contentWidth).
  drawBar(pixels, edge, foldY, contentWidth, rulePx, CARD_RULE, 0.72);

  // "Press and hold" (high-contrast dark sepia)
  drawText(pixels, h.holdHint, edge, baselineOf(holdHintY, 0, capPx), capPx, dim);

  const drawBox = (item: "setSeat" | "leave", lines: string[], bx: number) => {
    const held = hold?.item === item ? Math.min(1, Math.max(0, hold.share)) : 0;
    const cornerR = Math.max(2, capPx * 0.16);
    const borderPx = Math.max(1.5, capPx * 0.065);
    drawRoundedBox(
      pixels,
      bx,
      boxesY,
      boxW,
      boxH,
      cornerR,
      held > 0 ? [206, 192, 162] : [206, 190, 158],
      held > 0 ? 0.5 : 0.35,
      held > 0 ? SUIT_RED : CARD_RULE,
      held > 0 ? 0.92 : 0.72,
      borderPx,
    );
    // Thick bottom progress bar strip in a clean recessed track: keeps the label 100% dark and crisp.
    const barY = boxesY + boxH - barH - barInset;
    const barMaxW = boxW - barInset * 2;
    drawBar(pixels, bx + barInset, barY, barMaxW, barH, [156, 138, 110], 0.58);
    if (held > 0) {
      drawBar(pixels, bx + barInset, barY, Math.max(3, Math.round(barMaxW * held)), barH, SUIT_RED, 0.96);
    }
    // Center wrapped lines horizontally & vertically in the space above the progress bar.
    const textAreaH = boxH - barH - barInset * 2;
    const textBlockH = lines.length * pitch;
    const textTop = boxesY + Math.round((textAreaH - textBlockH) / 2);
    lines.forEach((line, i) => {
      const lw = measureText(line, capPx);
      const tx = bx + Math.round((boxW - lw) / 2);
      drawText(pixels, line, tx, baselineOf(textTop, i, capPx), capPx, ink);
    });
    return {
      x0: bx / width,
      y0: boxesY / height,
      x1: (bx + boxW) / width,
      y1: (boxesY + boxH) / height,
    };
  };

  const spots: WordCard["spots"] = {
    setSeat: drawBox("setSeat", setLines, edge),
    leave: drawBox("leave", leaveLines, edge + boxW + boxGap),
  };

  return finish(pixels, capPx, spots);
};

/**
 * Draws a crisp, 100% solid-filled, anti-aliased playing-card suit pip (♠ ♥ ♦ ♣) with large,
 * open silhouettes so spade vs club and heart vs diamond read effortlessly at seat distance.
 */
const drawSuitPip = (pixels: Pixels, suit: string, x: number, baselineY: number, capPx: number, col: Colour): void => {
  const pipW = capPx * 0.94;
  const pipH = capPx * 1.04;
  const cx = x + pipW * 0.5;
  const cy = baselineY - capPx * 0.49;
  const rx = pipW * 0.5;
  const ry = pipH * 0.5;
  const x0 = Math.max(0, Math.floor(cx - rx - 1.5));
  const x1 = Math.min(pixels.width - 1, Math.ceil(cx + rx + 1.5));
  const y0 = Math.max(0, Math.floor(cy - ry - 1.5));
  const y1 = Math.min(pixels.height - 1, Math.ceil(cy + ry + 1.5));
  const pxScale = 2 / Math.min(pipW, pipH);
  const d = pixels.data;

  const triDist = (u: number, v: number, yTip: number, yBase: number, halfBase: number): number => {
    const dir = yBase > yTip ? 1 : -1;
    const t = (v - yTip) / (yBase - yTip);
    const clampedT = t < 0 ? 0 : t > 1 ? 1 : t;
    const allowedW = halfBase * clampedT;
    const dx = Math.abs(u) - allowedW;
    const dyTip = (yTip - v) * dir;
    const dyBase = (v - yBase) * dir;
    const slopeNorm = Math.hypot(halfBase, Math.abs(yBase - yTip));
    const sideD = (Math.abs(u) * Math.abs(yBase - yTip) - halfBase * (v - yTip) * dir) / slopeNorm;
    return Math.max(sideD, dyTip, dyBase, dx > 0 && t > 1 ? Math.hypot(dx, dyBase) : -1e9);
  };

  for (let py = y0; py <= y1; py++) {
    const v = -(py + 0.5 - cy) / ry; // +1 at top, -1 at bottom
    for (let px = x0; px <= x1; px++) {
      const u = (px + 0.5 - cx) / rx;
      let dist = 1;
      if (suit === "\u2666") {
        // Sharp, crisp concave-edged diamond ♦ (immediately distinct from round-lobed heart ♥)
        dist = (Math.abs(u) / 0.78 + Math.abs(v) / 0.98 - 1) * 0.6;
      } else if (suit === "\u2665") {
        // Broad, open classic heart ♥ with deep top cleft & full rounded upper lobes
        const l1 = Math.hypot(u + 0.46, v - 0.34) - 0.48;
        const l2 = Math.hypot(u - 0.46, v - 0.34) - 0.48;
        const body = triDist(u, v, -0.96, 0.34, 0.92);
        dist = Math.min(l1, l2, body);
      } else if (suit === "\u2660") {
        // Broad pointed spade ♠ (sharp tall spearhead + two lower lobes + flared pedestal stem)
        const blade = triDist(u, v, 0.98, -0.24, 0.9);
        const l1 = Math.hypot(u + 0.46, v + 0.25) - 0.43;
        const l2 = Math.hypot(u - 0.46, v + 0.25) - 0.43;
        const stemW = 0.12 + 0.32 * Math.max(0, Math.min(1, (-0.24 - v) / 0.72));
        const stem = Math.max(Math.abs(u) - stemW, -0.96 - v, v + 0.24);
        dist = Math.min(blade, l1, l2, stem);
      } else if (suit === "\u2663") {
        // Open three-lobed trefoil club ♣ (clearly separated round clover lobes + thin waist + flared stem)
        const top = Math.hypot(u, v - 0.52) - 0.41;
        const left = Math.hypot(u + 0.52, v + 0.14) - 0.41;
        const right = Math.hypot(u - 0.52, v + 0.14) - 0.41;
        const core = Math.hypot(u, v - 0.06) - 0.2;
        const stemW = 0.11 + 0.3 * Math.max(0, Math.min(1, (-0.16 - v) / 0.8));
        const stem = Math.max(Math.abs(u) - stemW, -0.96 - v, v + 0.16);
        dist = Math.min(top, left, right, core, stem);
      }
      const alpha = Math.max(0, Math.min(1, 0.5 - dist / (pxScale * 1.1)));
      if (alpha <= 0) continue;
      const idx = (py * pixels.width + px) * 4;
      const da = d[idx + 3] / 255;
      const out = alpha + da * (1 - alpha);
      if (out <= 0) continue;
      d[idx] = Math.round((col[0] * alpha + d[idx] * da * (1 - alpha)) / out);
      d[idx + 1] = Math.round((col[1] * alpha + d[idx + 1] * da * (1 - alpha)) / out);
      d[idx + 2] = Math.round((col[2] * alpha + d[idx + 2] * da * (1 - alpha)) / out);
      d[idx + 3] = Math.round(out * 255);
    }
  }
};

/** Fixed-column geometry for the five poker hand example cards on the ranking card. */
const pokerGrid = (capPx: number) => {
  const rankSlotW = Math.ceil(measureText("10", capPx));
  const pipGap = Math.round(capPx * 0.24);
  const pipW = Math.round(capPx * 0.94);
  const colGap = Math.round(capPx * 0.46);
  const cardW = rankSlotW + pipGap + pipW;
  const colStep = cardW + colGap;
  return { rankSlotW, pipGap, pipW, cardW, colStep, totalW: colStep * 4 + cardW };
};

/** Draws a five-card poker hand example in five fixed columns: rank right-aligned in its slot, clear gap, large suit pip. */
const drawPokerExample = (pixels: Pixels, example: string, x: number, baselineY: number, capPx: number): number => {
  const cards = example.split(" ");
  const g = pokerGrid(capPx);
  cards.forEach((token, idx) => {
    const colX = x + idx * g.colStep;
    const isRed = token.includes("\u2665") || token.includes("\u2666");
    const col = isRed ? SUIT_RED : SUIT_BLACK;
    const suit = token.slice(-1);
    const rank = token.slice(0, -1);
    if (rank) {
      const rw = measureText(rank, capPx);
      drawText(pixels, rank, colX + (g.rankSlotW - rw), baselineY, capPx, col);
    }
    const pipX = colX + g.rankSlotW + g.pipGap;
    if ("\u2660\u2665\u2666\u2663".includes(suit)) {
      drawSuitPip(pixels, suit, pipX, baselineY, capPx, col);
    } else {
      drawText(pixels, suit, pipX, baselineY, capPx, col);
    }
  });
  return g.totalW;
};

/** Exact width of the five-column poker example block. */
const measurePokerExample = (_example: string, capPx: number): number => pokerGrid(capPx).totalW;

/**
 * The worn printed poker hand-ranking card on the table (kit/02-SUBJECT.md): aged uneven cardstock
 * (wear kept to the perimeter so words stay clean), high-contrast labels, and five fixed columns
 * with large open suit pips.
 */
export const rankingCard = (capPx: number, standIn = false): WordCard => {
  const r = copy.world.ranking;
  const edge = edgePx("card", capPx) + Math.round(capPx * 0.3);
  const pitch = linePitchPx(capPx);
  const titleCap = Math.round(capPx * 1.15);
  const titleH = linePitchPx(titleCap);
  const colGap = Math.round(capPx * 1.5);
  const nameCol = Math.ceil(Math.max(...r.rows.map(([name]) => measureText(name, capPx))));
  const exCol = Math.ceil(pokerGrid(capPx).totalW);
  const contentWidth = Math.ceil(
    Math.max(
      measureText(r.title, titleCap),
      measureText(r.sub, capPx),
      nameCol + colGap + exCol,
      measureText(r.foot, capPx),
    ),
  );
  const gapY = Math.round(capPx * 0.45);
  const rulePx = Math.max(2, Math.round(capPx * 0.065));
  const width = edge * 2 + contentWidth;

  let y = edge;
  const titleY = y;
  y += titleH;
  const subY = y;
  y += pitch + Math.round(gapY * 0.55);
  const ruleTopY = y;
  y += Math.round(gapY * 0.75);
  const rowsTop = y;
  y += r.rows.length * pitch + Math.round(gapY * 0.65);
  const ruleBotY = y;
  y += Math.round(gapY * 0.65);
  const footY = y;
  const height = footY + pitch + edge;

  const pixels = makePixels(width, height);
  drawBacking(pixels, "card", capPx, standIn);

  const ink = ui.backing.card.ink;
  const dim = ui.backing.card.dim;

  // Header
  drawText(pixels, r.title, edge, baselineOf(titleY, 0, titleCap), titleCap, ink);
  drawText(pixels, r.sub, edge, baselineOf(subY, 0, capPx), capPx, dim);
  drawBar(pixels, edge, ruleTopY, contentWidth, rulePx, CARD_RULE, 0.72);

  // Nine hands from best to worst: five fixed columns so every row's 5 cards align cleanly.
  const exStartX = edge + contentWidth - exCol;
  r.rows.forEach(([name, example], i) => {
    const by = baselineOf(rowsTop, i, capPx);
    drawText(pixels, name, edge, by, capPx, ink);
    drawPokerExample(pixels, example, exStartX, by, capPx);
  });

  // Footer
  drawBar(pixels, edge, ruleBotY, contentWidth, rulePx, CARD_RULE, 0.72);
  drawText(pixels, r.foot, edge, baselineOf(footY, 0, capPx), capPx, dim);

  return finish(pixels, capPx);
};

/**
 * Draws a deterministic 1980s warm-aged analog wristwatch dial driven by the game clock (`tick`),
 * with classic bold numerals (12, 3, 6, 9), crisp hour indices, subtle age patina, and
 * high-contrast hands readable from the player's seat.
 */
export const watchFaceCard = (sizePx: number, tick: number, tickHz: number): Pixels => {
  const s = Math.max(64, Math.round(sizePx));
  const pixels = makePixels(s, s);
  const { data } = pixels;
  const cx = (s - 1) / 2;
  const cy = (s - 1) / 2;
  const r = s * 0.485;

  // Game clock starting at classic 10:09:22 (visually balanced V-hands) + elapsed game time.
  const sec = Math.max(0, tick) / Math.max(1, tickHz);
  const totalSec = 10 * 3600 + 9 * 60 + 22 + sec;
  const secAngle = ((totalSec % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  const minAngle = (((totalSec / 60) % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  const hrAngle = (((totalSec / 3600) % 12) / 12) * Math.PI * 2 - Math.PI / 2;

  const clampB = (v: number) => {
    const n = Math.round(v);
    return n < 1 ? 1 : n > 254 ? 254 : n;
  };
  const segDist = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
    const pax = px - ax;
    const pay = py - ay;
    const bax = bx - ax;
    const bay = by - ay;
    const h = Math.min(1, Math.max(0, (pax * bax + pay * bay) / Math.max(1e-6, bax * bax + bay * bay)));
    return Math.hypot(pax - bax * h, pay - bay * h);
  };

  // 1. Dial base, inner chapter bezel shadow, radial patina, and 60-tick / baton markers.
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const i = (y * s + x) * 4;
      if (dist > r + 1.2) {
        data[i] = 0;
        data[i + 1] = 0;
        data[i + 2] = 0;
        data[i + 3] = 0;
        continue;
      }
      if (dist > r * 0.935) {
        const bevel = 0.84 + ((-dx * 0.6 - dy * 0.8) / Math.max(1, dist)) * 0.16;
        const edgeA = Math.max(0, Math.min(1, r + 1.0 - dist));
        data[i] = clampB(152 * bevel);
        data[i + 1] = clampB(142 * bevel);
        data[i + 2] = clampB(126 * bevel);
        data[i + 3] = Math.round(edgeA * 255);
        continue;
      }
      const nr = dist / (r * 0.935);
      const innerShadow = 1 - Math.pow(nr, 4) * 0.22;
      const grain = (valueAt(77, x >> 1, y >> 1) - 0.5) * 0.04;
      const speck = valueAt(91, x >> 1, y >> 1) > 0.992 ? 0.88 : 1;
      const shade = innerShadow * (1.02 - (dy / r) * 0.05 + grain) * speck;
      let pr = 224 * shade;
      let pg = 212 * shade;
      let pb = 184 * shade;

      const ang = Math.atan2(dy, dx);
      const idx60 = Math.round(((ang + Math.PI / 2) / (Math.PI * 2)) * 60);
      const tickAng = (idx60 / 60) * Math.PI * 2 - Math.PI / 2;
      const angErr = Math.abs(Math.atan2(Math.sin(ang - tickAng), Math.cos(ang - tickAng))) * dist;
      const isHour = ((idx60 % 5) + 5) % 5 === 0;
      const isCardinal = ((idx60 % 15) + 15) % 15 === 0;
      const innerTick = isCardinal ? r * 0.85 : isHour ? r * 0.76 : r * 0.85;
      const halfW = isCardinal ? s * 0.016 : isHour ? s * 0.017 : s * 0.007;
      if (dist >= innerTick && dist <= r * 0.905 && angErr < halfW) {
        const a = Math.min(1, (halfW - angErr) * 1.6);
        pr = pr + (30 - pr) * a;
        pg = pg + (24 - pg) * a;
        pb = pb + (20 - pb) * a;
      }

      data[i] = clampB(pr);
      data[i + 1] = clampB(pg);
      data[i + 2] = clampB(pb);
      data[i + 3] = 255;
    }
  }

  // 2. Heavy classic 1980s numerals 12, 3, 6, 9 clearly readable at seat distance and 30 cm wrist view.
  const numCap = Math.max(12, Math.round(s * 0.175));
  const numInk: Colour = [26, 20, 16];
  const drawNum = (label: string, nx: number, ny: number) => {
    const w = measureText(label, numCap);
    const tx = cx + nx - w / 2;
    const ty = cy + ny + numCap * 0.46;
    // Slight double-strike emboldening so numerals stay thick and unmistakable even at seat distance.
    drawText(pixels, label, tx, ty, numCap, numInk);
    drawText(pixels, label, tx + 0.8, ty, numCap, numInk, 0.72);
  };
  drawNum("12", 0, -r * 0.61);
  drawNum("3", r * 0.62, 0);
  drawNum("6", 0, r * 0.61);
  drawNum("9", -r * 0.62, 0);

  // 3. Heavy high-contrast hands (minute hand cleanly inside tick ring, short clean counterweights under brass cap).
  const hx = cx + Math.cos(hrAngle) * r * 0.48;
  const hy = cy + Math.sin(hrAngle) * r * 0.48;
  const hbx = cx - Math.cos(hrAngle) * r * 0.04;
  const hby = cy - Math.sin(hrAngle) * r * 0.04;
  const mx = cx + Math.cos(minAngle) * r * 0.67;
  const my = cy + Math.sin(minAngle) * r * 0.67;
  const mbx = cx - Math.cos(minAngle) * r * 0.04;
  const mby = cy - Math.sin(minAngle) * r * 0.04;
  const sx = cx + Math.cos(secAngle) * r * 0.74;
  const sy = cy + Math.sin(secAngle) * r * 0.74;
  const sbx = cx - Math.cos(secAngle) * r * 0.08;
  const sby = cy - Math.sin(secAngle) * r * 0.08;

  const hrW = s * 0.045;
  const minW = s * 0.032;
  const secW = s * 0.013;

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dist = Math.hypot(x - cx, y - cy);
      if (dist > r * 0.935) continue;
      const i = (y * s + x) * 4;
      let pr = data[i];
      let pg = data[i + 1];
      let pb = data[i + 2];

      const dHr = segDist(x, y, hbx, hby, hx, hy);
      if (dHr < hrW + 1) {
        const a = Math.min(1, Math.max(0, hrW + 0.5 - dHr));
        const lume = dHr < hrW * 0.34 && dist > r * 0.14 && dist < r * 0.4 ? 1 : 0;
        const hc = lume ? [216, 208, 176] : [24, 20, 16];
        pr = pr + (hc[0] - pr) * a;
        pg = pg + (hc[1] - pg) * a;
        pb = pb + (hc[2] - pb) * a;
      }

      const dMin = segDist(x, y, mbx, mby, mx, my);
      if (dMin < minW + 1) {
        const a = Math.min(1, Math.max(0, minW + 0.5 - dMin));
        const lume = dMin < minW * 0.32 && dist > r * 0.14 && dist < r * 0.57 ? 1 : 0;
        const mc = lume ? [216, 208, 176] : [24, 20, 16];
        pr = pr + (mc[0] - pr) * a;
        pg = pg + (mc[1] - pg) * a;
        pb = pb + (mc[2] - pb) * a;
      }

      const dSec = segDist(x, y, sbx, sby, sx, sy);
      if (dSec < secW + 1) {
        const a = Math.min(1, Math.max(0, secW + 0.5 - dSec));
        pr = pr + (156 - pr) * a;
        pg = pg + (36 - pg) * a;
        pb = pb + (28 - pb) * a;
      }

      if (dist < s * 0.056) {
        const a = Math.min(1, Math.max(0, s * 0.056 - dist));
        pr = pr + (178 - pr) * a;
        pg = pg + (148 - pg) * a;
        pb = pb + (88 - pb) * a;
      }

      data[i] = clampB(pr);
      data[i + 1] = clampB(pg);
      data[i + 2] = clampB(pb);
    }
  }

  return pixels;
};
