/**
 * WebP dosyasının genişlik ve yüksekliği, başlıktan okunuyor.
 * sharp'ı markdown eklentisine çekmemek için: üç kap biçimi (VP8, VP8L,
 * VP8X) var, üçü de ilk 30 baytta ölçüyü taşıyor.
 */
import { openSync, readSync, closeSync } from 'node:fs';

export function webpOlcu(yol) {
  const b = Buffer.alloc(30);
  const fd = openSync(yol, 'r');
  readSync(fd, b, 0, 30, 0);
  closeSync(fd);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error(`webp değil: ${yol}`);
  }
  const tur = b.toString('ascii', 12, 16);
  if (tur === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (tur === 'VP8L') {
    const n = b.readUInt32LE(21);
    return { w: 1 + (n & 0x3fff), h: 1 + ((n >> 14) & 0x3fff) };
  }
  if (tur === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  throw new Error(`bilinmeyen webp türü ${tur}: ${yol}`);
}
