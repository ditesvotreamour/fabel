import { DialogueLine, Storybook, StorybookPage, StorybookPalette } from "../types";

export type VideoAspectRatio = "16:9" | "9:16";

export interface ExportVideoOptions {
  storybook: Storybook;
  aspectRatio: VideoAspectRatio;
  includeAudio: boolean;
  /** Maximum seconds a single static shot may remain on screen (default 4s; 0 = classic per-paragraph) */
  maxShotDurationSec?: number;
  /** Optional subset of 0-based folio indices to export as a standalone part */
  folioIndices?: number[];
  onProgress?: (label: string, percent: number) => void;
}

export interface ExportVideoResult {
  blob: Blob;
  objectUrl: string;
  filename: string;
  durationSec: number;
  hasAudio: boolean;
  totalShots: number;
  updatedStorybook: Storybook;
}

const DEFAULT_PALETTE: StorybookPalette = {
  paper: "#F6F2EA",
  card: "#EFE9DC",
  ink: "#1E1B18",
  muted: "#7A7267",
  accent: "#4A6B53",
  rule: "#D5CBB8",
};

function toRoman(num: number): string {
  const n = Math.max(1, Math.floor(num));
  const table: Array<[number, string]> = [
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let rem = n;
  let out = "";
  for (const [val, sym] of table) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

interface CameraFraming {
  scale: number;
  panX: number; // -1..1 normalized shift inside zoomed excess
  panY: number; // -1..1
}

const DYNAMIC_CAMERA_SHOTS: CameraFraming[] = [
  { scale: 1.0, panX: 0, panY: 0 },
  { scale: 1.08, panX: -0.45, panY: -0.2 },
  { scale: 1.13, panX: 0.45, panY: -0.1 },
  { scale: 1.05, panX: 0, panY: 0.3 },
  { scale: 1.15, panX: -0.3, panY: 0.25 },
  { scale: 1.09, panX: 0.35, panY: -0.35 },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = (hex || "#1E1B18").replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(fgHex: string, bgHex: string, weight: number): string {
  const [r1, g1, b1] = hexToRgb(fgHex);
  const [r2, g2, b2] = hexToRgb(bgHex);
  const w = Math.max(0, Math.min(1, weight));
  const r = Math.round(r1 * w + r2 * (1 - w));
  const g = Math.round(g1 * w + g2 * (1 - w));
  const b = Math.round(b1 * w + b2 * (1 - w));
  return `rgb(${r}, ${g}, ${b})`;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (!src.startsWith("data:") && !src.startsWith("/") && !src.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  paperColor: string,
  cameraShot?: CameraFraming
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = paperColor;
  ctx.fillRect(x, y, w, h);

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const scale = Math.max(1, cameraShot?.scale ?? 1);
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let baseW = w;
    let baseH = h;
    if (imgRatio > boxRatio) {
      baseH = h;
      baseW = h * imgRatio;
    } else {
      baseW = w;
      baseH = w / imgRatio;
    }
    const drawW = baseW * scale;
    const drawH = baseH * scale;
    const excessX = Math.max(0, drawW - w);
    const excessY = Math.max(0, drawH - h);
    const panX = Math.max(-1, Math.min(1, cameraShot?.panX ?? 0));
    const panY = Math.max(-1, Math.min(1, cameraShot?.panY ?? 0));
    const drawX = x - excessX * (0.5 + panX * 0.42);
    const drawY = y - excessY * (0.5 + panY * 0.42);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawDiamondRule(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  halfWidth: number,
  ruleColor: string,
  accentColor: string
) {
  ctx.strokeStyle = ruleColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, y);
  ctx.lineTo(cx - 12, y);
  ctx.moveTo(cx + 12, y);
  ctx.lineTo(cx + halfWidth, y);
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = accentColor;
  ctx.fillRect(-3.5, -3.5, 7, 7);
  ctx.restore();
}

function drawTitleCardFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  book: Storybook,
  pal: StorybookPalette,
  coverImg: HTMLImageElement | null,
  isPortrait: boolean
) {
  ctx.fillStyle = pal.paper;
  ctx.fillRect(0, 0, w, h);

  const outerPad = isPortrait ? 26 : 28;
  const innerGap = 6;
  ctx.strokeStyle = pal.rule;
  ctx.lineWidth = 1;
  ctx.strokeRect(outerPad, outerPad, w - outerPad * 2, h - outerPad * 2);
  ctx.strokeRect(
    outerPad + innerGap,
    outerPad + innerGap,
    w - (outerPad + innerGap) * 2,
    h - (outerPad + innerGap) * 2
  );

  const cx = w / 2;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Top kicker
  ctx.fillStyle = pal.accent;
  ctx.font = `500 ${isPortrait ? 14 : 13}px Cinzel, Georgia, serif`;
  const kicker = `BUKU ${book.roman || "I"}  ·  ${(book.genreFooterLeft || "CERITA RAKYAT NUSANTARA").toUpperCase()}`;
  ctx.fillText(kicker, cx, isPortrait ? 110 : 88);

  // Main Title
  ctx.fillStyle = pal.ink;
  const titleFontSize = isPortrait ? 52 : 54;
  ctx.font = `500 ${titleFontSize}px "Cormorant Garamond", Georgia, serif`;
  const titleLines = wrapTextLines(ctx, book.title, w - (isPortrait ? 110 : 200)).slice(0, 2);
  let cursorY = isPortrait ? 174 : 148;
  for (const tl of titleLines) {
    ctx.fillText(tl, cx, cursorY);
    cursorY += titleFontSize * 1.08;
  }

  // Author & Year
  ctx.fillStyle = pal.muted;
  ctx.font = `500 ${isPortrait ? 14 : 14}px Cinzel, Georgia, serif`;
  ctx.fillText(
    `${(book.author || "CERITA RAKYAT NUSANTARA").toUpperCase()}  ·  ${(book.year || "NUSANTARA").toUpperCase()}`,
    cx,
    cursorY + 6
  );

  // Diamond Rule
  const ruleY = cursorY + 30;
  drawDiamondRule(ctx, cx, ruleY, isPortrait ? 140 : 190, pal.rule, pal.accent);

  // Subtitle & Setting
  ctx.fillStyle = pal.ink;
  ctx.font = `italic 400 ${isPortrait ? 22 : 21}px "EB Garamond", Georgia, serif`;
  const subText = `${book.subtitle || "Bagian I"} — ${book.settingFooterRight || "Nusantara"}`;
  ctx.fillText(subText, cx, ruleY + 34);

  // Matted 16:9 Plate
  const plateW = isPortrait ? w - 116 : 560;
  const plateH = Math.round((plateW * 9) / 16);
  const matPadX = 12;
  const matPadY = 12;
  const matW = plateW + matPadX * 2;
  const matH = plateH + matPadY * 2;
  const matX = Math.round(cx - matW / 2);
  const matY = isPortrait ? ruleY + 86 : ruleY + 56;

  ctx.fillStyle = pal.card;
  ctx.fillRect(matX, matY, matW, matH);
  ctx.strokeStyle = pal.rule;
  ctx.lineWidth = 1;
  ctx.strokeRect(matX, matY, matW, matH);

  drawCoverImage(ctx, coverImg, matX + matPadX, matY + matPadY, plateW, plateH, pal.paper);
  ctx.strokeStyle = pal.rule;
  ctx.strokeRect(matX + matPadX, matY + matPadY, plateW, plateH);

  // Footer Cast Credits
  const footBaseY = h - (isPortrait ? 105 : 74);
  ctx.fillStyle = pal.muted;
  ctx.font = `500 ${isPortrait ? 12 : 11.5}px Cinzel, Georgia, serif`;
  ctx.fillText("EDISI BUKU CERITA AUDIO & VIDEO NUSANTARA", cx, footBaseY);

  const castStr = (book.characters || [])
    .map((c) => `${c.name} (${c.voiceName})`)
    .join("  ·  ");
  ctx.fillStyle = pal.ink;
  ctx.font = `italic 400 ${isPortrait ? 18 : 17}px "EB Garamond", Georgia, serif`;
  const castLines = wrapTextLines(ctx, castStr, w - 120).slice(0, 2);
  let castY = footBaseY + 26;
  for (const cl of castLines) {
    ctx.fillText(cl, cx, castY);
    castY += 24;
  }
}

function drawLandscapeSpreadFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  book: Storybook,
  page: StorybookPage,
  pageIdx: number,
  activeLineIdx: number,
  progressRatio: number,
  pal: StorybookPalette,
  plateImg: HTMLImageElement | null,
  cameraShot?: CameraFraming,
  shotCaptionOverride?: string
) {
  ctx.fillStyle = pal.paper;
  ctx.fillRect(0, 0, w, h);

  const padX = 32;
  const topY = 24;
  const botY = h - 24;
  const innerW = w - padX * 2;
  const spineX = Math.round(padX + innerW * 0.52917);

  // Subtle spine fold shadow
  const grad = ctx.createLinearGradient(spineX - 24, 0, spineX + 24, 0);
  grad.addColorStop(0, "rgba(30,27,24,0)");
  grad.addColorStop(0.5, "rgba(30,27,24,0.045)");
  grad.addColorStop(1, "rgba(30,27,24,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(spineX - 24, topY, 48, botY - topY);

  // Outer top/bottom rules and spine vertical rule
  ctx.strokeStyle = pal.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, topY);
  ctx.lineTo(w - padX, topY);
  ctx.moveTo(padX, botY);
  ctx.lineTo(w - padX, botY);
  ctx.moveTo(spineX, topY);
  ctx.lineTo(spineX, botY);
  ctx.stroke();

  // Left & Right page content bounds
  const leftX0 = padX + 4;
  const leftX1 = spineX - 32;
  const rightX0 = spineX + 32;
  const rightX1 = w - padX - 8;

  const headerRuleY = topY + 38;
  const footerRuleY = botY - 36;

  ctx.beginPath();
  ctx.moveTo(leftX0, headerRuleY);
  ctx.lineTo(leftX1, headerRuleY);
  ctx.moveTo(rightX0, headerRuleY);
  ctx.lineTo(rightX1, headerRuleY);
  ctx.moveTo(leftX0, footerRuleY);
  ctx.lineTo(leftX1, footerRuleY);
  ctx.moveTo(rightX0, footerRuleY);
  ctx.lineTo(rightX1, footerRuleY);
  ctx.stroke();

  // Running Headers
  ctx.font = `500 11.5px Cinzel, Georgia, serif`;
  ctx.fillStyle = pal.muted;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillText(
    (book.bookHeaderLeft || `BUKU ${book.roman || "I"}  ·  ${book.author}`).toUpperCase(),
    leftX0,
    topY + 25
  );
  ctx.textAlign = "right";
  ctx.fillText((book.year || "NUSANTARA").toUpperCase(), leftX1, topY + 25);

  ctx.textAlign = "left";
  ctx.fillText(book.title.toUpperCase(), rightX0, topY + 25);
  ctx.textAlign = "right";
  ctx.fillText((page.chapterTitle || `BAGIAN ${toRoman(pageIdx + 1)}`).toUpperCase(), rightX1, topY + 25);

  // Left Page: Matted 16:9 Plate
  const matW = leftX1 - leftX0;
  const stageW = matW - 20;
  const stageH = Math.round((stageW * 9) / 16);
  const matH = stageH + 54;
  const matY = Math.round(headerRuleY + (footerRuleY - headerRuleY - matH) / 2);

  ctx.fillStyle = pal.card;
  ctx.fillRect(leftX0, matY, matW, matH);
  ctx.strokeStyle = pal.rule;
  ctx.strokeRect(leftX0, matY, matW, matH);

  drawCoverImage(ctx, plateImg, leftX0 + 10, matY + 10, stageW, stageH, pal.paper, cameraShot);
  ctx.strokeStyle = pal.rule;
  ctx.strokeRect(leftX0 + 10, matY + 10, stageW, stageH);

  const totalRoman = toRoman(Math.max(1, book.pages.length));
  const plateNumRoman = toRoman((page.sceneIdx ?? pageIdx) + 1);
  const plateLabel = `PELAT ${plateNumRoman} DARI ${totalRoman}`;

  ctx.textAlign = "left";
  ctx.fillStyle = pal.accent;
  ctx.font = `500 11.5px Cinzel, Georgia, serif`;
  ctx.fillText(plateLabel, leftX0 + 12, matY + stageH + 38);

  ctx.textAlign = "right";
  ctx.fillStyle = pal.ink;
  ctx.font = `italic 400 17px "EB Garamond", Georgia, serif`;
  ctx.fillText(
    shotCaptionOverride || page.imageCaption || book.title,
    leftX0 + matW - 12,
    matY + stageH + 38
  );

  // Left Page Running Footer
  ctx.font = `500 11.5px Cinzel, Georgia, serif`;
  ctx.fillStyle = pal.muted;
  ctx.textAlign = "left";
  ctx.fillText((book.genreFooterLeft || "CERITA RAKYAT NUSANTARA").toUpperCase(), leftX0, botY - 12);
  ctx.textAlign = "right";
  ctx.fillText((book.settingFooterRight || "NUSANTARA").toUpperCase(), leftX1, botY - 12);

  // Right Page: Speaker Band
  const speakerRuleY = headerRuleY + 42;
  ctx.strokeStyle = pal.rule;
  ctx.beginPath();
  ctx.moveTo(rightX0, speakerRuleY);
  ctx.lineTo(rightX1, speakerRuleY);
  ctx.stroke();

  const lines = page.dialogueLines || [];
  const activeLine =
    activeLineIdx >= 0 && activeLineIdx < lines.length ? lines[activeLineIdx] : null;
  const activeSpeakerName = activeLine
    ? (activeLine.speakerLabel || activeLine.speaker || "NARATOR").toUpperCase()
    : "NARATOR";
  const activeRole = activeLine
    ? activeLine.voiceRoleLabel || (activeLine.isDialogue ? "Dialog Tokoh" : "Narasi Sastra")
    : "Narasi Sastra";

  ctx.textAlign = "left";
  ctx.font = `500 13px Cinzel, Georgia, serif`;
  ctx.fillStyle = activeLine?.isDialogue ? pal.accent : pal.muted;
  ctx.fillText(activeSpeakerName, rightX0, headerRuleY + 27);
  const spkW = ctx.measureText(activeSpeakerName).width;

  ctx.font = `italic 400 16px "EB Garamond", Georgia, serif`;
  ctx.fillStyle = pal.muted;
  ctx.fillText(`  —  ${activeRole}`, rightX0 + spkW, headerRuleY + 27);

  // Right Page: 3-State Literary Paragraphs (auto-scaled to fit cleanly inside available height)
  drawParagraphBlock(
    ctx,
    lines,
    activeLineIdx,
    rightX0,
    speakerRuleY + 20,
    rightX1 - rightX0,
    footerRuleY - speakerRuleY - 36,
    pal,
    21,
    15
  );

  // Right Page Progress Filament + Running Footer
  const progressW = Math.max(0, Math.min(1, progressRatio)) * (rightX1 - rightX0);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(rightX0, footerRuleY - 1, progressW, 2.5);

  ctx.font = `500 11.5px Cinzel, Georgia, serif`;
  ctx.fillStyle = pal.muted;
  ctx.textAlign = "left";
  ctx.fillText((page.sceneLabel || `ADEGAN ${plateNumRoman}`).toUpperCase(), rightX0, botY - 12);
  ctx.textAlign = "right";
  ctx.fillText(
    (page.folioLabel || `FOLIO ${book.roman || "I"}.${pageIdx + 1}`).toUpperCase(),
    rightX1,
    botY - 12
  );
}

function drawPortraitSpreadFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  book: Storybook,
  page: StorybookPage,
  pageIdx: number,
  activeLineIdx: number,
  progressRatio: number,
  pal: StorybookPalette,
  plateImg: HTMLImageElement | null,
  cameraShot?: CameraFraming,
  shotCaptionOverride?: string
) {
  ctx.fillStyle = pal.paper;
  ctx.fillRect(0, 0, w, h);

  const padX = 36;
  const topY = 34;
  const botY = h - 34;
  const contentW = w - padX * 2;

  // Top & Bottom outer rules
  ctx.strokeStyle = pal.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, topY);
  ctx.lineTo(w - padX, topY);
  ctx.moveTo(padX, botY);
  ctx.lineTo(w - padX, botY);
  ctx.stroke();

  const headerRuleY = topY + 42;
  const footerRuleY = botY - 42;
  ctx.beginPath();
  ctx.moveTo(padX, headerRuleY);
  ctx.lineTo(w - padX, headerRuleY);
  ctx.moveTo(padX, footerRuleY);
  ctx.lineTo(w - padX, footerRuleY);
  ctx.stroke();

  // Header
  ctx.font = `500 12.5px Cinzel, Georgia, serif`;
  ctx.fillStyle = pal.muted;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillText(book.title.toUpperCase(), padX, topY + 28);
  ctx.textAlign = "right";
  ctx.fillText((page.chapterTitle || `BAGIAN ${toRoman(pageIdx + 1)}`).toUpperCase(), w - padX, topY + 28);

  // Matted 16:9 Illustration Plate (Upper Half)
  const matY = headerRuleY + 24;
  const stageW = contentW - 24;
  const stageH = Math.round((stageW * 9) / 16);
  const matH = stageH + 58;

  ctx.fillStyle = pal.card;
  ctx.fillRect(padX, matY, contentW, matH);
  ctx.strokeStyle = pal.rule;
  ctx.strokeRect(padX, matY, contentW, matH);

  drawCoverImage(ctx, plateImg, padX + 12, matY + 12, stageW, stageH, pal.paper, cameraShot);
  ctx.strokeStyle = pal.rule;
  ctx.strokeRect(padX + 12, matY + 12, stageW, stageH);

  const totalRoman = toRoman(Math.max(1, book.pages.length));
  const plateNumRoman = toRoman((page.sceneIdx ?? pageIdx) + 1);

  ctx.textAlign = "left";
  ctx.fillStyle = pal.accent;
  ctx.font = `500 12px Cinzel, Georgia, serif`;
  ctx.fillText(`PELAT ${plateNumRoman} DARI ${totalRoman}`, padX + 14, matY + stageH + 40);

  ctx.textAlign = "right";
  ctx.fillStyle = pal.ink;
  ctx.font = `italic 400 18.5px "EB Garamond", Georgia, serif`;
  ctx.fillText(
    shotCaptionOverride || page.imageCaption || book.title,
    w - padX - 14,
    matY + stageH + 40
  );

  // Active Speaker Band
  const speakerTopY = matY + matH + 18;
  const speakerRuleY = speakerTopY + 42;
  ctx.strokeStyle = pal.rule;
  ctx.beginPath();
  ctx.moveTo(padX, speakerRuleY);
  ctx.lineTo(w - padX, speakerRuleY);
  ctx.stroke();

  const lines = page.dialogueLines || [];
  const activeLine =
    activeLineIdx >= 0 && activeLineIdx < lines.length ? lines[activeLineIdx] : null;
  const activeSpeakerName = activeLine
    ? (activeLine.speakerLabel || activeLine.speaker || "NARATOR").toUpperCase()
    : "NARATOR";
  const activeRole = activeLine
    ? activeLine.voiceRoleLabel || (activeLine.isDialogue ? "Dialog Tokoh" : "Narasi Sastra")
    : "Narasi Sastra";

  ctx.textAlign = "left";
  ctx.font = `500 14px Cinzel, Georgia, serif`;
  ctx.fillStyle = activeLine?.isDialogue ? pal.accent : pal.muted;
  ctx.fillText(activeSpeakerName, padX, speakerTopY + 27);
  const spkW = ctx.measureText(activeSpeakerName).width;

  ctx.font = `italic 400 17.5px "EB Garamond", Georgia, serif`;
  ctx.fillStyle = pal.muted;
  ctx.fillText(`  —  ${activeRole}`, padX + spkW, speakerTopY + 27);

  // 3-State Literary Body
  drawParagraphBlock(
    ctx,
    lines,
    activeLineIdx,
    padX,
    speakerRuleY + 24,
    contentW,
    footerRuleY - speakerRuleY - 40,
    pal,
    24,
    17
  );

  // Progress Filament & Footer
  const progressW = Math.max(0, Math.min(1, progressRatio)) * contentW;
  ctx.fillStyle = pal.accent;
  ctx.fillRect(padX, footerRuleY - 1, progressW, 3);

  ctx.font = `500 12px Cinzel, Georgia, serif`;
  ctx.fillStyle = pal.muted;
  ctx.textAlign = "left";
  ctx.fillText((book.settingFooterRight || "NUSANTARA").toUpperCase(), padX, botY - 14);
  ctx.textAlign = "right";
  ctx.fillText(
    (page.folioLabel || `FOLIO ${book.roman || "I"}.${pageIdx + 1}`).toUpperCase(),
    w - padX,
    botY - 14
  );
}

