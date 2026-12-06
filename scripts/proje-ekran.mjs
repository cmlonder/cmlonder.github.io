/**
 * Proje ekran görüntüsünü siteye hazırlar.
 *
 *   node scripts/proje-ekran.mjs <slug> <kaynak.png|jpg> <ad>
 *
 * public/projeler/<slug>/<ad>.webp ve küçük kopyasını yazar. Dikey (telefon)
 * ekran 750 genişliğe, küçüğü 360'a; yatay (masaüstü) ekran 1200'e, küçüğü
 * 640'a iner. Yazıda tek satırla kullanılır, bkz. plugins/remark-slides.mjs.
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const [slug, kaynak, ad] = process.argv.slice(2);
if (!slug || !kaynak || !/^[a-z0-9-]+$/.test(ad ?? '')) {
  console.error('kullanım: node scripts/proje-ekran.mjs <slug> <kaynak> <ad>');
  process.exit(1);
}
const { width, height } = await sharp(kaynak).metadata();
const yatay = width > height;
const [buyuk, kucuk, kEk] = yatay ? [1200, 640, '@640'] : [750, 360, '@360'];
const dizin = `public/projeler/${slug}`;
mkdirSync(dizin, { recursive: true });
for (const [w, ek] of [[buyuk, ''], [kucuk, kEk]]) {
  await sharp(kaynak).resize({ width: Math.min(w, width), withoutEnlargement: true })
    .webp({ quality: 80 }).toFile(`${dizin}/${ad}${ek}.webp`);
}
console.log(`${dizin}/${ad}.webp ${yatay ? 'yatay' : 'dikey'} ${width}x${height}`);
