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
  layRound,
  linePitchPx,
  makePixels,
  makeRound,
  measureText,
  type Colour,
  type KeptRound,
  type Pixels,
} from "./lettering/lettering";
import { speakerPortrait } from "./portraits";
import { ui, type BackingKind } from "./tuning";
import { getBakedBacking } from "../world/baked";

const fillBacking = (
  target: Pixels,
  kind: BackingKind,
  capPx: number,
  standIn = false,
  groundOverride?: Colour,
): void => {
  if (!standIn) {
    const baked = getBakedBacking(kind, target.width, target.height, capPx, groundOverride);
    if (baked && baked.length === target.data.length) {
      target.data.set(baked);
      return;
    }
  }
  drawBacking(target, kind, capPx, standIn, groundOverride);
};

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
/** Clean vintage deep crimson for red card suits (hearts & diamonds) and move keywords on aged cardstock (>= 4.5:1 from seat under room light; B397a). */
const SUIT_RED: Colour = [118, 12, 10];
/** Deep charcoal-black for black card suits (spades & clubs) on aged cardstock (>= 7:1 from seat under room light; B397a). */
const SUIT_BLACK: Colour = [12, 8, 6];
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

/** Single consistent maximum row width in capital-letter heights for caption wrapping & one fixed plate width (B401 1e, Fault 7). */
export const CAPTION_MAX_ROW_CAPS = 14.5;

/** Fixed standard plate width in capital-letter heights so all three men share one plate width (B401 1e, Fault 7). */
export const captionPlateWidthCaps = (c: ShowcaseConfig = config): number => {
  const capPx = 100;
  const edgeX = capEdgeX(capPx);
  const face = c.captions.facePicture ? Math.round(ui.caption.face * capPx) : 0;
  const gap = c.captions.facePicture ? Math.round(ui.caption.faceGap * capPx) : 0;
  return (edgeX * 2 + face + gap) / capPx + CAPTION_MAX_ROW_CAPS;
};

/** The size of a caption card in capital-letter heights, without drawing it. */
export const captionSize = (rows: string[], c: ShowcaseConfig = config, minWidthCaps = 0): { widthCaps: number; heightCaps: number } => {
  const capPx = 100;
  const shown = rows.slice(0, c.captions.maxLines).map(fixContractionQuotes);
  const edgeX = capEdgeX(capPx);
  const edgeY = edgePx("soft", capPx);
  const face = c.captions.facePicture ? Math.round(ui.caption.face * capPx) : 0;
  const gap = c.captions.facePicture ? Math.round(ui.caption.faceGap * capPx) : 0;
  const wordsWidth = Math.ceil(shown.reduce((best, r) => Math.max(best, measureText(r, capPx)), 0));
  const wordsHeight = Math.max(1, shown.length) * linePitchPx(capPx);
  const stdWidth = captionPlateWidthCaps(c);
  return {
    widthCaps: Math.max(stdWidth, minWidthCaps, (edgeX * 2 + face + gap + wordsWidth) / capPx),
    heightCaps: (edgeY * 2 + Math.max(face, wordsHeight)) / capPx,
  };
};

/** B6359 (3), a scratch trial: one kept round face per speaker (src/ui/lettering/lettering.ts, makeRound). */
const keptRounds = new Map<string, { face: Pixels; dim: number; cx: number; cy: number; radius: number; round: KeptRound }>();
/** B6359 (3), for counting alone: how many discs are kept and the bytes of their arrays. */
export const keptRoundBytes = (): { discs: number; bytes: number; each: { speaker: string; box: string; bytes: number }[] } => {
  const each = [...keptRounds.entries()].map(([speaker, k]) => ({
    speaker,
    box: `${k.round.x1 - k.round.x0 + 1}x${k.round.y1 - k.round.y0 + 1}`,
    bytes: k.round.rgb.byteLength + k.round.cover.byteLength,
  }));
  return { discs: each.length, bytes: each.reduce((s, e) => s + e.bytes, 0), each };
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
    /** Fixed width in capital-letter heights so multi-part lines keep one plate width and the face disc never hops. */
    minWidthCaps?: number;
    /** B912 (2): scales portrait luminance when lamp is out (1.0 lit, ~0.5 dark). */
    portraitDim?: number;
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
  const stdW = Math.round(captionPlateWidthCaps(c) * capPx);
  const minW = args.minWidthCaps ? Math.round(args.minWidthCaps * capPx) : 0;
  const width = Math.max(stdW, minW, edgeX * 2 + faceSize + gap + wordsWidth);
  const pixels = makePixels(width, height);
  fillBacking(pixels, "soft", capPx, args.standIn);
  if (c.captions.facePicture) {
    const dim = args.portraitDim ?? 1;
    const cx = edgeX + faceSize / 2;
    const cy = height / 2;
    const radius = faceSize / 2;
    // B6359 (3), a scratch trial: the round face of a speaker with a built face is made once and kept; made again when the face
    // picture, the dim, the place or the disc's box on the card differs.
    const have = args.face ? keptRounds.get(args.speaker) : undefined;
    if (
      have &&
      have.face === args.face &&
      have.dim === dim &&
      have.cx === cx &&
      have.cy === cy &&
      have.radius === radius &&
      have.round.x1 === Math.min(width - 1, Math.ceil(cx + radius + 1)) &&
      have.round.y1 === Math.min(height - 1, Math.ceil(cy + radius + 1))
    ) {
      layRound(pixels, have.round);
    } else {
      let portrait = args.face ?? speakerPortrait(args.speaker, Math.max(88, faceSize));
      if (dim < 0.999) {
        const scaled = new Uint8ClampedArray(portrait.data.length);
        for (let i = 0; i < portrait.data.length; i += 4) {
          scaled[i] = Math.round(portrait.data[i] * dim);
          scaled[i + 1] = Math.round(portrait.data[i + 1] * dim);
          scaled[i + 2] = Math.round(portrait.data[i + 2] * dim);
          scaled[i + 3] = portrait.data[i + 3];
        }
        portrait = { width: portrait.width, height: portrait.height, data: scaled };
      }
      if (args.face) {
        const round = makeRound(width, height, cx, cy, radius, portrait, PORTRAIT_RIM);
        keptRounds.set(args.speaker, { face: args.face, dim, cx, cy, radius, round });
        layRound(pixels, round);
      } else {
        drawRound(pixels, cx, cy, radius, portrait, PORTRAIT_RIM);
      }
    }
  }
  const roomLeft = edgeX + faceSize + gap;
  const roomW = Math.max(wordsWidth, width - edgeX - roomLeft);
  const textX = roomLeft + Math.round((roomW - wordsWidth) / 2);
  const textTop = Math.round((height - wordsHeight) / 2);
  for (let i = 0; i < shown.length; i++) {
    const by = baselineOf(textTop, i, capPx);
    drawTextShadowed(pixels, shown[i], textX, by, capPx, ui.backing.soft.ink);
  }
  return finish(pixels, capPx);
};

