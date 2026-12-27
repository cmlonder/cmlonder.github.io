#!/usr/bin/env node
/**
 * Radar çeviri kapısı: İngilizce bültenin Türkçe aslına sadık olup olmadığını
 * metnin anlamına bakmadan, makinece ölçülebilen yerlerden denetler.
 *
 * Neden ayrı bir kapı: Radar'ın bütün değeri iddia + kaynak bağlantısı.
 * Çeviri bir rakamı yuvarlarsa, bir kaynak bağlantısını düşürürse ya da
 * İngilizce bir alıntıyı "düzeltirse" doğrulama anlamını kaybeder. Anlamı
 * Claude okuyarak denetler; bu betik yalnızca kaçmaması gerekenleri sayar.
 *
 * Denetlenenler (hepsi hata, uyarı olanlar ayrıca yazılı):
 *  1. Kimlik alanları aynı: date, category, topics, revenue_source, skorlar,
 *     arxiv, repo, game, game_genre, subjects, generator, promptVersion.
 *  2. translationOf = Türkçe dosyanın sha256'sı (ilk 16 hane). Türkçe bülten
 *     sonradan değişirse çeviri bayat sayılır.
 *  3. Bütün bağlantılar (href ve markdown link URL'leri) aynı sırayla aynı.
 *  4. Dipnot numaraları (<sup><a ...>N</a></sup>) aynı sırayla aynı.
 *  5. Alıntı satırları (> ile başlayan) birebir aynı. Alıntı çevrilmez.
 *  6. Türkçedeki her sayı İngilizcede de var ("59 bin" = "59,000" = "59 thousand" = "59k"; ondalık virgül/nokta ve binlik
 *     ayırıcı normalleştirilir). İngilizcede fazladan sayı yalnızca uyarı.
 *  7. Başlık (##) sayısı aynı; son başlık "## Sources".
 *  8. Gövdede Türkçe harf kalmamış (ş, ğ, ı, İ...) — özel adlar hariç
 *     tutulamadığı için uyarı.
 *
 * Kullanım:
 *   node scripts/check-radar-ceviri.mjs                 # bütün çeviriler
 *   node scripts/check-radar-ceviri.mjs saas/2026-12-24 # tek bülten
 * Çıkış kodu: hata varsa 1.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';

export const TR = 'src/content/radar';
export const EN = 'src/content/radar-en';

export const KIMLIK = ['date', 'category', 'topics', 'revenue_source', 'health_score', 'readiness_score',
  'arxiv', 'repo', 'game', 'game_genre', 'subjects', 'generator', 'promptVersion', 'draft'];

export const ozet = (metin) => createHash('sha256').update(metin).digest('hex').slice(0, 16);

export function ayir(metin) {
  const m = metin.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error('frontmatter yok');
  return { fm: parseYaml(m[1]) ?? {}, govde: m[2] };
}

const baglantilar = (g) => [
  ...[...g.matchAll(/href="([^"]+)"/g)].map((m) => m[1]),
  ...[...g.matchAll(/\]\((https?:[^)\s]+)\)/g)].map((m) => m[1]),
];
const dipnotlar = (g) => [...g.matchAll(/<sup>\s*<a [^>]*>([^<]+)<\/a>\s*<\/sup>/g)].map((m) => m[1].trim());
const alintilar = (g) => g.split('\n').filter((s) => /^>\s?/.test(s)).map((s) => s.trim());
const basliklar = (g) => g.split('\n').filter((s) => /^##\s/.test(s));

/** Sayıları karşılaştırılabilir hale getir: bağlantı, dipnot ve HTML dışarıda; ayırıcılar atılır. */
function sayilar(g, dil) {
  const temiz = g
    .replace(/<sup>[\s\S]*?<\/sup>/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\S+/g, ' ');
  // "1 bin 760" (Türkçe) = "1,760" (İngilizce); saat "23.00" = "23:00". Düz boşluk ayırıcı değil:
  // "Q1 2026" iki ayrı sayıdır.
  // "59 bin" = "59 thousand" = "59,000" = "59k"; "24,0 bin" = "24.0 thousand" = "24,000". Kat sözcüklü sayı
  // tam değerine açılır, böylece hangi yazım seçilirse seçilsin aynı sayı eşleşir, farklı sayı yine
  // yakalanır. Milyon ve milyar açılmaz: "$2.1B" gibi kısaltmalar bugün "21" olarak eşleşiyor.
  // Ondalık ayırıcı iki dilde de virgül ya da nokta olabilir: Türkçe metindeki İngilizce kaynak
  // başlığı "4.7k" yazıyor.
  const katli = (s, sozcuk) =>
    s.replace(new RegExp(`(\\d+(?:[.,]\\d+)?)(?:[\\s\u00a0-]+${sozcuk}|\\s?[kK](?![\\p{L}\\d]))`, 'gu'), (_, n) => {
      const deger = Math.round(Number(n.replace(',', '.')) * 1000);
      return Number.isFinite(deger) ? String(deger) : n;
    });
  const birlesik = katli(
    temiz.replace(/(\d+) bin (\d{3})(?!\d)/g, '$1$2'),
    dil === 'tr' ? '[bB]in(?:den|de|e|i|in|le|lik|ler|lerce|dir)?(?!\\p{L})' : '[tT]housand(?!\\p{L})',
  );
  return [...birlesik.matchAll(/\d+(?:[.,:\u202f\u00a0]\d+)*/g)]
    .map((m) => m[0].replace(/[.,:\u202f\u00a0]/g, '').replace(/^0+(?=\d)/, ''));
}

