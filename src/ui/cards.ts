// The cards of words in the room, each made from the one lettering and the one backing
// (kit/03-METHOD.md, Words in the world): a caption, the help card that folds out of the watch,
// the name of the player's hand under his fan, and the worn ranking card. Each is plain pixels with
// its size in capital-letter heights, so whoever hangs it in the room can give it the size the
// config asks for (captions.textHeightDegrees). Nothing here needs a browser.
import { config, type ShowcaseConfig, type Tier } from "../core/config";
import { copy } from "../copy";
import { drawBacking, drawBar, drawRound, drawText, linePitchPx, makePixels, measureText, type Pixels } from "./lettering/lettering";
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

/** A caption: the speaker's round face picture and his words, on the soft backing. */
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
    drawRound(pixels, cx, cy, faceW / 2, spec.face, soft.dim);
    if (!spec.face) {
      const letter = spec.speaker.slice(0, 1);
      drawText(pixels, letter, cx - measureText(letter, capPx) / 2, cy + capPx / 2, capPx, soft.ground);
    }
  }
  const top = edge + Math.round((innerH - rows.length * pitch) / 2);
  rows.forEach((row, r) => drawText(pixels, row, edge + faceW + gap, baselineOf(top, r, capPx), capPx, soft.ink));
  return finish(pixels, capPx);
};

/** The name of the player's hand, as it shows under his fan while the help is open. */
export const handNameCard = (name: string, capPx: number, standIn = false): WordCard => {
  const edge = edgePx("soft", capPx);
  const pixels = makePixels(edge * 2 + Math.ceil(measureText(name, capPx)), edge * 2 + linePitchPx(capPx));
  drawBacking(pixels, "soft", capPx, standIn);
  drawText(pixels, name, edge, baselineOf(edge, 0, capPx), capPx, ui.backing.soft.ink);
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
  drawText(pixels, h.title, edge, baselineOf(y, 0, capPx), capPx, soft.ink);
  y += pitch;
  drawBar(pixels, edge, y + ruleH / 2 - 1, textW, Math.max(2, Math.round(capPx * 0.06)), soft.dim, 0.7);
  y += ruleH;
  h.lines.forEach((line, r) => drawText(pixels, line, edge, baselineOf(y, r, capPx), capPx, soft.ink));
  y += h.lines.length * pitch;
  drawBar(pixels, edge, y + ruleH / 2 - 1, textW, Math.max(2, Math.round(capPx * 0.06)), soft.dim, 0.7);
  y += ruleH;
  drawText(pixels, h.holdHint, edge, baselineOf(y, 0, capPx), capPx, soft.dim);
  y += pitch;
  const spots: WordCard["spots"] = {};
  const boxTop = y + Math.round(capPx * 0.12);
  const boxH = itemH - Math.round(capPx * 0.24);
  items.forEach(([id], i) => {
    const left = edge + i * (boxW + gap);
    // The item's own field: a faint bar that fills from the left while it is held.
    drawBar(pixels, left, boxTop, boxW, boxH, soft.dim, 0.22);
    const share = spec.hold && spec.hold.item === id ? Math.min(1, Math.max(0, spec.hold.share)) : 0;
    if (share > 0) drawBar(pixels, left, boxTop, boxW * share, boxH, soft.ink, 0.42);
    const rows = itemRows[i];
    const top = boxTop + Math.round((boxH - rows.length * pitch) / 2);
    rows.forEach((row, r) => drawText(pixels, row, left + capPx / 2, baselineOf(top, r, capPx), capPx, soft.ink));
    spots[id] = { x0: left / pixels.width, y0: boxTop / pixels.height, x1: (left + boxW) / pixels.width, y1: (boxTop + boxH) / pixels.height };
  });
  return finish(pixels, capPx, spots);
};

/** The worn ranking card: the poker hands from best to worst, each with an example. */
export const rankingCard = (capPx: number, standIn = false): WordCard => {
  const r = copy.world.ranking;
  const card = ui.backing.card;
  const edge = edgePx("card", capPx);
  const pitch = linePitchPx(capPx);
  // The examples and the small print are told apart by their dimmer ink, not by smaller letters:
  // every word on the card keeps the full text height (captions.textHeightDegrees).
  const small = capPx;
  const nameW = Math.max(...r.rows.map(([n]) => measureText(n, capPx)));
  const exampleW = Math.max(...r.rows.map(([, e]) => measureText(e, small)));
  const colGap = Math.round(capPx * 1.6);
  const textW = Math.ceil(Math.max(nameW + colGap + exampleW, measureText(r.title, capPx), measureText(r.foot, small)));
  const ruleH = Math.round(capPx * 0.5);
  const pixels = makePixels(edge * 2 + textW, edge * 2 + pitch * 2 + ruleH + r.rows.length * pitch + ruleH + pitch);
  drawBacking(pixels, "card", capPx, standIn);
  let y = edge;
  drawText(pixels, r.title, edge, baselineOf(y, 0, capPx), capPx, card.ink);
  drawText(pixels, r.sub, edge, baselineOf(y, 1, capPx) - Math.round(capPx * 0.25), small, card.dim);
  y += pitch * 2;
  drawBar(pixels, edge, y + ruleH / 2 - 1, textW, Math.max(2, Math.round(capPx * 0.07)), card.dim, 0.8);
  y += ruleH;
  r.rows.forEach(([name, example], i) => {
    drawText(pixels, name, edge, baselineOf(y, i, capPx), capPx, card.ink);
    drawText(pixels, example, edge + textW - measureText(example, small), baselineOf(y, i, capPx), small, card.dim);
  });
  y += r.rows.length * pitch;
  drawBar(pixels, edge, y + ruleH / 2 - 1, textW, Math.max(2, Math.round(capPx * 0.07)), card.dim, 0.8);
  y += ruleH;
  drawText(pixels, r.foot, edge, baselineOf(y, 0, capPx) - Math.round(capPx * 0.1), small, card.dim);
  return finish(pixels, capPx);
};
