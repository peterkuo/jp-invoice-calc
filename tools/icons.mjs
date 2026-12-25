// Custom geometric icon for jp-invoice-calc: warm paper ¥ mark on deep forest-slate surface.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSeg(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const len2 = vx * vx + vy * vy;
  if (!len2) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * vx + (py - y1) * vy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.045;
  const border = n * 0.022;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      const px = x + 0.5;
      const py = y + 0.5;

      // Subtle inner hairline frame
      const inFrame =
        Math.min(
          Math.abs(nx - 0.14),
          Math.abs(nx - 0.86),
          Math.abs(ny - 0.14),
          Math.abs(ny - 0.86)
        ) * n < border * 0.55 &&
        nx >= 0.14 && nx <= 0.86 && ny >= 0.14 && ny <= 0.86;

      // Crisp ¥ mark strokes
      const dLeft = distToSeg(px, py, n * 0.32, n * 0.27, n * 0.50, n * 0.50);
      const dRight = distToSeg(px, py, n * 0.68, n * 0.27, n * 0.50, n * 0.50);
      const dStem = distToSeg(px, py, n * 0.50, n * 0.50, n * 0.50, n * 0.76);
      const dBar1 = distToSeg(px, py, n * 0.34, n * 0.54, n * 0.66, n * 0.54);
      const dBar2 = distToSeg(px, py, n * 0.34, n * 0.64, n * 0.66, n * 0.64);

      const isMark = Math.min(dLeft, dRight, dStem, dBar1, dBar2) < stroke;
      const color = isMark ? 0xf5f3ec : inFrame ? 0x567768 : 0x2c4a3e;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