function drawParagraphBlock(
  ctx: CanvasRenderingContext2D,
  lines: DialogueLine[],
  activeLineIdx: number,
  x: number,
  y: number,
  maxWidth: number,
  maxHeight: number,
  pal: StorybookPalette,
  startFontSize: number,
  minFontSize: number
) {
  let fontSize = startFontSize;

  interface MeasuredTurn {
    line: DialogueLine;
    idx: number;
    showRubric: boolean;
    wrapped: string[];
  }

  let layout: MeasuredTurn[] = [];
  let totalH = 0;

  while (fontSize >= minFontSize) {
    const lineHeight = fontSize * 1.42;
    const rubricH = Math.round(fontSize * 1.05);
    const blockGap = Math.round(fontSize * 0.65);

    ctx.font = `400 ${fontSize}px "EB Garamond", Georgia, serif`;
    layout = [];
    totalH = 0;

    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      const prevSpk = i > 0 ? lines[i - 1]?.speaker : null;
      const showRubric = Boolean(l.isDialogue) && l.speaker !== prevSpk;
      const wrapped = wrapTextLines(ctx, l.text, maxWidth);
      layout.push({ line: l, idx: i, showRubric, wrapped });
      if (showRubric) totalH += rubricH;
      totalH += wrapped.length * lineHeight;
      if (i < lines.length - 1) totalH += blockGap;
    }

    if (totalH <= maxHeight || fontSize === minFontSize) break;
    fontSize -= 1;
  }

  const lineHeight = fontSize * 1.42;
  const rubricH = Math.round(fontSize * 1.05);
  const blockGap = Math.round(fontSize * 0.65);
  const slack = Math.max(0, maxHeight - totalH);
  let cursorY = y + slack * 0.25;

  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  for (const item of layout) {
    const state: "active" | "past" | "future" =
      activeLineIdx === -1
        ? "future"
        : activeLineIdx === 999
        ? "past"
        : item.idx === activeLineIdx
        ? "active"
        : item.idx < activeLineIdx
        ? "past"
        : "future";

    const textColor =
      state === "active"
        ? pal.ink
        : state === "past"
        ? mixHex(pal.ink, pal.paper, 0.52)
        : mixHex(pal.ink, pal.paper, 0.36);

    const rubricColor =
      state === "active"
        ? pal.accent
        : state === "past"
        ? mixHex(pal.accent, pal.paper, 0.56)
        : mixHex(pal.accent, pal.paper, 0.4);

    if (item.showRubric) {
      ctx.font = `500 ${Math.max(10.5, fontSize * 0.58)}px Cinzel, Georgia, serif`;
      ctx.fillStyle = rubricColor;
      ctx.fillText(
        (item.line.speakerLabel || item.line.speaker || "").toUpperCase(),
        x,
        cursorY
      );
      cursorY += rubricH;
    }

    ctx.font = `400 ${fontSize}px "EB Garamond", Georgia, serif`;
    ctx.fillStyle = textColor;
    for (const row of item.wrapped) {
      if (cursorY + lineHeight <= y + maxHeight + 8) {
        ctx.fillText(row, x, cursorY);
      }
      cursorY += lineHeight;
    }
    cursorY += blockGap;
  }
}

