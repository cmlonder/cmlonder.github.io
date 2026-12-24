#!/usr/bin/env node
/**
 * Radar çeviri adımının yardımcısı. Çeviriyi kendisi yapmaz; hangi bültenin
 * çevrileceğini söyler, çevirmen modele verilecek istemi basar ve sonucu
 * kapıdan geçirir. Talimat: scripts/radar-ceviri-ajan.md
 *
 *   node scripts/radar-cevir.mjs eksik [--gun 30]   # çevirisi olmayan ya da bayat bültenler
 *   node scripts/radar-cevir.mjs istem <seri/tarih>  # çevirmen modele gidecek tam istem (stdout)
 *   node scripts/radar-cevir.mjs yaz <seri/tarih> <dosya>
 *        # modelin çıktısını alır: çit ve boşluk temizler, translationOf'u yazar,
 *        # src/content/radar-en/<seri>/<tarih>.md'ye koyar ve kapıyı çalıştırır.
 *        # Kapıdan geçmezse dosya silinir, çıkış kodu 1.
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { parse as parseYaml, stringify as yamlYaz } from 'yaml';
import { TR, EN, ozet, ayir, denetle } from './check-radar-ceviri.mjs';

const [komut, arg, arg2] = process.argv.slice(2);

function turkceler() {
  return readdirSync(TR).flatMap((s) => {
    try { return readdirSync(join(TR, s)).filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f)).map((f) => `${s}/${f.slice(0, -3)}`); }
    catch { return []; }
  });
}

function eksikler(gun) {
  const sinir = new Date(Date.now() - gun * 864e5).toISOString().slice(0, 10);
  return turkceler().filter((id) => id.split('/')[1] >= sinir).filter((id) => {
    const enYol = join(EN, `${id}.md`);
    if (!existsSync(enYol)) return true;
    try { return ayir(readFileSync(enYol, 'utf8')).fm.translationOf !== ozet(readFileSync(join(TR, `${id}.md`), 'utf8')); }
    catch { return true; }
  }).sort();
}

const KURALLAR = `You translate one issue of a Turkish daily newsletter (cmlonder.com Radar) into English.
Output ONLY the translated Markdown file, starting with "---". No commentary, no code fences.

Hard rules (a script checks every one of them and rejects the file otherwise):
1. Keep the frontmatter keys. Translate only "title" and "summary". Copy every other key and value
   exactly (date, subjects, topics, category, revenue_source, scores, arxiv, repo, game, game_genre,
   generator, promptVersion). Do not add keys.
2. Title: translate the series name and write the date in English, for example
   "SaaS Bülteni — 24 Aralık 2026" -> "SaaS Bulletin — December 24, 2026",
   "Solo Girişimci Bülteni" -> "Solo Founder Bulletin", "Makale Bülteni" -> "Paper Bulletin",
   "Indie Oyun Bülteni" -> "Indie Game Bulletin", "GitHub Radar" stays. If the title carries a subject
   after the dash, translate that subject too.
3. Every link stays byte for byte: <sup><a href="...">N</a></sup> footnotes, markdown links, their order
   and their numbers. Never add, drop, merge or move a footnote.
4. Block quotes (lines starting with ">") are copied exactly as they are, in whatever language they are.
5. Every number in the Turkish text must appear in the English text. Turkish uses a decimal comma and a
   thousands dot: "3,742 milyar dolar" -> "$3.742 billion", "119,1" -> "119.1", "55.175" -> "55,175".
   "yüzde 68" -> "68%". Dates: "22 Aralık 2026" -> "December 22, 2026". Do not round, do not convert
   currencies, do not compute. Write numbers as digits where the Turkish has digits.
6. Same headings in the same order. "## Kaynaklar" becomes "## Sources". Source list item titles are
   usually English already; keep them, translate only Turkish words in them.
7. Keep **bold**, lists, tables and HTML exactly where they are.
8. Plain, clear English for a technical reader. Short sentences are fine, but no hype, no em dashes
   added by you, no "delve", "landscape", "crucial", "game-changer". Product and company names stay
   as written.`;

if (komut === 'eksik') {
  const gun = Number(process.argv[process.argv.indexOf('--gun') + 1]) || 30;
  const l = eksikler(gun);
  console.log(l.join('\n'));
  console.error(`${l.length} bülten çeviri bekliyor (son ${gun} gün).`);
} else if (komut === 'istem' && arg) {
  const tr = readFileSync(join(TR, `${arg}.md`), 'utf8');
  process.stdout.write(`${KURALLAR}\n\n--- TURKISH FILE (${arg}.md) ---\n${tr}`);
} else if (komut === 'yaz' && arg && arg2) {
  const trMetin = readFileSync(join(TR, `${arg}.md`), 'utf8');
  let cikti = readFileSync(arg2, 'utf8').trim().replace(/^```(?:markdown|md)?\n/, '').replace(/\n```$/, '');
  const { fm, govde } = ayir(cikti + '\n');
  fm.translationOf = ozet(trMetin);
  const yol = join(EN, `${arg}.md`);
  mkdirSync(dirname(yol), { recursive: true });
  writeFileSync(yol, `---\n${yamlYaz(fm, { lineWidth: 0 })}---\n\n${govde.replace(/^\n+/, '')}`);
  const { hata, uyari } = denetle(arg);
  for (const u of uyari) console.log(`uyarı: ${u}`);
  if (hata.length) {
    for (const h of hata) console.log(`hata: ${h}`);
    rmSync(yol);
    console.log(`✗ ${arg}: kapıdan geçmedi, dosya silindi.`);
    process.exit(1);
  }
  console.log(`✓ ${arg} -> ${yol}`);
} else {
  console.log('Kullanım: eksik [--gun N] | istem <seri/tarih> | yaz <seri/tarih> <dosya>');
  process.exit(2);
}