const say = (dizi) => dizi.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map());
const esit = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

export function denetle(id) {
  const hata = [], uyari = [];
  const trYol = join(TR, `${id}.md`), enYol = join(EN, `${id}.md`);
  if (!existsSync(trYol)) return { hata: [`Türkçe asıl yok: ${trYol}`], uyari };
  if (!existsSync(enYol)) return { hata: [`çeviri yok: ${enYol}`], uyari };
  const trMetin = readFileSync(trYol, 'utf8');
  let tr, en;
  try { tr = ayir(trMetin); en = ayir(readFileSync(enYol, 'utf8')); }
  catch (e) { return { hata: [`okunamadı: ${e.message}`], uyari }; }

  for (const k of KIMLIK) {
    const gun = (v) => (v instanceof Date ? v.toISOString() : String(v ?? '')).slice(0, 10);
    const a = k === 'date' ? gun(tr.fm[k]) : tr.fm[k];
    const b = k === 'date' ? gun(en.fm[k]) : en.fm[k];
    if (!esit(a, b)) hata.push(`${k} farklı: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);
  }
  if (!en.fm.title || !en.fm.summary) hata.push('title ya da summary boş');
  if (en.fm.translationOf !== ozet(trMetin)) hata.push(`translationOf bayat ya da yok (beklenen ${ozet(trMetin)})`);

  const [bt, be] = [baglantilar(tr.govde), baglantilar(en.govde)];
  if (!esit(bt, be)) {
    const eksik = bt.filter((u) => !be.includes(u)), fazla = be.filter((u) => !bt.includes(u));
    hata.push(`bağlantılar farklı (${bt.length} ≠ ${be.length})${eksik.length ? `; eksik: ${eksik.slice(0, 3).join(' ')}` : ''}${fazla.length ? `; fazla: ${fazla.slice(0, 3).join(' ')}` : ''}${!eksik.length && !fazla.length ? '; sıra farklı' : ''}`);
  }
  if (!esit(dipnotlar(tr.govde), dipnotlar(en.govde))) hata.push('dipnot numaraları farklı');
  const [at, ae] = [alintilar(tr.govde), alintilar(en.govde)];
  if (!esit(at, ae)) hata.push(`alıntılar birebir aynı değil (${at.length} ≠ ${ae.length})`);

  const ht = basliklar(tr.govde), he = basliklar(en.govde);
  if (ht.length !== he.length) hata.push(`başlık sayısı farklı (${ht.length} ≠ ${he.length})`);
  if (ht.at(-1) === '## Kaynaklar' && he.at(-1) !== '## Sources') hata.push('son başlık "## Sources" olmalı');

  const st = say(sayilar(`${tr.fm.title}\n${tr.fm.summary}\n${tr.govde}`, 'tr'));
  const se = say(sayilar(`${en.fm.title}\n${en.fm.summary}\n${en.govde}`, 'en'));
  const eksikSayi = [...st].filter(([n, c]) => (se.get(n) ?? 0) < c).map(([n]) => n);
  const fazlaSayi = [...se].filter(([n, c]) => (st.get(n) ?? 0) < c).map(([n]) => n);
  if (eksikSayi.length) hata.push(`İngilizcede eksik sayı: ${eksikSayi.slice(0, 8).join(', ')}`);
  if (fazlaSayi.length) uyari.push(`İngilizcede fazladan sayı (Q3, ordinal gibi olabilir): ${fazlaSayi.slice(0, 8).join(', ')}`);

  const turkce = (en.govde.replace(/\]\([^)]*\)/g, ']').replace(/^>.*$/gm, '').match(/[^\s]*[şğıŞĞİ][^\s]*/g) ?? []);
  if (turkce.length) uyari.push(`Türkçe harfli sözcük: ${[...new Set(turkce)].slice(0, 6).join(' ')}`);
  return { hata, uyari };
}

export function ceviriler() {
  if (!existsSync(EN)) return [];
  return readdirSync(EN).flatMap((s) => readdirSync(join(EN, s)).filter((f) => f.endsWith('.md')).map((f) => `${s}/${f.slice(0, -3)}`));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const ids = process.argv[2] ? [process.argv[2].replace(/\.md$/, '')] : ceviriler();
  let kotu = 0;
  for (const id of ids) {
    const { hata, uyari } = denetle(id);
    if (hata.length) kotu++;
    if (hata.length || uyari.length || ids.length === 1) {
      console.log(`${hata.length ? '✗' : '✓'} ${id}`);
      for (const h of hata) console.log(`    hata: ${h}`);
      for (const u of uyari) console.log(`    uyarı: ${u}`);
    }
  }
  console.log(`${ids.length} çeviri, ${kotu} hatalı.`);
  process.exit(kotu ? 1 : 0);
}