/** Splits a longer hand-name or refusal line into up to two balanced rows at a word boundary. */
const handNameRows = (name: string): string[] => {
  const s = name.trim();
  if (s.length <= 18) return [s];
  const mid = Math.floor(s.length / 2);
  let best = -1;
  let bestDist = Infinity;
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== " ") continue;
    const d = Math.abs(i - mid);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  if (best <= 0) return [s];
  return [s.slice(0, best), s.slice(best + 1)];
};

/** The size of a hand-name or refusal plate in capital-letter heights, matching `handNameCard`. */
export const handNameSize = (name: string): { widthCaps: number; heightCaps: number } => {
  const capPx = 100;
  const rows = handNameRows(name);
  const edgeY = edgePx("soft", capPx);
  const edgeX = edgeY + Math.round(capPx * 0.75);
  const wordsWidth = Math.ceil(rows.reduce((best, r) => Math.max(best, measureText(r, capPx)), 0));
  const width = edgeX * 2 + wordsWidth;
  const height = edgeY * 2 + Math.max(1, rows.length) * linePitchPx(capPx);
  return { widthCaps: width / capPx, heightCaps: height / capPx };
};

/** The hand's name under the player's fan ("Two pair") or refusal plate: understated matte dark strip with generous side margins. */
export const handNameCard = (name: string, capPx: number, standIn = false): WordCard => {
  const rows = handNameRows(name);
  const edgeY = edgePx("soft", capPx);
  const edgeX = edgeY + Math.round(capPx * 0.75);
  const wordsWidth = Math.ceil(rows.reduce((best, r) => Math.max(best, measureText(r, capPx)), 0));
  const width = edgeX * 2 + wordsWidth;
  const height = edgeY * 2 + Math.max(1, rows.length) * linePitchPx(capPx);
  const pixels = makePixels(width, height);
  fillBacking(pixels, "soft", capPx, standIn);
  for (let i = 0; i < rows.length; i++) {
    drawTextShadowed(pixels, rows[i], edgeX, baselineOf(edgeY, i, capPx), capPx, ui.backing.soft.ink);
  }
  return finish(pixels, capPx);
};

/** Adds realistic matte paper wear onto a card backing: rubbed corners, fold crease, optional dog-ear & whiskey ring stain. */
const applyPaperWear = (
  pixels: Pixels,
  capPx: number,
  opts: { creaseY?: number; diagCrease?: boolean; dogEar?: boolean; ringStain?: boolean },
): void => {
  const { width, height, data } = pixels;
  const blend = (px: number, py: number, col: Colour, alpha: number) => {
    if (px < 0 || py < 0 || px >= width || py >= height || alpha <= 0) return;
    const i = (py * width + px) * 4;
    if (data[i + 3] < 8) return;
    const a = Math.min(1, alpha);
    data[i] = Math.round(data[i] * (1 - a) + col[0] * a);
    data[i + 1] = Math.round(data[i + 1] * (1 - a) + col[1] * a);
    data[i + 2] = Math.round(data[i + 2] * (1 - a) + col[2] * a);
  };
  const wearCol: Colour = [138, 108, 72];
  const creaseDark: Colour = [110, 84, 54];
  const creaseLight: Colour = [250, 244, 230];
  const stainCol: Colour = [136, 86, 42];
  const cornerR = Math.max(capPx * 2.4, Math.min(width, height) * 0.16);
  const dogSize = Math.round(Math.min(width, height) * 0.085);
  // Ring stain centered near the lower-left / lower-right margin so it reads clearly under the lamp without hurting text contrast.
  const ringCx = width * 0.81;
  const ringCy = height * 0.83;
  const ringR = Math.min(width, height) * 0.24;
  const ringW = Math.max(3, capPx * 0.28);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // 1. Rubbed / thumb-worn corners
      const dTL = Math.hypot(x, y);
      const dTR = Math.hypot(width - 1 - x, y);
      const dBL = Math.hypot(x, height - 1 - y);
      const dBR = Math.hypot(width - 1 - x, height - 1 - y);
      const dCorner = Math.min(dTL, dTR, dBL, dBR);
      if (dCorner < cornerR) {
        const t = 1 - dCorner / cornerR;
        const n = 0.72 + 0.28 * valueAt(91, Math.floor(x / 6), Math.floor(y / 6));
        blend(x, y, wearCol, t * t * 0.26 * n);
      }

      // 2. Horizontal fold crease (e.g. help card bottom hinge fold)
      if (opts.creaseY !== undefined) {
        const dy = y - opts.creaseY;
        if (Math.abs(dy) < capPx * 0.32) {
          if (dy < 0) blend(x, y, creaseDark, (1 + dy / (capPx * 0.32)) * 0.28);
          else blend(x, y, creaseLight, (1 - dy / (capPx * 0.32)) * 0.25);
        }
      }

      // 3. Diagonal worn fold crease across the lower-middle of the ranking card
      if (opts.diagCrease) {
        const lineY = height * 0.62 - (x / width) * height * 0.14;
        const d = y - lineY;
        const span = Math.max(3, capPx * 0.26);
        if (Math.abs(d) < span) {
          const w = 1 - Math.abs(d) / span;
          if (d < 0) blend(x, y, creaseDark, w * 0.24);
          else blend(x, y, creaseLight, w * 0.22);
        }
      }

      // 4. Whiskey / coffee glass ring stain
      if (opts.ringStain) {
        const dr = Math.abs(Math.hypot(x - ringCx, y - ringCy) - ringR);
        if (dr < ringW * 1.4) {
          const wobble = 0.75 + 0.25 * valueAt(147, Math.floor(x / 5), Math.floor(y / 5));
          const edgeBoost = Math.abs(dr - ringW * 0.55) < ringW * 0.4 ? 1.0 : 0.45;
          const a = Math.max(0, 1 - dr / (ringW * 1.4)) * 0.24 * wobble * edgeBoost;
          blend(x, y, stainCol, a);
        }
      }

      // 5. Dog-eared lower-right corner crease (triangle fold shadow + slightly lighter underside)
      if (opts.dogEar) {
        const rx = width - 1 - x;
        const ry = height - 1 - y;
        const sum = rx + ry;
        if (sum < dogSize) {
          // Inside the folded dog-ear flap
          const foldDist = dogSize - sum;
          const creaseShade = Math.max(0, 1 - foldDist / (capPx * 0.35));
          blend(x, y, [212, 198, 172], 0.55);
          blend(x, y, creaseDark, creaseShade * 0.42);
        } else if (sum < dogSize + capPx * 0.45) {
          // Cast shadow right alongside the dog-ear crease
          const s = 1 - (sum - dogSize) / (capPx * 0.45);
          blend(x, y, creaseDark, s * 0.34);
        }
      }
    }
  }
};