export async function synthesizeFullBookAudioOnServer(
  storybook: Storybook,
  narratorVoice?: string
): Promise<Storybook> {
  const resp = await fetch("/api/synthesize-book-audio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      storybook,
      narratorVoice: narratorVoice || storybook.characters?.[0]?.voiceName || "Kore",
    }),
  });
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err?.error || `Gagal mensintesis audio (${resp.status})`);
  }
  const data = await resp.json();
  if (!data?.storybook) {
    throw new Error("Respons audio dari server kosong.");
  }
  return data.storybook as Storybook;
}

export async function exportStorybookToMp4(
  opts: ExportVideoOptions
): Promise<ExportVideoResult> {
  const originalBook = opts.storybook;
  const isPartialExport =
    Array.isArray(opts.folioIndices) &&
    opts.folioIndices.length > 0 &&
    opts.folioIndices.length < (originalBook.pages || []).length;

  let book: Storybook = isPartialExport
    ? {
        ...originalBook,
        masterAudioUrl: undefined,
        fullAudiobookUrl: undefined,
        fullAudiobookDataUrl: undefined,
        pages: opts.folioIndices!
          .map((idx) => originalBook.pages[idx])
          .filter(Boolean)
          .map((p, i) => ({
            ...p,
            startSec: undefined,
            endSec: undefined,
            pageNumber: i + 1,
            dialogueLines: (p.dialogueLines || []).map((l) => ({
              ...l,
              startSec: undefined,
              endSec: undefined,
            })),
          })),
      }
    : originalBook;

  const isPortrait = opts.aspectRatio === "9:16";
  const width = isPortrait ? 720 : 1280;
  const height = isPortrait ? 1280 : 720;
  const requestedMaxShotSec =
    typeof opts.maxShotDurationSec === "number" ? opts.maxShotDurationSec : 4;

  // Step 1: Ensure synchronized multi-voice audio exists if requested
  if (opts.includeAudio && !book.masterAudioUrl) {
    opts.onProgress?.("Mensintesis narasi multi-suara Bahasa Indonesia & musik latar...", 14);
    try {
      book = await synthesizeFullBookAudioOnServer(book);
    } catch (err: any) {
      throw new Error(
        `Gagal mensintesis audio narasi untuk video: ${err?.message || "Kesalahan server"}. Hilangkan centang audio jika ingin mengekspor video tanpa suara.`
      );
    }
    if (!book.masterAudioUrl) {
      throw new Error(
        "Audio narasi tidak berhasil dibuat oleh server. Silakan coba lagi agar video memiliki suara."
      );
    }
  }

  // Normalize timeline timings if missing
  const titleCardEndSec = book.titleCardEndSec ?? 2.6;
  let timelineCursor = titleCardEndSec + 1.8;
  const normalizedPages = (book.pages || []).map((page, pIdx) => {
    const hasTimings =
      typeof page.dialogueLines?.[0]?.startSec === "number" &&
      typeof page.dialogueLines?.[0]?.endSec === "number";
    if (hasTimings) {
      return page;
    }
    const folioStart = pIdx === 0 ? titleCardEndSec : timelineCursor;
    if (pIdx > 0) timelineCursor += 0.85;
    const lines = (page.dialogueLines || []).map((line) => {
      const dur = Math.max(
        1.8,
        Number(line.durationSeconds || Math.max(2.6, (line.text || "").length / 14))
      );
      const startSec = Number(timelineCursor.toFixed(3));
      const endSec = Number((timelineCursor + dur).toFixed(3));
      timelineCursor = endSec + (line.isDialogue ? 0.36 : 0.48);
      return { ...line, durationSeconds: dur, startSec, endSec };
    });
    const folioEnd = Number((timelineCursor + 0.5).toFixed(3));
    timelineCursor = folioEnd;
    return {
      ...page,
      startSec: Number(folioStart.toFixed(3)),
      endSec: folioEnd,
      dialogueLines: lines,
    };
  });

  const lastPageEnd =
    normalizedPages[normalizedPages.length - 1]?.endSec ?? timelineCursor;
  const totalDuration = Math.max(
    Number(book.totalDurationSeconds || 0),
    lastPageEnd + 1.2
  );

  const normalizedBook: Storybook = {
    ...book,
    titleCardEndSec,
    totalDurationSeconds: Number(totalDuration.toFixed(2)),
    pages: normalizedPages,
  };

  // Step 2: Wait for Google Fonts & preload ALL plate images and per-line custom shot images
  opts.onProgress?.("Memuat huruf sastra & seluruh galeri ilustrasi adegan...", 36);
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {}
  }

  const imageCache = new Map<string, HTMLImageElement | null>();
  const urlsToLoad = new Set<string>();
  const coverSrc =
    normalizedBook.charSheetImageUrl ||
    normalizedBook.coverImageUrl ||
    normalizedBook.pages[0]?.imageUrl ||
    "";
  if (coverSrc) urlsToLoad.add(coverSrc);

  for (const p of normalizedBook.pages) {
    const primarySrc =
      p.plates?.[0]?.imageDataUrl ||
      p.plates?.[0]?.imageUrl ||
      p.dioramaUrl ||
      p.imageDataUrl ||
      p.imageUrl ||
      coverSrc;
    if (primarySrc) urlsToLoad.add(primarySrc);
    for (const pl of p.plates || []) {
      const plUrl = pl.imageDataUrl || pl.imageUrl || pl.dioramaUrl;
      if (plUrl) urlsToLoad.add(plUrl);
    }
    for (const ln of p.dialogueLines || []) {
      if (ln.imageUrl) urlsToLoad.add(ln.imageUrl);
    }
  }

  await Promise.all(
    Array.from(urlsToLoad).map(async (u) => {
      imageCache.set(u, await loadImage(u));
    })
  );

  // Step 3: Render timed high-res keyframes onto offscreen Canvas with <= 4s dynamic pacing
  opts.onProgress?.("Merender adegan buku bergambar & pergantian shot dinamis...", 50);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D tidak didukung di browser ini.");

  const pal: StorybookPalette = normalizedBook.palette || DEFAULT_PALETTE;
  const frames: Array<{ imageBase64: string; durationSec: number }> = [];

  // Safety valve: keep total frames <= 580 so server FFmpeg stays responsive even on 20-minute epics
  const effectiveMaxShotSec =
    requestedMaxShotSec > 0
      ? Math.max(requestedMaxShotSec, totalDuration / 520)
      : 0;

  // Frame 0: Opening Title Card
  drawTitleCardFrame(
    ctx,
    width,
    height,
    normalizedBook,
    pal,
    imageCache.get(coverSrc) || null,
    isPortrait
  );
  frames.push({
    imageBase64: canvas.toDataURL("image/jpeg", 0.88),
    durationSec: titleCardEndSec,
  });

  // Subsequent frames for each folio and each speech turn (auto-split into <= 4s visual shots)
  let currentClock = titleCardEndSec;
  let globalShotCounter = 0;

  for (let pIdx = 0; pIdx < normalizedBook.pages.length; pIdx++) {
    const page = normalizedBook.pages[pIdx];

    // Collect folio gallery images (excluding duplicate URLs)
    const folioGalleryUrls: string[] = [];
    const seenGallery = new Set<string>();
    const pushUniqueUrl = (u?: string) => {
      if (u && !seenGallery.has(u)) {
        seenGallery.add(u);
        folioGalleryUrls.push(u);
      }
    };
    for (const pl of page.plates || []) {
      pushUniqueUrl(pl.imageDataUrl || pl.imageUrl || pl.dioramaUrl);
    }
    pushUniqueUrl(page.dioramaUrl);
    pushUniqueUrl(page.imageDataUrl);
    pushUniqueUrl(page.imageUrl);
    if (folioGalleryUrls.length === 0 && coverSrc) {
      pushUniqueUrl(coverSrc);
    }

    const lines = page.dialogueLines || [];
    const firstStart = lines[0]?.startSec ?? currentClock + 0.8;
    const preDur = firstStart - currentClock;

    if (preDur >= 0.25) {
      const preImgUrl = lines[0]?.imageUrl || folioGalleryUrls[0] || coverSrc;
      const preImg = imageCache.get(preImgUrl) || imageCache.get(coverSrc) || null;
      const prog = Math.max(
        0,
        Math.min(1, (currentClock - titleCardEndSec) / Math.max(1, totalDuration - titleCardEndSec))
      );
      if (isPortrait) {
        drawPortraitSpreadFrame(ctx, width, height, normalizedBook, page, pIdx, -1, prog, pal, preImg, DYNAMIC_CAMERA_SHOTS[0]);
      } else {
        drawLandscapeSpreadFrame(ctx, width, height, normalizedBook, page, pIdx, -1, prog, pal, preImg, DYNAMIC_CAMERA_SHOTS[0]);
      }
      frames.push({
        imageBase64: canvas.toDataURL("image/jpeg", 0.88),
        durationSec: Number(preDur.toFixed(3)),
      });
      currentClock = firstStart;
    }

    for (let lIdx = 0; lIdx < lines.length; lIdx++) {
      const line = lines[lIdx];
      const nextStart =
        lIdx < lines.length - 1
          ? lines[lIdx + 1]?.startSec ?? (line.endSec ?? currentClock + 3) + 0.4
          : page.endSec ?? (line.endSec ?? currentClock + 3) + 0.5;
      const turnDur = Math.max(0.5, nextStart - currentClock);

      // Split any speech turn longer than effectiveMaxShotSec into dynamic sub-shots <= 4s
      const subShotCount =
        effectiveMaxShotSec > 0 && turnDur > effectiveMaxShotSec + 0.15
          ? Math.ceil(turnDur / effectiveMaxShotSec)
          : 1;
      const subShotDur = turnDur / subShotCount;

      for (let sIdx = 0; sIdx < subShotCount; sIdx++) {
        let shotUrl: string;
        if (line.imageUrl) {
          // Use the line's own dedicated illustration; if long turn has extra folio gallery plates on later sub-shots, stay on dedicated line image with fresh camera crop
          shotUrl = line.imageUrl;
        } else if (typeof line.plateIndex === "number" && folioGalleryUrls[line.plateIndex]) {
          shotUrl = folioGalleryUrls[(line.plateIndex + sIdx) % folioGalleryUrls.length];
        } else if (folioGalleryUrls.length > 1) {
          shotUrl = folioGalleryUrls[globalShotCounter % folioGalleryUrls.length];
        } else {
          shotUrl = folioGalleryUrls[0] || coverSrc;
        }

        const plateImg = imageCache.get(shotUrl) || imageCache.get(coverSrc) || null;
        const cameraShot =
          effectiveMaxShotSec > 0
            ? DYNAMIC_CAMERA_SHOTS[globalShotCounter % DYNAMIC_CAMERA_SHOTS.length]
            : DYNAMIC_CAMERA_SHOTS[0];

        const shotClockMid = currentClock + subShotDur * 0.5;
        const prog = Math.max(
          0,
          Math.min(1, (shotClockMid - titleCardEndSec) / Math.max(1, totalDuration - titleCardEndSec))
        );
        const captionOverride = line.shotCaption || undefined;

        if (isPortrait) {
          drawPortraitSpreadFrame(
            ctx,
            width,
            height,
            normalizedBook,
            page,
            pIdx,
            lIdx,
            prog,
            pal,
            plateImg,
            cameraShot,
            captionOverride
          );
        } else {
          drawLandscapeSpreadFrame(
            ctx,
            width,
            height,
            normalizedBook,
            page,
            pIdx,
            lIdx,
            prog,
            pal,
            plateImg,
            cameraShot,
            captionOverride
          );
        }

        frames.push({
          imageBase64: canvas.toDataURL("image/jpeg", 0.88),
          durationSec: Number(subShotDur.toFixed(3)),
        });
        currentClock += subShotDur;
        globalShotCounter++;
      }
    }

    const pct = 50 + Math.round(((pIdx + 1) / Math.max(1, normalizedBook.pages.length)) * 26);
    opts.onProgress?.(
      `Merender Babak ${pIdx + 1}/${normalizedBook.pages.length} (${frames.length} shot visual)...`,
      pct
    );
  }

  // Final closing hold on last folio (settled past ink, 100% progress)
  const remainingHold = Math.max(1.2, totalDuration - currentClock);
  const lastPageIdx = Math.max(0, normalizedBook.pages.length - 1);
  const lastPage = normalizedBook.pages[lastPageIdx];
  if (lastPage) {
    const lastLineImg = lastPage.dialogueLines?.[lastPage.dialogueLines.length - 1]?.imageUrl;
    const pSrc =
      lastLineImg ||
      lastPage.plates?.[0]?.imageDataUrl ||
      lastPage.plates?.[0]?.imageUrl ||
      lastPage.dioramaUrl ||
      lastPage.imageUrl ||
      coverSrc;
    const plateImg = imageCache.get(pSrc) || imageCache.get(coverSrc) || null;
    if (isPortrait) {
      drawPortraitSpreadFrame(ctx, width, height, normalizedBook, lastPage, lastPageIdx, 999, 1, pal, plateImg, DYNAMIC_CAMERA_SHOTS[0]);
    } else {
      drawLandscapeSpreadFrame(ctx, width, height, normalizedBook, lastPage, lastPageIdx, 999, 1, pal, plateImg, DYNAMIC_CAMERA_SHOTS[0]);
    }
    frames.push({
      imageBase64: canvas.toDataURL("image/jpeg", 0.88),
      durationSec: Number(remainingHold.toFixed(3)),
    });
  }

  // Step 4: Send keyframes & audio to /api/export-video for H.264 + AAC MP4 encoding
  opts.onProgress?.(`Mengemas ${frames.length} shot ke MP4 (H.264 + AAC Stereo)...`, 82);

  const audioSrc = opts.includeAudio ? normalizedBook.masterAudioUrl || "" : "";
  const isAudioDataUri = audioSrc.startsWith("data:audio/");

  const resp = await fetch("/api/export-video", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: normalizedBook.title,
      width,
      height,
      frames,
      requireAudio: Boolean(opts.includeAudio),
      audioDataUrl: isAudioDataUri ? audioSrc : null,
      audioUrl: !isAudioDataUri && audioSrc ? audioSrc : null,
    }),
  });

  if (!resp.ok) {
    const errBody = await resp.json().catch(() => ({}));
    throw new Error(errBody?.error || `Gagal mengekspor video MP4 (${resp.status})`);
  }

  opts.onProgress?.("Video MP4 siap diputar dan diunduh!", 100);
  const blob = await resp.blob();
  const objectUrl = URL.createObjectURL(blob);
  const slug =
    normalizedBook.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "kisah-nusantara";
  const ratioTag = isPortrait ? "9x16" : "16x9";
  const partTag = isPartialExport
    ? `-babak-${opts.folioIndices![0] + 1}-${opts.folioIndices![opts.folioIndices!.length - 1] + 1}`
    : "";

  return {
    blob,
    objectUrl,
    filename: `${slug}${partTag}-${ratioTag}.mp4`,
    durationSec: Number(frames.reduce((acc, f) => acc + f.durationSec, 0).toFixed(1)),
    hasAudio: Boolean(opts.includeAudio && audioSrc),
    totalShots: frames.length,
    updatedStorybook: isPartialExport ? originalBook : normalizedBook,
  };
}
