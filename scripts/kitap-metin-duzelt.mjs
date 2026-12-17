#!/usr/bin/env node
/**
 * Havacılık kitabında elle düzeltilen metinleri uygular
 * (scripts/data/airline-metin-duzeltmeleri.json).
 *
 * Kitap NotebookLM'den yeniden içe aktarılınca eski metin geri gelir; aktarımdan
 * sonra bu betik yeniden çalıştırılır. Düzeltme zaten yerindeyse dokunmaz.
 * Eski de yeni de metinde yoksa kaynak değişmiştir: hata verir, elle bakılır.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const KITAP = 'src/data/interactive-books/airline-offers-orders.json';
const duzeltmeler = JSON.parse(readFileSync('scripts/data/airline-metin-duzeltmeleri.json', 'utf8'));
const kitap = JSON.parse(readFileSync(KITAP, 'utf8'));

let degisen = 0;
const bulunamayan = [];

for (const { bolum, degisiklikler } of duzeltmeler) {
  const bolumNesnesi = kitap.chapters.find((b) => b.id === bolum);
  for (const [eski, yeni] of degisiklikler) {
    let eskiVar = 0;
    let yeniVar = false;
    const gez = (deger) => {
      if (typeof deger === 'string') {
        if (deger.includes(yeni)) yeniVar = true;
        if (!deger.includes(eski)) return deger;
        eskiVar += 1;
        return deger.replaceAll(eski, yeni);
      }
      if (Array.isArray(deger)) return deger.map(gez);
      if (deger && typeof deger === 'object') {
        for (const anahtar of Object.keys(deger)) deger[anahtar] = gez(deger[anahtar]);
      }
      return deger;
    };
    if (bolumNesnesi) gez(bolumNesnesi);
    degisen += eskiVar;
    if (!eskiVar && !yeniVar) bulunamayan.push(`${bolum}: ${eski}`);
  }
}

if (bulunamayan.length) {
  console.error(`Metinde bulunamayan düzeltmeler:\n${bulunamayan.join('\n')}`);
  process.exit(1);
}
if (degisen) writeFileSync(KITAP, JSON.stringify(kitap) + '\n');
console.log(`${degisen} metin düzeltildi.`);