/**
 * The help card that folds out of the left wristwatch (kit/02-SUBJECT.md): a small physical
 * matte cream-tan folded pocket card with dark sepia ink, a visible bottom paper fold crease,
 * muted crimson move labels, and two stacked single-line press-and-hold printed boxes
 * ("Set my seat again" and "Leave the table", set apart by space, a rule, and a distinct look).
 */
export const helpCard = (args: {
  capPx: number;
  hold?: { item: "setSeat" | "leave"; share: number } | null;
  standIn?: boolean;
}): WordCard => {
  const { capPx, hold = null } = args;
  const h = copy.world.help;
  const edge = Math.round(capPx * 0.44);
  const rowPitch = Math.round(capPx * 1.38);
  const titleCap = Math.round(capPx * 1.05);
  const titleH = Math.round(titleCap * 1.28);
  const gapY = Math.round(capPx * 0.32);
  const rulePx = Math.max(2, Math.round(capPx * 0.065));

  // B690 (2)(b): clear space between the red action word and its black colon so colons never merge into 'Bet' or 'Fold'.
  const preColonGap = Math.round(capPx * 0.26);
  const postColonGap = Math.round(capPx * 0.44);
  const colonW = measureText(":", capPx);
  const measureHelpLine = (line: string): number => {
    const colon = line.indexOf(":");
    if (colon <= 0) return measureText(line, capPx);
    const word = line.slice(0, colon);
    const rest = line.slice(colon + 1).trimStart();
    return measureText(word, capPx) + preColonGap + colonW + postColonGap + measureText(rest, capPx);
  };
  const boxPadX = Math.round(capPx * 0.46);
  const pressPadW = Math.round(capPx * 2.6);
  const pressGap = Math.round(capPx * 0.42);
  const contentWidth = Math.ceil(
    Math.max(
      measureText(h.title, titleCap),
      ...h.lines.map(measureHelpLine),
      measureText(h.holdHint, capPx),
      measureText(h.setSeat, capPx) + boxPadX * 2 + pressGap + pressPadW,
      measureText(h.leave, capPx) + boxPadX * 2 + pressGap + pressPadW,
      capPx * 13.5,
    ),
  );
  const barH = Math.max(7, Math.round(capPx * 0.32));
  const barInset = Math.max(4, Math.round(capPx * 0.16));
  const boxH = Math.round(capPx * 0.46) + rowPitch + barH + barInset * 2;
  const width = edge * 2 + contentWidth;

  let y = edge;
  const titleY = y;
  y += titleH + Math.round(gapY * 0.2);
  const ruleTopY = y;
  y += Math.round(gapY * 0.45);
  const setSeatY = y;
  y += boxH + Math.round(gapY * 0.55);
  const ruleMidY = y;
  y += Math.round(gapY * 0.45);
  const movesTop = y;
  y += h.lines.length * rowPitch + Math.round(gapY * 0.45);
  const sepRuleY = y;
  y += Math.round(gapY * 0.5);
  const holdHintY = y;
  y += rowPitch + Math.round(gapY * 0.2);
  const leaveY = y;
  y += boxH;
  const foldCreaseY = y + Math.round(capPx * 0.4);
  const height = foldCreaseY + Math.round(capPx * 0.46);

  const pixels = makePixels(width, height);
  // B484 (3) + B690 (2)(b): crisp ivory cardstock #f2eada (zero self-light, lit only by room)
  // paired with deep black #060504 bold ink to clear >= 4.5:1 on both rough and film tiers.
  fillBacking(pixels, "card", capPx, args.standIn, [242, 234, 218]);
  applyPaperWear(pixels, capPx, { creaseY: foldCreaseY });

  const ink: Colour = [2, 2, 2];
  const dim: Colour = [10, 8, 6];
  const helpRed: Colour = [96, 10, 8];
  const drawBold = (text: string, tx: number, baseline: number, sz: number, col: Colour) => {
    drawText(pixels, text, tx, baseline, sz, col);
    drawText(pixels, text, tx + 1, baseline, sz, col, 0.95);
    if (sz >= 26) drawText(pixels, text, tx + 2, baseline, sz, col, 0.65);
  };

  // Title ("How to play") + matching inset sepia rule
  drawBold(h.title, edge, titleY + Math.round((titleH + titleCap) / 2), titleCap, ink);
  drawBar(pixels, edge, ruleTopY, contentWidth, rulePx, CARD_RULE, 0.72);

  const drawBox = (item: "setSeat" | "leave", label: string, by: number, destructive: boolean) => {
    const held = hold?.item === item ? Math.min(1, Math.max(0, hold.share)) : 0;
    const cornerR = Math.max(2, capPx * 0.16);
    const borderPx = Math.max(1.5, capPx * (destructive ? 0.08 : 0.06));
    const fillCol: Colour = destructive ? [222, 198, 186] : [218, 206, 182];
    const borderCol: Colour = held > 0 || destructive ? SUIT_RED : CARD_RULE;
    drawRoundedBox(pixels, edge, by, contentWidth, boxH, cornerR, fillCol, destructive ? 0.55 : 0.4, borderCol, held > 0 || destructive ? 0.9 : 0.72, borderPx);
    const barY = by + boxH - barH - barInset;
    const barMaxW = contentWidth - barInset * 2;
    drawBar(pixels, edge + barInset, barY, barMaxW, barH, [166, 148, 122], 0.55);
    if (held > 0) {
      drawBar(pixels, edge + barInset, barY, Math.max(3, Math.round(barMaxW * held)), barH, SUIT_RED, 0.96);
    }
    const textAreaH = boxH - barH - barInset * 2;
    // Fault 15 (B401 4b): label left-aligned, dedicated press spot strictly to the right of the words
    // so a pressing fingertip covers NO letter of its own label.
    const tx = edge + boxPadX;
    const baseline = by + Math.round((textAreaH + capPx) / 2);
    drawBold(label, tx, baseline, capPx, destructive ? [112, 14, 10] : ink);

    const padX = edge + contentWidth - pressPadW - barInset;
    const padY = by + barInset;
    const padH = Math.max(6, textAreaH - barInset);
    const padBg: Colour = held > 0 ? SUIT_RED : destructive ? [196, 152, 142] : [192, 178, 152];
    drawRoundedBox(pixels, padX, padY, pressPadW, padH, Math.max(2, padH * 0.35), padBg, held > 0 ? 0.85 : 0.72, borderCol, 0.92, Math.max(1.5, capPx * 0.07));
    const dotR = Math.max(2.5, Math.min(pressPadW, padH) * 0.22);
    const dotCol: Colour = held > 0 ? [246, 238, 224] : destructive ? SUIT_RED : ink;
    drawRoundedBox(pixels, padX + pressPadW / 2 - dotR, padY + padH / 2 - dotR, dotR * 2, dotR * 2, dotR, dotCol, 0.95, dotCol, 0, 0);
    return {
      x0: padX / width,
      y0: padY / height,
      x1: (padX + pressPadW) / width,
      y1: (padY + padH) / height,
    };
  };

  // "Set my seat again" at top, separated from "Leave the table" by the full moves list, a rule, and distinct styling.
  const setSeatSpot = drawBox("setSeat", h.setSeat, setSeatY, false);
  drawBar(pixels, edge, ruleMidY, contentWidth, rulePx, CARD_RULE, 0.65);

  // Move instructions: crimson keyword + crisp dark ink action text
  h.lines.forEach((line, i) => {
    const by = movesTop + i * rowPitch + Math.round((rowPitch + capPx) / 2);
    const colon = line.indexOf(":");
    if (colon > 0) {
      const word = line.slice(0, colon);
      const rest = line.slice(colon + 1).trimStart();
      drawBold(word, edge, by, capPx, helpRed);
      const colonX = edge + measureText(word, capPx) + preColonGap;
      drawBold(":", colonX, by, capPx, ink);
      drawBold(rest, colonX + colonW + postColonGap, by, capPx, ink);
    } else {
      drawBold(line, edge, by, capPx, ink);
    }
  });

  // Separator rule + "Hold for a second" + "Leave the table" set apart at the bottom
  drawBar(pixels, edge, sepRuleY, contentWidth, rulePx, CARD_RULE, 0.72);
  drawBold(h.holdHint, edge, holdHintY + Math.round((rowPitch + capPx) / 2), capPx, dim);
  const leaveSpot = drawBox("leave", h.leave, leaveY, true);

  return finish(pixels, capPx, { setSeat: setSeatSpot, leave: leaveSpot });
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
        // Broad pointed spade ♠ (solid center disc eliminates any pale pinhole between lobes and stem)
        const blade = triDist(u, v, 0.98, -0.24, 0.9);
        const l1 = Math.hypot(u + 0.44, v + 0.25) - 0.44;
        const l2 = Math.hypot(u - 0.44, v + 0.25) - 0.44;
        const core = Math.hypot(u, v + 0.16) - 0.34;
        const stemW = 0.14 + 0.32 * Math.max(0, Math.min(1, (-0.22 - v) / 0.74));
        const stem = Math.max(Math.abs(u) - stemW, -0.96 - v, v + 0.2);
        dist = Math.min(blade, l1, l2, core, stem);
      } else if (suit === "\u2663") {
        // Open three-lobed trefoil club ♣ (solid central hub eliminates any pale nick between lobes)
        const top = Math.hypot(u, v - 0.5) - 0.42;
        const left = Math.hypot(u + 0.5, v + 0.14) - 0.42;
        const right = Math.hypot(u - 0.5, v + 0.14) - 0.42;
        const core = Math.hypot(u, v - 0.04) - 0.34;
        const stemW = 0.13 + 0.3 * Math.max(0, Math.min(1, (-0.14 - v) / 0.82));
        const stem = Math.max(Math.abs(u) - stemW, -0.96 - v, v + 0.12);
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
  const pipGap = Math.round(capPx * 0.18);
  const pipW = Math.round(capPx * 0.96);
  const colGap = Math.round(capPx * 0.38);
  const cardW = rankSlotW + pipGap + pipW;
  const colStep = cardW + colGap;
  return { rankSlotW, pipGap, pipW, cardW, colStep, totalW: colStep * 4 + cardW };
};

