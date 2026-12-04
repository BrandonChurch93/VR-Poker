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

/** Warm-dark matte rim for caption portraits (plain clay-film edge, no glossy gold bezel). */
const PORTRAIT_RIM: Colour = [76, 62, 50];
/** Vintage crimson for red card suits (hearts & diamonds) and move keywords on aged cardstock. */
const SUIT_RED: Colour = [144, 42, 34];
/** Deep charcoal-sepia for black card suits (spades & clubs). */
const SUIT_BLACK: Colour = [34, 28, 24];
/** Understated printed sepia for rules & box outlines on worn cardstock. */
const CARD_RULE: Colour = [92, 72, 52];

/** Pixels in a capital letter for a tier: the reading-test size times the tier's oversampling. */
export const capPxFor = (tier: Tier, c: ShowcaseConfig = config): number =>
  Math.round(c.captions.textHeightDegrees * c.captions.readingPixelsPerDegree * ui.lettering.oversample[tier]);

/** The edge kept free around a card's words: the padding and the part of the backing that fades out. */
const edgePx = (kind: BackingKind, capPx: number) => Math.round((ui.backing.pad + ui.backing[kind].feather) * capPx);
/** Horizontal padding for caption strips: extra breathing room so the last word never crowds the edge. */
const capEdgeX = (capPx: number) => Math.round((ui.backing.pad + 0.35 + ui.backing.soft.feather) * capPx);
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
 * puppet portrait in a plain matte rim on the left, and up to captions.maxLines rows of crisp
 * warm-ivory lettering on the right.
 */
export const captionCard = (
  args: {
    rows: string[];
    face: Pixels | null;
    speaker: string;
    capPx: number;
    config?: ShowcaseConfig;
    standIn?: boolean;
  },
  cfg?: ShowcaseConfig,
): WordCard => {
  const c = cfg ?? args.config ?? config;
  const { capPx } = args;
  const shown = args.rows.slice(0, c.captions.maxLines);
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
    const portrait = args.face ?? speakerPortrait(args.speaker, Math.max(72, faceSize));
    drawRound(pixels, edgeX + faceSize / 2, height / 2, faceSize / 2, portrait, PORTRAIT_RIM);
  }
  const textX = edgeX + faceSize + gap;
  const textTop = Math.round((height - wordsHeight) / 2);
  for (let i = 0; i < shown.length; i++) {
    drawTextShadowed(pixels, shown[i], textX, baselineOf(textTop, i, capPx), capPx, ui.backing.soft.ink);
  }
  return finish(pixels, capPx);
};

