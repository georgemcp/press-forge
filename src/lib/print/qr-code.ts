/**
 * Deterministic, dependency-free ISO/IEC 18004 QR Code (Byte mode, ECC Level M, Versions 1-10)
 * encoder for rendering razor-sharp vector 100% K (single-plate black) QR codes in PDF/X-1a and SVG.
 */

export interface QrMatrix {
  version: number;
  size: number;
  modules: boolean[][]; // true = dark (100% K), false = light (paper/white)
}

// Total codewords, ECC codewords per block, num blocks in group 1, data codewords in group 1, num blocks in group 2, data codewords in group 2 (ECC Level M, Versions 1..10)
const VERSION_M_SPECS: ReadonlyArray<readonly [total: number, eccPerBlock: number, g1Blocks: number, g1Data: number, g2Blocks: number, g2Data: number]> = [
  [0, 0, 0, 0, 0, 0], // dummy index 0
  [26, 10, 1, 16, 0, 0], // v1: 16 bytes max -> 14 payload bytes
  [44, 16, 1, 28, 0, 0], // v2: 26 payload bytes
  [70, 26, 1, 44, 0, 0], // v3: 42 payload bytes
  [100, 18, 2, 32, 0, 0], // v4: 62 payload bytes
  [134, 24, 2, 43, 0, 0], // v5: 84 payload bytes
  [172, 16, 4, 27, 0, 0], // v6: 106 payload bytes
  [196, 18, 4, 31, 0, 0], // v7: 122 payload bytes
  [242, 22, 2, 38, 2, 39], // v8: 152 payload bytes
  [292, 22, 3, 36, 2, 37], // v9: 180 payload bytes
  [346, 26, 4, 43, 1, 44]  // v10: 213 payload bytes
];

const ALIGNMENT_CENTERS: ReadonlyArray<readonly number[]> = [
  [],
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50]
];

function gfMul(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i -= 1) {
    z = ((z << 1) ^ ((z >>> 7) * 0x11d)) & 0xff;
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function reedSolomonDivisor(degree: number): Uint8Array {
  const result = new Uint8Array(degree);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    for (let j = 0; j < degree; j += 1) {
      result[j] = gfMul(result[j], root);
      if (j + 1 < degree) {
        result[j] ^= result[j + 1];
      }
    }
    root = gfMul(root, 0x02);
  }
  return result;
}

function reedSolomonRemainder(data: Uint8Array, divisor: Uint8Array): Uint8Array {
  const result = new Uint8Array(divisor.length);
  for (const byte of data) {
    const factor = byte ^ result[0];
    result.copyWithin(0, 1);
    result[divisor.length - 1] = 0;
    for (let i = 0; i < divisor.length; i += 1) {
      result[i] ^= gfMul(divisor[i], factor);
    }
  }
  return result;
}

function appendBits(val: number, len: number, bits: number[]) {
  for (let i = len - 1; i >= 0; i -= 1) {
    bits.push((val >>> i) & 1);
  }
}

function selectVersion(byteLen: number): number {
  for (let v = 1; v <= 10; v += 1) {
    const [, , g1b, g1d, g2b, g2d] = VERSION_M_SPECS[v];
    const dataCodewords = g1b * g1d + g2b * g2d;
    const countBits = v <= 9 ? 8 : 16;
    const neededBits = 4 + countBits + byteLen * 8;
    if (neededBits <= dataCodewords * 8) {
      return v;
    }
  }
  throw new Error("QR code payload exceeds 213 UTF-8 bytes. Use a shorter URL or redirect link.");
}

function buildCodewords(payloadBytes: Uint8Array, version: number): Uint8Array {
  const [totalCw, eccLen, g1Blocks, g1Data, g2Blocks, g2Data] = VERSION_M_SPECS[version];
  const dataCapacityCw = g1Blocks * g1Data + g2Blocks * g2Data;
  const dataCapacityBits = dataCapacityCw * 8;

  const bits: number[] = [];
  appendBits(0b0100, 4, bits); // Byte mode indicator
  appendBits(payloadBytes.length, version <= 9 ? 8 : 16, bits);
  for (const b of payloadBytes) {
    appendBits(b, 8, bits);
  }
  appendBits(0, Math.min(4, dataCapacityBits - bits.length), bits);
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }
  const dataBytes = new Uint8Array(dataCapacityCw);
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j += 1) {
      val = (val << 1) | bits[i + j];
    }
    dataBytes[i >>> 3] = val;
  }
  let padIdx = bits.length >>> 3;
  let padToggle = 0;
  while (padIdx < dataCapacityCw) {
    dataBytes[padIdx] = padToggle === 0 ? 0xec : 0x11;
    padToggle ^= 1;
    padIdx += 1;
  }

  const divisor = reedSolomonDivisor(eccLen);
  const dataBlocks: Uint8Array[] = [];
  const eccBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let b = 0; b < g1Blocks + g2Blocks; b += 1) {
    const blockLen = b < g1Blocks ? g1Data : g2Data;
    const slice = dataBytes.subarray(offset, offset + blockLen);
    offset += blockLen;
    dataBlocks.push(slice);
    eccBlocks.push(reedSolomonRemainder(slice, divisor));
  }

  const interleaved = new Uint8Array(totalCw);
  let outIdx = 0;
  const maxDataBlockLen = Math.max(g1Data, g2Data);
  for (let col = 0; col < maxDataBlockLen; col += 1) {
    for (const blk of dataBlocks) {
      if (col < blk.length) {
        interleaved[outIdx] = blk[col];
        outIdx += 1;
      }
    }
  }
  for (let col = 0; col < eccLen; col += 1) {
    for (const blk of eccBlocks) {
      interleaved[outIdx] = blk[col];
      outIdx += 1;
    }
  }
  return interleaved;
}

