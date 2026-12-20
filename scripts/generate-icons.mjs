// Generates the PNG app icons (public/icons/icon-192.png, icon-512.png)
// without any image libraries. It draws the same design as icon.svg:
// an orange rounded square with a dark "F" on a dark background.
//
// Run with: node scripts/generate-icons.mjs
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const BG = [9, 9, 11]
const FROM = [251, 146, 60]
const TO = [234, 88, 12]

// Shapes are defined on a 512x512 canvas and scaled to the output size.
const inRoundedRect = (x, y) => {
  const [x0, y0, x1, y1, r] = [96, 96, 416, 416, 72]
  if (x < x0 || x > x1 || y < y0 || y > y1) return false
  const cx = Math.min(Math.max(x, x0 + r), x1 - r)
  const cy = Math.min(Math.max(y, y0 + r), y1 - r)
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r
}

const F_RECTS = [
  [196, 156, 332, 200],
  [196, 156, 244, 356],
  [196, 244, 316, 288],
]
const inF = (x, y) => F_RECTS.some(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1)

function pixel(x, y) {
  if (!inRoundedRect(x, y) || inF(x, y)) return BG
  const t = (x + y) / 1024
  return FROM.map((c, i) => Math.round(c + (TO[i] - c) * t))
}

// Minimal PNG encoder (RGB, 8-bit).
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

function png(size) {
  const scale = 512 / size
  const raw = Buffer.alloc(size * (size * 3 + 1))
  let o = 0
  for (let y = 0; y < size; y++) {
    raw[o++] = 0
    for (let x = 0; x < size; x++) {
      const [r, g, b] = pixel((x + 0.5) * scale, (y + 0.5) * scale)
      raw[o++] = r
      raw[o++] = g
      raw[o++] = b
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 2
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

for (const size of [192, 512]) {
  writeFileSync(new URL(`../public/icons/icon-${size}.png`, import.meta.url), png(size))
  console.log(`wrote icon-${size}.png`)
}
