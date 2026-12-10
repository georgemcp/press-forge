"use client";

import type { AssetSlot } from "@/lib/print/layout-helpers";
import { encodeQrMatrix } from "@/lib/print/qr-code";

export default function DraftQrVector({
  slot,
  slotX,
  slotY,
  slotW,
  slotH
}: {
  slot: AssetSlot;
  slotX: number;
  slotY: number;
  slotW: number;
  slotH: number;
}) {
  let qr;
  try {
    qr = encodeQrMatrix((slot.qrPayload || slot.prompt).trim());
  } catch {
    return null;
  }
  const side = Math.min(slotW, slotH);
  const originX = slotX + (slotW - side) / 2;
  const originY = slotY + (slotH - side) / 2;
  const quiet = 2;
  const cell = side / (qr.size + quiet * 2);
  const runs: Array<{ key: string; x: number; y: number; w: number; h: number }> = [];

  for (let r = 0; r < qr.size; r += 1) {
    let start = -1;
    for (let c = 0; c <= qr.size; c += 1) {
      const dark = c < qr.size ? qr.modules[r][c] : false;
      if (dark && start === -1) {
        start = c;
      } else if (!dark && start !== -1) {
        runs.push({
          key: `${r}-${start}`,
          x: originX + (quiet + start) * cell,
          y: originY + (quiet + r) * cell,
          w: (c - start) * cell + 0.04,
          h: cell + 0.04
        });
        start = -1;
      }
    }
  }

  return (
    <g>
      <rect fill="#ffffff" height={side} width={side} x={originX} y={originY} />
      {runs.map((run) => (
        <rect key={run.key} fill="#000000" height={run.h} width={run.w} x={run.x} y={run.y} />
      ))}
    </g>
  );
}
