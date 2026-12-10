import { getPageGeometry, inchesToPoints } from "./constants";
import type { CmykColor, LayoutSpec, TextBlock } from "./layout-spec";

export function cmykToCssRgb(color: CmykColor): string {
  const r = Math.round((1 - Math.min(1, color.c * (1 - color.k) + color.k)) * 255);
  const g = Math.round((1 - Math.min(1, color.m * (1 - color.k) + color.k)) * 255);
  const b = Math.round((1 - Math.min(1, color.y * (1 - color.k) + color.k)) * 255);
  return `rgb(${r}, ${g}, ${b})`;
}

export function estimateTextWidthPt(text: string, fontSize: number, weight: TextBlock["weight"]): number {
  const weightScale = weight === "bold" ? 1.06 : weight === "medium" ? 1.02 : 0.97;
  let units = 0;
  for (const ch of text) {
    if (ch === " ") units += 0.28;
    else if ("iIl1|.,:;!'`".includes(ch)) units += 0.28;
    else if ("mMwW@%#".includes(ch)) units += 0.82;
    else if (ch >= "A" && ch <= "Z") units += 0.64;
    else units += 0.52;
  }
  return units * fontSize * weightScale;
}

export function wrapDraftTextLines(
  content: string,
  maxWidthPt: number,
  fontSize: number,
  weight: TextBlock["weight"]
): string[] {
  const safeMax = Math.max(maxWidthPt, fontSize * 1.5);
  const lines: string[] = [];

  for (const paragraph of content.replace(/\r\n?/g, "\n").split("\n")) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (estimateTextWidthPt(candidate, fontSize, weight) <= safeMax) {
        line = candidate;
        continue;
      }
      if (line) {
        lines.push(line);
        line = "";
      }
      if (estimateTextWidthPt(word, fontSize, weight) <= safeMax) {
        line = word;
        continue;
      }
      for (const ch of Array.from(word)) {
        if (line && estimateTextWidthPt(line + ch, fontSize, weight) > safeMax) {
          lines.push(line);
          line = "";
        }
        line += ch;
      }
    }
    if (line) {
      lines.push(line);
    }
  }

  return lines.length > 0 ? lines : [""];
}

export function getCropMarkSegments(spec: Pick<LayoutSpec, "productType">) {
  const geometry = getPageGeometry(spec.productType);
  const height = geometry.mediaBox.height;
  const mark = inchesToPoints(0.08);
  const left = geometry.trim.x;
  const right = geometry.trim.x + geometry.trim.width;
  const bottom = geometry.trim.y;
  const top = geometry.trim.y + geometry.trim.height;
  // Strictly exterior crop marks starting at the outer BleedBox boundary (0.125 in outside TrimBox)
  const bleedGap = geometry.bleed;

  const pdfSegments: Array<[number, number, number, number]> = [
    [left - bleedGap - mark, bottom, left - bleedGap, bottom],
    [left, bottom - bleedGap - mark, left, bottom - bleedGap],
    [right + bleedGap, bottom, right + bleedGap + mark, bottom],
    [right, bottom - bleedGap - mark, right, bottom - bleedGap],
    [left - bleedGap - mark, top, left - bleedGap, top],
    [left, top + bleedGap, left, top + bleedGap + mark],
    [right + bleedGap, top, right + bleedGap + mark, top],
    [right, top + bleedGap, right, top + bleedGap + mark]
  ];

  return pdfSegments.map(([x1, y1, x2, y2]) => ({
    x1,
    y1: height - y1,
    x2,
    y2: height - y2
  }));
}
