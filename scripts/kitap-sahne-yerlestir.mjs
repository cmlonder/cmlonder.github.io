#!/usr/bin/env node
/**
 * Kitap sahnesi planından (scripts/data/kitap-sahne-plani.tsv) yerleşim üretir:
 * src/data/kitap-sahneleri.json. Her öneri için alt başlıkta en uygun bloğu
 * kavram kelimeleriyle bulur, o bloğun başını çapa yapar (alt başlıkta tek
 * olacak kadar uzun). Aile -> etiket ve varyant kuralları aşağıda.
 *
 *   node scripts/kitap-sahne-yerlestir.mjs
 *
 * Plan sütunları: bölüm, alt başlık no, aile, öncelik, kavram, öneri.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { AILE } from './data/kitap-sahne-aileleri.mjs';

const KITAP = 'airline-offers-orders';
const kitap = JSON.parse(readFileSync('src/data/interactive-books/airline-offers-orders.json', 'utf8'));
const bolumler = Object.fromEntries(kitap.chapters.map(c => [c.id, c]));

// BookReportText.astro ile aynı blok ayrıştırma.
const tableLine = /^\s*\|.+\|\s*$/;
const marker = /^\s*(?:([-+*])|(\d+)\.)\s+(.+)$/;
const cells = line => line.trim().slice(1, -1).split('|').map(v => v.trim());
function bloklar(text) {
  const out = [], lines = text.split('\n');
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (tableLine.test(line) && tableLine.test(lines[i + 1] ?? '') && cells(lines[i + 1]).every(c => /^:?-{2,}:?$/.test(c))) {
      const header = cells(line); i += 2;
      const rows = [];
      while (i < lines.length && tableLine.test(lines[i])) rows.push(cells(lines[i++]).join(' '));
      out.push({ bas: header.join(' | '), tum: header.join(' ') + ' ' + rows.join(' ') });
      continue;
    }
    const ls = line.match(marker);
    if (ls) {
      const ordered = Boolean(ls[2]), items = [];
      for (let it = lines[i]?.match(marker); it && Boolean(it[2]) === ordered; it = lines[i]?.match(marker)) { items.push(it[3]); i++; }
      out.push({ bas: items.join(' '), tum: items.join(' ') });
      continue;
    }
    const p = [line]; i++;
    while (i < lines.length && lines[i].trim() && !marker.test(lines[i]) && !tableLine.test(lines[i])) p.push(lines[i++]);
    out.push({ bas: p.join(' '), tum: p.join(' ') });
  }
  return out;
}

const kok = s => s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9 ]/g, ' ').split(/\s+/).filter(w => w.length >= 4).map(w => w.slice(0, 5));
const ELLE = new Set(['c034/3/F01', 'c043/3/F02', 'c042/3/F03', 'c065/7/F05', 'c095/3/F06']);

// Plan artı planın dışında sonradan bulunan yerler (ek dosya, aynı sütunlar).
const satirlar = ['scripts/data/kitap-sahne-plani.tsv', 'scripts/data/kitap-sahne-ek.tsv']
  .flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(l => l.split('\t')));
const cikti = [];
// Aynı bölümde aynı sahne iki kez çıkmasın: ilk geçtiği yerde kalır.
const gorulen = new Set(['c034|c-ag-terimleri', 'c043|c-bacak-od', 'c042|c-kapi', 'c065|c-turnaround', 'c095|c-order-kayitlari'].map(x => `${x}|||`));
let tekrar = 0;
const kullanilan = new Map();
let atlanan = 0;
for (const [bolum, no, aile, oncelik, kavram, oneri] of satirlar) {
  if (ELLE.has(`${bolum}/${no}/${aile}`)) continue;
  const kural = AILE[aile];
  const secim = kural?.(`${kavram} ${oneri}`, { bolum, no: Number(no), kavram, oneri });
  if (!secim) { atlanan++; continue; }
  const imza = `${bolum}|${secim.etiket}|${secim.ayar?.varyant ?? ''}|${secim.ayar?.formul ?? ''}|${secim.ayar?.konu ?? ''}`;
  if (gorulen.has(imza)) { tekrar++; continue; }
  gorulen.add(imza);
  const bolumVeri = bolumler[bolum];
  const alt = bolumVeri?.sections.find(s => s.id === `konu-${no}`);
  if (!alt) throw new Error(`Alt başlık yok: ${bolum} konu-${no}`);
  const bl = bloklar(alt.text);
  const anahtar = new Set(kok(`${kavram} ${oneri}`));
  const yer = `${bolum}/konu-${no}`;
  const dolu = kullanilan.get(yer) ?? new Set();
  let en = -1, puan = -1;
  bl.forEach((b, i) => {
    if (b.bas.trim().length < 12) return;
    let p = 0;
    for (const w of new Set(kok(b.tum))) if (anahtar.has(w)) p++;
    if (dolu.has(i)) p -= 0.5;
    if (p > puan) { puan = p; en = i; }
  });
  if (en < 0) en = 0;
  dolu.add(en); kullanilan.set(yer, dolu);
  const bas = bl[en].bas.trim();
  let n = 24;
  while (n < bas.length && bl.some((b, j) => j < en && b.bas.trim().startsWith(bas.slice(0, n)))) n += 12;
  const capa = bas.slice(0, Math.min(n, bas.length));
  cikti.push({ bolum, altBaslik: `konu-${no}`, capa, etiket: secim.etiket, kavram, aciklama: oneri, ayar: { ...(secim.ayar ?? {}), tohum: String(Number(bolum.slice(1)) * 31 + Number(no)) } });
}
writeFileSync('src/data/kitap-sahneleri.json', JSON.stringify({ [KITAP]: cikti }, null, 1) + '\n');
console.log(`${cikti.length} sahne yerleşti, ${tekrar} bölüm içi tekrar atlandı, ${atlanan} öneri henüz bileşensiz.`);