/** Draws a five-card poker hand example in five fixed left-aligned columns so "10♥" aligns flush with every other row. */
const drawPokerExample = (pixels: Pixels, example: string, x: number, baselineY: number, capPx: number): number => {
  const cards = example.split(" ");
  const g = pokerGrid(capPx);
  cards.forEach((token, idx) => {
    const colX = x + idx * g.colStep;
    const isRed = token.includes("\u2665") || token.includes("\u2666");
    const col = isRed ? SUIT_RED : SUIT_BLACK;
    const suit = token.slice(-1);
    const rank = token.slice(0, -1);
    let pipX = colX;
    if (rank) {
      drawText(pixels, rank, colX, baselineY, capPx, col);
      pipX = colX + Math.ceil(measureText(rank, capPx)) + g.pipGap;
    }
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
 * B725 (2)(a,e): Heavy letterpress multi-strike so no stroke drops under 1 px at the seat on rough
 * and every letter (title, subtitle, rows, footnote, ranks) holds >= 4.5:1 contrast on the rendered picture.
 */
const drawHeavy = (pixels: Pixels, text: string, x: number, baseline: number, capPx: number, col: Colour): void => {
  const dx1 = Math.max(1, Math.round(capPx * 0.045));
  const dx2 = Math.max(2, Math.round(capPx * 0.09));
  const dy = Math.max(1, Math.round(capPx * 0.035));
  drawText(pixels, text, x, baseline, capPx, col);
  drawText(pixels, text, x + dx1, baseline, capPx, col, 0.96);
  drawText(pixels, text, x + dx2, baseline, capPx, col, 0.82);
  drawText(pixels, text, x, baseline + dy, capPx, col, 0.85);
  drawText(pixels, text, x + dx1, baseline + dy, capPx, col, 0.78);
};

/**
 * The worn printed poker hand-ranking card on the table (kit/02-SUBJECT.md): aged uneven cardstock
 * (wear kept to the perimeter so words stay clean), high-contrast labels, and five fixed columns
 * with large open suit pips.
 */
export const rankingCard = (capPx: number, standIn = false, targetAspect?: number): WordCard => {
  const r = copy.world.ranking;
  // B912 (1): left margin >= 1.0 capital height on screen; drop unreadable tiny example cards so all 13 lines
  // reach >= 12 px capitals at 1280x720 in the 0.30 m reading pose with strokes L <= 40.
  const edge = Math.round(capPx * 1.35);
  let gripMargin = Math.round(capPx * 1.9);
  let pitch = Math.round(capPx * 1.15);
  const titleCap = Math.round(capPx * 1.12);
  const titleH = Math.round(titleCap * 1.1);
  const nameCol = Math.ceil(Math.max(...r.rows.map(([name]) => measureText(name, capPx))));
  const footCapPx = capPx;
  const footLines = r.foot.includes(". ") ? r.foot.split(". ").map((s, idx, arr) => (idx < arr.length - 1 ? `${s}.` : s)) : [r.foot];
  const footMaxW = Math.max(...footLines.map((ln) => measureText(ln, footCapPx)));
  const contentWidth = Math.ceil(
    Math.max(
      measureText(r.title, titleCap),
      measureText(r.sub, capPx),
      nameCol,
      footMaxW,
    ),
  );
  const gapY = Math.round(capPx * 0.34);
  const rulePx = Math.max(2, Math.round(capPx * 0.065));
  const width = edge * 2 + contentWidth;
  const footLinePitch = Math.round(footCapPx * 1.2);

  const naturalHeight =
    edge +
    titleH +
    pitch +
    Math.round(gapY * 0.7) +
    Math.round(gapY * 0.55) +
    r.rows.length * pitch +
    Math.round(gapY * 0.65) +
    Math.round(gapY * 0.55) +
    footLines.length * footLinePitch +
    edge +
    gripMargin;

  // B465 (1): match the upright portrait aspect of KINDS.ranking_card.size with zero texture stretching.
  let height = naturalHeight;
  let finalWidth = width;
  if (targetAspect && targetAspect > 0) {
    const wantedHeight = Math.round(width / targetAspect);
    if (wantedHeight > naturalHeight) {
      const extra = wantedHeight - naturalHeight;
      const perRow = Math.round((extra * 0.36) / r.rows.length);
      pitch += perRow;
      gripMargin += extra - perRow * r.rows.length;
      height = wantedHeight;
    } else {
      // Natural height slightly taller than width/aspect: widen symmetrically so aspect matches cleanly
      finalWidth = Math.round(naturalHeight * targetAspect);
    }
  }

  let y = edge;
  const titleY = y;
  y += titleH;
  const subY = y;
  y += pitch + Math.round(gapY * 0.7);
  const ruleTopY = y;
  y += Math.round(gapY * 0.55);
  const rowsTop = y;
  y += r.rows.length * pitch + Math.round(gapY * 0.65);
  const ruleBotY = y;
  y += Math.round(gapY * 0.55);
  const footY = y;
  height = Math.max(height, footY + footLines.length * footLinePitch + edge + gripMargin);
  if (targetAspect && targetAspect > 0) {
    const aspectW = Math.round(height * targetAspect);
    if (aspectW > finalWidth) finalWidth = aspectW;
  }

  const pixels = makePixels(finalWidth, height);
  // B725 (2)(a): crisp matte ivory cardstock #f2ead8 (0% clipped >= 250, zero self-light) for >= 4.5:1 at seat.
  fillBacking(pixels, "card", capPx, standIn, [242, 234, 216]);
  // B725 (2)(d): ringStain off word-bearing faces so no ring mark crosses Pair, High card, or footnote.
  applyPaperWear(pixels, capPx, { diagCrease: true, dogEar: true, ringStain: false });

  // Deep crisp ink (L <= 40 on lit card across both tiers, open counters, zero letter crowding; B912 1).
  const ink: Colour = [2, 2, 2];
  const ruleW = finalWidth - edge * 2;
  const drawCrisp = (text: string, tx: number, by: number, sz: number) => {
    drawText(pixels, text, tx, by, sz, ink);
    drawText(pixels, text, tx + Math.max(1, Math.round(sz * 0.025)), by, sz, ink, 0.75);
  };

  // Header
  drawCrisp(r.title, edge, titleY + Math.round((titleH + titleCap) / 2), titleCap);
  drawCrisp(r.sub, edge, subY + Math.round((pitch + capPx) / 2), capPx);
  drawBar(pixels, edge, ruleTopY, ruleW, rulePx, CARD_RULE, 0.78);

  // Nine hands from best to worst: upright rows, left-aligned with >= 1 capPx margin (B912 1).
  r.rows.forEach(([name], i) => {
    const by = rowsTop + i * pitch + Math.round((pitch + capPx) / 2);
    drawCrisp(name, edge, by, capPx);
  });

  // Footer: two short sentences at full capPx above thumb grip zone (B725 2a,g; B841 1; B912 1).
  drawBar(pixels, edge, ruleBotY, ruleW, rulePx, CARD_RULE, 0.78);
  footLines.forEach((ln, idx) => {
    const by = footY + idx * footLinePitch + Math.round((footLinePitch + footCapPx) / 2);
    drawCrisp(ln, edge, by, footCapPx);
  });

  return finish(pixels, capPx);
};

/**
 * B485 (4) + B725 (2)(b): Compact five-card example grid keeping every rank and suit sign bold and legible
 * while narrowing the marks column so row capitals stay >= 7 px on the seat picture.
 */
const foldedPokerGrid = (capPx: number) => {
  const rankSlotW = Math.ceil(measureText("10", Math.round(capPx * 0.84)) + capPx * 0.14);
  const pipGap = Math.round(capPx * 0.06);
  const pipW = Math.round(capPx * 0.78);
  const colGap = Math.round(capPx * 0.16);
  const cardW = rankSlotW + pipGap + pipW;
  const colStep = cardW + colGap;
  return { rankSlotW, pipGap, pipW, cardW, colStep, totalW: colStep * 4 + cardW };
};

const drawFoldedPokerExample = (pixels: Pixels, example: string, x: number, baselineY: number, capPx: number): void => {
  const cards = example.split(" ");
  const g = foldedPokerGrid(capPx);
  cards.forEach((token, idx) => {
    const colX = x + idx * g.colStep;
    const isRed = token.includes("\u2665") || token.includes("\u2666");
    const col: Colour = isRed ? [124, 10, 10] : [4, 3, 2];
    const suit = token.slice(-1);
    const rank = token.slice(0, -1);
    let pipX = colX;
    if (rank) {
      const rankCap = rank.length > 1 ? Math.round(capPx * 0.84) : capPx;
      drawHeavy(pixels, rank, colX, baselineY, rankCap, col);
      pipX = colX + Math.ceil(measureText(rank, rankCap)) + Math.max(1, Math.round(rankCap * 0.1)) + g.pipGap;
    }
    if ("\u2660\u2665\u2666\u2663".includes(suit)) {
      drawSuitPip(pixels, suit, pipX, baselineY, capPx, col);
    } else {
      drawHeavy(pixels, suit, pipX, baselineY, capPx, col);
    }
  });
};

/** Shared pixel grid for both 0.105 x 0.1454 m inside panels of the folded ranking card (B485 4, B725 2). */
const foldedPanelLayout = (capPx: number, panelAspect: number) => {
  const r = copy.world.ranking;
  const edge = Math.round(capPx * 0.36);
  // B725 (2)(g): bottom grip margin lifts the inside-right footnote above the thumb while keeping >= 1.4 deg at 0.35 m.
  const gripMargin = Math.round(capPx * 2.15);
  const titleCap = Math.round(capPx * 1.02);
  const titleH = Math.round(titleCap * 1.08);
  const subH = Math.round(capPx * 0.98);
  const namePitch = Math.round(capPx * 1.0);
  const exPitch = Math.round(capPx * 1.1);
  const rowPitch = namePitch + exPitch;
  const rulePx = Math.max(2, Math.round(capPx * 0.06));
  const gapY = Math.round(capPx * 0.16);
  const exW = Math.ceil(foldedPokerGrid(capPx).totalW);
  const maxName = Math.ceil(Math.max(...r.rows.map(([name]) => measureText(name, capPx))));
  const footLines = ["Ace is high.", "In A 2 3 4 5,", "it is low."];
  const maxFoot = Math.ceil(Math.max(...footLines.map((l) => measureText(l, capPx))));
  const contentWidth = Math.ceil(Math.max(measureText(r.title, titleCap), measureText(r.sub, capPx), maxName, exW, maxFoot));
  const minHeight = edge + titleH + subH + gapY * 2 + 5 * rowPitch + gripMargin + edge;
  const aspect = panelAspect > 0 ? panelAspect : 0.105 / 0.1454;
  let width = edge * 2 + contentWidth;
  let height = Math.max(minHeight, Math.round(width / aspect));
  if (Math.round(height * aspect) > width) width = Math.round(height * aspect);
  return { width, height, edge, gripMargin, titleCap, titleH, subH, namePitch, exPitch, rowPitch, rulePx, gapY, footLines };
};

/**
 * B485 (4) + B725 (2): Inside-left panel of the folded ranking card (five highest hands, top to bottom).
 */
export const rankingCardInsideLeft = (capPx: number, panelAspect = 0.105 / 0.1454): WordCard => {
  const r = copy.world.ranking;
  const L = foldedPanelLayout(capPx, panelAspect);
  const pixels = makePixels(L.width, L.height);
  fillBacking(pixels, "card", capPx, false, [242, 234, 216]);
  applyPaperWear(pixels, capPx, { dogEar: true, ringStain: false });

  const ink: Colour = [4, 3, 2];
  const contentW = L.width - L.edge * 2;
  let y = L.edge;
  drawHeavy(pixels, r.title, L.edge, y + Math.round((L.titleH + L.titleCap) / 2), L.titleCap, ink);
  y += L.titleH;
  drawHeavy(pixels, r.sub, L.edge, y + Math.round((L.subH + capPx) / 2), capPx, ink);
  y += L.subH + Math.round(L.gapY * 0.6);
  drawBar(pixels, L.edge, y, contentW, L.rulePx, CARD_RULE, 0.72);
  y += Math.round(L.gapY * 0.9);

  r.rows.slice(0, 5).forEach(([name, example], i) => {
    const ry = y + i * L.rowPitch;
    drawHeavy(pixels, name, L.edge, ry + Math.round((L.namePitch + capPx) / 2), capPx, ink);
    drawFoldedPokerExample(pixels, example, L.edge, ry + L.namePitch + Math.round((L.exPitch + capPx) / 2), capPx);
  });

  return finish(pixels, capPx);
};

/**
 * B485 (4) + B725 (2): Inside-right panel of the folded ranking card (four lowest hands + footer above thumb).
 */
export const rankingCardInsideRight = (capPx: number, panelAspect = 0.105 / 0.1454): WordCard => {
  const r = copy.world.ranking;
  const L = foldedPanelLayout(capPx, panelAspect);
  const pixels = makePixels(L.width, L.height);
  fillBacking(pixels, "card", capPx, false, [242, 234, 216]);
  applyPaperWear(pixels, capPx, { diagCrease: true, ringStain: false });

  const ink: Colour = [4, 3, 2];
  const contentW = L.width - L.edge * 2;
  let y = L.edge + Math.round(L.gapY * 0.4);

  r.rows.slice(5, 9).forEach(([name, example], i) => {
    const ry = y + i * L.rowPitch;
    drawHeavy(pixels, name, L.edge, ry + Math.round((L.namePitch + capPx) / 2), capPx, ink);
    drawFoldedPokerExample(pixels, example, L.edge, ry + L.namePitch + Math.round((L.exPitch + capPx) / 2), capPx);
  });
  y += 4 * L.rowPitch + Math.round(L.gapY * 0.6);
  drawBar(pixels, L.edge, y, contentW, L.rulePx, CARD_RULE, 0.72);
  y += Math.round(L.gapY * 0.9);
  for (const line of L.footLines) {
    drawHeavy(pixels, line, L.edge, y + Math.round((L.namePitch + capPx) / 2), capPx, ink);
    y += Math.round(capPx * 1.18);
  }

  return finish(pixels, capPx);
};

/**
 * B485 (4): Outside cover of the closed ranking card on the table — aged cardstock (#b6aa92) with a
 * subtle border and four-suit emblem, carrying NO words so no sub-floor text appears from the seat.
 */
export const rankingCardOutside = (capPx: number, panelAspect = 0.105 / 0.1454): WordCard => {
  const L = foldedPanelLayout(capPx, panelAspect);
  const pixels = makePixels(L.width, L.height);
  fillBacking(pixels, "card", capPx, false, [182, 170, 146]);
  applyPaperWear(pixels, capPx, { diagCrease: true, dogEar: true, ringStain: true });

  const m = Math.round(Math.min(L.width, L.height) * 0.08);
  const bw = Math.max(2, Math.round(capPx * 0.08));
  drawBar(pixels, m, m, L.width - 2 * m, bw, CARD_RULE, 0.55);
  drawBar(pixels, m, L.height - m - bw, L.width - 2 * m, bw, CARD_RULE, 0.55);
  drawBar(pixels, m, m, bw, L.height - 2 * m, CARD_RULE, 0.55);
  drawBar(pixels, L.width - m - bw, m, bw, L.height - 2 * m, CARD_RULE, 0.55);

  // Classic four-suit diamond emblem at centre (unmistakably the poker ranking card, zero words).
  const pipCap = Math.round(Math.min(L.width, L.height) * 0.18);
  const cx = Math.round(L.width * 0.5);
  const cy = Math.round(L.height * 0.5);
  const off = Math.round(pipCap * 0.9);
  drawSuitPip(pixels, "\u2660", cx - Math.round(pipCap * 0.45), cy - off + Math.round(pipCap * 0.4), pipCap, [26, 20, 16]);
  drawSuitPip(pixels, "\u2665", cx + off - Math.round(pipCap * 0.45), cy + Math.round(pipCap * 0.4), pipCap, [138, 28, 22]);
  drawSuitPip(pixels, "\u2666", cx - off - Math.round(pipCap * 0.45), cy + Math.round(pipCap * 0.4), pipCap, [138, 28, 22]);
  drawSuitPip(pixels, "\u2663", cx - Math.round(pipCap * 0.45), cy + off + Math.round(pipCap * 0.4), pipCap, [26, 20, 16]);

  return finish(pixels, capPx);
};

/**
 * Draws a deterministic 1980s warm-aged analog wristwatch dial driven by the game clock (`tick`),
 * with classic bold numerals (12, 3, 6, 9), crisp hour indices, subtle age patina, and
 * high-contrast hands readable from the player's seat.
 */
/** Single source of truth for the wristwatch's time on both rough and film tiers (B1240 1). */
export interface WatchDialTime {
  readonly second: number;
  readonly totalSec: number;
  readonly hrAngle: number;
  readonly minAngle: number;
  readonly secAngle: number;
}

/** Game clock starting at 10:10:35 (classic 10-and-2 hands wide apart, second hand clear of 12/3/6/9; B912 4) + whole elapsed seconds. */
export const watchDialTime = (tick: number, tickHz: number): WatchDialTime => {
  const second = Math.floor(Math.max(0, tick) / Math.max(1, tickHz));
  const totalSec = 10 * 3600 + 10 * 60 + 35 + second;
  return {
    second,
    totalSec,
    hrAngle: (((totalSec / 3600) % 12) / 12) * Math.PI * 2 - Math.PI / 2,
    minAngle: (((totalSec / 60) % 60) / 60) * Math.PI * 2 - Math.PI / 2,
    secAngle: ((totalSec % 60) / 60) * Math.PI * 2 - Math.PI / 2,
  };
};

export const watchFaceCard = (sizePx: number, tick: number, tickHz: number): Pixels => {
  const s = Math.max(64, Math.round(sizePx));
  const pixels = makePixels(s, s);
  const { data } = pixels;
  const cx = (s - 1) / 2;
  const cy = (s - 1) / 2;
  const r = s * 0.485;

  const { secAngle, minAngle, hrAngle } = watchDialTime(tick, tickHz);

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
      let pr = 246 * shade;
      let pg = 238 * shade;
      let pb = 222 * shade;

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

  // 2. Large, crisp 1980s numerals 12, 3, 6, 9 pushed cleanly toward the chapter ring (B912 4).
  const numCap = Math.max(14, Math.round(s * 0.25));
  const numInk: Colour = [6, 4, 3];
  const drawNum = (label: string, nx: number, ny: number) => {
    const w = measureText(label, numCap);
    const tx = cx + nx - w / 2;
    const ty = cy + ny + numCap * 0.42;
    drawText(pixels, label, tx, ty, numCap, numInk);
    drawText(pixels, label, tx + 0.7, ty, numCap, numInk, 0.7);
  };
  drawNum("12", 0, -r * 0.65);
  drawNum("3", r * 0.66, 0);
  drawNum("6", 0, r * 0.65);
  drawNum("9", -r * 0.66, 0);

  // 3. Slim, crisp hands (no dark wedge over the centre; hour & minute stop inside numeral ring so no numeral
  // is ever covered by more than the thin second hand; B912 4).
  const hx = cx + Math.cos(hrAngle) * r * 0.34;
  const hy = cy + Math.sin(hrAngle) * r * 0.34;
  const mx = cx + Math.cos(minAngle) * r * 0.44;
  const my = cy + Math.sin(minAngle) * r * 0.44;
  const sx = cx + Math.cos(secAngle) * r * 0.68;
  const sy = cy + Math.sin(secAngle) * r * 0.68;
  const sbx = cx - Math.cos(secAngle) * r * 0.06;
  const sby = cy - Math.sin(secAngle) * r * 0.06;

  const hrW = s * 0.032;
  const minW = s * 0.020;
  const secW = s * 0.008;

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dist = Math.hypot(x - cx, y - cy);
      if (dist > r * 0.935) continue;
      const i = (y * s + x) * 4;
      let pr = data[i];
      let pg = data[i + 1];
      let pb = data[i + 2];

      const dHr = segDist(x, y, cx, cy, hx, hy);
      if (dHr < hrW + 1) {
        const a = Math.min(1, Math.max(0, hrW + 0.5 - dHr));
        const lume = dHr < hrW * 0.36 && dist > r * 0.09 && dist < r * 0.30 ? 1 : 0;
        const hc = lume ? [216, 208, 176] : [18, 14, 11];
        pr = pr + (hc[0] - pr) * a;
        pg = pg + (hc[1] - pg) * a;
        pb = pb + (hc[2] - pb) * a;
      }

      const dMin = segDist(x, y, cx, cy, mx, my);
      if (dMin < minW + 1) {
        const a = Math.min(1, Math.max(0, minW + 0.5 - dMin));
        const lume = dMin < minW * 0.34 && dist > r * 0.09 && dist < r * 0.39 ? 1 : 0;
        const mc = lume ? [216, 208, 176] : [18, 14, 11];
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

      if (dist < s * 0.036) {
        const a = Math.min(1, Math.max(0, s * 0.036 - dist));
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

/**
 * B912 (2): Dark-room lume emissive map for the 1980s analog watch dial.
 * Pure black everywhere except the 12/3/6/9 numerals and the hour/minute/second hand lume bars
 * in warm greenish-yellow 1980s tritium/radium lume, scaled by (1 - lampLevel) so lit rooms are untouched.
 */
export const watchFaceLume = (size: number, tick: number, tickHz = 60): Pixels => {
  const s = Math.max(128, Math.round(size));
  const pixels = makePixels(s, s);
  const { data } = pixels;
  // Clear to opaque black so non-lume dial area emits 0 in the dark
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 0;
    data[i + 1] = 0;
    data[i + 2] = 0;
    data[i + 3] = 255;
  }
  const cx = (s - 1) / 2;
  const cy = (s - 1) / 2;
  const r = s * 0.485;

  const { hrAngle, minAngle, secAngle } = watchDialTime(tick, tickHz);

  // 1980s greenish-yellow lume for numerals 12, 3, 6, 9 matching watchFaceCard (B912 4).
  const numCap = Math.max(14, Math.round(s * 0.25));
  const lumeNum: Colour = [190, 224, 132];
  const drawNum = (label: string, nx: number, ny: number) => {
    const w = measureText(label, numCap);
    const tx = cx + nx - w / 2;
    const ty = cy + ny + numCap * 0.42;
    drawText(pixels, label, tx, ty, numCap, lumeNum);
    drawText(pixels, label, tx + 0.7, ty, numCap, lumeNum, 0.7);
  };
  drawNum("12", 0, -r * 0.65);
  drawNum("3", r * 0.66, 0);
  drawNum("6", 0, r * 0.65);
  drawNum("9", -r * 0.66, 0);

  // Slim hour, minute, and faint second hand lume bars matching watchFaceCard
  const hx = cx + Math.cos(hrAngle) * r * 0.34;
  const hy = cy + Math.sin(hrAngle) * r * 0.34;
  const mx = cx + Math.cos(minAngle) * r * 0.44;
  const my = cy + Math.sin(minAngle) * r * 0.44;
  const sx = cx + Math.cos(secAngle) * r * 0.68;
  const sy = cy + Math.sin(secAngle) * r * 0.68;
  const sbx = cx - Math.cos(secAngle) * r * 0.06;
  const sby = cy - Math.sin(secAngle) * r * 0.06;

  const hrW = s * 0.028;
  const minW = s * 0.018;
  const secW = s * 0.008;
  const clampB = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
  const segDist = (px: number, py: number, ax: number, ay: number, bx: number, by: number): number => {
    const vx = bx - ax;
    const vy = by - ay;
    const l2 = vx * vx + vy * vy;
    const t = l2 > 1e-6 ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2)) : 0;
    return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
  };

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const dist = Math.hypot(x - cx, y - cy);
      if (dist > r * 0.92) continue;
      const i = (y * s + x) * 4;
      let pr = data[i];
      let pg = data[i + 1];
      let pb = data[i + 2];

      const dHr = segDist(x, y, cx, cy, hx, hy);
      if (dHr < hrW + 1) {
        const a = Math.min(1, Math.max(0, hrW + 0.5 - dHr));
        pr = pr + (212 - pr) * a;
        pg = pg + (240 - pg) * a;
        pb = pb + (150 - pb) * a;
      }

      const dMin = segDist(x, y, cx, cy, mx, my);
      if (dMin < minW + 1) {
        const a = Math.min(1, Math.max(0, minW + 0.5 - dMin));
        pr = pr + (212 - pr) * a;
        pg = pg + (240 - pg) * a;
        pb = pb + (150 - pb) * a;
      }

      const dSec = segDist(x, y, sbx, sby, sx, sy);
      if (dSec < secW + 1) {
        const a = Math.min(1, Math.max(0, secW + 0.5 - dSec));
        pr = pr + (156 - pr) * a;
        pg = pg + (196 - pg) * a;
        pb = pb + (108 - pb) * a;
      }

      data[i] = clampB(pr);
      data[i + 1] = clampB(pg);
      data[i + 2] = clampB(pb);
    }
  }

  return pixels;
};