function maskBit(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function drawFormatBits(modules: boolean[][], isFunc: boolean[][], mask: number) {
  const size = modules.length;
  // ECC Level M format indicator bits = 00
  const data = (0b00 << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i += 1) {
    rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  }
  const bits = ((data << 10) | rem) ^ 0x5412;

  const setFn = (r: number, c: number, dark: boolean) => {
    modules[r][c] = dark;
    isFunc[r][c] = true;
  };

  // First copy: vertical column 8 (bits 0..7) and horizontal row 8 (bits 8..14)
  for (let i = 0; i <= 5; i += 1) setFn(i, 8, ((bits >>> i) & 1) !== 0);
  setFn(7, 8, ((bits >>> 6) & 1) !== 0);
  setFn(8, 8, ((bits >>> 7) & 1) !== 0);
  setFn(8, 7, ((bits >>> 8) & 1) !== 0);
  for (let i = 9; i < 15; i += 1) setFn(8, 14 - i, ((bits >>> i) & 1) !== 0);

  // Second copy: top-right horizontal row 8 (bits 0..7) and bottom-left vertical col 8 (bits 8..14)
  for (let i = 0; i < 8; i += 1) setFn(8, size - 1 - i, ((bits >>> i) & 1) !== 0);
  for (let i = 8; i < 15; i += 1) setFn(size - 15 + i, 8, ((bits >>> i) & 1) !== 0);
  setFn(size - 8, 8, true); // Fixed dark module
}

function drawVersionBits(modules: boolean[][], isFunc: boolean[][], version: number) {
  if (version < 7) return;
  const size = modules.length;
  let rem = version;
  for (let i = 0; i < 12; i += 1) {
    rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  }
  const bits = (version << 12) | rem;
  for (let i = 0; i < 18; i += 1) {
    const dark = ((bits >>> i) & 1) !== 0;
    const a = size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    modules[b][a] = dark;
    isFunc[b][a] = true;
    modules[a][b] = dark;
    isFunc[a][b] = true;
  }
}

function penaltyScore(modules: boolean[][]): number {
  const size = modules.length;
  let score = 0;

  // Rule 1: 5+ consecutive same-color modules in row/col
  for (let r = 0; r < size; r += 1) {
    let runColor = modules[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c += 1) {
      if (modules[r][c] === runColor) {
        runLen += 1;
        if (runLen === 5) score += 3;
        else if (runLen > 5) score += 1;
      } else {
        runColor = modules[r][c];
        runLen = 1;
      }
    }
  }
  for (let c = 0; c < size; c += 1) {
    let runColor = modules[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r += 1) {
      if (modules[r][c] === runColor) {
        runLen += 1;
        if (runLen === 5) score += 3;
        else if (runLen > 5) score += 1;
      } else {
        runColor = modules[r][c];
        runLen = 1;
      }
    }
  }

  // Rule 2: 2x2 same-color blocks
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        score += 3;
      }
    }
  }

  // Rule 4: dark/light balance
  let darkCount = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) darkCount += 1;
    }
  }
  const total = size * size;
  const k = Math.ceil((Math.abs(darkCount * 20 - total * 10) / total)) - 1;
  if (k > 0) score += k * 10;

  return score;
}

export function encodeQrMatrix(payload: string): QrMatrix {
  const trimmed = payload.trim();
  if (!trimmed) {
    throw new Error("QR code payload cannot be empty.");
  }
  const bytes = new TextEncoder().encode(trimmed);
  const version = selectVersion(bytes.length);
  const size = version * 4 + 17;
  const codewords = buildCodewords(bytes, version);

  const baseModules: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const isFunc: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  const setFn = (r: number, c: number, dark: boolean) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      baseModules[r][c] = dark;
      isFunc[r][c] = true;
    }
  };

  // Timing patterns
  for (let i = 0; i < size; i += 1) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }

  // 3 Finder patterns + 1-module light separators
  const drawFinder = (topR: number, leftC: number) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        setFn(topR + dr, leftC + dc, dist !== 2 && dist !== 4);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns
  const centers = ALIGNMENT_CENTERS[version];
  for (let i = 0; i < centers.length; i += 1) {
    for (let j = 0; j < centers.length; j += 1) {
      if ((i === 0 && j === 0) || (i === 0 && j === centers.length - 1) || (i === centers.length - 1 && j === 0)) {
        continue;
      }
      const cr = centers[i];
      const cc = centers[j];
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          setFn(cr + dr, cc + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  // Reserve format & version areas
  drawFormatBits(baseModules, isFunc, 0);
  drawVersionBits(baseModules, isFunc, version);

  // Zigzag codeword placement
  let bitIdx = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert += 1) {
      for (let j = 0; j < 2; j += 1) {
        const c = right - j;
        const upward = ((right + 1) & 2) === 0;
        const r = upward ? size - 1 - vert : vert;
        if (!isFunc[r][c] && bitIdx < codewords.length * 8) {
          baseModules[r][c] = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) !== 0;
          bitIdx += 1;
        }
      }
    }
  }

  let bestMask = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  let bestModules = baseModules;

  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = baseModules.map((row) => [...row]);
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!isFunc[r][c] && maskBit(mask, r, c)) {
          candidate[r][c] = !candidate[r][c];
        }
      }
    }
    drawFormatBits(candidate, isFunc, mask);
    const score = penaltyScore(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  void bestMask;
  return { version, size, modules: bestModules };
}