/** The hand's name under the player's fan ("Two pair"): understated matte dark strip. */
export const handNameCard = (name: string, capPx: number, standIn = false): WordCard => {
  const edge = edgePx("soft", capPx);
  const width = edge * 2 + Math.ceil(measureText(name, capPx));
  const height = edge * 2 + linePitchPx(capPx);
  const pixels = makePixels(width, height);
  drawBacking(pixels, "soft", capPx, standIn);
  drawTextShadowed(pixels, name, edge, baselineOf(edge, 0, capPx), capPx, ui.backing.soft.ink);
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
  const edge = edgePx("card", capPx) + Math.round(capPx * 0.2);
  const pitch = linePitchPx(capPx);
  const titleCap = Math.round(capPx * 1.1);
  const titleH = linePitchPx(titleCap);
  const gapY = Math.round(capPx * 0.5);
  const rulePx = Math.max(1, Math.round(capPx * 0.055));

  const contentWidth = Math.ceil(
    Math.max(
      measureText(h.title, titleCap),
      ...h.lines.map((line) => measureText(line, capPx)),
      measureText(h.holdHint, capPx),
      capPx * 15,
    ),
  );
  const boxGap = Math.round(capPx * 0.65);
  const boxW = Math.floor((contentWidth - boxGap) / 2);
  const boxPadX = Math.round(capPx * 0.55);
  const setLines = wrapToWidth(h.setSeat, boxW - boxPadX * 2, capPx);
  const leaveLines = wrapToWidth(h.leave, boxW - boxPadX * 2, capPx);
  const maxBoxLines = Math.max(setLines.length, leaveLines.length, 2);
  const barH = Math.max(5, Math.round(capPx * 0.26));
  const barInset = Math.max(3, Math.round(capPx * 0.14));
  const boxH = Math.round(capPx * 0.7) + maxBoxLines * pitch + barH + barInset * 2;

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

  // Title ("How to play") + understated sepia rule
  drawText(pixels, h.title, edge, baselineOf(titleY, 0, titleCap), titleCap, ink);
  drawBar(pixels, edge, ruleTopY, contentWidth, rulePx, CARD_RULE, 0.55);

  // Move instructions: muted rust keyword before ":", crisp sepia-charcoal action text after.
  h.lines.forEach((line, i) => {
    const by = baselineOf(movesTop, i, capPx);
    const colon = line.indexOf(":");
    if (colon > 0) {
      const label = line.slice(0, colon + 1);
      const rest = line.slice(colon + 1);
      drawText(pixels, label, edge, by, capPx, SUIT_RED);
      drawText(pixels, rest, edge + measureText(label, capPx), by, capPx, ink);
    } else {
      drawText(pixels, line, edge, by, capPx, ink);
    }
  });

  // Subtle physical paper fold crease between the rules list and the press-and-hold section.
  const featherPx = Math.round(ui.backing.card.feather * capPx);
  const creaseH = Math.max(2, Math.round(capPx * 0.08));
  drawBar(pixels, featherPx, foldY, width - featherPx * 2, creaseH, [120, 98, 72], 0.22);
  drawBar(pixels, featherPx, foldY + creaseH, width - featherPx * 2, Math.max(1, Math.round(creaseH * 0.7)), [236, 224, 198], 0.32);

  // "Press and hold"
  drawText(pixels, h.holdHint, edge, baselineOf(holdHintY, 0, capPx), capPx, dim);

  const drawBox = (item: "setSeat" | "leave", lines: string[], bx: number) => {
    const held = hold?.item === item ? Math.min(1, Math.max(0, hold.share)) : 0;
    const cornerR = Math.max(2, capPx * 0.16);
    const borderPx = Math.max(1.2, capPx * 0.055);
    drawRoundedBox(
      pixels,
      bx,
      boxesY,
      boxW,
      boxH,
      cornerR,
      held > 0 ? [188, 162, 122] : [200, 182, 148],
      held > 0 ? 0.55 : 0.35,
      held > 0 ? SUIT_RED : CARD_RULE,
      held > 0 ? 0.85 : 0.65,
      borderPx,
    );
    // Clean bottom progress bar strip (never slices awkwardly through the label text!).
    const barY = boxesY + boxH - barH - barInset;
    const barMaxW = boxW - barInset * 2;
    drawBar(pixels, bx + barInset, barY, barMaxW, barH, [164, 144, 114], 0.45);
    if (held > 0) {
      drawBar(pixels, bx + barInset, barY, Math.max(2, Math.round(barMaxW * held)), barH, SUIT_RED, 0.88);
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

/** Draws a two-colour poker hand example with crisp extra breathing room between cards & pips. */
const drawPokerExample = (pixels: Pixels, example: string, x: number, baselineY: number, capPx: number): number => {
  const cards = example.split(" ");
  const cardGap = capPx * 0.48;
  const pipGap = capPx * 0.08;
  let pen = x;
  cards.forEach((token, idx) => {
    const isRed = token.includes("\u2665") || token.includes("\u2666");
    const col = isRed ? SUIT_RED : SUIT_BLACK;
    const suit = token.slice(-1);
    const rank = token.slice(0, -1);
    if (rank) {
      drawText(pixels, rank, pen, baselineY, capPx, col);
      pen += measureText(rank, capPx) + pipGap;
    }
    drawText(pixels, suit, pen, baselineY, capPx, col);
    pen += measureText(suit, capPx);
    if (idx < cards.length - 1) pen += cardGap;
  });
  return pen - x;
};

/** Measures the exact width of a poker example drawn with drawPokerExample. */
const measurePokerExample = (example: string, capPx: number): number => {
  const cards = example.split(" ");
  const cardGap = capPx * 0.48;
  const pipGap = capPx * 0.08;
  let total = 0;
  cards.forEach((token, idx) => {
    const suit = token.slice(-1);
    const rank = token.slice(0, -1);
    if (rank) total += measureText(rank, capPx) + pipGap;
    total += measureText(suit, capPx);
    if (idx < cards.length - 1) total += cardGap;
  });
  return total;
};

/**
 * The worn printed poker hand-ranking card on the table (kit/02-SUBJECT.md): aged uneven cardstock,
 * sturdy vintage printed lettering, strong contrast on sub-labels, and well-spaced two-colour
 * poker hand examples so spades and clubs stay distinct at seat distance.
 */
export const rankingCard = (capPx: number, standIn = false): WordCard => {
  const r = copy.world.ranking;
  const edge = edgePx("card", capPx) + Math.round(capPx * 0.25);
  const pitch = linePitchPx(capPx);
  const titleCap = Math.round(capPx * 1.15);
  const titleH = linePitchPx(titleCap);
  const colGap = Math.round(capPx * 1.65);
  const nameCol = Math.ceil(Math.max(...r.rows.map(([name]) => measureText(name, capPx))));
  const exCol = Math.ceil(Math.max(...r.rows.map(([, ex]) => measurePokerExample(ex, capPx))));
  const contentWidth = Math.ceil(
    Math.max(
      measureText(r.title, titleCap),
      measureText(r.sub, capPx),
      nameCol + colGap + exCol,
      measureText(r.foot, capPx),
    ),
  );
  const gapY = Math.round(capPx * 0.45);
  const rulePx = Math.max(1, Math.round(capPx * 0.06));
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
  drawBar(pixels, edge, ruleTopY, contentWidth, rulePx, CARD_RULE, 0.68);

  // Nine hands from best to worst: clean unstriped cardstock with well-spaced two-colour examples.
  r.rows.forEach(([name, example], i) => {
    const by = baselineOf(rowsTop, i, capPx);
    drawText(pixels, name, edge, by, capPx, ink);
    const exW = measurePokerExample(example, capPx);
    drawPokerExample(pixels, example, edge + contentWidth - exW, by, capPx);
  });

  // Footer
  drawBar(pixels, edge, ruleBotY, contentWidth, rulePx, CARD_RULE, 0.68);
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
        data[i] = 44;
        data[i + 1] = 39;
        data[i + 2] = 34;
        data[i + 3] = 255;
        continue;
      }
      if (dist > r * 0.935) {
        const bevel = 0.84 + ((-dx * 0.6 - dy * 0.8) / Math.max(1, dist)) * 0.16;
        data[i] = clampB(152 * bevel);
        data[i + 1] = clampB(142 * bevel);
        data[i + 2] = clampB(126 * bevel);
        data[i + 3] = 255;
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
      const innerTick = isCardinal ? r * 0.85 : isHour ? r * 0.75 : r * 0.84;
      const halfW = isCardinal ? s * 0.014 : isHour ? s * 0.015 : s * 0.0065;
      if (dist >= innerTick && dist <= r * 0.905 && angErr < halfW) {
        const a = Math.min(1, (halfW - angErr) * 1.6);
        pr = pr + (36 - pr) * a;
        pg = pg + (30 - pg) * a;
        pb = pb + (25 - pb) * a;
      }

      data[i] = clampB(pr);
      data[i + 1] = clampB(pg);
      data[i + 2] = clampB(pb);
      data[i + 3] = 255;
    }
  }

  // 2. Classic 1980s bold numerals 12, 3, 6, 9 inside the chapter ring.
  const numCap = Math.max(9, Math.round(s * 0.135));
  const numInk: Colour = [34, 28, 23];
  const drawNum = (label: string, nx: number, ny: number) => {
    const w = measureText(label, numCap);
    drawText(pixels, label, cx + nx - w / 2, cy + ny + numCap * 0.45, numCap, numInk);
  };
  drawNum("12", 0, -r * 0.65);
  drawNum("3", r * 0.66, 0);
  drawNum("6", 0, r * 0.65);
  drawNum("9", -r * 0.66, 0);

  // 3. Bold high-contrast hands (hour, minute, vintage crimson sweep second) + brass center pin.
  const hx = cx + Math.cos(hrAngle) * r * 0.5;
  const hy = cy + Math.sin(hrAngle) * r * 0.5;
  const hbx = cx - Math.cos(hrAngle) * r * 0.11;
  const hby = cy - Math.sin(hrAngle) * r * 0.11;
  const mx = cx + Math.cos(minAngle) * r * 0.72;
  const my = cy + Math.sin(minAngle) * r * 0.72;
  const mbx = cx - Math.cos(minAngle) * r * 0.14;
  const mby = cy - Math.sin(minAngle) * r * 0.14;
  const sx = cx + Math.cos(secAngle) * r * 0.8;
  const sy = cy + Math.sin(secAngle) * r * 0.8;
  const sbx = cx - Math.cos(secAngle) * r * 0.18;
  const sby = cy - Math.sin(secAngle) * r * 0.18;

  const hrW = s * 0.036;
  const minW = s * 0.025;
  const secW = s * 0.011;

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
        const lume = dHr < hrW * 0.36 && dist > r * 0.12 && dist < r * 0.42 ? 1 : 0;
        const hc = lume ? [214, 206, 174] : [30, 26, 22];
        pr = pr + (hc[0] - pr) * a;
        pg = pg + (hc[1] - pg) * a;
        pb = pb + (hc[2] - pb) * a;
      }

      const dMin = segDist(x, y, mbx, mby, mx, my);
      if (dMin < minW + 1) {
        const a = Math.min(1, Math.max(0, minW + 0.5 - dMin));
        const lume = dMin < minW * 0.34 && dist > r * 0.12 && dist < r * 0.62 ? 1 : 0;
        const mc = lume ? [214, 206, 174] : [30, 26, 22];
        pr = pr + (mc[0] - pr) * a;
        pg = pg + (mc[1] - pg) * a;
        pb = pb + (mc[2] - pb) * a;
      }

      const dSec = segDist(x, y, sbx, sby, sx, sy);
      if (dSec < secW + 1) {
        const a = Math.min(1, Math.max(0, secW + 0.5 - dSec));
        pr = pr + (164 - pr) * a;
        pg = pg + (44 - pg) * a;
        pb = pb + (36 - pb) * a;
      }

      if (dist < s * 0.044) {
        const a = Math.min(1, Math.max(0, s * 0.044 - dist));
        pr = pr + (176 - pr) * a;
        pg = pg + (146 - pg) * a;
        pb = pb + (88 - pb) * a;
      }

      data[i] = clampB(pr);
      data[i + 1] = clampB(pg);
      data[i + 2] = clampB(pb);
    }
  }

  return pixels;
};
